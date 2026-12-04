import bibFileRaw from '../data/publications.bib?raw';

export interface Pub {
	key: string;
	type: string;
	title: string;
	year: number;
	authors: string[];
	venue: string;
	links: { label: string; href: string }[];
	award?: string;
}

const clean = (s = '') => s.replace(/\\&/g, '&').replace(/[{}]/g, '').replace(/--/g, '–').replace(/\s+/g, ' ').trim();

function parse(input: string) {
	const out: { type: string; key: string; f: Record<string, string> }[] = [];
	const parts = input.split(/@(\w+)\s*\{/g).slice(1);
	for (let i = 0; i < parts.length; i += 2) {
		const body = parts[i + 1];
		const key = body.match(/^\s*([^,]+),/)?.[1].trim() ?? 'unknown';
		const f: Record<string, string> = {};
		const re = /(\w+)\s*=\s*(?:\{((?:[^{}]|{[^{}]*})*)\}|"((?:[^"]|\\")*)"|(\d+))/g;
		let m;
		while ((m = re.exec(body)) !== null) f[m[1].toLowerCase()] = (m[2] ?? m[3] ?? m[4] ?? '').replace(/\s+/g, ' ').trim();
		out.push({ type: parts[i].trim().toLowerCase(), key, f });
	}
	return out;
}

const name = (a: string) => {
	const p = a.split(',').map((x) => x.trim());
	return p.length > 1 ? `${p[1]} ${p[0]}` : a.trim();
};

function venueOf(type: string, f: Record<string, string>, note?: string) {
	if (note) return note;
	if (type === 'phdthesis') return `PhD thesis, ${clean(f.school)}`;
	let v = clean(f.journal || f.booktitle || '');
	if (f.volume) v += `, ${f.volume}${f.number ? `(${f.number})` : ''}`;
	if (f.pages) v += `${/--|–/.test(f.pages) ? ', pp. ' : ', p. '}${clean(f.pages)}`;
	if (f.publisher && type === 'inproceedings') v += ` · ${clean(f.publisher)}`;
	return v;
}

/** Preprints that also exist as a published version are merged into the published entry. */
export function getPublications(): Pub[] {
	const byTitle = new Map<string, ReturnType<typeof parse>[number]>();
	const arxivFor = new Map<string, string>();
	for (const e of parse(bibFileRaw)) {
		const t = clean(e.f.title).toLowerCase();
		const prev = byTitle.get(t);
		if (!prev) { byTitle.set(t, e); continue; }
		const [pre, pub] = prev.type === 'misc' ? [prev, e] : [e, prev];
		if (pre.f.eprint) arxivFor.set(t, pre.f.eprint);
		byTitle.set(t, pub);
	}
	const pubs: Pub[] = [];
	for (const [t, e] of byTitle) {
		const f = e.f;
		const links: Pub['links'] = [];
		if (f.doi) links.push({ label: 'DOI', href: `https://doi.org/${f.doi}` });
		const ax = arxivFor.get(t) || f.eprint;
		if (ax) links.push({ label: 'arXiv', href: `https://arxiv.org/abs/${ax}` });
		if (e.type === 'phdthesis' && f.url) links.push({ label: 'Repository', href: f.url });
		pubs.push({
			key: e.key,
			type: e.type,
			title: clean(f.title),
			year: parseInt(f.year) || 0,
			authors: clean(f.author).split(/\s+and\s+/i).map(name),
			venue: venueOf(e.type, f, e.type === 'misc' ? clean(f.note).replace(/^Preprint\.?\s*/i, 'Pre-print. ') : undefined),
			links,
			award: f.award ? clean(f.award) : undefined,
		});
	}
	return pubs.sort((a, b) => b.year - a.year);
}

export const SELECTED = [
	'khan2026procedureattachments',
	'khan2026whatarewemeasuring',
	'khan_social_2025',
	'ravandi_deep_2025',
	'khan_surprise_2024-4',
];
