// Maintenance mode. Runs after the build (see "postbuild" in package.json).
// When maintenance.json has "enabled": true, every page in dist/ is replaced with a
// single holding page, and the search index is removed. Set "enabled": false and push
// to bring the full site back. Nothing else in the site needs to change.
import { readFileSync, writeFileSync, readdirSync, rmSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const cfg = JSON.parse(readFileSync('maintenance.json', 'utf8'));
if (!cfg.enabled) {
	console.log('[maintenance] off: site left as built.');
	process.exit(0);
}

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<meta name="color-scheme" content="dark" />
<title>Imy Khan | Back soon</title>
<link rel="icon" href="/favicon.svg" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap" />
<style>
	html, body { height: 100%; margin: 0; }
	body { background: #100b17; color: #ece6f0; font-family: 'Instrument Serif', Georgia, serif; font-size: 20px; line-height: 1.6;
		display: grid; place-items: center; padding: 24px; text-align: center;
		background-image: radial-gradient(60% 50% at 30% 30%, rgba(245,154,192,.14), transparent 70%), radial-gradient(55% 45% at 72% 68%, rgba(169,180,255,.13), transparent 70%); }
	main { max-width: 560px; }
	p.name { margin: 0 0 28px; color: #aca1ba; letter-spacing: .08em; text-transform: uppercase; font-size: 15px; }
	h1 { font-weight: 400; font-size: clamp(48px, 9vw, 84px); line-height: 1.05; margin: 0 0 20px; }
	p { margin: 0 0 12px; }
	.muted { color: #aca1ba; }
	a { color: #f59ac0; }
	a:hover { color: #ece6f0; }
</style>
</head>
<body>
<main>
	<p class="name">Imy Khan</p>
	<h1>${cfg.heading}</h1>
	<p>${cfg.message}</p>
	<p class="muted">In the meantime you can reach me at <a href="mailto:${cfg.contact}">${cfg.contact}</a>.</p>
</main>
</body>
</html>
`;

let replaced = 0;
function walk(dir) {
	for (const name of readdirSync(dir)) {
		const p = join(dir, name);
		if (statSync(p).isDirectory()) walk(p);
		else if (name.endsWith('.html')) { writeFileSync(p, page); replaced++; }
	}
}
walk('dist');
// Make sure unknown addresses show the holding page too (GitHub Pages serves 404.html).
writeFileSync(join('dist', '404.html'), page);
writeFileSync(join('dist', 'index.html'), page);
for (const junk of ['pagefind', 'sitemap-index.xml', 'sitemap-0.xml', 'rss.xml', 'robots.txt']) {
	if (existsSync(join('dist', junk))) rmSync(join('dist', junk), { recursive: true, force: true });
}
writeFileSync(join('dist', 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log(`[maintenance] ON: replaced ${replaced} pages with the holding page.`);
