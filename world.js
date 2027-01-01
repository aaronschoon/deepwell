// The well: a shaft forty metres wide with five ledges. Everything on a ledge is merged into a few meshes so the headset draws it quickly.
import * as T from 'three';
export const R0=6,R1=20,GAP=10.5,N=5;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const pol=(a,r,y=0,o=V())=>o.set(Math.sin(a)*r,y,Math.cos(a)*r);
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)},sm=t=>t*t*(3-2*t);
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=sm(x-X),g=sm(y-Y),h=sm(z-Z);let r=0;for(let i=0;i<8;i++){const a=i&1,b=i>>1&1,c=i>>2;r+=hash(X+a,Y+b,Z+c)*(a?f:1-f)*(b?g:1-g)*(c?h:1-h)}return r}
export function mats(tl){const t=(n,srgb)=>{const x=tl.load('tex/'+n+'.webp');x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=4;if(srgb)x.colorSpace=T.SRGBColorSpace;return x},M={};
 const mk=(k,n,o)=>{const r=t(n+'_r');M[k]=new T.MeshStandardMaterial({map:t(n+'_c',1),normalMap:t(n+'_n'),roughnessMap:r,vertexColors:true,metalness:0,...o})};
 mk('rock','rock',{color:0x9a958e,normalScale:new T.Vector2(1.6,1.6),roughness:.95});mk('floor','floor',{color:0xa8a49c,roughness:.62,normalScale:new T.Vector2(1.4,1.4)});mk('brick','brick',{color:0x9a8a80});mk('rust','rust',{color:0x5c5f5e,roughness:.9,metalness:.25});mk('paint','paint',{color:0x86645e,roughness:.8,metalness:.2});mk('metal','metal',{color:0x9a9a98,roughness:.9,metalness:.45});mk('wood','wood',{color:0x8d7b68});
 mk('grate','grate',{color:0x9a8f84,metalness:.4,alphaTest:.5,side:T.DoubleSide});return M}
// gathers shapes by material and bakes them into one mesh each
class Bag{constructor(){this.b={}}
 add(k,g,m,tint=[1,1,1],uv=0){const s=this.b[k]||=({p:[],n:[],u:[],c:[]});g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=n.getX(i),b=n.getY(i),c=n.getZ(i);s.p.push(x,y,z);s.n.push(a,b,c);if(uv){const t=i-i%3,A=Math.abs((n.getX(t)+n.getX(t+1)+n.getX(t+2))),B=Math.abs(n.getY(t)+n.getY(t+1)+n.getY(t+2)),C=Math.abs(n.getZ(t)+n.getZ(t+1)+n.getZ(t+2));B>A&&B>C?s.u.push(x*uv,z*uv):A>C?s.u.push(z*uv,y*uv):s.u.push(x*uv,y*uv)}else s.u.push(u.getX(i),u.getY(i));const d=typeof tint==='function'?tint(x,y,z,a,b,c):tint;s.c.push(d[0],d[1],d[2])}}
 out(M,par){for(const k in this.b){const s=this.b[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(s.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(s.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(s.u,2));g.setAttribute('color',new T.Float32BufferAttribute(s.c,3));const m=new T.Mesh(g,M[k]);m.castShadow=k!=='rock'&&k!=='floor';m.receiveShadow=true;m.matrixAutoUpdate=false;par.add(m)}}}
const mat=(x,y,z,ry=0,rx=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(sx,sy,sz)),at=(a,r,y=0,ry=0,...q)=>mat(Math.sin(a)*r,y,Math.cos(a)*r,a+ry,...q);
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(r,h,n=14,r2=r,open=false)=>new T.CylinderGeometry(r2,r,h,n,1,open);
function tube(pts,r,n=8,seg){const c=new T.CatmullRomCurve3(pts);return new T.TubeGeometry(c,seg||pts.length*5,r,n)}
const grime=(f=1)=>(x,y,z)=>{const k=.35+.75*noise(x*.7,y*.7,z*.7)*(.6+.8*noise(x*3,y*3,z*3));return[k*f,k*f*.97,k*f*.93]};
// ladders: where each one stands (angle), on ledge i, leading to ledge i+1
export const LAD=[2.2,-.55,1.65,-1.9,.35],LR=18.15;
export function build(M){const levels=[],root=new T.Group();
 for(let L=0;L<N;L++){const g=new T.Group(),B=new Bag(),r=rng(77+L*13),Y=0;g.position.y=L*GAP;const obs=[],la=LAD[L],ha=L?LAD[L-1]:null,G=grime();
  // shaft wall, rough at the bottom and bricked higher up, with lumps you can hide a monster behind
  {const nA=132,nH=15,p=[],u=[],c=[],ix=[],rough=[1.5,1.25,.8,.55,.45][L],wall=(a,y)=>{let n=noise(Math.sin(a)*4.2+9,y*.28+L*7,Math.cos(a)*4.2+9)-.35,m=noise(Math.sin(a)*13+5,y*.9+L*9,Math.cos(a)*13);const da=Math.abs(Math.atan2(Math.sin(a-la),Math.cos(a-la))),q=sm(Math.min(1,Math.max(0,(da-.11)/.16)));return R1+.25-(n*1.9+m*.55)*rough*q};
   const pr=Math.PI*2;for(let j=0;j<=nH;j++)for(let i=0;i<=nA;i++){const a=i/nA*pr,y=-.3+j/nH*(GAP+.5),R=wall(i===nA?0:a,y);p.push(Math.sin(a)*R,y,Math.cos(a)*R);u.push(a*R1/3.2,y/3.2);const k=(.35+.9*noise(Math.sin(a)*3,y*.35+L,Math.cos(a)*3))*(.55+.45*Math.min(1,y/2));c.push(k,k*.98,k*.95)}
   for(let j=0;j<nH;j++)for(let i=0;i<nA;i++){const q=j*(nA+1)+i;ix.push(q,q+nA+1,q+1,q+1,q+nA+1,q+nA+2)}
   const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(p,3));w.setAttribute('uv',new T.Float32BufferAttribute(u,2));w.setAttribute('color',new T.Float32BufferAttribute(c,3));w.setIndex(ix);w.computeVertexNormals();{const n=w.attributes.normal;for(let j=0;j<=nH;j++){const A=j*(nA+1),Z=A+nA,x=n.getX(A)+n.getX(Z),y=n.getY(A)+n.getY(Z),z=n.getZ(A)+n.getZ(Z),l=Math.hypot(x,y,z);n.setXYZ(A,x/l,y/l,z/l);n.setXYZ(Z,x/l,y/l,z/l)}}const m=new T.Mesh(w,L<3?M.rock:M.brick);m.receiveShadow=true;g.add(m)}
  // the ledge: a ring of concrete with its edge broken away, and a hatch over the ladder from below
  {const nA=120,rad=[R0,R0+.5,8.2,11,14,17,18.55,R1+1.2],hw=.62,top=[],add=(y,dir)=>{const p=[],u=[],c=[],n=[],q=(a,ri,i)=>{let rr=ri;if(i===0)rr+=(noise(Math.sin(a)*9+3,L*5,Math.cos(a)*9+3)-.3)*.55;return[Math.sin(a)*rr,y+(dir>0?(noise(Math.sin(a)*rr*.7,L*3,Math.cos(a)*rr*.7)-.5)*.05:0),Math.cos(a)*rr]};
    for(let i=0;i<nA;i++){const a0=i/nA*Math.PI*2,a1=(i+1)/nA*Math.PI*2,am=(a0+a1)/2;for(let j=0;j<rad.length-1;j++){const lid=dir>0?ha:(L===0?null:ha);if(lid!==null&&j>=5){const d=Math.abs(Math.atan2(Math.sin(am-lid),Math.cos(am-lid)))*18;if(d<hw+.25&&rad[j]>=17&&rad[j]<18.6)continue}
      const A=q(a0,rad[j],j),B_=q(a0,rad[j+1],j+1),C=q(a1,rad[j+1],j+1),D=q(a1,rad[j],j);for(const v of dir>0?[A,B_,C,A,C,D]:[A,C,B_,A,D,C]){p.push(...v);n.push(0,dir,0);u.push(v[0]/2.6,v[2]/2.6);const e=noise(v[0]*.5+4,L*2,v[2]*.5),k=(.3+.85*e)*(dir>0?1:.45);c.push(k,k*.98,k*.94)}}}
    const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(p,3));w.setAttribute('normal',new T.Float32BufferAttribute(n,3));w.setAttribute('uv',new T.Float32BufferAttribute(u,2));w.setAttribute('color',new T.Float32BufferAttribute(c,3));return w};
   B.add('floor',add(0,1));if(L){B.add('floor',add(-.5,-1));const e=new T.CylinderGeometry(R0+.12,R0+.12,.52,90,1,true);e.scale(-1,1,1);e.computeVertexNormals();B.add('floor',e,mat(0,-.26,0),G,.4)}
   for(let i=0;i<16;i++){const a=i/16*Math.PI*2+.1;B.add('rust',box(.16,.34,R1-R0),at(a,(R0+R1)/2,GAP-.66),G,.6)}if(L<N-1){for(const q of[9,14.5])B.add('rust',new T.TorusGeometry(q,.10,6,80).rotateX(Math.PI/2),mat(0,GAP-.9,0),G,.6)}}
  if(!L){B.add('floor',new T.CircleGeometry(R0+.8,60).rotateX(-Math.PI/2),mat(0,-.45,0),G,.4);const e=new T.CylinderGeometry(R0+.15,R0+.15,.5,70,1,true);e.scale(-1,1,1);e.computeVertexNormals();B.add('floor',e,mat(0,-.24,0),G,.4)}
  // broken railing round the drop
  {const nP=30;let prev=null;for(let i=0;i<=nP;i++){const a=i/nP*Math.PI*2,gone=noise(i%nP*.31+L*4,2,3)<.36;if(gone){prev=null;continue}const ln=(r()-.5)*.12;if(i<nP)B.add('rust',cyl(.028,1.08,8),at(a,R0+.55,.54,0,ln),G,.9);if(prev!==null)for(const h of[.58,1.06]){const p=[];for(let k=0;k<=4;k++)p.push(pol(prev+(a-prev)*k/4,R0+.55,h-.03*Math.sin(k/4*3.14)*(1+r())));B.add('rust',tube(p,.022,6,6),null,G,.9)}prev=a}}
  const solid=(a,q,rad,h=9)=>obs.push({x:Math.sin(a)*q,z:Math.cos(a)*q,r:rad,h}),clear=(a,q,w=1)=>{const p=pol(a,q);for(const[A,d]of[[la,2.3],[ha,2.0]])if(A!==null&&p.distanceTo(pol(A,LR))<d+w)return false;return obs.every(o=>Math.hypot(o.x-p.x,o.z-p.z)>o.r+w)},spot=(q0,q1,w)=>{for(let k=0;k<60;k++){const a=r()*6.283,q=q0+r()*(q1-q0);if(clear(a,q,w))return[a,q]}return null};
  // columns carry the ledge above
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.35+L*.4,q=12.3;if(!clear(a,q,.5))continue;B.add(L<3?'floor':'brick',box(1.0,GAP,1.0),at(a,q,GAP/2),G,.42);B.add('rust',box(1.14,.22,1.14),at(a,q,.11),G,.8);B.add('rust',box(1.14,.3,1.14),at(a,q,GAP-.7),G,.8);solid(a,q,.72)}
  // pipes climb the wall all the way up
  for(let i=0;i<7;i++){const a=r()*6.283;if(Math.abs(Math.atan2(Math.sin(a-la),Math.cos(a-la)))<.25||ha!==null&&Math.abs(Math.atan2(Math.sin(a-ha),Math.cos(a-ha)))<.2)continue;const w=.10+r()*.16,q=18.0-r()*.4;B.add(i%2?'rust':'paint',cyl(w,GAP+.2,12),at(a,q,GAP/2),G,.5);for(let k=0;k<3;k++)B.add('rust',cyl(w*1.35,.14,12),at(a,q,1.5+k*3.4),G,.8);solid(a,q,w+.1);if(r()<.6)B.add('rust',new T.TorusGeometry(.19,.025,6,18),at(a,q-w-.14,1.35),G,2)}
  const crate=(a,q,s,y=0)=>{const m=at(a,q,y+s/2,r()*3);B.add('wood',box(s,s,s),m,G,1/s*.9);for(const k of[-1,1])for(const[w,h,d,x,Yy,z]of[[s*1.04,.09,.05,0,k*(s/2-.045),s/2],[s*1.04,.09,.05,0,k*(s/2-.045),-s/2],[.05,.09,s*1.04,s/2,k*(s/2-.045),0],[.05,.09,s*1.04,-s/2,k*(s/2-.045),0]])B.add('wood',box(w,h,d),m.clone().multiply(mat(x,Yy,z)),G,1.3)},barrel=(a,q,lay)=>{const m=at(a,q,lay?.3:.46,r()*3,lay?Math.PI/2:0);B.add('paint',cyl(.3,.92,18),m,G,.9);for(const h of[-.44,-.15,.15,.44])B.add('rust',cyl(.318,.035,18),m.clone().multiply(mat(0,h,0)),G,2)};
  for(let i=0;i<8+L;i++){const s=spot(8.6,17.2,.9);if(!s)continue;const[a,q]=s;if(r()<.5){const z=.7+r()*.45;crate(a,q,z);if(r()<.45)crate(a+.01,q,z*.7,z);solid(a,q,z*.72,z)}else{barrel(a,q);if(r()<.6)barrel(a+.72/q,q,0);solid(a+.36/q,q,.62,.95)}}
  for(let i=0;i<5;i++){const s=spot(8,16,.7);if(s)barrel(...s,true)}
  // rubble and planks underfoot
  for(let i=0;i<60;i++){const a=r()*6.283,q=7.2+r()*11.5,s=.05+r()*r()*.3,o=new T.IcosahedronGeometry(s,0);B.add('floor',o,at(a,q,s*.3,r()*3,r(),r(),1,.6,1),G,.8)}
  for(let i=0;i<9;i++){const s=spot(8,17,.3);if(s)B.add('wood',box(.16+r()*.1,.035,1.4+r()),at(...s,.03+r()*.02,r()*3,(r()-.5)*.02),G,.7)}
  // cables and chains hang out of the dark
  for(let i=0;i<11;i++){const a=r()*6.283,q=3+r()*13,len=2+r()*4.6,p=[pol(a,q,GAP-.5),pol(a+.01,q,GAP-len*.5),pol(a+(r()-.5)*.05,q,GAP-len)];if(L===N-1&&q<8)continue;B.add('rust',tube(p,.018+r()*.02,5,8),null,G,2)}
  const deco=DECO[L];deco({g,B,M,r,spot,solid,clear,G,at,mat,box,cyl,tube,pol,obs,la,ha});
  // the fuse box beside the ladder
  const bx=new T.Group();{const a=la+1.75/LR,p=pol(a,18.35);bx.position.set(p.x,1.3,p.z);bx.rotation.y=a+Math.PI;const C=new Bag();C.add('paint',box(.72,.95,.24),mat(0,0,-.05),G,1.1);C.add('metal',box(.62,.5,.03),mat(0,.16,.075),G,1.6);C.add('rust',cyl(.045,2.6,8),mat(.18,1.7,-.06),G,1);C.add('rust',box(.30,.24,.04),mat(0,-.27,.08),G,2);C.out(M,bx);g.add(bx);solid(a,18.5,.5,2)}
  B.out(M,g);root.add(g);levels.push({g,obs,la,ha,bx,i:L})}
 return{root,levels}}
// what makes each ledge its own place
const DECO=[
 // the bottom: puddles, an old mattress, scratch marks counting the days
 c=>{const wm=c.M.water;for(let i=0;i<8;i++){const a=i*.8+.4,q=8+i%4*2.6,m=new T.Mesh(new T.CircleGeometry(1.1+c.r()*1.3,26).rotateX(-Math.PI/2),wm);m.scale.z=.6+c.r()*.5;c.pol(a,q,.034,m.position);m.receiveShadow=true;c.g.add(m)}
  const a=c.la-2.3;c.B.add('paint',c.box(.95,.18,1.9),c.at(a,17.2,.1,.3),c.G,.6);c.solid(a,17.2,.9,.3)},
 // pump hall: two huge tanks and the pipework between them
 c=>{for(const a of[c.la+1.5,c.la+3.5]){c.B.add('paint',c.cyl(1.55,4.6,30),c.at(a,14.9,2.3),c.G,.35);for(const h of[.1,1.5,3,4.55])c.B.add('rust',new T.TorusGeometry(1.57,.05,6,36).rotateX(Math.PI/2),c.at(a,14.9,h),c.G,1);c.B.add('rust',new T.SphereGeometry(1.55,26,8,0,6.3,0,1.57),c.at(a,14.9,4.6,0,0,0,1,.35,1),c.G,.35);c.solid(a,14.9,1.75);c.B.add('rust',c.tube([c.pol(a,13.4,1),c.pol(a+.02,12.4,1.05),c.pol(a+.09,11.3,2.5),c.pol(a+.1,11.2,c.B?10:10)],.16,10,20),null,c.G,.7)}
  for(let i=0;i<3;i++){const a=c.la+2.1+i*.28;c.B.add('metal',c.box(.9,1.1,1.5),c.at(a,10.2,.55,1.57),c.G,.7);c.B.add('rust',c.cyl(.42,.7,18),c.at(a,10.2,1.25,0,1.57),c.G,.9);c.solid(a,10.2,.85,1.5)}},
 // the store: rows of lockers and sheeted shapes that look like people
 c=>{for(const[a0,q,n]of[[c.la+1.2,15,7],[c.la+2.4,10.4,6],[c.la+3.7,15.2,7]])for(let i=0;i<n;i++){const a=a0+i*.56/q;if(!c.clear(a,q,.2)&&i%n)continue;c.B.add('paint',c.box(.54,2.05,.5),c.at(a,q,1.02,0,(c.r()-.5)*.03),c.G,.55);c.B.add('metal',c.box(.46,1.85,.02),c.at(a,q-.26,1.05,(c.r()<.25?.5:0)),c.G,.5);c.solid(a,q,.42,2.1)}
  const sh=c.M.cloth;for(let i=0;i<6;i++){const s=c.spot(8.5,16.5,.8);if(!s)continue;const h=1.5+c.r()*.5,g=new T.CylinderGeometry(.13,.44,h,26,14);const p=g.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k)/h+.5,a=Math.atan2(p.getX(k),p.getZ(k)),sh2=y>.72&&y<.9?1.5:1,w=1+.13*(1-y)*Math.sin(a*7+i)+.07*Math.sin(a*13);p.setX(k,p.getX(k)*w*sh2);p.setZ(k,p.getZ(k)*w*(sh2>1?1.05:1))}g.computeVertexNormals();const m=new T.Mesh(g,sh);c.pol(s[0],s[1],h/2,m.position);m.rotation.y=c.r()*6;m.castShadow=m.receiveShadow=true;const hd=new T.Mesh(new T.SphereGeometry(.15,18,12),sh);hd.scale.y=1.2;hd.position.y=h/2+.03;hd.castShadow=true;m.add(hd);c.g.add(m);c.solid(s[0],s[1],.5,1.8)}},
 // the nest: ribs of something huge, and bundles hanging from threads
 c=>{for(let i=0;i<9;i++){const a=c.la+1.1+i*.42;for(const s of[0]){const p=[c.pol(a,17.6,-.2),c.pol(a,16.9,2.2),c.pol(a,14.6,4.4),c.pol(a+.02,11.4,5.3),c.pol(a+.03,9.4,4.5)];c.B.add('bone',c.tube(p,.13,8,22),null,c.G,.5);c.solid(a,17.3,.35)}}
  for(let i=0;i<14;i++){const a=c.r()*6.283,q=7.5+c.r()*9,y=2.3+c.r()*3.6,s=.28+c.r()*.22;if(c.pol(a,q).distanceTo(c.pol(c.la,LR))<2.5)continue;c.B.add('bone',new T.SphereGeometry(s,12,10),c.at(a,q,y,0,0,0,1,2.5,1),c.G,.9);c.B.add('bone',c.tube([c.pol(a,q,y+s*2.2),c.pol(a,q,GAP-.5)],.014,5,3),null,c.G,1);for(let k=0;k<5;k++){const b=c.r()*6.283;c.B.add('bone',c.tube([c.pol(a,q,y+s*(2-k*.8)).add(V(Math.sin(b)*s*.6,0,Math.cos(b)*s*.6)),c.pol(a,q,y+1.6).add(V(Math.sin(b)*1.3,.9,Math.cos(b)*1.3)),c.pol(a,q,GAP-.6).add(V(Math.sin(b)*2.2,0,Math.cos(b)*2.2))],.006,4,6),null,c.G,1)}}
  for(let i=0;i<26;i++){const a=c.r()*6.283,q=7.5+c.r()*10,l=.25+c.r()*.5;c.B.add('bone',c.cyl(.022,l,7,.03),c.at(a,q,.04,c.r()*3,1.57),c.G,1);if(i%4===0)c.B.add('bone',new T.SphereGeometry(.12,12,9),c.at(a+.05,q,.1,0,.4,0,1,1,1.25),c.G,1)}},
 // the top: lamp deck, closed in by a great iron door overhead
 c=>{for(let i=0;i<12;i++){const a=i/12*6.283;c.B.add('metal',c.box(.5,.5,14.6),c.at(a,13.2,GAP-1.1),c.G,.5)}for(let i=0;i<4;i++){const s=c.spot(13,17,1);if(s){c.B.add('metal',c.box(1.1,1.3,.7),c.at(...s,.65),c.G,.7);c.solid(...s,.75,1.3)}}}];
// one ladder: two rails and rungs, built from y=0 to y=h
export const RUNG=.30;
export function ladder(M,h){const g=new T.Group(),B=new Bag(),G=(x,y)=>{const k=.55+.5*noise(x*3,y*1.7,2);return[k,k*.96,k*.9]};for(const s of[-1,1]){B.add('rust',box(.055,h,.075),mat(s*.27,h/2,0),G,1.1);B.add('rust',cyl(.026,1.15,8),mat(s*.27,h+.5,0),G,1.1)}for(let y=.3;y<h;y+=RUNG)B.add('rust',cyl(.0175,.54,8),mat(0,y,0,0,0,Math.PI/2),G,3);B.out(M,g);return g}
