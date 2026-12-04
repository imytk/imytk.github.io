// Background animation: two chaotic systems (a Roessler and a Lorenz system), each with its own
// membrane. Every ~46 s they drift together and the two boundaries merge into one shared boundary,
// while the rhythms pull towards each other. Then they separate, with a lingering correlation.
// Colours come from the CSS variables --a, --b and --ink. Edit the numbers freely.
function draw(c,w,h,t,S,k,pal){
const narrow=w<900,R=narrow?Math.max(34,w*.085):Math.min(66,w*.052),vis=Math.min(1.6,k)*(narrow?.5:1);
if(!S.o){S.c=0;S.last=t;S.o=[{ph:0,f:1.15,x:1,y:1,z:1,tr:[],col:''},{ph:2.4,f:1.75,x:1,y:1,z:20,tr:[],col:''}];for(let i=0;i<520;i++){stepR(S.o[0],1);stepL(S.o[1],1);}}
const dt=Math.max(0,Math.min(.05,t-S.last));S.last=t;
const u=(t/46+.34)%1,sm=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q);};
const near=sm(.30,.48,u)*(1-sm(.74,.92,u));
S.c+=(near-S.c)*Math.min(1,dt*(near>S.c?1.1:.16));const cp=S.c;
const P=S.o[0],Q=S.o[1],diff=Q.ph-P.ph;P.col=pal[0];Q.col=pal[1];
P.ph+=dt*(P.f+cp*.9*Math.sin(diff));Q.ph+=dt*(Q.f-cp*.9*Math.sin(diff));
const mx=w*(narrow?.7:.77)+Math.sin(t*.06)*14,my=h*.43+Math.cos(t*.05)*14,sep=R*(5.1-2.9*near),ang=1.08+Math.sin(t*.045)*.22;
P.cx=mx-Math.cos(ang)*sep/2;P.cy=my-Math.sin(ang)*sep/2;Q.cx=mx+Math.cos(ang)*sep/2;Q.cy=my+Math.sin(ang)*sep/2;
if(dt>0){stepR(P,1+cp*.45*Math.sin(Q.ph));stepL(Q,1+cp*.45*Math.sin(P.ph));}
function stepR(o,s){const d=.028*s;for(let j=0;j<2;j++){const dx=-o.y-o.z,dy=o.x+.2*o.y,dz=.2+o.z*(o.x-5.7);o.x+=dx*d*.5;o.y+=dy*d*.5;o.z+=dz*d*.5;}o.tr.push([o.x*.072,o.y*.072-o.z*.012]);if(o.tr.length>480)o.tr.shift();}
function stepL(o,s){const d=.0036*s;for(let j=0;j<2;j++){const dx=10*(o.y-o.x),dy=o.x*(28-o.z)-o.y,dz=o.x*o.y-8/3*o.z;o.x+=dx*d*.5;o.y+=dy*d*.5;o.z+=dz*d*.5;}o.tr.push([o.x*.043,-(o.z-25)*.034]);if(o.tr.length>420)o.tr.shift();}
c.clearRect(0,0,w,h);c.lineCap='round';
[P,Q].forEach(o=>{const beat=Math.sin(o.ph*2);
const g=c.createRadialGradient(o.cx,o.cy,0,o.cx,o.cy,R*1.5);g.addColorStop(0,'rgba('+o.col+','+(.09+.04*beat)*vis+')');g.addColorStop(1,'rgba('+o.col+',0)');c.fillStyle=g;c.fillRect(o.cx-R*1.5,o.cy-R*1.5,R*3,R*3);
c.lineWidth=1;for(let i=1;i<o.tr.length;i++){c.strokeStyle='rgba('+o.col+','+(i/o.tr.length*.42*vis)+')';c.beginPath();c.moveTo(o.cx+o.tr[i-1][0]*R,o.cy+o.tr[i-1][1]*R);c.lineTo(o.cx+o.tr[i][0]*R,o.cy+o.tr[i][1]*R);c.stroke();}
c.lineWidth=1.1;c.strokeStyle='rgba('+o.col+','+.46*vis+')';c.beginPath();for(let i=0;i<=72;i++){const a=i/72*6.28318,r=R*(1.04+.045*beat+.03*Math.sin(3*a+o.ph*.7)+.018*Math.sin(5*a-o.ph*.5));const x=o.cx+r*Math.cos(a),y=o.cy+r*Math.sin(a);if(i)c.lineTo(x,y);else c.moveTo(x,y);}c.stroke();});
const am=R*(1.04+.29*near);
const part=(o,x,y)=>{const dx=x-o.cx,dy=y-o.cy,a=Math.atan2(dy,dx),q=am*(1+.045*Math.sin(o.ph*2)+.03*Math.sin(3*a+o.ph*.7)+.018*Math.sin(5*a-o.ph*.5));return q*q/(dx*dx+dy*dy+1);};
const G=9,x0=Math.min(P.cx,Q.cx)-am*1.8,x1=Math.max(P.cx,Q.cx)+am*1.8,y0=Math.min(P.cy,Q.cy)-am*1.8,y1=Math.max(P.cy,Q.cy)+am*1.8,nx=Math.ceil((x1-x0)/G)+1,ny=Math.ceil((y1-y0)/G)+1;
const V=new Float32Array(nx*ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+i*G,y=y0+j*G;V[j*nx+i]=part(P,x,y)+part(Q,x,y)-1;}
c.lineWidth=1.7;
for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v=[V[j*nx+i],V[j*nx+i+1],V[(j+1)*nx+i+1],V[(j+1)*nx+i]],x=x0+i*G,y=y0+j*G,K=[[x,y],[x+G,y],[x+G,y+G],[x,y+G]],pts=[];
for(let e=0;e<4;e++){const a=v[e],b=v[(e+1)%4];if((a>0)!==(b>0)){const f=a/(a-b),p=K[e],q=K[(e+1)%4];pts.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]);}}
for(let n=0;n+1<pts.length;n+=2){const pa=part(P,pts[n][0],pts[n][1]),qa=part(Q,pts[n][0],pts[n][1]),m=pa/(pa+qa),col=m>.68?pal[0]:(m<.32?pal[1]:pal[2]);c.strokeStyle='rgba('+col+','+(.34+.3*cp)*vis+')';c.beginPath();c.moveTo(pts[n][0],pts[n][1]);c.lineTo(pts[n+1][0],pts[n+1][1]);c.stroke();}}
if(cp>.04){const ux=(Q.cx-P.cx)/2,uy=(Q.cy-P.cy)/2,len=Math.hypot(ux,uy)||1;for(let i=0;i<22;i++){const a=i/22*6.28318+(P.ph+Q.ph)*.16,al=Math.cos(a),side=Math.sin(2*a)*R*.42,x=(P.cx+Q.cx)/2+ux*al*1.18-uy/len*side,y=(P.cy+Q.cy)/2+uy*al*1.18+ux/len*side;c.fillStyle='rgba('+(i%2?pal[0]:pal[1])+','+cp*.7*vis+')';c.beginPath();c.arc(x,y,1.9,0,6.28318);c.fill();}}
}

function rgb(v){const m=getComputedStyle(document.documentElement).getPropertyValue(v).trim().replace('#','');
  const h=m.length===3?m.split('').map(x=>x+x).join(''):m;return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).join(',');}

export function startBackground(canvas){
  const dim=parseFloat(canvas.dataset.dim||'1');
  const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pal=[rgb('--color-accent'),rgb('--color-accent-2'),rgb('--color-text-main')];
  let S={},T=0,last=0,raf=0;
  function frame(now){
    raf=requestAnimationFrame(frame);
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const d=Math.min(window.devicePixelRatio||1,2);
    let fresh=false;
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);S={};fresh=true;}
    const dt=Math.min((now-(last||now))/1000,.05);last=now;
    if(reduce&&!fresh)return;
    if(!reduce)T+=dt;
    const c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);c.globalAlpha=1;
    draw(c,w,h,reduce?12:T,S,dim,pal);
  }
  raf=requestAnimationFrame(frame);
  return ()=>cancelAnimationFrame(raf);
}
