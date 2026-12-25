// Head steering: reads eye positions from the front camera. Frames never leave the phone.
import {FaceDetector} from './vision.mjs';
const c=(v,a,b)=>Math.min(b,Math.max(a,v));
export const head={on:false,seen:false,steer:0,tuck:0,brake:0,hop:false,lost:0,raw:null,cal:0,
 async load(note){if(this.det)return;
  note('Loading head tracking');
  const get=async(u,n)=>{const r=await fetch(u);if(!r.ok)throw Error('load '+u);const rd=r.body.getReader(),a=[];let g=0;for(;;){const{done,value}=await rd.read();if(done)break;a.push(value);g+=value.length;note('Loading head tracking, '+Math.min(99,Math.round(g/n*100))+'%')}return new Blob(a,{type:'application/wasm'})};
  const w=await get('vision_wasm_internal.wasm',9423986),m=Uint8Array.from(atob((await import('./face-model.js')).default),c=>c.charCodeAt(0));
  this.det=await FaceDetector.createFromOptions({wasmLoaderPath:new URL('vision_wasm_internal.js',document.baseURI).href,wasmBinaryPath:URL.createObjectURL(w)},{baseOptions:{modelAssetBuffer:m,delegate:'CPU'},runningMode:'VIDEO',minDetectionConfidence:.45})},
 async start(video,note){
  if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error('none'),{name:'NotFoundError'});
  this.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:320},height:{ideal:240},frameRate:{ideal:30}},audio:false});
  this.v=video;video.srcObject=this.stream;await video.play();
  try{await this.load(note)}catch(e){this.stop();throw e}
  this.on=true;this.t=0;this.recal()},
 stop(){this.on=false;this.stream?.getTracks().forEach(t=>t.stop());this.stream=null},
 recal(){this.base=null;this.buf=[];this.cal=0},
 tick(now){if(!this.on||this.v.readyState<2||now-this.t<32||this.v.currentTime===this.vt)return;const dt=Math.min(.2,(now-this.t)/1000);this.t=now;this.vt=this.v.currentTime;
  let r;try{r=this.det.detectForVideo(this.v,now)}catch{return}
  const vw=this.v.videoWidth,vh=this.v.videoHeight,f=r.detections.sort((a,b)=>b.boundingBox.width-a.boundingBox.width)[0];
  if(!f){this.lost+=dt;this.seen=false;const k=Math.exp(-dt*3);this.steer*=k;this.tuck*=k;this.brake=this.lost>1?.6:0;return}
  this.lost=0;this.seen=true;const k=f.keypoints,R=k[0],L=k[1],ex=(L.x-R.x)*vw,ey=(R.y-L.y)*vh,es=Math.hypot(ex,ey)||1;
  const q={roll:Math.atan2(ey,ex),x:(R.x+L.x)/2*vw,y:(R.y+L.y)/2*vh,s:f.boundingBox.height};this.raw={R,L};
  if(!this.base){this.buf.push(q);this.cal=Math.min(1,this.buf.length/28);if(this.buf.length>=28){const b=this.buf.slice(-18),a=n=>b.reduce((s,v)=>s+v[n],0)/b.length;const m={roll:a('roll'),x:a('x'),y:a('y'),s:a('s')};
    if(Math.max(...b.map(v=>Math.abs(v.roll-m.roll)))<.12&&Math.max(...b.map(v=>Math.abs(v.y-m.y)))<m.s*.2)this.base=m;else this.buf=this.buf.slice(-14)}this.py=q.y;return}
  const b=this.base;let s=(q.roll-b.roll)/.36+(b.x-q.x)/b.s*.55;s=Math.sign(s)*Math.max(0,Math.abs(s)-.07);s=c(Math.sign(s)*Math.pow(Math.abs(s),1.15),-1,1);
  this.steer+=(s-this.steer)*(1-Math.exp(-dt*(Math.abs(s-this.steer)>.25?20:10)));
  const dy=(q.y-b.y)/b.s,vy=(q.y-this.py)/b.s/dt;this.py=q.y;
  this.vy=(this.vy||0)*.45+vy*.55;this.cool=Math.max(0,(this.cool||0)-dt);
  if(this.vy<-1.5&&dy<-.05&&!this.cool){this.hop=true;this.cool=.8}
  this.tuck+=(c((dy-.13)/.22,0,1)-this.tuck)*.4;this.brake+=((this.cool>.2?0:c((-dy-.16)/.2,0,1))-this.brake)*.35;
  if(Math.abs(dy)<.12&&Math.abs(s)<.12){b.y+=(q.y-b.y)*.004;b.roll+=(q.roll-b.roll)*.003}}
};
