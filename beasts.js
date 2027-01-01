// The things in the well. One walking system carries all of them: feet are planted on real surfaces and bodies hang between them.
import * as T from 'three';
import {Rig,skin} from './rig.js';
import {R0,R1,GAP,pol} from './world.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),R=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),E=new T.Euler(),eq=(q,x,y=0,z=0)=>q.setFromEuler(E.set(x,y,z,'YXZ')),UP=V(0,1,0);
const a_=V(),b_=V(),c_=V(),d_=V(),e1=V(),e2=V(),n_=V(),q_=new T.Quaternion(),q2=new T.Quaternion(),m4=new T.Matrix4(),RE=R0+.25,RW=19.0;
// one line runs from the pit wall, over the edge, across the floor and up the shaft wall; s is how far along it you are
function surf(a,s,y0,rw,p){const sn=Math.sin(a),cs=Math.cos(a);e1.set(cs,0,-sn);if(s>rw){p.set(sn*rw,y0+s-rw,cs*rw);n_.set(-sn,0,-cs);e2.set(0,1,0)}else if(s<RE){p.set(sn*(RE-.1),y0-(RE-s),cs*(RE-.1));n_.set(-sn,0,-cs);e2.set(0,1,0)}else{p.set(sn*s,y0,cs*s);n_.set(0,1,0);e2.set(sn,0,cs)}return p}
const KIND={
 skitter:{fs:1,h:.46,pb:-.30,pitch:1.30,chest:-.22,neck:-.55,feet:[[.50,.66],[-.50,.66],[.44,-.50],[-.44,-.50]],pole:[[.7,1,-.3],[-.7,1,-.3],[.9,1,.35],[-.9,1,.35]],step:.34,lift:.20,creep:1.5,rush:4.4,flee:8,reach:1.15,eye:[1.5,1.35,.9],size:1.0,cry:['shriek0','shriek1','shriek2'],foot:'skit',mid:.5},
 howler:{fs:1.55,h:.86,pb:-.34,pitch:.86,chest:.10,neck:-.45,feet:[[.52,.60],[-.52,.60],[.34,-.30],[-.34,-.30]],pole:[[.5,.3,-1],[-.5,.3,-1],[.5,.3,1],[-.5,.3,1]],step:.55,lift:.22,creep:1.0,rush:5.6,flee:4,reach:1.5,eye:[0,0,0],size:1.12,cry:['roar'],foot:'step',mid:1.1},
 stander:{fs:1.1,h:1.35,pb:0,pitch:.10,chest:.14,neck:-.10,feet:[null,null,[.14,0],[-.14,0]],pole:[[.6,-.1,-1],[-.6,-.1,-1],[.15,0,1],[-.15,0,1]],step:.38,lift:.10,creep:1.35,rush:2.3,flee:7,reach:1.05,eye:[0,0,0],size:1.0,cry:['groan'],foot:null,mid:1.9}};
export class Beast{
 constructor(kind,A,H){const K=this.K=KIND[kind];this.kind=kind;this.H=H;this.r=new Rig(A,skin({bump:kind==='howler'?1.1:.85,m:{roughness:kind==='howler'?.42:.5}}),K.fs);this.m=this.r.mesh;this.m.scale.setScalar(K.size);this.m.visible=false;H.scene.add(this.m);this.st='gone';this.a=0;this.s=10;this.hx=0;this.hy=-1;this.v=0;this.lit=0;this.t=0;this.w=3;this.seed=R(0,99);this.qm=new T.Quaternion();this.feet=K.feet.map((f,i)=>({a:0,s:0,p:V(),f:V(),t:V(),k:1,on:!!f}));this.hit=V();this.fr=0;this.rw=RW;this.y0=0;this.lg=-1;this.cry=0;this.hd=V();this.ladder=false;this.vy=0;this.dr=0;this.foot=0;this.calm=0}
 put(a,s,L){this.a=a;this.s=s;this.y0=L*GAP;this.L=L;this.rw=RW;this.ladder=false;this.m.visible=true;this.lit=0;this.fr=0;this.t=0;this.dr=0;surf(a,s,this.y0,this.rw,this.m.position);this.frame(1);for(let i=0;i<4;i++)if(this.feet[i].on)this.plant(i,0)}
 go(st){this.st=st;this.t=0}
 gone(w){this.st='gone';this.w=w;this.m.visible=false;this.lit=0;this.fr=0}
 frame(k){surf(this.a,this.s,this.y0,this.rw,a_);b_.copy(e1).multiplyScalar(this.hx).addScaledVector(e2,this.hy);if(b_.lengthSq()<1e-5)b_.copy(e2);b_.normalize();c_.crossVectors(n_,b_);q_.setFromRotationMatrix(m4.makeBasis(c_,n_,b_));this.m.quaternion.slerp(q_,k)}
 want(i,lead){const f=this.K.feet[i],z=this.K.size;surf(this.a,this.s,this.y0,this.rw,a_);b_.copy(e1).multiplyScalar(this.hx).addScaledVector(e2,this.hy).normalize();c_.crossVectors(n_,b_);d_.copy(c_).multiplyScalar(f[0]*z).addScaledVector(b_,f[1]*z+this.v*lead);const r=this.s>this.rw?this.rw:this.s<RE?RE:this.s;return[this.a+d_.dot(e1)/r,this.s+d_.dot(e2)]}
 plant(i,lead){const f=this.feet[i],[a,s]=this.want(i,lead);f.a=a;f.s=s;surf(a,s,this.y0,this.rw,f.p);f.f.copy(f.p);f.t.copy(f.p);f.k=1}
 // heading for a point on the ledge, going round the hole and the clutter
 steer(x,z,sp,dt,tight){const px=Math.sin(this.a)*this.s,pz=Math.cos(this.a)*this.s;if(this.s>this.rw||this.s<RE){this.hx*=.9;this.hy=this.s>this.rw?-1:1;this.move(sp,dt);return 9}
  let dx=x-px,dz=z-pz;const d=Math.hypot(dx,dz)||1,tt=cl(-(px*dx+pz*dz)/(d*d),0,1),cx=px+dx*tt,cz=pz+dz*tt;if(Math.hypot(cx,cz)<R0+1.3&&tt>0&&tt<1){const g=wrap(Math.atan2(x,z)-this.a)>0?1:-1;dx=Math.cos(this.a)*g*3+px*(8.6-this.s)*.12;dz=-Math.sin(this.a)*g*3+pz*(8.6-this.s)*.12}
  let l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;for(const o of this.H.obs){const ox=px-o.x,oz=pz-o.z,q=Math.hypot(ox,oz)||1,m=o.r+(this.kind==='howler'?.95:.6)-q;if(m>0&&d>1){const s=dx*ox+dz*oz;dx+=ox/q*(.5+m*2);dz+=oz/q*(.5+m*2);if(s<0){const g=(dx*-oz+dz*ox)>0?1:-1;dx+=-oz/q*g*.9;dz+=ox/q*g*.9}}}
  l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const hx=dx*Math.cos(this.a)-dz*Math.sin(this.a),hy=dx*Math.sin(this.a)+dz*Math.cos(this.a),k=1-Math.exp(-dt*(tight||7));this.hx+=(hx-this.hx)*k;this.hy+=(hy-this.hy)*k;this.move(sp,dt);this.s=cl(this.s,RE+.5,18.2);return d}
 move(sp,dt){this.v+=(sp-this.v)*(1-Math.exp(-dt*6));const l=Math.hypot(this.hx,this.hy)||1,r=this.s>this.rw?this.rw:this.s<RE?RE:this.s;this.a+=this.hx/l*this.v*dt/r;this.s+=this.hy/l*this.v*dt}
 mid(o){return o.copy(UP).applyQuaternion(this.m.quaternion).multiplyScalar(this.K.mid).add(this.m.position)}
 dist(){const h=this.H.head;this.mid(c_);return Math.hypot(c_.x-h.x,c_.z-h.z)+Math.max(0,Math.abs(c_.y-h.y)-1.6)}
 say(n,v=1,r=1){this.H.snd(n,this.mid(V()),v,r)}
 update(dt){const H=this.H,K=this.K,h=H.head;this.t+=dt;this.seed+=dt;if(this.st==='gone'){if((this.w-=dt)<0&&!this.held&&H.may(this))this.enter();return}
  const D=this.dist(),L=H.beam(this.mid(a_),this.kind==='stander'?.5:.35);this.lit=L?Math.min(6,this.lit+dt*L):Math.max(0,this.lit-dt*(this.kind==='stander'?.8:1.6));this['ai_'+this.kind](dt,D,L,h);if(this.st==='gone')return;
  if(D<K.reach&&!H.busy&&!/freak|flee|fall|enter|climb/.test(this.st)&&!(this.kind==='stander'&&L)){H.caught(this);return}
  this.walk(dt,D)}
 enter(){const H=this.H;let a;const pa=Math.atan2(H.head.x,H.head.z);for(let i=0;i<12;i++){a=pa+(Math.random()<.5?-1:1)*R(.9,2.9);if(H.obs.every(o=>Math.hypot(o.x-Math.sin(a)*13,o.z-Math.cos(a)*13)>o.r+.6))break}
  if(this.kind==='skitter'){const up=Math.random()<.4;this.put(a,up?RW+R(4,7):RE-R(2.5,5),H.L);this.hx=0;this.hy=up?-1:1;this.v=1.5;this.go('enter');if(Math.random()<.6)this.say('creak',.5,1.3)}
  else{this.put(a,13+R(-2,3),H.L);this.hx=0;this.hy=-1;this.go('roam')}}
 freak(snd){this.go('freak');this.fr=1;this.v=0;this.say(snd||'freak',1.25,R(.92,1.12));this.H.freaked(this)}
 // runs on all fours, can't bear the light
 ai_skitter(dt,D,L,h){const H=this.H,K=this.K,f=H.fear;
  if(this.ladder){if(this.st==='fall'){this.fr=1;this.vy+=9*dt;this.dr+=this.vy*dt;if(this.dr>22)this.gone(R(9,14));return}if(this.st==='freak'){if(this.t>.55){this.go('fall');this.vy=0;this.say('shriek0',1.2,.9)}return}this.hx=Math.sin(this.seed*3)*.12;this.hy=1;this.move(1.12*f,dt);if(this.lit>.22)this.freak();else if(this.m.position.y>h.y-1.75&&!H.busy)H.caught(this);return}
  if(this.st==='enter'){this.steer(h.x,h.z,2.1*f,dt);if(this.s>RE+.4&&this.s<this.rw-.3){this.go('creep')}if(this.lit>.18)this.freak();return}
  if(this.st==='freak'){this.v*=.9;this.hx+=R(-3,3)*dt*6;this.hy+=R(-3,3)*dt*6;const l=Math.hypot(this.hx,this.hy)||1;this.hx/=l;this.hy/=l;this.move(1.3,dt);this.s=this.s>RE&&this.s<this.rw?cl(this.s,RE+.6,18.2):this.s;if(this.t>.55&&!L&&this.t<1.1&&D<9){this.go('rush');this.say('shriek2',1)}else if(this.t>1.7){this.go('flee');this.up=this.s>13}return}
  if(this.st==='flee'){const out=this.s>this.rw+.2||this.s<RE-.2;if(out){this.hx*=.9;this.hy=this.s>this.rw?1:-1;this.move(K.flee,dt);if(this.s>this.rw+8||this.s<RE-9)this.gone(R(5,11)/f)}else{this.hx=this.hx*.95+Math.sin(this.seed*11)*.15;this.hy+=((this.up?1:-1)-this.hy)*dt*7;this.move(K.flee,dt);for(const o of H.obs){const px=Math.sin(this.a)*this.s,pz=Math.cos(this.a)*this.s;if(Math.hypot(px-o.x,pz-o.z)<o.r+.5)this.hx+=(wrap(this.a-Math.atan2(o.x,o.z))>0?1:-1)*dt*26}}return}
  if(this.lit>.18){this.freak();return}
  if(this.st==='creep'){const stare=Math.sin(this.seed*.9)>.55&&D>4;const d=this.steer(h.x,h.z,stare?0:K.creep*f,dt);if(D<5.2&&!stare||this.t>14){this.go('rush');this.say(K.cry[Math.random()*3|0],.9)}}else if(this.st==='rush'){this.steer(h.x,h.z,K.rush*f,dt,10);if(this.t>7)this.go('creep')}else this.go('creep')}
 // stone still in the light, walking whenever it is dark
 ai_stander(dt,D,L,h){const H=this.H,f=H.fear;this.fr+=((this.st==='freak'?1:0)-this.fr)*Math.min(1,dt*9);
  if(this.st==='freak'){this.v=0;if(this.t>1.5){this.go('flee');this.say('groan',1,.7)}return}
  if(this.st==='flee'){const px=Math.sin(this.a)*this.s,pz=Math.cos(this.a)*this.s;this.steer(px*2-h.x,pz*2-h.z,this.K.flee,dt,12);if(this.t>1.6||D>13)this.gone(R(7,13)/f);return}
  if(L){this.v*=.6;if(this.calm>1.2&&D<4.5)H.snd('sting',this.mid(V()),.5,1.2);this.calm=0;if(this.lit>4.2)this.freak('shriek2');return}this.calm+=dt;
  if(this.calm>.22)this.steer(h.x,h.z,(D<5?this.K.rush:this.K.creep)*f,dt);else this.v=0;if(D<3.2&&(this.cry-=dt)<0){this.cry=5;this.say('breath',.9)}}
 // blind; hunts the light itself
 ai_howler(dt,D,L,h){const H=this.H,f=H.fear,K=this.K;if((this.cry-=dt)<0&&!/freak|rush/.test(this.st)){this.cry=R(3.6,6);this.say('clicks',1)}this.fr+=((this.st==='freak'?1:0)-this.fr)*Math.min(1,dt*9);
  if(this.st==='freak'){this.v*=.8;if(this.t>1.0){this.go('rush');this.hit.copy(h);this.say('roar',1.2)}return}
  if(this.st==='rush'){if(H.on)this.hit.copy(h);const d=this.steer(this.hit.x,this.hit.z,K.rush*f,dt,9);if(d<1.3&&!H.on||this.t>9){this.go('sniff')}return}
  if(this.st==='sniff'){this.v*=.9;if(this.lit>.3)this.freak('roar');if(this.t>3.2){this.go('roam');this.gx=null}return}
  if(this.lit>.32){this.freak('roar');return}
  const hear=!H.on&&H.speed>1.5&&D<4.5,see=H.on&&D<6.5;if(hear||see){this.gx=h.x;this.gz=h.z}
  if(this.gx==null||this.steer(this.gx,this.gz,K.creep*f*(see||hear?1.5:1),dt,4)<1.4){const a=this.a+R(-1.4,1.4),q=R(8.5,16);this.gx=Math.sin(a)*q;this.gz=Math.cos(a)*q}}
 walk(dt,D){const K=this.K,r=this.r,m=this.m,z=K.size,H=this.H,t=this.seed,fr=this.fr*(H.soft?.6:1),J=()=>(Math.random()-.5)*2;surf(this.a,this.s,this.y0,this.rw,a_);if(this.dr)a_.y-=this.dr;m.position.lerp(a_,this.dr?1:1-Math.exp(-dt*26));this.frame(1-Math.exp(-dt*(this.st==='flee'?14:9)));if(fr>.4&&this.st==='freak'){m.position.x+=J()*.05;m.position.z+=J()*.05}m.updateMatrixWorld();
  // plant feet, one diagonal pair at a time
  const fast=cl(this.v/4,0,1),dur=.20-.11*fast,still=this.kind==='stander'&&this.lit>0&&!/flee|freak/.test(this.st);let busy=-1;this.feet.forEach((f,i)=>{if(f.on&&f.k<1)busy=i});
  for(let i=0;i<4;i++){const f=this.feet[i];if(!f.on)continue;if(f.k<1){f.k=Math.min(1,f.k+dt/dur);const k=f.k*f.k*(3-2*f.k);surf(f.a,f.s,this.y0,this.rw,b_);d_.copy(n_);f.p.lerpVectors(f.f,b_,k).addScaledVector(d_,Math.sin(Math.PI*f.k)*K.lift*z);if(f.k>=1&&K.foot&&this.st!=='freak')H.snd(K.foot+(Math.random()*3|0),f.p,this.kind==='howler'?.75:.33,R(.85,1.2))}
   else if(!still&&!this.dr){const[a,s]=this.want(i,dur*1.1);surf(a,s,this.y0,this.rw,b_);const pair=busy<0||(busy===0||busy===3)===(i===0||i===3);if(pair&&b_.distanceTo(f.p)>K.step*z*(.55+.6*fast)||b_.distanceTo(f.p)>1.5*z){f.f.copy(f.p);f.a=a;f.s=s;f.k=.001;if(busy<0)busy=i}}}
  const moving=this.v>.15?1:0,bob=Math.sin(t*(7+this.v*3))*.02*moving+Math.sin(t*1.7)*.012;r.P.set(Math.sin(t*(3.5+this.v*1.5))*.03*moving,K.h+bob,K.pb);
  eq(r.qp,K.pitch+fr*J()*.35,fr*J()*.5,Math.sin(t*(3.5+this.v*1.5))*.10*moving+fr*J()*.5);eq(r.qc,K.chest+Math.sin(t*1.7)*.03+fr*(-.6+J()*.5),Math.sin(t*(3.5+this.v*1.5)+1)*.12*moving+fr*J()*.6,fr*J()*.5);eq(r.qn,K.neck+fr*J()*.7,fr*J()*.9,fr*J()*.7);eq(r.qh,fr*J()*.8-.3*fr,fr*J()*1.2,fr*J()*1.0);
  // the head finds you
  a_.copy(H.head);m.worldToLocal(a_);r.b[3]&&a_.sub(r.b[3].position);a_.y+=this.kind==='stander'?0:.05;a_.normalize();if(a_.z<.1){a_.z=.1;a_.normalize()}b_.crossVectors(UP,a_).normalize();c_.crossVectors(a_,b_);r.lq.setFromRotationMatrix(m4.makeBasis(b_,c_,a_));const tilt=this.kind==='skitter'?Math.sin(t*.63)*.5+(Math.sin(t*2.1)>.93?J()*.5:0):this.kind==='stander'?.16+Math.sin(t*.2)*.12:Math.sin(t*1.3)*.5;r.lq.multiply(q2.setFromAxisAngle(d_.set(0,0,1),tilt));if(this.kind==='howler')r.lq.multiply(eq(q2,Math.sin(t*2.3)*.15,Math.sin(t*.9)*.6*(this.st==='rush'?0:1)));r.look=(1-fr)*(this.st==='flee'?.2:this.kind==='howler'&&this.st!=='rush'?.55:.95);
  const quiver=this.kind==='stander'&&this.lit>0?cl(this.lit/4.2,0,1):0;if(quiver){const q=quiver*quiver*.20;r.lq.multiply(eq(q2,J()*q,J()*q*1.5,J()*q))}
  const open=this.st==='freak'?.55+.35*Math.abs(Math.sin(t*23)):this.st==='rush'?.45+.1*Math.sin(t*17):quiver*.55+(D<4?.18:.02)+.03*Math.sin(t*2);r.jaw+=(open*(this.kind==='stander'?1.0:1)-r.jaw)*Math.min(1,dt*14);
  for(let i=0;i<4;i++){const T_=r.t[i],f=this.feet[i],p=K.pole[i];T_.pole.set(...p);if(f.on){T_.p.copy(f.p);if(this.dr)T_.p.y-=this.dr;m.worldToLocal(T_.p);T_.p.y+=i<2?.05:.07;T_.d||=V();T_.u||=V();if(i<2){T_.d.set(p[0]*.25,-.12,1);T_.u.set(0,1,.12)}else{T_.d.set(p[0]*.25,-.3,1);T_.u.set(0,1,.3)}}
   else{const s=i?-1:1,near=cl((5.5-D)/3,0,1)*(this.st==='flee'?0:1);T_.p.set(s*(.50+.03*Math.sin(t*1.1+i)),.80+.02*Math.sin(t*1.7),.06+.12*Math.sin(t*3+i*3)*moving);if(near>0){a_.copy(H.head);a_.y-=.25;m.worldToLocal(a_);a_.x+=s*.17;T_.p.lerp(a_,near*.85)}if(near>.02)T_.d=null;else{T_.d=(T_.d||V()).set(s*.10,-1,.12);T_.u=(T_.u||V()).set(s,.1,-.2)}r.curl=.25+.5*near*(.5+.5*Math.sin(t*3))}
   if(fr>.05){const k=fr*(i<2?.62:.30);T_.p.x+=J()*k;T_.p.y+=Math.abs(J())*k*(i<2?1.5:.5);T_.p.z+=J()*k;eq(T_.flop,J()*fr,J()*fr,J()*fr)}else T_.flop.identity()}
  r.curl=this.K.foot==='skit'?.12+fr*Math.abs(J()):r.curl;r.solve();const e=K.eye,g=this.st==='freak'?1.6:.55+.45*Math.sin(t*.8)**2+(this.lit>0?.8:0),bl=Math.sin(t*.77+Math.sin(t*1.9)*2)>.985?0:1;r.shine(e[0]*g*bl,e[1]*g*bl,e[2]*g*bl)}
 // thrown right up against your eyes
 face(dt,cam,soft){const r=this.r,m=this.m,J=()=>(Math.random()-.5)*2;this.fr=0;cam.getWorldDirection(b_);b_.y*=.75;b_.normalize();q_.setFromRotationMatrix(m4.makeBasis(c_.crossVectors(UP,d_.copy(b_).negate()).normalize(),UP,d_));m.quaternion.copy(q_);m.scale.setScalar(this.K.size);r.P.copy(r.J.pel);eq(r.qp,.15);eq(r.qc,.25,J()*.06,J()*.06);eq(r.qn,.1,J()*.1,J()*.1);eq(r.qh,-.25+J()*.10,J()*.16,J()*.22);r.look=0;r.jaw=.75+J()*.12;for(let i=0;i<4;i++){const t=r.t[i],s=i%2?-1:1;t.flop.identity();if(i<2){const w=this.kind==='howler'?.66:this.kind==='stander'?.46:.42;t.d=(t.d||V()).set(-s*.28,.55,.78).normalize();t.u=(t.u||V()).set(s*.1,.8,-.6);t.pole.set(s,-.8,-.3);t.p.copy(r.J.hea).add(a_.set(s*(w+J()*.03),-.34+J()*.03,.20))}else{t.d=null;t.pole.set(0,0,1);t.p.copy(r.J.ank);t.p.x*=s}}r.curl=.35+J()*.15;r.solve();a_.copy(r.b[3].position).add(c_.set(0,.03,.12)).multiplyScalar(this.K.size).applyQuaternion(m.quaternion);m.position.copy(cam.getWorldPosition(c_)).addScaledVector(b_,.62).sub(a_);m.position.x+=J()*.012;m.position.y+=J()*.012;r.shine(2,1.8,1.3)}}
// ------------------------------------------------------------ the one in the middle
export class Warden{
 constructor(A,H){this.H=H;this.r=new Rig(A,skin({scale:5.5,bump:1.3,m:{roughness:.42}}),1.7);this.m=this.r.mesh;this.Z=7.6;this.m.scale.setScalar(this.Z);this.m.visible=false;H.scene.add(this.m);this.st='off';this.a=0;this.y=-20;this.t=0;this.hp=3;this.burn=0;this.fr=0;this.hands=[V(),V()];this.hk=[1,1];this.hf=[V(),V()];this.ht=[V(),V()];this.seed=0;this.head=V();this.threat=0}
 start(L){this.y0=L*GAP;this.hp=3;this.st='wait';this.t=0;this.w=3.5;this.m.visible=false}
 stop(){this.st='off';this.m.visible=false}
 rise(){const h=this.H.head,pa=Math.atan2(h.x,h.z);this.a=pa+(this.hp===3?0:(Math.random()<.5?-1:1)*R(.5,1.15));this.st='rise';this.t=0;this.y=-17;this.burn=0;this.threat=0;this.m.visible=true;this.H.snd('bigroar',V(0,this.y0-5,0),1.6);this.H.shake(.5);for(let i=0;i<2;i++){this.grip(i);this.hands[i].copy(this.ht[i]);this.hands[i].y-=9;this.hf[i].copy(this.hands[i]);this.hk[i]=-.6-i*.35}}
 grip(i){const s=i?-1:1;pol(this.a+s*.62,R0+.35,this.y0+.14,this.ht[i])}
 update(dt){const H=this.H,r=this.r,m=this.m,J=()=>(Math.random()-.5)*2;if(this.st==='off')return;this.t+=dt;this.seed+=dt;const t=this.seed;if(this.st==='wait'){if(this.t>this.w&&!H.busy)this.rise();return}
  const ty=this.st==='rise'||this.st==='stare'?-11.9:this.st==='sink'||this.st==='fall'?-26:-11.2;this.y+=(ty-this.y)*(1-Math.exp(-dt*(this.st==='fall'?1.1:this.st==='sink'?1.6:1.7)));if(this.st==='fall')this.y-=dt*this.t*5;
  const lamp=H.lampOn?H.lampHit(this.head):0;this.fr+=((lamp||this.st==='freak'||this.st==='fall'?1:0)-this.fr)*Math.min(1,dt*6);
  if(this.st==='rise'&&this.t>2.6){this.st='stare';this.t=0}
  else if(this.st==='stare'){if(lamp){this.burn+=dt*lamp;this.threat=Math.max(0,this.threat-dt*1.5);if((this.cry=(this.cry||0)-dt)<0){this.cry=2.4;H.snd('bigpain',this.head,1.5,R(.9,1.1));H.shake(.35)}}else this.threat+=dt*H.fear;if(this.burn>2.3){this.st='freak';this.t=0;this.hp--;H.snd('bigpain',this.head,1.8,.8);H.snd('freak',this.head,1,.5);H.shake(1)}else if(this.threat>(H.soft?15:11)&&!H.busy){this.threat=0;H.snd('slam',H.head,1.4);H.caught(this)}}
  else if(this.st==='freak'&&this.t>1.5){this.t=0;if(this.hp<=0){this.st='fall';H.snd('bigroar',this.head,1.8,.7);H.wardenDown()}else{this.st='sink';H.toast(this.hp===2?'It felt that. It will come back.':'One more.')}}
  else if(this.st==='sink'&&this.t>3.2){this.st='wait';this.t=0;this.w=R(2,4);m.visible=false}else if(this.st==='fall'&&this.t>6){this.stop();return}
  const fr=this.fr*(H.soft?.6:1),z=this.Z,ar=.9+.35*Math.sin(t*.3);pol(this.a,ar,this.y0+this.y,m.position);m.position.x+=fr*J()*.10;m.position.z+=fr*J()*.10;m.rotation.set(0,this.a+Math.sin(t*.37)*.10,0);m.updateMatrixWorld();
  const lean=cl(this.threat/11,0,1);r.P.copy(r.J.pel);eq(r.qp,.10+lean*.16,0,Math.sin(t*.5)*.05);eq(r.qc,.08+lean*.12+fr*(-.35+J()*.14),Math.sin(t*.41)*.10+fr*J()*.18,Math.sin(t*.33)*.07+fr*J()*.14);eq(r.qn,.05+fr*J()*.35,fr*J()*.4,fr*J()*.3);eq(r.qh,fr*(J()*.35-.35),fr*J()*.7,fr*J()*.55);
  a_.copy(H.head);m.worldToLocal(a_).sub(r.b[3].position).normalize();if(a_.z<.2){a_.z=.2;a_.normalize()}b_.crossVectors(UP,a_).normalize();c_.crossVectors(a_,b_);r.lq.setFromRotationMatrix(m4.makeBasis(b_,c_,a_)).multiply(q2.setFromAxisAngle(d_.set(0,0,1),Math.sin(t*.53)*.28));r.look=(1-fr)*.95;r.jaw+=((fr>.3?.62+.15*Math.sin(t*19):.10+lean*.45+.06*Math.sin(t*1.3))-r.jaw)*Math.min(1,dt*8);
  for(let i=0;i<2;i++){const s=i?-1:1,T_=r.t[i];if(this.st==='fall'||this.st==='sink'){this.hands[i].lerp(a_.copy(m.position).add(b_.set(s*5,z*1.7+ (this.st==='fall'?5:0),0).applyAxisAngle(UP,this.a)),1-Math.exp(-dt*(this.t>i*.5?3:0)))}
   else if(this.hk[i]<1){const k0=this.hk[i];this.hk[i]=Math.min(1,k0+dt*1.25);const k=cl(this.hk[i],0,1),e=k*k*(3-2*k);this.hands[i].lerpVectors(this.hf[i],this.ht[i],e);this.hands[i].y+=Math.sin(Math.PI*e)*2.3;if(this.hk[i]>=1){H.snd('slam',this.ht[i],1);H.dust(this.ht[i]);H.shake(.45)}}
   else if(this.st==='stare'&&Math.random()<dt*.10){this.hf[i].copy(this.hands[i]);this.grip(i);pol(this.a+s*R(.45,.8),R0+R(.3,1.1),this.y0+.14,this.ht[i]);this.hk[i]=0}
   T_.p.copy(this.hands[i]);if(fr>.1&&this.st!=='fall'){T_.p.x+=J()*fr*.35;T_.p.y+=Math.abs(J())*fr*.5;T_.p.z+=J()*fr*.35}m.worldToLocal(T_.p);T_.p.y+=.05;T_.pole.set(s*.6,1,-.35);T_.d||=V();T_.u||=V();a_.set(s*.25,-.28,1);T_.d.copy(a_);T_.u.set(0,1,.25);const L=r.t[i+2];L.p.set(s*.1,.3,0);L.pole.set(0,0,1);eq(T_.flop,fr*J()*.3,0,fr*J()*.3)}
  r.curl=.5+.25*Math.sin(t*1.9)+fr*J()*.3;r.solve();m.localToWorld(this.head.copy(r.b[3].position).add(a_.set(0,.10,.12)));const g=(fr>.2?2.4:.9+.3*Math.sin(t*1.4))*(Math.sin(t*.7)>.97?0:1);r.shine(1.5*g,.42*g,.06*g)}}
export const nearA=(a,b)=>Math.abs(wrap(a-b));
