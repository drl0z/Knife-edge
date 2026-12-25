import {head} from './head.js';
{
const $=i=>document.getElementById(i),{clamp,lerp,sm,H,X,wid}=W,calm=matchMedia('(prefers-reduced-motion:reduce)').matches?.35:1;
const cv=$('cv'),R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});R.autoClear=false;
const scene=new THREE.Scene(),bs=new THREE.Scene(),cam=new THREE.PerspectiveCamera(75,1,.35,16000),bcam=new THREE.PerspectiveCamera(75,1,.04,6);
const bike=W.makeBike();bike.rotation.order='YXZ';bs.add(bike);
const sun=new THREE.DirectionalLight(0xffd9ae,4.2);sun.position.copy(W.SUN).multiplyScalar(10);bs.add(sun,sun.target,new THREE.HemisphereLight(0x9ab8e8,0x4a3a2c,1.1));
{const e=new THREE.Scene(),m=new THREE.Mesh(new THREE.SphereGeometry(50,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{s:{value:W.SUN}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform vec3 s;void main(){vec3 n=normalize(v);vec3 c=n.y>0.?mix(vec3(.75,.85,1.),vec3(.12,.27,.6),sqrt(n.y)):mix(vec3(.5,.45,.4),vec3(.12,.10,.09),sqrt(-n.y));c+=vec3(9.,7.,4.5)*pow(max(dot(n,s),0.),90.);gl_FragColor=vec4(c,1.);}'}));e.add(m);const g=new THREE.PMREMGenerator(R);bs.environment=g.fromScene(e,.03).texture}
// final pass: speed blur, grade, vignette
const PU={t:{value:null},b:{value:0},v:{value:0},f:{value:0},s:{value:new THREE.Vector3()},r:{value:0},w:{value:0},a:{value:1}};
const post=new THREE.Scene(),pc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
post.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:PU,depthTest:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`precision highp float;varying vec2 u;uniform sampler2D t;uniform float b,v,f,r,w,a;uniform vec3 s;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+r)*43758.5453);}
 void main(){vec2 q=u-vec2(.5,.52);float e=dot(q,q);vec3 c=vec3(0.);float k=b*smoothstep(.02,.4,e);
 if(k>.0008){float j=h(u)-.5;for(int i=0;i<7;i++){c+=min(texture2D(t,u-q*k*(float(i)+j)/7.).rgb,vec3(6.));}c/=7.;}else c=min(texture2D(t,u).rgb,vec3(6.));
 vec2 g=(u-s.xy)*vec2(a,1.);c+=vec3(1.,.72,.42)*s.z*(.20*exp(-dot(g,g)*3.)+.25*exp(-dot(g,g)*26.));
 c*=.88;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12-.85*w);c*=1.-(.75+v)*e*1.15;
 c=pow(max(c,0.),vec3(1./2.2));c+=(h(u+.37)-.5)*.014;c=mix(c,vec3(.02,.02,.03),f);gl_FragColor=vec4(c,1.);}`})));
let rt,pr=Math.min(devicePixelRatio||1,1.6),VW=1,VH=1;
function size(){const w=innerWidth,h=innerHeight;VW=w;VH=h;R.setPixelRatio(pr);R.setSize(w,h,false);rt?.dispose();rt=new THREE.WebGLRenderTarget(Math.round(w*pr),Math.round(h*pr),{type:THREE.HalfFloatType,samples:4});PU.t.value=rt.texture;PU.a.value=w/h}
addEventListener('resize',size);
// dust and stones
const DN=260,dp=new Float32Array(DN*3),dc=new Float32Array(DN*4),dz=new Float32Array(DN),ds=[...Array(DN)].map(()=>({l:0}));let di=0;
const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));dg.setAttribute('c',new THREE.BufferAttribute(dc,4));dg.setAttribute('z',new THREE.BufferAttribute(dz,1));
const dust=new THREE.Points(dg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:800}},vertexShader:'attribute vec4 c;attribute float z;varying vec4 q;uniform float k;void main(){q=c;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(z*k/max(.3,-m.z),260.);q.a*=smoothstep(.4,1.4,-m.z);}',fragmentShader:'precision mediump float;varying vec4 q;void main(){float d=length(gl_PointCoord-.5)*2.;float s=q.a>1.?step(d,.85):smoothstep(1.,.1,d);gl_FragColor=vec4(q.rgb,min(q.a,1.)*s);}'}));dust.frustumCulled=false;dust.renderOrder=6;scene.add(dust);
function puff(x,y,z,n,stone,vx=0,vz=0){for(let i=0;i<n;i++){const p=ds[di],j=di;di=(di+1)%DN;Object.assign(p,{l:1,x:x+(Math.random()-.5)*.5,y:y+.05,z:z+(Math.random()-.5)*.6,vx:vx*(.5+Math.random())+(Math.random()-.5)*1.6,vy:stone?1+Math.random()*2:.4+Math.random()*.9,vz:vz*(.5+Math.random())+(Math.random()-.5)*1.6,st:stone,s:stone?.035+Math.random()*.08:.25+Math.random()*.4,k:stone?.35:.9+Math.random()*.7})}}
function dustStep(dt){ds.forEach((p,i)=>{if(p.l>0){p.l-=dt*p.k;p.vy-=(p.st?9.8:.25)*dt;if(!p.st){p.vx*=1-dt*1.5;p.vz*=1-dt*1.5}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}const a=p.l>0;dp[i*3]=a?p.x:0;dp[i*3+1]=a?p.y:-999;dp[i*3+2]=a?p.z:0;dz[i]=a?p.s*(p.st?1:2.2-p.l*1.4):0;const c=p.st?[.16,.14,.13]:[.66,.57,.46];dc.set([...c,a?(p.st?2:p.l*.34):0],i*4)});for(const k in dg.attributes)dg.attributes[k].needsUpdate=true}
// ---------- sound, all synthesised
const S={on:true,
 init(){if(this.c){this.c.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.c=new C();c.resume();this.m=c.createGain();this.m.gain.value=this.on?.9:0;const k=c.createDynamicsCompressor();this.m.connect(k);k.connect(c.destination);
  const b=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.b=b;
  const lay=(ty,f,q,rate=1)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=rate;const l=c.createBiquadFilter();l.type=ty;l.frequency.value=f;l.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(l);l.connect(g);g.connect(this.m);s.start(0,Math.random()*2);return{l,g}};
  this.w1=lay('bandpass',500,.6);this.w2=lay('bandpass',1400,2.2,.7);this.ty=lay('lowpass',240,.8,.6);this.gr=lay('bandpass',2600,.7);this.bk=lay('bandpass',3300,14)},
 hit(v,f=120,l=.3,n=.5){const c=this.c;if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.3,t+l);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g);g.connect(this.m);o.start(t);o.stop(t+l);if(n)this.noise(v*n,700,l*.8)},
 noise(v,f,l,ty='lowpass',at=0){const c=this.c;if(!c)return;const t=c.currentTime+at,s=c.createBufferSource(),k=c.createBiquadFilter(),g=c.createGain();s.buffer=this.b;k.type=ty;k.frequency.value=f;k.Q.value=1.4;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+l*.3);g.gain.exponentialRampToValueAtTime(.0008,t+l);s.connect(k);k.connect(g);g.connect(this.m);s.start(t,Math.random()*2);s.stop(t+l)},
 set(p,v){p&&this.c&&p.setTargetAtTime(v,this.c.currentTime,.06)},
 frame(g,dt){if(!this.c)return;const play=mode=='ride',v=play?g.v:3,q=g.slow,hush=lerp(.12,1,q);
  this.set(this.w1.g.gain,(.05+Math.pow(v/26,1.6)*.75)*hush);this.set(this.w1.l.frequency,(260+v*38)*lerp(.4,1,q));this.set(this.w2.g.gain,(.015+Math.pow(v/28,2)*.18)*hush);
  this.set(this.ty.g.gain,play&&g.gnd?Math.min(1.1,v*.045*(.8+W.loose(g.d))):0);this.set(this.ty.l.frequency,130+v*14);this.set(this.gr.g.gain,play&&g.gnd?v*.006*(.4+W.loose(g.d)*1.3):0);this.set(this.bk.g.gain,play&&g.gnd&&g.in.brake>.3&&v>4?.12*g.in.brake:0);
  if(!play)return;this.hb=(this.hb||0)-dt;if(this.hb<0){this.hb=60/g.bpm;const k=.1+.75*sm(105,175,g.bpm)+(q<.8?.5:0);this.hit(k,62,.16,0);setTimeout(()=>this.hit(k*.7,50,.18,0),150)}
  this.br=(this.br||0)-dt;if(this.br<0){this.br=60/lerp(20,46,g.pump);const k=.02+.10*g.pump;this.noise(k,900,this.br*.42,'bandpass');this.noise(k*1.3,560,this.br*.5,'bandpass',this.br*.48)}}};
const buzz=p=>{try{navigator.vibrate?.(p)}catch{}};
// ---------- ride
let mode='load',ctl='touch',G,best=null;try{best=+localStorage.getItem('ridge-best')||null}catch{}
const inp={steer:0,tuck:0,brake:0,hop:false,keys:{},tk:{},drag:null};
const fresh=(d,v,o={})=>Object.assign({d,x:X(d),y:H(d),v,vy:0,yaw:W.yaw(d),rel:0,slide:0,gnd:true,air:0,lean:0,steerV:0,comp:.03,cv:0,spin:0,hy:H(d),hv:0,pit:0,cp:0,shake:0,slow:1,T:0,pump:.1,bpm:95,falls:0,top:0,ma:0,fall:null,saw:{},in:{steer:0,tuck:0,brake:0},wind:0,fade:1,teeter:0},o);
G=fresh(4,0);
const near=(d)=>{let c=W.cps[0];for(const q of W.cps)if(q<=d)c=q;return c};
const NOTE=[[60,'The shoulder','Settle in'],[285,'The knife','One metre wide'],[628,'Blind crests','You won’t see the landing'],[905,'The balcony','Cliff to your left'],[975,'Ledge','5 metres straight down'],[1062,'Loose scree','Dodge the boulders'],[1238,'Plank bridge','Keep it straight'],[1345,'The crumbling edge','Drop to your right'],[1580,'The gap','Do not brake'],[1672,'White-out','Follow the poles'],[1915,'Point of no return','22 metres. Straight on'],[2150,'The spine','Flat out'],[2440,'Second knife','Tired arms now'],[2590,'Run it out','']];
const deck=d=>d>W.BR[0]-.4&&d<W.BR[1]+.4;
function ground(x,d,t){const u=x-X(d);if(deck(d)){if(Math.abs(u)<1.1)return H(d)+W.sway(d,t,d)[1]*.6;return H(d)-60}
 const w=wid(d),a=Math.abs(u)-w,k=u<0?W.kL(d):W.kR(d);let y=H(d);if(d>W.GAP[0]+.25&&d<W.GAP[1]-.25)return y-50;
 if(a<=0)return y;if(k<0)return k>-1.3?y+Math.max(-7,k*.55*a*a/(a+1.2)):y-.32*Math.min(a,1.1)-Math.max(0,a-1.1)*3;return y+Math.min(.35,a*k*.35)}
function die(g,why){if(g.fall)return;g.falls++;const s=Math.sin(g.yaw+g.rel),c=Math.cos(g.yaw+g.rel);g.fall={why,t:0,x:cam.position.x,y:cam.position.y,z:cam.position.z,vx:g.v*s*.8+g.slide*2,vy:Math.max(g.vy,why=='rock'?3:.5),vz:-g.v*c*.8,rx:0,rz:0,w:(Math.random()<.5?-1:1),hit:0};S.hit(.9,160,.35,1);S.noise(.5,1500,.5,'bandpass');buzz([90,40,160]);say(why=='rock'?'Over the bars':why=='gap'?'Came up short':'Over the edge','')}
function step(g,dt){ // one physics slice
 const I=g.in,d=g.d,w=wid(d),u=g.x-X(d),k=W.kap(d),loose=W.loose(d),v=g.v;
 const lag=lerp(9,4.6,g.pump);g.steerV+=(I.steer-g.steerV)*(1-Math.exp(-dt*lag));
 const narrow=1-sm(.6,1.9,w),as=(ctl=='cam'?.028:.012)+.085*narrow;
 const want=g.steerV*lerp(.5,.3,narrow)-clamp(u*as,-.16,.16);
 g.yaw+=(W.yaw(d+v*.12)-g.yaw)*(1-Math.exp(-dt*(g.gnd?9:2.5)));g.rel+=(want-g.rel)*(1-Math.exp(-dt*(g.gnd?5.5:1.6)*(1-.3*loose)));
 g.wind=Math.sin(g.T*.7)*Math.sin(g.T*.31+2)*(1-g.pump*.0)*.5;
 const out=-k*v*v*(.2+.09*loose)+g.wind*narrow*.5;
 const a=Math.abs(u)-w,side=u<0?W.kL(d):W.kR(d);let pull=0;if(g.gnd&&a>0&&side<0&&!deck(d))pull=Math.sign(u)*(side<-1.3?1.1+a*2.4:Math.min(1.2,a*.35));
 g.slide+=((g.gnd?out+pull:g.slide)-g.slide)*(1-Math.exp(-dt*5));
 const an=g.yaw+g.rel,dx=v*Math.sin(an)+g.slide,dd=v*Math.cos(an);
 const nd=d+dd*dt;let nx=g.x+dx*dt;
 if(side>0&&Math.abs(nx-X(nd))>wid(nd)+.15&&(nx-X(nd))*u>0){nx=X(nd)+Math.sign(u)*(wid(nd)+.15);g.v-=5*dt;g.shake=Math.max(g.shake,.5);if(Math.random()<.2)puff(nx,g.y,-nd,1,true)}
 const slope=(H(d-.6)-H(d+.6))/1.2;
 if(g.gnd){let ac=9.81*clamp(slope,-.6,.62)*.92-lerp(.0076,.0045,I.tuck)*v*v-.25-loose*.25-I.brake*7*(1-.35*loose)-(a>0&&side<0?1.6:0);if(v<15)ac+=3.4*(1-I.brake)*(1-v/18);g.v=Math.max(I.brake>.3?3.2:4.5,v+ac*dt)}else g.v=v-.0025*v*v*dt;
 const gy=ground(nx,nd,g.T);
 if(g.gnd){const vb=g.vy-9.81*dt;if(g.hop){g.hop=false;g.vy=Math.max(0,g.vy)*.4+Math.max(g.vy,-2)*.6+4.3;g.gnd=false;g.air=0;g.y+=.03;S.noise(.25,900,.2)}
  else if(gy<g.y+vb*dt-.012){g.gnd=false;g.air=0;g.vy=vb;g.y+=vb*dt}else{const nv=(gy-g.y)/dt;g.vy=Math.min(nv,g.vy+60*dt);if(nv<g.vy)g.vy=nv;g.vy=clamp(g.vy,-30,8);g.y=gy}}
 else{g.air+=dt;g.vy-=9.81*dt;g.y+=g.vy*dt;g.hop=false;
  if(g.y<=gy){const gv=(gy-ground(nx,nd-.4,g.T))/.4*dd,im=Math.max(0,gv-g.vy)*Math.cos(Math.atan(slope));g.ma=Math.max(g.ma,g.air);g.y=gy;g.gnd=true;g.vy=gv;
   if(im>1.2){const q=clamp(im/14,0,1);g.cv-=im*.32;g.hv-=im*.42;g.shake=Math.max(g.shake,q*1.6);g.v*=1-.12*q;g.pump=Math.min(1,g.pump+q*.16);S.hit(.35+q*.9,110-40*q,.18+q*.35,.9);if(q>.3)S.noise(q*.5,300,.6);buzz(Math.round(30+q*150));puff(nx,gy,-nd-.5,Math.round(4+q*26),false,0,-g.v*.4);puff(nx,gy,-nd-.5,Math.round(q*12),true,0,-g.v*.5);g.imp=q;if(g.air>1.2){say(g.air.toFixed(1)+' s in the air','')}}}}
 g.d=nd;g.x=nx;const uu=nx-X(nd),aa=Math.abs(uu)-wid(nd),kk=uu<0?W.kL(nd):W.kR(nd);
 g.teeter=g.gnd&&kk<-1.3&&aa>-.12&&!deck(nd)?clamp((aa+.12)/1.1,0,1):Math.max(0,g.teeter-dt*2);
 if(g.teeter>.02&&Math.random()<dt*50){puff(nx+Math.sign(uu)*.3,g.y,-nd,2,true,Math.sign(uu)*2.5,-v*.5);if(Math.random()<.3)S.noise(.16,1900,.22,'bandpass')}
 if(g.y<H(nd)-3.2&&!(nd>1989&&nd<2010))die(g,nd>W.GAP[0]&&nd<W.GAP[1]+3?'gap':'edge');else if(aa>1.15&&kk<=-1.3&&g.y<H(nd)+.6&&!deck(nd))die(g,'edge');else if(aa>7&&kk<0)die(g,'edge');
 for(const r of W.rocks)if(Math.abs(r[0]-nd)<r[2]+.15&&Math.abs(uu-r[1])<r[2]*.75+.12&&g.y-H(nd)<r[2]*.75)die(g,'rock');
 // body: suspension, eyes, fatigue
 g.spin+=v*dt/.35;const rough=(.35+loose)*Math.min(1,v/16);const bump=g.gnd?W.n2(nd*2.3,3)*rough*.10+W.n2(nd*.8,8)*rough*.10:0;
 g.cv+=((-.03-(g.gnd?.02:-.05)+bump*.5-g.comp)*260-g.cv*17)*dt;g.comp=clamp(g.comp+g.cv*dt,-.17,.05);
 g.hv+=((g.y-g.hy)*150-(g.hv-g.vy)*19)*dt;g.hy+=g.hv*dt;if(g.hy>g.y+.2)g.hy=g.y+.2,g.hv=Math.min(g.hv,g.vy);if(g.hy<g.y-.42){g.hy=g.y-.42;g.hv=Math.max(g.hv,g.vy)}
 g.shake=Math.max(0,g.shake-dt*2.4);const load=.013*(v/16)*(.5+loose)+I.brake*.02+(slope>.35?.008:0);g.pump=clamp(g.pump+(g.gnd?load:-.01)*dt-(slope<.2&&v<13?.02*dt:0)-.006*dt+nd/2700*.004*dt,.05,1);
 const fear=clamp(g.teeter*50+narrow*24+(g.air>.5?30:0)+v*1.3+g.pump*42+(nd>1925&&nd<2060?26:0),0,115);g.bpm+=(82+fear-g.bpm)*dt*.9;g.top=Math.max(g.top,g.v);
}
{const c=new Float32Array(3100);for(let i=2;i<3098;i++)c[i]=(W.yaw(i+1)-W.yaw(i-1))/2;W.kap=d=>c[clamp(Math.round(d),0,3090)]}
function readInput(dt){let s=0;const k=inp.keys;if(k.l)s-=1;if(k.r)s+=1;let t=k.u?1:0,b=k.d?1:0;
 if(ctl=='cam'&&head.on){s+=head.steer;t=Math.max(t,head.tuck);b=Math.max(b,head.brake);if(head.hop){inp.hop=true;head.hop=false}}
 if(inp.drag)s+=clamp(inp.drag.v,-1,1);t=Math.max(t,inp.tk.tuck?1:0);b=Math.max(b,inp.tk.brake?1:0);
 inp.steer+=(clamp(s,-1,1)-inp.steer)*(1-Math.exp(-dt*(k.l||k.r?7:22)));return{steer:inp.steer,tuck:t*(1-b),brake:b}}
let sayT=0;function say(a,b,l=2.3){$('cap').innerHTML='';const h=document.createElement('b'),p=document.createElement('span');h.textContent=a;p.textContent=b;$('cap').append(h,p);$('cap').className='on';sayT=l}
const e3=new THREE.Euler(0,0,0,'YXZ'),v3=new THREE.Vector3();
function ride(dt){const g=G;g.in=readInput(dt);if(inp.hop){inp.hop=false;if(g.gnd&&!g.fall)g.hop=true}
 // slow motion while a big drop hangs
 let tgt=1;if(!g.fall){if(g.d>1989&&!g.gnd&&g.d<2120)tgt=g.air<.12?1:.30+.7*sm(-14,-24,g.vy);else if(!g.gnd&&g.air>.25&&g.d>1600&&g.d<1650)tgt=.45;else if(!g.gnd&&g.air>.3&&g.d>995&&g.d<1040)tgt=.6}else tgt=g.fall.t<.7?.35:.8;
 g.slow+=(tgt-g.slow)*(1-Math.exp(-dt*9));const sd=dt*g.slow;
 if(!g.fall){let n=Math.ceil(sd/.0085);for(let i=0;i<n&&!g.fall;i++)step(g,sd/n);g.T+=dt;
  if(g.gnd&&g.v>7&&Math.random()<dt*g.v*(.5+W.loose(g.d))*1.1)puff(g.x+(Math.random()-.5)*.3,g.y,-g.d-1.3,1,false,(Math.random()-.5)*1.5,-g.v*.55);
  for(const n of NOTE)if(g.d>n[0]&&g.d<n[0]+25&&!g.saw[n[0]]){g.saw[n[0]]=1;say(n[1],n[2])}
  if(g.d>W.FIN&&mode=='ride')finish()}
 else{const f=g.fall;f.t+=sd;f.vy-=9.81*sd;f.x+=f.vx*sd;f.y+=f.vy*sd;f.z+=f.vz*sd;f.rx-=sd*(1.7+f.hit*.6);f.rz+=sd*f.w*(1.1+f.hit*.5);const h=W.height(f.x,-f.z)+.55;if(f.y<h){f.y=h;if(f.vy<-3){S.hit(.8,90,.3,1);buzz(80);puff(f.x,h-.4,f.z-2,14,false);puff(f.x,h-.4,f.z-2,8,true);g.shake=1.4;f.hit++}f.vy=Math.abs(f.vy)*.3;f.vx*=.7;f.vz*=.7}
  g.shake=Math.max(0,g.shake-dt*2);const end=f.why=='rock'?1.5:2.7;g.fade=clamp((f.t-end)/.35,0,1);
  if(f.t>end+.4){const c=near(g.d-(f.why=='gap'?20:6)),n=fresh(c,9,{T:g.T+dt,falls:g.falls,top:g.top,ma:g.ma,pump:Math.min(.6,g.pump),saw:g.saw,bpm:150,fade:1});G=n}}
 if(!g.fall)g.fade=Math.max(0,g.fade-dt*2)}
function view(dt,now){const g=G,t=now/1000;
 const pitch=Math.atan((H(g.d+.75)-H(g.d-.45))/1.2);
 const ap=g.gnd?pitch:clamp(Math.atan2(g.vy,Math.max(6,g.v))*.75,-.75,.3);g.pit+=(ap-g.pit)*(1-Math.exp(-dt*(g.gnd?16:3.2)));
 const lk=Math.max(g.pit-.2,Math.atan((H(g.d+16)-H(g.d+1))/15));const cpT=g.gnd?lerp(g.pit,lk,.55)*.86:g.pit*.9-(g.air>.35?.14:0);g.cp+=(cpT-g.cp)*(1-Math.exp(-dt*6));
 const ln=g.steerV*.26+W.kap(g.d)*g.v*g.v*.022;g.lean+=(clamp(ln,-.5,.5)-g.lean)*(1-Math.exp(-dt*8));
 const an=g.yaw+g.rel*.9,j=calm*(.0035*g.v/16*(g.gnd?.6+W.loose(g.d)*1.3:.12)+g.pump*.0035*(g.gnd?1:.4)+g.shake*.028+g.teeter*.009),q=(k,f)=>W.n2(t*f+k*31,k*7);
 const vf=VW>VH?lerp(70,84,sm(6,25,g.v)):lerp(88,100,sm(6,25,g.v));cam.fov+=(vf-cam.fov)*(1-Math.exp(-dt*3));cam.aspect=VW/VH;
 // bike in world space
 bike.position.set(g.x,g.y,-g.d);bike.rotation.set(g.pit,-an,-g.lean);bike.userData.set(-g.steerV*.34-g.rel*.25+q(5,14)*j*2.2,-g.comp-.03+.0,g.spin);
 if(g.fall){const f=g.fall;cam.position.set(f.x,f.y,f.z);e3.set(g.cp+f.rx,-an+f.rz*.35,-g.lean+f.rz);cam.quaternion.setFromEuler(e3);bike.position.set(f.x+f.w*-(.2+f.t*1.1),f.y-1.35-f.t*.9,f.z-f.t*2.2);bike.rotation.set(-f.t*1.4,f.t*f.w,f.t*2.1*f.w)}
 else{const crouch=.16*g.in.tuck-.08*g.in.brake;g.cr=(g.cr||0)+(crouch-(g.cr||0))*(1-Math.exp(-dt*7));
  v3.set(0,1.43-g.cr,.30-g.cr*.5+(g.gnd?0:-.03)).applyEuler(e3.set(g.pit*.92,-an,-g.lean*.75));cam.position.set(g.x+v3.x+q(1,9)*j,g.hy+v3.y+q(2,11)*j*1.3,-g.d+v3.z);
  const lo=W.yaw(g.d+7+g.v*.5)-an;g.lk=(g.lk||0)+(clamp(lo,-.5,.5)*.5-(g.lk||0))*(1-Math.exp(-dt*4));e3.set(g.cp-.05+q(3,12)*j,-an-g.lk+q(4,8)*j,-g.lean*.62+q(6,10)*j);cam.quaternion.setFromEuler(e3)}
 const s=W.U.uB.value;s.set(g.x+Math.sin(an)*.5,g.y,-g.d-.5,g.fall?0:1);
 W.U.uMist.value+=(W.mist(g.d)*.03-W.U.uMist.value)*(1-Math.exp(-dt*1.5));
 sun.intensity=4.4*lerp(.3,1,W.visAt(clamp(g.d,-50,2850),g.x-X(g.d)))*(1-W.mist(g.d)*.55)}
function menuView(dt,now){const t=now/1000,d=352+Math.sin(t*.07)*18;cam.fov=VW>VH?58:74;cam.aspect=VW/VH;cam.position.set(X(d)+.5+Math.sin(t*.11)*.6,H(d)+2.5+Math.sin(t*.17)*.2,-d);e3.set(-.13,-W.yaw(d+26)-.1+Math.sin(t*.09)*.05,Math.sin(t*.13)*.012);cam.quaternion.setFromEuler(e3);W.U.uB.value.w=0;W.U.uMist.value=0;G.d=d}
const ac=document.createElement('canvas');let sk=0;
function draw(now,dt){cam.updateProjectionMatrix();cam.updateMatrixWorld();dust.material.uniforms.k.value=VH*pr/(2*Math.tan(cam.fov*Math.PI/360));W.update(cam,now/1000,mode=='ride'||mode=='pause'||mode=='done'||mode=='cal'?G.d:352,dt);
 v3.copy(W.SUN).multiplyScalar(100).add(cam.position).project(cam);const inF=v3.z<1&&Math.abs(v3.x)<1.5&&Math.abs(v3.y)<1.5;PU.s.value.set(v3.x*.5+.5,v3.y*.5+.5,PU.s.value.z+((inF?1-Math.min(1,W.U.uMist.value*45):0)-PU.s.value.z)*Math.min(1,dt*5));
 R.setRenderTarget(rt);R.clear();R.render(scene,cam);if(mode!='menu'&&mode!='load'){R.clearDepth();bcam.fov=cam.fov;bcam.aspect=cam.aspect;bcam.position.copy(cam.position);bcam.quaternion.copy(cam.quaternion);bcam.updateProjectionMatrix();R.render(bs,bcam)}
 const g=G,rd=mode=='ride';PU.b.value=rd?calm*(.16*sm(9,27,g.v)*g.slow+.05*g.shake):0;PU.v.value=rd?.35*sm(120,185,g.bpm)*(1+.25*Math.sin(now/1000*g.bpm/9.55)):.1;PU.f.value=rd?g.fade:0;PU.w.value=rd?(1-g.slow)*.55:0;PU.r.value=calm<1?0:now%977/50;
 R.setRenderTarget(null);R.render(post,pc)}
let last=0,ft=16,fc=0;
function loop(now){requestAnimationFrame(loop);if(window.__hold)return;frame(now)}
function frame(now){const raw=now-last,dt=clamp(raw/1000,.001,.05);last=now;
 if(raw<250){ft+=(raw-ft)*.04;if(++fc>90){if(ft>24&&pr>.7){pr=Math.max(.7,pr*.86);size();fc=0}else if(ft<15.2&&pr<Math.min(devicePixelRatio,1.6)&&fc>600){pr=Math.min(1.6,devicePixelRatio,pr*1.1);size();fc=300}}}
 head.tick(now);
 if(mode=='menu')menuView(dt,now);else if(mode=='ride'){ride(dt);view(dt,now)}else if(mode=='done'){G.in={steer:0,tuck:0,brake:.6};if(G.d<2790){step(G,dt);view(dt,now)}}else if(mode=='cal'){view(dt,now);if(head.base){show('count');let n=3;const c=()=>{if(mode!='count')return;$('num').textContent=n||'Drop in';S.hit(n?.25:.5,n?440:660,.15,0);if(n--)setTimeout(c,750);else{setMode('ride');}};mode='count';c()}else $('bar').style.width=head.cal*100+'%'}else if(mode=='count')view(dt,now);
 dustStep(mode=='ride'?dt*G.slow:dt);if(mode!='pause'||fc%6==0)draw(now,dt);S.frame(G,dt);hud(dt);if(head.on&&(mode=='cal'||fc%3==0))face()}
function hud(dt){if(sayT>0&&(sayT-=dt)<=0)$('cap').className='';if(mode!='ride')return;const g=G;$('kmh').textContent=Math.round(g.v*3.6);$('bpm').textContent=Math.round(g.bpm);$('tm').textContent=clock(g.T);$('pg').style.height=clamp(g.d/W.FIN*100,0,100)+'%';$('dr').textContent=Math.max(0,Math.round(H(g.d)-H(W.FIN)))+' m';$('pump').style.width=Math.round(g.pump*100)+'%';
 $('lost').hidden=!(ctl=='cam'&&head.on&&head.lost>.6)}
const clock=t=>(t/60|0)+':'+(t%60).toFixed(1).padStart(4,'0');
function face(){const c=$('face'),x=c.getContext('2d'),v=$('vid'),w=c.width,h=c.height;x.save();x.translate(w,0);x.scale(-1,1);const a=Math.max(w/v.videoWidth,h/v.videoHeight),ox=(w-v.videoWidth*a)/2,oy=(h-v.videoHeight*a)/2;x.drawImage(v,ox,oy,v.videoWidth*a,v.videoHeight*a);if(head.seen&&head.raw){const P=k=>[ox+k.x*v.videoWidth*a,oy+k.y*v.videoHeight*a],A=P(head.raw.R),B=P(head.raw.L),ex=B[0]-A[0],ey=B[1]-A[1];x.strokeStyle='#ff4a2e';x.lineWidth=4;x.lineCap='round';x.beginPath();x.moveTo(A[0]-ex,A[1]-ey);x.lineTo(B[0]+ex,B[1]+ey);x.stroke()}x.restore()}
function show(id){for(const s of document.querySelectorAll('.scr'))s.hidden=s.id!=id}
function setMode(m){mode=m;document.body.dataset.m=m;show({menu:'menu',cal:'cal',pause:'pause',done:'done'}[m]||'');$('faceb').hidden=!head.on||m=='menu';$('rec').hidden=!head.on;$('pads').hidden=!(m=='ride'&&ctl=='touch');$('hud').hidden=!(m=='ride'||m=='pause')}
function begin(){S.init();G=fresh(4,0);G.fade=0;inp.drag=null;inp.keys={};document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape').catch(()=>{})).catch(()=>{});lock();
 if(ctl=='cam'){head.recal();setMode('cal')}else{setMode('ride');say('Drag to steer','Buttons to tuck, brake and hop',3)}}
let wl;async function lock(){try{wl=await navigator.wakeLock?.request('screen')}catch{}}
function finish(){const g=G;setMode('done');S.hit(.5,520,.5,0);const nb=!best||g.T<best;if(nb){best=g.T;try{localStorage.setItem('ridge-best',best)}catch{}}$('ft').textContent=clock(g.T);$('fb').textContent=nb?'Your best run so far':'Best '+clock(best);$('fs').textContent=Math.round(g.top*3.6)+' km/h';$('fa').textContent=g.ma.toFixed(1)+' s';$('fc').textContent=g.falls}
$('gocam').onclick=async()=>{S.init();const b=$('gocam'),n=t=>{$('note').textContent=t};b.disabled=true;try{n('Waiting for the camera');await head.start($('vid'),n);ctl='cam';n('');begin()}catch(e){console.warn(e);n(e.name=='NotAllowedError'?'The camera is blocked. Allow it for this site in your browser settings, then tap again. If you opened this inside another app, use Safari or Chrome instead.':e.name=='NotFoundError'?'No front camera found. Touch steering works the same trail.':'Head tracking couldn’t load. Check your connection and try again, or steer by touch.')}b.disabled=false};
$('gotouch').onclick=()=>{ctl='touch';head.stop();begin()};
$('skip').onclick=()=>{ctl='touch';head.stop();begin()};
$('pz').onclick=()=>pause();const pause=()=>{if(mode=='ride')setMode('pause')};
$('res').onclick=()=>{S.init();setMode('ride')};$('rec').onclick=()=>{if(head.on){ctl='cam';head.recal();setMode('cal')}};$('again').onclick=$('rst').onclick=begin;$('quit').onclick=$('home').onclick=()=>{head.stop();ctl='touch';setMode('menu')};
$('snd').onclick=()=>{S.on=!S.on;if(S.m)S.m.gain.value=S.on?.9:0;$('snd').textContent=S.on?'Sound on':'Sound off'};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();S.c?.suspend()}});
// touch and keys
cv.addEventListener('pointerdown',e=>{if(mode!='ride')return;inp.drag={id:e.pointerId,x:e.clientX,v:0};try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{const q=inp.drag;if(q&&q.id==e.pointerId){const r=Math.min(VW,VH)*.2;q.v=(e.clientX-q.x)/r;if(Math.abs(q.v)>1)q.x=e.clientX-Math.sign(q.v)*r}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(inp.drag?.id==e.pointerId)inp.drag=null});
for(const b of document.querySelectorAll('[data-k]')){const k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();b.classList.add('dn');if(k=='hop')inp.hop=true;else inp.tk[k]=1};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{b.classList.remove('dn');inp.tk[k]=0}}
addEventListener('contextmenu',e=>e.preventDefault());
const KM={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',ArrowUp:'u',w:'u',W:'u',ArrowDown:'d',s:'d',S:'d'};
addEventListener('keydown',e=>{if(e.key=='Escape')return pause();if(mode!='ride')return;if(KM[e.key]){inp.keys[KM[e.key]]=1;e.preventDefault()}if(e.key==' '){inp.hop=true;e.preventDefault()}});addEventListener('keyup',e=>{if(KM[e.key])inp.keys[KM[e.key]]=0});
window.__g={get G(){return G},set G(v){G=v},inp,step,ride,view,draw,frame,fresh,setMode,head,scene,R,get mode(){return mode},setCtl:c=>ctl=c,W,get pr(){return pr},set pr(v){pr=v;size()}};
size();
try{await W.build(scene,p=>{$('ld').style.width=p*100+'%'});R.compile(scene,cam);setMode('menu');if(best)$('bst').textContent='Your best: '+clock(best);requestAnimationFrame(loop)}catch(e){console.error(e);$('ldt').textContent='The 3D scene couldn’t start on this browser.'}
}
