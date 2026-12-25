// The mountain: track layout, height field, meshes and shaders. World axes: x right, y up, z = -d (d = metres down the course).
const W = {};
{
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const smoother=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10)};
let seed=7; const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const P=new Float32Array(65536); for(let i=0;i<65536;i++)P[i]=rnd()*2-1;
function n2(x,y){const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);
  const a=(i&255)|((j&255)<<8),b=((i+1)&255)|((j&255)<<8),c=(i&255)|(((j+1)&255)<<8),e=((i+1)&255)|(((j+1)&255)<<8);
  return lerp(lerp(P[a],P[b],f),lerp(P[c],P[e],f),g)}
const ridged=(x,y)=>{let s=0,a=.5;for(let k=0;k<3;k++){s+=a*(1-Math.abs(n2(x,y)));x=x*2.03+17;y=y*2.03+5;a*=.5}return s/.875};

const LEN=2900, FIN=2700;
// d, slope, half-width, left side, right side (negative = drop steepness, positive = rock wall), mist, looseness
const K=[
[-60,.04,3.4,-.5,-.5,0,.2],[28,.05,3.2,-.5,-.5,0,.2],[48,.3,2.5,-.6,-.6,0,.3],[250,.24,2.3,-.8,-.7,0,.3],
[305,.15,.58,-5,-4.4,0,.15],[545,.17,.58,-4.4,-5,0,.15],[590,.22,2.3,-1.4,-1.4,0,.2],
[680,.25,2.2,-1.5,-1.8,0,.2],[870,.3,2,-2,-2,0,.3],[915,.24,1.7,-3.5,2.4,0,.3],[975,.12,1.8,-3.5,1.5,0,.2],
[1006,.4,3,-1.6,-1,0,.7],[1050,.44,3.9,-.7,-.7,0,1],[1205,.4,3.6,-.8,-.8,.1,1],[1245,.12,1.5,-2,-2,.2,.3],
[1262,.12,1,-3,-3,.2,0],[1326,.12,1,-3,-3,.2,0],[1350,.25,1.7,2.6,-3.6,.1,.4],[1540,.27,1.55,2.4,-3.8,.3,.5],
[1580,.2,2,-2,-3,.4,.2],[1660,.3,2.1,-2,-2,1,.3],[1800,.27,1.7,-3,-3,1,.3],[1868,.24,1.8,-3,-3,.15,.3],
[1925,.12,2.2,-2.5,-2.5,0,.1],[1988,.05,2.3,-2.5,-2.5,0,.1],[1996,.8,4.2,-2,-2,0,.5],[2075,.75,4,-1.4,-1.4,0,.5],
[2135,.3,2.6,-1.4,-1.6,0,.3],[2400,.3,2,-2.2,-2.2,0,.3],[2455,.16,.7,-5,-5,.05,.1],[2565,.18,.7,-5,-5,.05,.1],
[2605,.25,2.8,-.9,-.9,0,.2],[2670,.08,5,-.4,-.4,0,.1],[2760,.05,5,-.4,-.4,0,.1],[3000,.4,4,-1,-1,0,.1]];
const BEND=[[80,115,20],[190,110,-32],[320,120,8],[445,105,-10],[570,80,20],[692,85,-20],[790,85,33],[880,80,-24],[1052,100,26],[1155,88,-30],
[1338,90,-34],[1432,80,30],[1518,60,-14],[1672,100,30],[1778,112,-60],[2140,110,36],[2256,100,-42],[2362,80,22],[2460,105,-9],[2585,85,18]];
const BUMP=[[150,9,.9],[640,13,2],[690,14,3],[770,15,3.4],[860,13,2.2],[1995-3,0,0],[2190,12,1.6],[2320,14,2.4]];
const STEP=[[1000,5.5,.7],[1612,4,.6],[1990,22,1.1]];   // ledges: where, how far down, over what length
const KICK=[[1000,8,.5],[1612,9,1.1],[1990,12,1.2]];
const BR=[1266,1322], GAP=[1612.6,1621];
const G=.25,N0=60,NN=Math.round((LEN+N0+120)/G);
const Hn=new Float32Array(NN+1),Xn=new Float32Array(NN+1),kk=[];
function key(d){let i=1;while(i<K.length-1&&K[i][0]<d)i++;const a=K[i-1],b=K[i],t=sm(a[0],b[0],d);return a.map((v,j)=>lerp(v,b[j],t))}
for(let c=0;c<7;c++)kk[c]=new Float32Array(NN+1);
{let h=900;for(let i=0;i<=NN;i++){const d=i*G-N0,k=key(d);h-=k[1]*G;let e=0,x=0;
  for(const b of BUMP)if(b[1]){const t=Math.abs(d-b[0])/b[1];if(t<1)e+=b[2]*(.5+.5*Math.cos(Math.PI*t))}
  for(const s of STEP)e-=s[1]*sm(s[0],s[0]+s[2],d);
  for(const s of KICK){const t=(d-(s[0]-s[1]))/s[1];if(t>0)e+=t<1?s[2]*t*t:s[2]*(1-sm(0,1.5,d-s[0]))}
  for(const b of BEND)x+=b[2]*smoother((d-b[0])/b[1]);
  Hn[i]=h+e;Xn[i]=x;for(let c=1;c<7;c++)kk[c][i]=k[c]}}
{const a=Math.round((BR[0]-3+N0)/G),b=Math.round((BR[1]+3+N0)/G),ya=Hn[a],yb=Hn[b];for(let i=a;i<=b;i++){const t=(i-a)/(b-a);Hn[i]=lerp(ya,yb,t)-3*4*t*(1-t)}}
const at=(A,d)=>{let i=(d+N0)/G;i=clamp(i,0,NN-1);const j=i|0;return A[j]+(A[j+1]-A[j])*(i-j)};
const H=d=>at(Hn,d),X=d=>at(Xn,d),wid=d=>at(kk[2],d);
const notch=d=>70*(sm(BR[0]-.6,BR[0]+2.5,d)-sm(BR[1]-2.5,BR[1]+.6,d))+60*(sm(GAP[0],GAP[0]+.6,d)-sm(GAP[1]-.6,GAP[1],d));
function side(a,k){const e=a-.3*(1-Math.exp(-a/.3));
  if(k<0)return k*26*(1-Math.exp(-e/26))-e*e/(e+45);
  const b=Math.max(0,a-22);return k*7*(1-Math.exp(-e/7))-1.5*b*b/(b+14)}
function height(x,d,lo){const u=x-X(d),w=wid(d),a=Math.abs(u)-w;let y=H(d)-notch(d);
  if(a<=0)return y+(lo?0:.04*n2(x*1.3,d*1.3));
  y+=side(a,at(kk[u<0?3:4],d));
  y+=Math.min(a*.3,42)*(ridged(x*.011+3,d*.011)-.62)*1.5+Math.min(a*.32,7)*(ridged(x*.05,d*.05+9)-.6);
  if(!lo)y+=Math.min(a*.35,1.5)*n2(x*.33,d*.33)+Math.min(a*.3,.45)*n2(x*1.1,d*1.1);
  return y}
const SUN=new THREE.Vector3(.60,.40,-.69).normalize();
Object.assign(W,{clamp,lerp,sm,n2,rnd,H,X,wid,height,at,kk,BR,GAP,STEP,LEN,FIN,SUN,
 kL:d=>at(kk[3],d),kR:d=>at(kk[4],d),mist:d=>at(kk[5],d),loose:d=>at(kk[6],d),
 yaw:d=>Math.atan((X(d+.5)-X(d-.5))),
 rocks:[[232,-1.1,.5],[1088,-1.8,.65],[1142,1.7,.7],[1204,-1.8,.65],[1405,.75,.45],[1488,-.75,.45],[1745,.8,.45],[2236,-1.05,.5],[2338,1.15,.42]],
 cps:[4,275,600,850,955,1040,1232,1332,1556,1650,1800,1905,2120,2425,2580]});

// ---------- shaders
const U=W.U={uT:{value:0},uSun:{value:SUN},uN:{value:null},uG:{value:null},uMist:{value:0},uB:{value:new THREE.Vector4(0,0,0,0)}};
const AIR=`
uniform float uT,uMist;uniform vec3 uSun;uniform sampler2D uN;
vec3 skyc(vec3 v){float h=max(v.y,0.),s=max(dot(v,uSun),0.);
 vec3 c=mix(vec3(.60,.72,.88),vec3(.10,.24,.56),pow(h,.52));
 c+=vec3(1.,.62,.32)*(pow(s,7.)*.42*(1.-h)+pow(s,60.)*.5);return c;}
vec3 cloudc(vec3 v){float s=max(dot(normalize(v*vec3(1,.2,1)),uSun),0.);return mix(vec3(.70,.78,.90),vec3(1.25,1.02,.80),pow(s,3.));}
vec3 air(vec3 c,vec3 wp){vec3 q=wp-cameraPosition;float d=length(q);vec3 v=q/d;
 float f=1.-exp(-d*.000115);vec3 hz=skyc(normalize(vec3(v.x,max(v.y,.02),v.z)));
 c=mix(c,hz*.93,f);
 float n=texture2D(uN,wp.xz*.0011+uT*.0012).r;
 c=mix(c,cloudc(v),smoothstep(105.,8.,wp.y-(n-.5)*110.));
 float m=1.-exp(-d*uMist*(.7+.6*texture2D(uN,wp.xz*.01+vec2(uT*.03,wp.y*.01)).r));
 return mix(c,mix(vec3(.66,.72,.80),vec3(1.05,.93,.80),pow(max(dot(v,uSun),0.),4.)),m);}`;
W.AIR=AIR;
const groundV=`attribute vec4 aD;varying vec4 vD;varying vec3 vP,vN;varying float vW;
#ifdef ROCK
attribute vec4 aI;
#else
attribute float aW;
#endif
void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef ROCK
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;vD=vec4(99.,aI.x,.55+.45*clamp(normal.y+.6,0.,1.),0.);vW=0.;
#else
 vD=aD;vW=aW;
#endif
 vP=p.xyz;vN=n;gl_Position=projectionMatrix*viewMatrix*p;}`;
const groundF=`precision highp float;varying vec4 vD;varying vec3 vP,vN;varying float vW;uniform vec4 uB;uniform sampler2D uG;${AIR}
void main(){vec3 n=normalize(vN);float dist=distance(vP,cameraPosition);
 vec3 b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;
 vec4 a1=texture2D(uN,vP.xz*.21)*b.y+texture2D(uN,vP.zy*.21)*b.x+texture2D(uN,vP.xy*.21)*b.z;
 vec4 a2=texture2D(uN,vP.xz*.023+.3)*b.y+texture2D(uN,vP.zy*vec2(.023,.05))*b.x+texture2D(uN,vP.xy*vec2(.023,.05))*b.z;
 float nr=1.-smoothstep(8.,45.,dist);
 vec4 a3=nr>0.?texture2D(uN,vP.xz*1.15)*b.y+texture2D(uN,(vP.zy+vP.xx)*.9)*b.x+texture2D(uN,vP.xy*.9)*b.z:vec4(.5);
 float au=abs(vD.x),edge=vW+.28*(a1.r-.35)*2.;
 float tr=vW>0.?1.-smoothstep(edge-.12,edge+.22,au):0.;
 // relief from a gradient texture, one projection per axis
 vec2 gy=(texture2D(uG,vP.xz*.21).rg-.5)*b.y,gx=(texture2D(uG,vP.zy*.21).rg-.5)*b.x,gz=(texture2D(uG,vP.xy*.21).rg-.5)*b.z;
 vec3 gr=vec3(gy.x+gz.x,gx.y+gz.y,gy.y+gx.x)*mix(2.3,1.1,tr)*mix(1.,.45,smoothstep(80.,900.,dist));
 if(nr>0.){vec2 hy=(texture2D(uG,vP.xz*1.15).ba-.5)*b.y,hx=(texture2D(uG,(vP.zy+vP.xx)*.9).rg-.5)*b.x,hz=(texture2D(uG,vP.xy*.9).rg-.5)*b.z;gr+=vec3(hy.x+hz.x,hx.y+hz.y,hy.y+hx.x)*nr*1.5;}
 if(dist>700.){vec2 f=(texture2D(uG,vP.xz*.0021).rg-.5)+.6*(texture2D(uG,vP.xz*.0063+.4).rg-.5);gr+=vec3(f.x,0.,f.y)*3.4*smoothstep(700.,1600.,dist);}
 vec3 bn=normalize(n-gr);
 float strata=texture2D(uN,vec2(vP.y*.035+a2.r*.25,.37)).r;
 vec3 rock=mix(vec3(.105,.10,.105),vec3(.34,.31,.285),clamp(a2.r*.65+a1.g*.45-.12,0.,1.));
 rock=mix(rock,vec3(.36,.25,.175),smoothstep(.5,.75,strata)*.5);
 rock*=.62+.75*a1.r;rock*=mix(1.,.55+.9*a3.r,nr);
 rock=mix(rock,vec3(.30,.31,.13),smoothstep(.62,.8,a1.b*.4+a2.b*.65)*.28*smoothstep(.3,.8,n.y));
 float low=smoothstep(560.,250.,vP.y+(a2.r-.5)*260.);
 float gs=low*smoothstep(.52,.78,n.y+(a1.r-.5)*.4);
 rock=mix(rock,mix(vec3(.085,.10,.03),vec3(.27,.23,.085),a1.r*.6+a3.r*.4),gs*.88);
 vec3 dirt=mix(vec3(.10,.083,.068),vec3(.33,.285,.24),a1.r*.6+a3.r*.4)*(.7+.6*a2.r);
 float rut=exp(-pow((au-.17-.1*a2.r)*7.,2.));dirt*=1.-.32*rut;
 float peb=smoothstep(.52,.75,a3.a)*nr*(1.-rut*.7);dirt=mix(dirt,vec3(.40,.385,.37)*(.45+a3.r*.9),peb*.8);
 vec3 alb=mix(rock,dirt,tr*.93);
 float sn=smoothstep(.60,.80,mix(n.y,bn.y,.55*smoothstep(700.,1600.,dist))*.84+(a2.r-.5)*.75+(a1.r-.5)*.24+clamp((vP.y-600.)/900.,-.42,.42));
 sn*=1.-tr*(.72+.28*smoothstep(.75,.4,a1.r));
 alb=mix(alb,vec3(.80,.85,.92),sn);bn=normalize(mix(bn,n,sn*.6));
 float vis=vD.y;
 if(uB.w>0.){vec2 q=vP.xz-uB.xz;float hgtB=max(uB.y-vP.y,0.);q+=uSun.xz/uSun.y*hgtB*.6;
  float s=uB.w;float k=exp(-dot(q,q)*1.5/(1.+hgtB*.25));vis*=1.-.8*k*s;alb*=1.-.45*k*s/(1.+hgtB*.5);}
 float nl=max(dot(bn,uSun),0.);float wrap=max(dot(n,uSun)*.5+.5,0.);
 float cav=mix(1.,.62+.6*a1.g,.7*(1.-sn));
 vec3 amb=(vec3(.23,.34,.56)*(.55+.45*bn.y)+vec3(.20,.16,.12)*(.5-.5*bn.y))*vD.z*cav;
 vec3 c=alb*(vec3(3.5,2.75,1.95)*nl*vis+amb*1.25+vec3(.12,.09,.06)*wrap);
 vec3 v=normalize(cameraPosition-vP);c+=vec3(1.,.85,.65)*sn*vis*.22*pow(max(dot(bn,normalize(v+uSun)),0.),24.);
 gl_FragColor=vec4(air(c,vP),1.);}`;
const mat=(rock)=>new THREE.ShaderMaterial({uniforms:U,vertexShader:groundV,fragmentShader:groundF,defines:rock?{ROCK:1}:{}});
W.litMat=(o={})=>new THREE.ShaderMaterial({uniforms:U,side:o.side||THREE.FrontSide,vertexShader:`attribute vec3 color;varying vec3 vC,vP,vN;void main(){vec4 p=vec4(position,1.);vec3 n=normal;vC=color;
#ifdef USE_INSTANCING
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
#ifdef USE_INSTANCING_COLOR
 vC*=instanceColor;
#endif
 p=modelMatrix*p;n=mat3(modelMatrix)*n;vP=p.xyz;vN=n;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`precision highp float;varying vec3 vC,vP,vN;${AIR}void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
 float g=.7+.6*texture2D(uN,vP.xz*vec2(1.7,.5)+vP.y).r;vec3 c=vC*g*(vec3(3.2,2.5,1.8)*max(dot(n,uSun),0.)+vec3(.28,.36,.52)*(.7+.3*n.y));gl_FragColor=vec4(air(c,vP),1.);}`});

function noiseTex(){const S=512,D=new Uint8Array(S*S*4);
 const tn=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=i%p,b=(i+1)%p,c=(j%p)*256,e=((j+1)%p)*256;return lerp(lerp(P[a+c],P[b+c],f),lerp(P[a+e],P[b+e],f),g)};
 const C=26,cx=[],cy=[];for(let i=0;i<C*C;i++){cx.push(rnd());cy.push(rnd())}
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S;let r=0,g=0,a=.5,f=5;
  for(let k=0;k<6;k++){r+=a*tn(u*f+0,v*f,f);const q=tn(u*f,v*f+f*3,f);g+=a*(1-Math.abs(q)*1.9);f*=2;a*=.52}
  const px=u*C,py=v*C,i=px|0,j=py|0;let m=9;for(let q=-1;q<2;q++)for(let w=-1;w<2;w++){const I=(i+w+C)%C,J=(j+q+C)%C,X=i+w+cx[I+J*C]-px,Y=j+q+cy[I+J*C]-py;m=Math.min(m,X*X+Y*Y)}
  const o=(y*S+x)*4;D[o]=clamp(128+r*150,0,255);D[o+1]=clamp(g*235,0,255);D[o+2]=clamp(128+tn(u*64,v*64,64)*70+tn(u*160,v*160,160)*55,0,255);D[o+3]=clamp(255*(1-Math.sqrt(m)*1.25),0,255)}
 const N=new Uint8Array(S*S*4),q=(x,y)=>((y&511)*S+(x&511))*4,h=(x,y)=>{const o=q(x,y);return D[o+1]*.75+D[o]*.25},p=(x,y)=>{const o=q(x,y);return D[o+3]*.6+D[o+2]*.12};
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=q(x,y);N[o]=clamp(128+(h(x+1,y)-h(x-1,y))*2.2,0,255);N[o+1]=clamp(128+(h(x,y+1)-h(x,y-1))*2.2,0,255);N[o+2]=clamp(128+(p(x+1,y)-p(x-1,y))*2.4,0,255);N[o+3]=clamp(128+(p(x,y+1)-p(x,y-1))*2.4,0,255)}
 return[D,N].map(d=>{const t=new THREE.DataTexture(d,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})}

const paint=(g,r,gr,b)=>{const n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){c[i*3]=r;c[i*3+1]=gr;c[i*3+2]=b}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
W.paint=paint;
W.merge=gs=>{const o=new THREE.BufferGeometry();gs=gs.map(g=>g.index?g.toNonIndexed():g);for(const k of['position','normal','color']){let n=0;gs.forEach(g=>n+=g.attributes[k].array.length);const a=new Float32Array(n);n=0;gs.forEach(g=>{a.set(g.attributes[k].array,n);n+=g.attributes[k].array.length});o.setAttribute(k,new THREE.BufferAttribute(a,3))}return o};

W.build=async function(scene,progress){
 const tick=async p=>{progress(p);await new Promise(r=>setTimeout(r,0))};
 [U.uN.value,U.uG.value]=noiseTex();await tick(.08);
 // sky
 scene.add(W.sky=new THREE.Mesh(new THREE.SphereGeometry(9000,40,24),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,
  vertexShader:`varying vec3 vV;void main(){vV=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`precision highp float;varying vec3 vV;${AIR}void main(){vec3 v=normalize(vV);vec3 c=skyc(v);float s=max(dot(v,uSun),0.);
  if(v.y>.0){vec2 q=v.xz/(v.y+.16);vec2 w=vec2(texture2D(uN,q*.05).r,texture2D(uN,q*.05+.5).r);float n=texture2D(uN,q*vec2(.05,.16)+w*.12+uT*.0006).r*.65+texture2D(uN,q*vec2(.16,.4)+w*.1).r*.35;
   float k=smoothstep(.5,.78,n)*smoothstep(.0,.2,v.y)*.75;c=mix(c,vec3(.88,.9,.95)+vec3(.9,.5,.22)*pow(s,5.),k);}
  c+=vec3(30.,24.,16.)*smoothstep(.99955,.9998,s)+vec3(1.6,1.1,.6)*pow(s,700.);gl_FragColor=vec4(c,1.);}`})));
 W.sky.renderOrder=-2;W.sky.frustumCulled=false;
 // cloud sea
 W.sea=new THREE.Mesh(new THREE.PlaneGeometry(18000,18000,1,1).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:U,
  vertexShader:`varying vec3 vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`precision highp float;varying vec3 vP;${AIR}float hh(vec2 p){return texture2D(uN,p*.00042+uT*.0007).r*.68+texture2D(uN,p*.0017-uT*.0011).r*.32;}
  void main(){vec3 q=vP-cameraPosition;float d=length(q);vec3 v=q/d;vec2 p=vP.xz;float h=hh(p);p+=v.xz*(1.-h)*150.;h=hh(p);
  float e=45.;vec3 n=normalize(vec3(h-hh(p+vec2(e,0)),.16,h-hh(p+vec2(0,e))));float l=max(dot(n,uSun),0.);
  vec3 c=mix(vec3(.36,.46,.65),vec3(1.22,1.04,.86),smoothstep(.05,.75,l)*.8+.2*h)*(.62+.6*h);
  float f=1.-exp(-d*.000115);c=mix(c,skyc(normalize(vec3(v.x,.02,v.z)))*.97,f);gl_FragColor=vec4(c,1.);}`}));
 W.sea.position.set(0,14,-1350);scene.add(W.sea);
 // far range
 {const n=230,S=15000,g=new THREE.PlaneGeometry(S,S,n,n).rotateX(-Math.PI/2),p=g.attributes.position,c=p.count,aD=new Float32Array(c*4),aW=new Float32Array(c);
  for(let i=0;i<c;i++){const x=p.getX(i),z=p.getZ(i)-1350,dx=Math.max(0,Math.abs(x)-250),dz=Math.max(0,Math.abs(z+1350)-1700),r=Math.hypot(dx,dz);
   let s=0,a=1,f=1/2700,w=1;for(let k=0;k<4;k++){let q=1-Math.abs(n2(x*f+k*7+2,z*f+k*3));q*=q;s+=q*a*w;w=clamp(q*1.4,0,1);f*=2.07;a*=.5}
   p.setY(i,(Math.pow(s/1.9,1.7)*2100-260)*sm(500,2600,r)*(1-.45*sm(5000,7600,r))-260*(1-sm(500,1600,r)));
   aD[i*4]=99;aD[i*4+1]=1;aD[i*4+2]=.85}
  g.computeVertexNormals();
  const ny=g.attributes.normal,w=n+1;for(let j=0;j<w;j++)for(let i=0;i<w;i++){const k=j*w+i,y=p.getY(k);let v=1;for(let s=1;s<14;s++){const I=Math.round(i+SUN.x*s*1.3),J=Math.round(j+SUN.z*s*1.3);if(I<0||J<0||I>=w||J>=w)break;v=Math.min(v,clamp(1-(p.getY(J*w+I)-(y+SUN.y*s*1.3*S/n*1.08))/60,0,1))}aD[k*4+3]=v}
  for(let j=1;j<n;j++)for(let i=1;i<n;i++){let v=0;for(let q=-1;q<2;q++)for(let e=-1;e<2;e++)v+=aD[((j+q)*w+i+e)*4+3]*(q&&e?1:q||e?2:4);aD[(j*w+i)*4+1]=v/16}
  g.setAttribute('aD',new THREE.BufferAttribute(aD,4));g.setAttribute('aW',new THREE.BufferAttribute(aW,1));
  const m=new THREE.Mesh(g,mat());m.position.z=0;m.geometry.translate(0,0,-1350);scene.add(m)}
 await tick(.25);
 // near ridge, as strips
 const rows=[];for(let d=-55;d<LEN;){rows.push(d);let s=d<-20||d>2760?3:1;for(const q of[...STEP.map(v=>v[0]),GAP[0],GAP[1],BR[0],BR[1]])if(d>q-1.6&&d<q+2.6)s=.2;d+=s}
 const O=[.22,.55,1,1.7,2.8,4.4,7,11,17,25,36,52,75,108,155,225,330,490,740],C=O.length*2+5,R=rows.length;
 const px=new Float32Array(R*C),py=new Float32Array(R*C),au=new Float32Array(R*C),vis=new Float32Array(R*C).fill(1);
 for(let r=0;r<R;r++){const d=rows[r],w=wid(d),x=X(d);for(let c=0;c<C;c++){const q=c-O.length;const u=q<0?-w-O[-q-1]:q>4?w+O[q-5]:(q-2)/2*w;const i=r*C+c;au[i]=u;px[i]=x+u;py[i]=height(x+u,d)}
  if(r%300==0)await tick(.25+.3*r/R)}
 const st=[1.5,4,9,17,30,50,85,140];
 for(let r=0;r<R;r+=2){for(let c=0;c<C;c++){const i=r*C+c;let v=1;for(const s of st){const y=py[i]+.25+SUN.y*s,h=height(px[i]+SUN.x*s,rows[r]-SUN.z*s,1);v=Math.min(v,clamp(1-(h-y)/(.12*s+.15),0,1));if(v==0)break}vis[i]=v;if(r>1)vis[i-C]=(v+vis[i-2*C])/2}
  if(r%200==0)await tick(.55+.35*r/R)}
 W.visAt=(d,u)=>{let lo=0,hi=R-1;while(hi-lo>1){const m=(lo+hi)>>1;rows[m]<d?lo=m:hi=m}let b=0,e=1e9;for(let c=0;c<C;c++){const q=Math.abs(au[lo*C+c]-u);if(q<e){e=q;b=c}}return vis[lo*C+b]};
 const M=mat(),CH=64;
 for(let r0=0;r0<R-1;r0+=CH){const r1=Math.min(R-1,r0+CH),nr=r1-r0+1,n=nr*C,p=new Float32Array(n*3),nn=new Float32Array(n*3),aD=new Float32Array(n*4),aW=new Float32Array(n),ix=[];
  for(let r=r0;r<=r1;r++)for(let c=0;c<C;c++){const i=r*C+c,k=(r-r0)*C+c;p[k*3]=px[i];p[k*3+1]=py[i];p[k*3+2]=-rows[r];
   const cl=c?i-1:i,cr=c<C-1?i+1:i,ru=r?i-C:i,rd=r<R-1?i+C:i;
   const ax=px[cr]-px[cl],ay=py[cr]-py[cl],bx=px[rd]-px[ru],by=py[rd]-py[ru],bz=-(rows[Math.min(R-1,r+1)]-rows[Math.max(0,r-1)]);
   let x=ay*bz,y=-ax*bz,z=ax*by-ay*bx;const l=Math.hypot(x,y,z)||1;nn[k*3]=x/l;nn[k*3+1]=y/l;nn[k*3+2]=z/l;
   const t=(px[i]-px[cl])/(ax||1),lap=lerp(py[cl],py[cr],t)-py[i],ao=clamp(.88-lap*.5/(1+Math.abs(ax)*.35),.35,1);
   aD[k*4]=au[i];aD[k*4+1]=vis[i];aD[k*4+2]=ao;aW[k]=notch(rows[r])>4?.0:wid(rows[r]);
   if(r<r1&&c<C-1){const q=k+C;ix.push(k,k+1,q,k+1,q+1,q)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('aD',new THREE.BufferAttribute(aD,4));g.setAttribute('aW',new THREE.BufferAttribute(aW,1));g.setIndex(ix);
  scene.add(new THREE.Mesh(g,M))}
 await tick(.92);
 // boulders and scattered stones
 {const mk=(s,det)=>{const g=new THREE.IcosahedronGeometry(1,det),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let k=1+.42*n2(x*1.1+s,y*1.1+z*1.7+s)+.16*n2(x*2.7+s,y*2.3-z*2.9);const m=Math.max(Math.abs(x),Math.abs(y),Math.abs(z));k*=lerp(1,.8/m,.45);p.setXYZ(i,x*k,y*k*.8,z*k)}g.computeVertexNormals();return g};
  const list=[];W.rocks.forEach(r=>list.push([r[0],r[1],r[2]*1.12]));
  for(let i=0;i<4200;i++){const d=rnd()*2720-10,w=wid(d),nt=notch(d);if(nt>1)continue;const lo=W.loose(d),k=rnd();let u,s;
   if(k<.16+.25*lo){u=(rnd()*2-1)*w;s=.025+.05*rnd()*(1+lo)}else{const a=.1+Math.pow(rnd(),2.2)*(26);u=(rnd()<.5?-1:1)*(w+a);s=(.06+Math.pow(rnd(),4)*.75)*(1+Math.min(a*.09,1.6));if(a<1.2)s=Math.min(s,.22)}
   list.push([d,u,s])}
  const o=new THREE.Object3D(),RM=mat(1);
  // three groups by course position so culling still helps
  for(let q=0;q<8;q++)for(let v=0;v<2;v++){const L=list.filter((r,i)=>Math.min(7,Math.max(0,r[0]/345|0))==q&&i%2==v);if(!L.length)continue;const g=mk(q*3+v*11+1,2),I=new THREE.InstancedMesh(g,RM,L.length),a=new Float32Array(L.length*4);
   L.forEach((r,i)=>{const x=X(r[0])+r[1];o.position.set(x,height(x,r[0])+r[2]*.22,-r[0]);o.rotation.set(rnd()*.7,rnd()*6.3,rnd()*.7);o.scale.set(r[2]*(.85+rnd()*.35),r[2]*(.8+rnd()*.4),r[2]*(.85+rnd()*.35));o.updateMatrix();I.setMatrixAt(i,o.matrix);a[i*4]=W.visAt(r[0],r[1])});
   g.setAttribute('aI',new THREE.InstancedBufferAttribute(a,4));I.computeBoundingSphere();scene.add(I)}}
 const LIT=W.litMat(),LIT2=W.litMat({side:THREE.DoubleSide}),box=(w,h,l,c)=>paint(new THREE.BoxGeometry(w,h,l),...c);
 // red-and-white marker poles
 {const seg=[.5,.35,.35,.35].map((h,i)=>paint(new THREE.CylinderGeometry(.028,.032,h,7).translate(0,[.25,.675,1.025,1.375][i],0),...(i%2?[.62,.03,.02]:[.75,.75,.72])));
  const L=[];for(let d=20;d<2700;d+=17+rnd()*12){if(notch(d)>.5||W.rocks.some(r=>Math.abs(r[0]-d)<3)||STEP.some(s=>Math.abs(s[0]-d)<2))continue;L.push([d,(L.length%2?-1:1)*(wid(d)+.42)])}
  for(const s of STEP){L.push([s[0]-1,-wid(s[0]-1)-.25],[s[0]-1,wid(s[0]-1)+.25])}
  const I=new THREE.InstancedMesh(W.merge(seg),LIT,L.length),o=new THREE.Object3D();L.forEach((r,i)=>{const x=X(r[0])+r[1];o.position.set(x,height(x,r[0])-.15,-r[0]);o.rotation.set((rnd()-.5)*.3,0,(rnd()-.5)*.3);o.updateMatrix();I.setMatrixAt(i,o.matrix)});I.frustumCulled=false;scene.add(I)}
 // plank bridge
 {const n=Math.round((BR[1]-BR[0]+2)/.36);W.planks=new THREE.InstancedMesh(box(1.95,.06,.29,[.30,.21,.135]),LIT,n);W.planks.userData=[...Array(n)].map((_,i)=>({d:BR[0]-1+i*.36,a:(rnd()-.5)*.05,y:(rnd()-.5)*.03,s:rnd()<.07?0:1,c:.7+rnd()*.6}));
  W.planks.userData.forEach((p,i)=>W.planks.setColorAt(i,new THREE.Color(p.c,p.c,p.c)));W.planks.frustumCulled=false;scene.add(W.planks);
  W.ropes=[];const m=24;for(const s of[-1,1])for(const h of[.05,.98]){const g=paint(new THREE.CylinderGeometry(.022,.022,1,6,m,true),.34,.27,.18);const q=new THREE.Mesh(g,LIT);q.frustumCulled=false;q.userData={s,h,b:g.attributes.position.array.slice()};W.ropes.push(q);scene.add(q)}
  W.hang=new THREE.InstancedMesh(paint(new THREE.CylinderGeometry(.012,.012,.95,5),.34,.27,.18),LIT,60);W.hang.frustumCulled=false;scene.add(W.hang);
  for(const d of[BR[0]-1.4,BR[1]+1.4])for(const s of[-1,1]){const p=new THREE.Mesh(box(.2,1.9,.2,[.24,.17,.11]),LIT);p.position.set(X(d)+s*1.08,H(d)+.55,-d);scene.add(p)}}
 // finish arch and hut
 {const d=FIN,y=H(d),x=X(d),g=[];for(const s of[-1,1])g.push(box(.35,5,.35,[.55,.04,.03]).translate(s*4.2,2.5,0));g.push(box(8.8,.95,.3,[.55,.04,.03]).translate(0,5,0));
  const m=new THREE.Mesh(W.merge(g),LIT);m.position.set(x,y,-d);scene.add(m);
  const cv=document.createElement('canvas');cv.width=1024;cv.height=112;const c=cv.getContext('2d');c.fillStyle='#b3160e';c.fillRect(0,0,1024,112);c.fillStyle='#fff';c.font='800 92px "Saira Extra Condensed",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('FINISH',512,60);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
  const b=new THREE.Mesh(new THREE.PlaneGeometry(8.4,.92),new THREE.MeshBasicMaterial({map:t}));b.position.set(x,y+5,-d+.17);scene.add(b);
  const hut=[box(7,3.2,5,[.27,.17,.10]).translate(0,1.4,0),box(7.4,.7,5.4,[.3,.29,.28]).translate(0,0,0),box(.9,2,.1,[.10,.05,.03]).translate(-1.6,1.3,2.52)];for(const q of[.4,2])hut.push(box(1,.9,.1,[1.6,1.05,.4]).translate(q,1.8,2.52));
  for(const s of[-1,1])hut.push(box(8,.18,3.6,[.30,.32,.36]).rotateX(s*.62).translate(0,3.9,s*1.4));
  const h=new THREE.Mesh(W.merge(hut),LIT);h.position.set(x+11,height(x+11,d+22)+.3,-d-22);h.rotation.y=-.35;scene.add(h)}
 // flag line at the start
 {const g=[],cs=[[.05,.16,.5],[.7,.7,.68],[.6,.04,.03],[.05,.33,.12],[.75,.5,.04]];const y=H(26)+3.1,n=22;for(let i=0;i<n;i++){const t=(i+.5)/n,u=(t-.5)*9;g.push(paint(new THREE.PlaneGeometry(.3,.34),...cs[i%5]).rotateY((rnd()-.5)*.7).translate(X(26)+u,y-1.1*4*t*(1-t)-.18,-26))}
  for(const s of[-1,1])g.push(box(.09,4.4,.09,[.25,.18,.12]).translate(X(26)+s*4.5,y-1.9,-26));scene.add(new THREE.Mesh(W.merge(g),LIT2))}
 // drifting cloud shreds
 {const n=16,g=new THREE.PlaneGeometry(1,1),a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=rnd();g.setAttribute('aS',new THREE.InstancedBufferAttribute(a,4));
  W.wisp=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
   vertexShader:`attribute vec4 aS;varying vec2 vU;varying float vA,vR;varying vec3 vP;void main(){vec4 c=instanceMatrix*vec4(0.,0.,0.,1.);float s=length(instanceMatrix[0].xyz);vec4 m=viewMatrix*c;float d=-m.z;vA=smoothstep(4.,28.,d)*smoothstep(260.,150.,d);vR=aS.x;vU=uv;m.xy+=position.xy*vec2(s*1.7,s);vP=c.xyz;gl_Position=projectionMatrix*m;}`,
   fragmentShader:`precision highp float;varying vec2 vU;varying float vA,vR;varying vec3 vP;${AIR}void main(){vec2 q=vU-.5;float e=smoothstep(.5,.05,length(q));float n=texture2D(uN,vU*.32+vR+vec2(uT*.006,0.)).r*.7+texture2D(uN,vU*.9+vR*3.-uT*.008).r*.3;float a=e*smoothstep(.36,.75,n*(.55+e*.6))*vA*.5;gl_FragColor=vec4(cloudc(normalize(vP-cameraPosition))*.98,a);}`}),n);
  W.wisp.userData=[...Array(n)].map(()=>({d:-1e4,x:0,y:0,s:1,v:0}));W.wisp.frustumCulled=false;W.wisp.renderOrder=5;scene.add(W.wisp)}
 await tick(1)};

const o3=new THREE.Object3D();
W.sway=(d,t,p)=>{const k=Math.sin(Math.PI*clamp((d-BR[0])/(BR[1]-BR[0]),0,1)),near=Math.exp(-Math.pow((d-p)/9,2));return[k*(.16*Math.sin(t*1.5+d*.05)),k*(.05*Math.sin(t*2.7+d*.22))-near*k*.42]};
W.update=(cam,t,pd,dt)=>{U.uT.value=t;W.sky.position.copy(cam.position);
 if(pd>1080&&pd<1420){W.planks.userData.forEach((p,i)=>{const s=W.sway(p.d,t,pd);o3.position.set(X(p.d)+s[0],H(p.d)+s[1]+p.y-.04,-p.d);o3.rotation.set(-Math.atan(H(p.d+.3)-H(p.d-.3))*-1.6,p.a,s[0]*.5+p.a);o3.scale.setScalar(p.s);o3.updateMatrix();W.planks.setMatrixAt(i,o3.matrix)});W.planks.instanceMatrix.needsUpdate=true;
  for(const r of W.ropes){const a=r.geometry.attributes.position,b=r.userData.b;for(let i=0;i<a.count;i++){const q=b[i*3+1]+.5,d=lerp(BR[0]-1.4,BR[1]+1.4,q),s=W.sway(d,t,pd);a.setXYZ(i,X(d)+r.userData.s*1.03+s[0]*(r.userData.h>.5?.7:1)+b[i*3],H(d)+s[1]*.9+r.userData.h+b[i*3+2]+(r.userData.h>.5?.35*Math.pow(2*q-1,2):0),-d)}a.needsUpdate=true}
  for(let i=0;i<60;i++){const d=BR[0]+((i>>1)+.5)/30*(BR[1]-BR[0]),s=W.sway(d,t,pd);o3.position.set(X(d)+(i%2?1:-1)*1.02+s[0]*.85,H(d)+s[1]+.5,-d);o3.rotation.set(0,0,0);o3.scale.setScalar(1);o3.updateMatrix();W.hang.setMatrixAt(i,o3.matrix)}W.hang.instanceMatrix.needsUpdate=true}
 W.wisp.userData.forEach((w,i)=>{if(w.d<pd-12||w.d>pd+300){w.d=pd+(w.d<-9e3?20+rnd()*230:150+rnd()*90);w.s=16+rnd()*34;const s=rnd()<.5?-1:1;w.x=X(w.d)+s*(wid(w.d)+w.s*.7+rnd()*45);w.y=H(w.d)-w.s*.5-rnd()*26+4;w.v=s*-(.6+rnd()*1.6)}w.x+=w.v*dt;o3.position.set(w.x,w.y,-w.d);o3.rotation.set(0,0,0);o3.scale.setScalar(w.s);o3.updateMatrix();W.wisp.setMatrixAt(i,o3.matrix)});W.wisp.instanceMatrix.needsUpdate=true};
}
