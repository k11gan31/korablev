// Низкополигональная выставочная модель. Условные размеры в пространстве сцены.
function mountRifle(canvas,pins,side,reset){
 const ctx=canvas.getContext('2d'), faces=[],tau=Math.PI*2;
 const dark=[31,35,36],rubber=[38,42,41],steel=[68,76,78],black=[16,20,22],blue=[30,59,66],edge=[103,109,106],grip=[50,54,48];
 const diff=(a,b)=>a.map((v,i)=>v-b[i]);
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
 const norm=v=>{const d=Math.hypot(...v)||1;return v.map(p=>p/d)};
 function face(pts,c){
  const normal=norm(cross(diff(pts[1],pts[0]),diff(pts[2],pts[0])));
  faces.push({pts,c,normal});
 }
 function extrude(path,d,c,z=0){
  let a=path.map(p=>[...p,z+d/2]),b=path.map(p=>[...p,z-d/2]);
  face(a,c);face(b,c);
  for(let i=0;i<a.length;i++){let j=(i+1)%a.length;face([a[i],b[i],b[j],a[j]],c)}
 }
 function rect(x,y,z,w,h,d,c,bevel=.02){
  const a=w/2,b=h/2,f=Math.min(bevel,a*.75,b*.75);
  extrude([[-a+f,-b],[a-f,-b],[a,-b+f],[a,b-f],[a-f,b],[-a+f,b],[-a,b-f],[-a,-b+f]].map(([m,n])=>[x+m,y+n]),d,c,z)
 }
 function tube(p,q,r,c,r2=r,N=16){
  const axis=norm(diff(q,p)),u=norm(cross(axis,Math.abs(axis[1])>.9?[0,0,1]:[0,1,0])),v=cross(axis,u);
  const ring=(center,rad)=>Array.from({length:N},(_,i)=>center.map((a,j)=>a+rad*(Math.cos(tau*i/N)*u[j]+Math.sin(tau*i/N)*v[j])));
  const a=ring(p,r),b=ring(q,r2);
  for(let i=0;i<N;i++){const j=(i+1)%N;face([a[i],b[i],b[j],a[j]],c)}
  face(a,c);face(b,c)
 }
 const shaft=(l,r,y,rad,c,end=rad,z=0)=>tube([l,y,z],[r,y,z],rad,c,end,22);
 const pin=(x,y,z,r,c)=>tube([x,y,z],[x,y,z+Math.sign(z)*.036],r,c,r,10);
 rect(-6.52,-.2,0,.29,1.34,.61,rubber,.1);
 rect(-6.29,-.2,0,.15,1.21,.54,steel);
 for(let i=0;i<8;i++)rect(-6.68,-.7+i*.14,0,.045,.046,.56,black);
 extrude([[-6.2,.38],[-4,.38],[-3.66,-.26],[-4.07,-.58],[-5.13,-.56],[-5.62,-.75],[-6.2,-.75]],.5,grip);
 rect(-5.43,.455,0,1.6,.19,.54,rubber,.06);
 rect(-2.05,.066,0,4.67,.63,.52,dark,.09);
 rect(-2.16,.365,0,4.4,.045,.42,steel);
 rect(-3.71,-.9,0,.89,1.45,.43,dark,.06);
 rect(-3.72,-1.62,0,1,.12,.51,black);
 rect(-3.75,-.28,0,1.17,.19,.57,steel);
 extrude([[-2.36,-.21],[-1.64,-.23],[-1.8,-.53],[-2.06,-1.43],[-2.62,-1.37],[-2.3,-.53]],.46,grip);
 for(let i=0;i<7;i++)rect(-2.17-i*.038,-.62-i*.1,0,.36,.043,.48,black);
 for(let z of [-1,1]){
   for(let i=0;i<3;i++)rect(-4+i*.288,-.96,z*.226,.06,1.05,.035,black);
   for(let i=0;i<9;i++)pin(-5.94+i*.686,i%2?.19:-.09,z*.28,.05,edge);
   rect(-2.82,.1,z*.28,1.42,.19,.039,black);
   rect(-2.65,.12,z*.312,.78,.115,.042,steel);
   rect(-5.45,-.26,z*.27,1.2,.48,.051,dark);
 }
 tube([-1.75,-.68,0],[-.94,-.68,0],.052,dark);
 tube([-.94,-.68,0],[-.87,-.21,0],.052,dark);
 tube([-1.42,-.2,0],[-1.51,-.51,0],.047,steel);
 tube([-1.51,-.51,0],[-1.44,-.55,0],.033,steel);
 rect(-.55,-.27,0,1.84,.17,.5,rubber);
 rect(.52,.02,0,1.77,.46,.47,steel,.1);
 for(let z of [-1,1])for(let i=0;i<5;i++)rect(-.11+i*.305,.03,z*.24,.2,.12,.04,black,.05);
 for(let i=0;i<12;i++)shaft(1.28+.36*i,1.648+.36*i,.043,.12-i*.0016,steel,.119-i*.0016);
 shaft(1.23,1.43,.04,.25,dark);shaft(1.45,1.65,.04,.17,black);
 shaft(5.51,5.7,.04,.14,dark);shaft(5.68,5.88,.04,.14,dark,.25);
 rect(6.235,.04,0,.95,.55,.53,steel,.06);
 for(let i=0;i<3;i++)rect(5.95+i*.275,.04,0,.14,.37,.54,black);
 shaft(6.71,6.74,.04,.12,black);
 rect(4.93,.2,0,.085,.35,.13,dark);
 shaft(4.83,5.03,.043,.141,dark);
 tube([-.21,.08,.24],[-.34,-.34,.76],.069,steel);
 tube([-.34,-.34,.72],[-.34,-.34,.9],.137,rubber);
 rect(-1.71,.47,0,3.32,.13,.36,black);
 for(let i=0;i<25;i++)rect(-3.27+i*.13,.555,0,.07,.061,.41,steel);
 for(let x of [-2.6,-1.13]){
  rect(x,.71,0,.27,.31,.48,steel);
  shaft(x-.115,x+.115,1.03,.31,black);
  for(let z of [-1,1])pin(x,.71,.25*z,.048,edge);
 }
 shaft(-3.98,-3.05,1.03,.28,dark);
 for(let i=0;i<8;i++)shaft(-3.96+i*.045,-3.94+i*.045,1.03,.294,steel);
 shaft(-4.01,-3.99,1.03,.23,blue);
 shaft(-3.05,-2.73,1.03,.277,dark,.16);
 shaft(-2.79,-.91,1.03,.18,steel);
 shaft(-.93,-.19,1.03,.18,dark,.349);
 shaft(-.19,.31,1.03,.35,dark);
 shaft(.28,.34,1.03,.36,black);
 shaft(.34,.355,1.03,.3,blue);
 tube([-1.91,1.03,0],[-1.91,1.45,0],.2,steel);
 tube([-1.91,1.34,0],[-1.91,1.49,0],.238,dark);
 tube([-1.91,1.03,-.29],[-1.91,1.03,.29],.201,dark);
 pin(-1.91,1.03,.29,.147,steel);
 for(let z of [-1,1]){
   pin(1.17,-.14,z*.24,.15,dark);
   tube([1.2,-.2,z*.24],[3.41,-.31,z*.32],.069,dark);
   tube([1.41,-.21,z*.24],[2.42,-.26,z*.277],.089,steel);
   tube([3.36,-.31,z*.32],[3.61,-.31,z*.32],.137,black);
 }
 let yaw=-.16,pitch=.18,zoom=1,frame=0;
 const project=([x,y,z])=>{
  const a=x*Math.cos(yaw)+z*Math.sin(yaw),b=z*Math.cos(yaw)-x*Math.sin(yaw);
  return [a,y*Math.cos(pitch)-b*Math.sin(pitch),y*Math.sin(pitch)+b*Math.cos(pitch)];
 };
 function draw(){
  frame=0;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(window.devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  const scale=Math.min(w/15,h/(4.75+11*Math.abs(Math.sin(yaw)*Math.sin(pitch))))*zoom;
  const plot=p=>{
    const [a,b,c]=project(p),s=scale*26/(26-c);
    return [w/2+s*a,h/2-s*b,c];
  };
  const shapes=faces.map(f=>{
    const pts=f.pts.map(plot);
    const z=pts.reduce((s,p)=>s+p[2],0)/pts.length;
    const n=project(f.normal),sign=n[2]<0?-1:1;
    const lum=.83+Math.max(0,(-.34*n[0]+.87*n[1]+.38*n[2])*sign)*1.14;
    const spec=48*Math.pow(Math.max(0,(n[1]*.47+n[2]*.88)*sign),20)+10*Math.abs(n[1]);
    return {pts,z,color:'rgb('+f.c.map(a=>Math.round(a*lum+spec)).join(',')+')'}
  }).sort((a,b)=>a.z-b.z);
  ctx.lineWidth=.7;ctx.lineJoin='round';
  for(const face of shapes){
   ctx.fillStyle=ctx.strokeStyle=face.color;
   ctx.beginPath();for(const p of face.pts)ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fill();ctx.stroke();
  }
  const targets=[[-1.97,1.3,0],[-5.96,0,0],[4.02,0,0]];
  pins.forEach((b,i)=>{
   const [x,y]=plot(targets[i]);b.style.left=x+'px';b.style.top=y+'px';
   b.hidden=Math.abs(Math.cos(yaw))<.29||x<15||x>w-15||y<13||y>h-13;
  });
 }
 function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
 let last=null;
 canvas.onpointerdown=e=>{last=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{
  if(!last)return;
  yaw+=(e.clientX-last[0])*5/canvas.clientWidth;
  pitch+=(e.clientY-last[1])*4/canvas.clientHeight;
  last=[e.clientX,e.clientY];redraw()
 };
 canvas.onlostpointercapture=()=>last=null;
 canvas.onkeydown=e=>{
   const a={ArrowLeft:[-.13,0],ArrowRight:[.13,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];
   if(a){e.preventDefault();yaw+=a[0];pitch+=a[1];redraw()}
 };
 side.onclick=()=>{yaw+=Math.PI;redraw()};
 reset.onclick=()=>{yaw=-.16;pitch=.18;zoom=1;redraw()};
 const observer=new ResizeObserver(redraw);observer.observe(canvas);redraw();
 return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
}
