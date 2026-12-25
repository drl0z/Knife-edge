// First-person bike: bars, forks, front wheel, gloved hands. Origin sits on the ground under the rider; forward is -z.
W.makeBike=function(){
 const V=(x,y,z)=>new THREE.Vector3(x,y,z),std=(c,r,m,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o));
 const nz=document.createElement('canvas');nz.width=nz.height=128;{const c=nz.getContext('2d'),im=c.createImageData(128,128);for(let i=0;i<128*128;i++){const x=i%128,y=i>>7,v=150+((x+y)%4<2?22:-22)+((x-y&3)<2?14:-14)+Math.random()*36;im.data.set([v,v,v,255],i*4)}c.putImageData(im,0,0)}
 const fab=new THREE.CanvasTexture(nz);fab.wrapS=fab.wrapT=THREE.RepeatWrapping;fab.repeat.set(5,5);
 const blk=std(0x15161a,.42,.75),alloy=std(0x8d929a,.28,1),rub=std(0x17171a,.92,0),gold=std(0xb8863a,.24,1),paint=std(0xc4260f,.32,.25),grip=std(0x1b1b1e,.95,0,{bumpMap:fab,bumpScale:1.5}),glove=std(0x25282e,.86,0,{map:fab,bumpMap:fab,bumpScale:1}),pad=std(0xc4260f,.75,0,{bumpMap:fab,bumpScale:1}),slv=std(0x2c4258,.95,0,{map:fab,bumpMap:fab,bumpScale:1.4}),skin=std(0xb98263,.62,0);
 const tube=(p,r,m,s=20)=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),s,r,10),m);
 const cyl=(a,b,r1,r2,m,s=16)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,a.distanceTo(b),s),m);q.position.copy(a).add(b).multiplyScalar(.5);q.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return q};
 const cap=(a,b,r,m)=>{const q=new THREE.Mesh(new THREE.CapsuleGeometry(r,a.distanceTo(b),5,12),m);q.position.copy(a).add(b).multiplyScalar(.5);q.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return q};
 const bike=new THREE.Group(),steer=new THREE.Group(),lower=new THREE.Group();
 // steering head sits at (0,1.0,-.44); child coordinates are relative to it
 steer.position.set(0,1.0,-.44);bike.add(steer);
 const bar=[V(-.39,.075,.055),V(-.24,.07,.025),V(-.12,.025,-.02),V(-.05,.012,-.045),V(.05,.012,-.045),V(.12,.025,-.02),V(.24,.07,.025),V(.39,.075,.055)];
 steer.add(tube(bar,.0145,blk,60));
 const stem=new THREE.Mesh(new THREE.BoxGeometry(.062,.046,.075),blk);stem.position.set(0,.008,-.018);steer.add(stem);
 for(const x of[-.021,.021])for(const y of[-.004,.02]){const b=cyl(V(x,y,-.062),V(x,y,-.05),.0045,.0045,alloy,8);steer.add(b)}
 steer.add(cyl(V(0,.02,.022),V(0,.041,.022),.021,.019,gold));steer.add(cyl(V(0,-.09,.03),V(0,.02,.022),.026,.026,blk));
 // fork: crowns, stanchions, lowers
 for(const y of[-.04,-.17]){const c=new THREE.Mesh(new THREE.BoxGeometry(.2,.026,.066),blk);c.position.set(0,y,-.02-(.17+y)*-.0);c.rotation.x=.42;steer.add(c)}
 const dir=V(0,-.9,-.42).normalize(),hub=V(0,-.64,-.33);
 for(const s of[-1,1]){const t=V(s*.088,.03,-.012);steer.add(cyl(t,t.clone().addScaledVector(dir,.44),.0185,.0185,gold));steer.add(cyl(t.clone().addScaledVector(dir,-.012),t.clone().addScaledVector(dir,.004),.022,.022,blk));lower.add(cyl(t.clone().addScaledVector(dir,.34),V(s*.072,hub.y,hub.z),.028,.024,blk))}
 // wheel
 const wheel=new THREE.Group();wheel.position.copy(hub);const Rr=.315,rt=.034;
 wheel.add(new THREE.Mesh(new THREE.TorusGeometry(Rr,rt,14,72).rotateY(Math.PI/2),rub));wheel.add(new THREE.Mesh(new THREE.TorusGeometry(Rr-.035,.016,8,64).rotateY(Math.PI/2),paint));
 {const n=64,k=new THREE.InstancedMesh(new THREE.BoxGeometry(.017,.012,.017),rub,n*4),o=new THREE.Object3D();for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=(i+(j%3?0:.5))/n*Math.PI*2,q=[-.95,-.3,.3,.95][j],r=Rr+Math.cos(q)*(rt+.003);o.position.set(Math.sin(q)*(rt+.004),Math.cos(a)*r,Math.sin(a)*r);o.rotation.set(a,0,-q,'XYZ');o.updateMatrix();k.setMatrixAt(i*4+j,o.matrix)}wheel.add(k)}
 for(let i=0;i<28;i++){const a=i/28*6.283,s=i%2?1:-1;wheel.add(cyl(V(s*.03,Math.cos(a+.3)*.02,Math.sin(a+.3)*.02),V(0,Math.cos(a)*.285,Math.sin(a)*.285),.0011,.0011,alloy,4))}
 wheel.add(cyl(V(-.05,0,0),V(.05,0,0),.022,.022,blk));lower.add(wheel);
 const rot=new THREE.Mesh(new THREE.TorusGeometry(.085,.013,3,40).rotateY(Math.PI/2),alloy);rot.position.copy(hub).x=-.045;rot.scale.x=.15;lower.add(rot);
 // mudguard
 {const g=new THREE.CylinderGeometry(.375,.375,.115,26,1,true,-.75,1.25).rotateZ(Math.PI/2),m=new THREE.Mesh(g,std(0x101114,.6,.1,{side:THREE.DoubleSide}));m.position.copy(hub);m.rotation.x=-1.72;lower.add(m)}
 steer.add(lower);
 // cables
 for(const[a,b,c]of[[-.2,-.05,.1],[-.17,-.02,.14],[.19,.05,.11]])steer.add(tube([V(a,.055,.0),V(a*.75,.06,-c),V(b*.6,.0,-c-.05),V(b*1.4,-.13,-.06),V(b*1.4,-.3,-.05)],.0032,rub,24));
 // hands, levers, grips
 const hands=[];
 for(const s of[-1,1]){
  const A=V(s*.262,.072,.032),B=V(s*.392,.075,.056);steer.add(cyl(A,B,.0175,.0175,grip));for(const p of[A,B])steer.add(cyl(p,p.clone().add(V(s*.008,0,.0015)),.0215,.0215,gold));
  const cl=V(s*.218,.066,.022);steer.add(cyl(cl.clone().add(V(-.011,0,0)),cl.clone().add(V(.011,0,0)),.021,.021,blk));
  steer.add(cyl(cl,cl.clone().add(V(-s*.045,.008,-.032)),.013,.011,blk));steer.add(tube([V(s*.205,.066,-.012),V(s*.23,.062,-.04),V(s*.28,.058,-.045),V(s*.318,.057,-.032)],.0055,alloy,14));
  const h=new THREE.Group(),c=V(s*.328,.074,.045);
  const kn=[],n=4;for(let i=0;i<n;i++){const x=c.x+s*(i-1.5)*.0225*-1*-1;const z0=c.z+(i-1.5)*.004;
   const k=V(x,.101-.002*Math.abs(i-1.2),z0-.012),m=V(x,.083,z0-.044),e=V(x,.052,z0-.034),q=V(x,.046,z0-.006);kn.push(k);
   if(i==0){const m2=V(x-s*.004,.088,z0-.052),e2=V(x-s*.01,.062,z0-.083);h.add(cap(k,m2,.0112,glove),cap(m2,e2,.0102,glove))}else h.add(cap(k,m,.0112,glove),cap(m,e,.0106,glove),cap(e,q,.0098,glove));
   const pd=new THREE.Mesh(new THREE.SphereGeometry(.0115,10,8),pad);pd.scale.set(.9,.55,1.15);pd.position.copy(k).add(V(0,.0085,.001));h.add(pd)}
  const wr=V(s*.337,.118,.125);
  for(let i=0;i<4;i++)h.add(cap(kn[i],wr.clone().add(V(s*(i-1.5)*.011,-.004,-.018)),.0165-.0006*i,glove));
  h.add(cap(V(s*.29,.098,.07),V(s*.272,.066,.018),.0135,glove),cap(V(s*.272,.066,.018),V(s*.276,.05,-.006),.0118,glove));
  const cuff=cyl(wr.clone().add(V(0,-.002,-.012)),wr.clone().add(V(s*.004,.012,.04)),.031,.034,pad);cuff.scale.x=1.12;h.add(cuff);
  steer.add(h);
  // forearm: re-aimed each frame from the wrist to an elbow fixed near the rider
  const arm=new THREE.Group();const prof=[[.033,0],[.038,.04],[.043,.1],[.049,.2],[.052,.3],[.05,.42]].map(p=>new THREE.Vector2(...p));const am=new THREE.Mesh(new THREE.LatheGeometry(prof,20),slv);arm.add(am);for(const y of[.012,.03]){const t=new THREE.Mesh(new THREE.TorusGeometry(.036+y*.1,.004,6,20).rotateX(Math.PI/2),slv);t.position.y=y;arm.add(t)}
  bike.add(arm);hands.push({arm,wr:wr.clone().add(V(s*.004,.01,.03)),el:V(s*.50,1.13,.16)})}
 // frame, just in view
 bike.add(cyl(V(0,.93,-.4),V(0,.70,.2),.026,.022,paint),cyl(V(0,.84,-.43),V(0,.36,.12),.03,.03,paint),cyl(V(0,.8,-.445),V(0,.97,-.425),.03,.03,paint));
 const t1=V(),up=V(0,1,0);
 bike.userData={steer,lower,wheel,set(st,comp,spin){steer.rotation.y=st;lower.position.copy(dir).multiplyScalar(-comp);wheel.rotation.x=-spin;for(const h of hands){t1.copy(h.wr).applyAxisAngle(up,st).add(steer.position);h.arm.position.copy(t1);h.arm.quaternion.setFromUnitVectors(up,t1.clone().sub(h.el).negate().normalize())}}};
 return bike};
