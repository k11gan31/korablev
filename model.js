// Декоративная модель для досье Коршуна. Условные размеры в пространстве сцены.
function mountRifle(canvas,pins,side,reset){
 const ctx=canvas.getContext('2d'), faces=[],tau=Math.PI*2;
 const dark=[47,52,55],rubber=[32,33,33],steel=[64,71,74],black=[19,21,24],blue=[23,92,111],edge=[122,126,122],grip=[57,58,49];
 const cloth=[101,96,73],brass=[179,148,93],ink=[12,14,15],paint=[159,170,167];
 const diff=(a,b)=>a.map((v,i)=>v-b[i]);
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
 const norm=v=>{const d=Math.hypot(...v)||1;return v.map(p=>p/d)};
 function face(pts,c,smooth){
  const normal=norm(cross(diff(pts[1],pts[0]),diff(pts[2],pts[0])));
  faces.push({pts,c,normal,smooth,screen:pts.map(()=>new Float64Array(6))});
 }
 function extrude(path,d,c,z=0){
  let a=path.map(p=>[...p,z+d/2]),b=path.map(p=>[...p,z-d/2]);
  face(a,c);face(b,c);
  for(let i=0;i<a.length;i++){const j=(i+1)%a.length;face([a[i],b[i],b[j],a[j]],c)}
 }
 function rect(x,y,z,w,h,d,c,bevel=.02){
  const a=w/2,b=h/2,f=Math.min(bevel,a*.75,b*.75);
  extrude([[-a+f,-b],[a-f,-b],[a,-b+f],[a,b-f],[a-f,b],[-a+f,b],[-a,b-f],[-a,-b+f]].map(([m,n])=>[x+m,y+n]),d,c,z)
 }
 function tube(p,q,r,c,r2=r,N=16){
  const axis=norm(diff(q,p)),u=norm(cross(axis,Math.abs(axis[1])>.9?[0,0,1]:[0,1,0])),v=cross(axis,u);
  const ring=(center,rad)=>Array.from({length:N},(_,i)=>center.map((a,j)=>a+rad*(Math.cos(tau*i/N)*u[j]+Math.sin(tau*i/N)*v[j])));
  const a=ring(p,r),b=ring(q,r2);
  for(let i=0;i<N;i++){const j=(i+1)%N;const radial=k=>norm(diff(a[k],p).map((v,t)=>v/r+axis[t]*(r-r2)/Math.hypot(...diff(q,p))));
    const m=radial(i),n=radial(j);
    face([a[i],b[i],b[j],a[j]],c,N>=12?[m,m,n,n]:null)}
  face(a,c);face(b,c)
 }
 const shaft=(l,r,y,rad,c,end=rad,z=0)=>tube([l,y,z],[r,y,z],rad,c,end,22);
 const pin=(x,y,z,r,c)=>tube([x,y,z],[x,y,z+Math.sign(z)*.036],r,c,r,10);
 rect(-6.52,-.2,0,.29,1.34,.61,rubber,.1);
 rect(-6.29,-.2,0,.15,1.21,.54,steel);
 for(let i=0;i<8;i++)rect(-6.68,-.7+i*.14,0,.045,.046,.56,black);
 rect(-5.34,-.14,0,1.88,1.08,.5,grip,.1);
 rect(-4.82,-.05,0,1.25,.84,.48,dark);
 rect(-6.14,-.14,0,.09,1.15,.53,black);
 for(let i=0;i<6;i++)rect(-5.94+i*.088,-.14,0,.09,1.1,.535+i*.002,i%2?[92,89,69]:cloth,.035);
 rect(-5.46,.38,0,1.74,.14,.55,black);
 rect(-5.43,.455,0,1.6,.22,.59,rubber,.06);
 rect(-2.05,.066,0,4.67,.63,.52,dark,.09);
 rect(-2.16,.365,0,4.4,.045,.42,steel);
 extrude([[-3.27,-.22],[-2.23,-.22],[-2.36,-.48],[-3.27,-.39]],.42,dark);
 extrude([[-2.63,-1.31],[-2.03,-1.38],[-2.01,-1.51],[-2.68,-1.45]],.51,rubber);
 rect(-3.71,-.9,0,.89,1.25,.43,dark,.06);
 rect(-3.72,-1.52,0,1,.12,.51,black);
 rect(-3.75,-.28,0,1.17,.19,.57,steel);
 extrude([[-2.36,-.21],[-1.64,-.23],[-1.8,-.53],[-2.06,-1.43],[-2.62,-1.37],[-2.3,-.53]],.46,grip);
 for(let i=0;i<7;i++)rect(-2.17-i*.038,-.62-i*.1,0,.36,.043,.48,black);
 for(let z of [-1,1]){
   for(let i=0;i<3;i++){
     rect(-4+i*.288,-.93,z*.226,.145,.94,.034,steel);
     rect(-4+i*.288,-.93,z*.244,.103,.89,.012,dark);
   }
   for(let x of [-6.06,-5.26,-4.68,-4.26,-3.88,-1.79,-.87,.07]){
     const y=x<-4.4?-.18:-.09;
     tube([x,y,z*.25],[x,y,z*.284],.06,black,.06,10);
     tube([x,y,z*.284],[x,y,z*.292],.041,edge,.041,8);
     tube([x,y,z*.292],[x,y,z*.294],.023,ink,.023,6);
   }
   rect(-2.82,.1,z*.28,1.42,.19,.039,black);
   rect(-2.65,.12,z*.312,.78,.115,.042,steel);
   rect(-4.86,-.08,z*.26,.61,.63,.025,dark);
   rect(-4.86,-.08,z*.278,.48,.49,.016,grip);
   rect(-3.88,.12,z*.27,.64,.15,.03,steel);
   rect(-3.88,.12,z*.29,.59,.11,.015,black);
   for(let i=0;i<6;i++)rect(-4.1+i*.085,.12,z*.3,.04,.054,.01,edge);
   rect(-.58,-.045,z*.263,.32,.091,.015,black);
   rect(-.58,-.045,z*.273,.22,.026,.01,brass);
   for(let i=0;i<6;i++)rect(-2.22-i*.037,-.66-i*.109,z*.242,.34,.028,.018,steel);
   rect(-2.79,.26,z*.269,2.36,.021,.021,edge);
   rect(-2.79,-.176,z*.269,2.36,.026,.021,black);
 }
 tube([-1.75,-.68,0],[-.94,-.68,0],.052,dark);
 tube([-.94,-.68,0],[-.87,-.21,0],.052,dark);
 tube([-1.42,-.2,0],[-1.51,-.51,0],.047,steel);
 tube([-1.51,-.51,0],[-1.44,-.55,0],.033,steel);
 rect(-.55,-.27,0,1.84,.17,.5,rubber);
 rect(.52,.02,0,1.77,.46,.47,steel,.1);
 for(let z of [-1,1])for(let i=0;i<5;i++)rect(-.11+i*.305,.03,z*.24,.2,.12,.04,black,.05);
 shaft(1.28,5.65,.043,.128,steel,.107);
 for(const x of [1.7,1.78,4.78,5.46])shaft(x,x+.038,.043,.134,dark);
 shaft(1.23,1.43,.04,.25,dark);shaft(1.45,1.65,.04,.17,black);
 shaft(5.51,5.7,.04,.14,dark);shaft(5.68,5.88,.04,.14,dark,.25);
 for(let z of [-1,1])rect(6.24,.043+z*.235,0,1.02,.1,.56,dark,.04);
 for(let i=0;i<4;i++)rect(5.8+i*.29,.043,0,.136,.48,.535,steel);
 shaft(6.73,6.78,.04,.195,dark);
 shaft(6.78,6.785,.04,.13,ink);
 for(const z of [-1,1]){
   for(let k=0;k<4;k++)rect(-6.28,-.52+.21*k,z*.276,.077,.14,.022,black);
   for(let k=0;k<10;k++)rect(-5.94+k*.047,-.48,z*.28,.025,.032,.012,cloth);
   tube([-1.91,1.03,z*.312],[-1.91,1.03,z*.342],.135,dark,.135,18);
   rect(-1.91,1.03,z*.344,.173,.025,.012,black);
   rect(-1.91,1.218,z*.294,.017,.048,.015,brass);
 }
 rect(4.93,.2,0,.085,.35,.13,dark);
 shaft(4.83,5.03,.043,.141,dark);
 tube([-.21,.08,.24],[-.34,-.34,.76],.069,steel);
 tube([-.34,-.34,.72],[-.34,-.34,.9],.137,rubber);
 for(let j=0;j<5;j++)tube([-.34,-.34,.735+j*.032],[-.34,-.34,.746+j*.032],.141,dark);
 pin(-.34,-.34,.88,.09,steel);
 // Ободки, кольца оптики и обозначения на барабане
 for(const x of [-2.6,-1.13]){
   for(const dx of [-.13,.1])shaft(x+dx,x+dx+.03,1.03,.293,steel);
   for(const z of [-1,1]){
     rect(x,1.025,z*.29,.28,.089,.12,steel);
     pin(x,1.025,z*.332,.033,black);
   }
 }
 for(let j=0;j<24;j++){
   const a=j*tau/24, x=-1.91+.237*Math.cos(a),z=.237*Math.sin(a);
   tube([x,1.35,z],[x,1.47,z],.012,steel,.012,5);
   tube([x,1.318,z],[x,1.34,z],.008,paint,.008,4);
 }
 for(const [x,r] of [[-3.08,.29],[-2.86,.246],[-.93,.192],[-.2,.36],[.2,.36],[.26,.362]])shaft(x,x+.028,1.03,r,steel);
 for(const sign of [-1,1]){
   const x=sign>0?.355:-4.01,r=sign>0?.304:.229;
   for(let i=0;i<36;i++){
     const a=tau*i/36,b=tau*(i+1)/36;
     const pt=(t,R,h)=>[x+sign*h,1.03+R*Math.cos(t),R*Math.sin(t)];
     face([pt(a,r,0),pt(b,r,0),pt(b,r,.055),pt(a,r,.055)],black);
     face([pt(a,r,.055),pt(b,r,.055),pt(b,r+.046,.055),pt(a,r+.046,.055)],dark);
     face([pt(a,r+.046,.055),pt(b,r+.046,.055),pt(b,r+.046,-.025),pt(a,r+.046,-.025)],steel);
   }
 }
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

 // Небольшая синяя роза на щеке приклада
 for(const z of [-1,1]){
  const cx=-4.86;
  for(let i=0;i<5;i++){
   const a=i*tau/5,x=cx+Math.sin(a)*.083,y=-.08+Math.cos(a)*.083;
   tube([x,y,.289*z],[x,y,.295*z],.072,[63,101,123],.07,7);
  }
  tube([cx,-.08,.295*z],[cx,-.08,.3*z],.052,brass,.052,8);
 }
 const base=faces.length;
 let deployed=false;
 function bipod(){
  faces.length=base;
  for(const z of [-1,1]){
   const point=t=>[1.17+t*(deployed?.65:2.3),-.16-t*(deployed?1.92:.16),z*(.245+t*(deployed?.9:.09))];
   pin(1.17,-.14,z*.24,.17,dark);
   pin(1.17,-.14,z*.28,.086,steel);
   tube(point(0),point(.98),.063,dark);
   tube(point(.08),point(.61),.091,steel);
   for(let k=0;k<8;k++)tube(point(.1+k*.034),point(.118+k*.034),.1,black);
   tube(point(.55),point(.63),.105,black);
   tube(point(.91),point(.96),.096,steel);
   tube(point(.96),point(1.04),.126,rubber,.16);
  }
 }
 bipod();
 // Буфер глубины позволяет корректно пересекать мелкие детали при любом ракурсе.
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let yaw=-.36,pitch=.20,zoom=1,fy=0,focus=0,frame=0,depth,img,settle;
 const targets=[[-1.91,1.46,0],[-5.43,.52,0],[4.03,.04,0]];
 const controls=canvas.closest('.armory');
 const get=id=>controls.querySelector('#'+id);
 let markers=true,drag=false,lastZoom;
 function draw(){
  frame=0;
  const W=canvas.clientWidth,H=canvas.clientHeight;
  if(!W||!H)return;
  const ratio=drag?1:Math.min(2.4,Math.sqrt(2400000/(W*H)));
  const w=Math.round(W*ratio),h=Math.round(H*ratio);
  if(!img||img.width!==w||img.height!==h){
   canvas.width=w;canvas.height=h;
   img=ctx.createImageData(w,h);depth=new Float32Array(w*h);
  }
  const data=img.data;
  depth.fill(-100);data.fill(0);
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  function rotate([x,y,z]){
   const b=z*cy-x*sy;
   return [x*cy+z*sy,y*cp-b*sp,y*sp+b*cp];
  }
  const scale=Math.min(w/14.95,h/((deployed?5.05:4.1)+12*Math.abs(sy*sp)))*zoom;
  const pan=clamp((zoom-1)*1.6,0,1);
  const center=rotate([focus*pan,fy*pan-(deployed?.26*(1-pan):0),0]);
  function project(p){
   const [x,y,z]=rotate(p),k=scale*36/(36-z);
   return [w*.5+(x-center[0])*k,h*.5-(y-center[1])*k,z];
  }
  function light(n,c,pt){
   let [x,y,z]=rotate(n);
   if(z<0){x=-x;y=-y;z=-z}
   const matte=c===cloth||c===grip||c===rubber||c===ink;
   const shine=matte ? .14 : c===black ? .35 : 1;
   const lum=.53+.81*Math.max(0,-.36*x+.77*y+.46*z);
   const key=Math.pow(Math.max(0,-.23*x+.5*y+.835*z),27)*93*shine;
   const rim=Math.pow(1-z,3)*shine*98;
   const cool=Math.pow(Math.max(0,.51*x-.65*y+.56*z),14)*44*shine;
   if(c===blue){
    const a=pt[1]-1.03,b=pt[2];
    return [16+80*Math.max(0,a),59+210*a+58*b,89+145*a+88*b];
   }
   return [c[0]*lum+key+rim*.98+cool*.59,c[1]*lum+key*.92+rim+cool*.83,c[2]*lum+key*.8+rim*1.04+cool];
  }
  function triangle(a,b,c){
   const l=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),r=Math.min(w-1,Math.floor(Math.max(a[0],b[0],c[0])));
   const t=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),u=Math.min(h-1,Math.floor(Math.max(a[1],b[1],c[1])));
   if(l>r||t>u)return;
   const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;
   if(Math.abs(det)<.00001)return;
   const di=ey/det,dj=-dy/det;
   for(let y=t;y<=u;y++){
    let i=((l-a[0])*ey-(y-a[1])*ex)/det,j=((y-a[1])*dx-(l-a[0])*dy)/det;
    for(let x=l,k=y*w+l;x<=r;x++,i+=di,j+=dj,k++){
     if(i<-.00001||j<-.00001||i+j>1.00001)continue;
     const m=1-i-j,z=m*a[2]+i*b[2]+j*c[2];
     if(z<=depth[k])continue;
     depth[k]=z;
     const p=k*4;
     for(let q=0;q<3;q++)data[p+q]=m*a[q+3]+i*b[q+3]+j*c[q+3];
     data[p+3]=255;
    }
   }
  }
  for(const f of faces){
   const flat=f.smooth||f.c===blue?null:light(f.normal,f.c);
   const points=f.screen;
   for(let i=0;i<points.length;i++){
    const pt=f.pts[i],v=points[i],x=pt[0]*cy+pt[2]*sy,b=pt[2]*cy-pt[0]*sy;
    const y=pt[1]*cp-b*sp,z=pt[1]*sp+b*cp,s=scale*36/(36-z);
    v[0]=w*.5+(x-center[0])*s;v[1]=h*.5-(y-center[1])*s;v[2]=z;
    const rgb=flat||light(f.smooth?.[i]||f.normal,f.c,pt);
    v[3]=rgb[0];v[4]=rgb[1];v[5]=rgb[2];
   }
   for(let j=2;j<points.length;j++)triangle(points[0],points[j-1],points[j]);
  }
  // Контактные тени и тонкий блик на потёртых рёбрах.
  if(!drag){
   const d=Math.max(3,Math.round(scale*.044)),offsets=[d,-d,w*d,-w*d,d*2+w*d,-d*2-w*d,d*2-w*d,w*d-d*2];
   for(let k=0;k<depth.length;k++){
    const z=depth[k];if(z===-100)continue;
    let shade=0;
    for(const o of offsets){
     const diff=depth[k+o]-z;
     if(diff>.045&&diff<1.1)shade+=.073;
    }
    const wear=depth[k-w]<z-.055||depth[k-1]<z-.05;
    const noise=((Math.imul(k,16807)^Math.imul(k,70139)>>>7)&255)/255;
    const extra=(noise-.5)*15+(wear?28+noise*60:0);
    for(let q=k*4;q<k*4+3;q++)data[q]=data[q]*(1-shade)+extra;
   }
  }
  ctx.putImageData(img,0,0);
  pins.forEach((button,i)=>{
   const [x,y]=project(targets[i]),dir=i===2?1:-1;
   const px=x/ratio,py=y/ratio+dir*(W<520?25:32);
   button.hidden=!markers||zoom>1||Math.abs(cy)<.38||px<16||px>W-16||py<15||py>H-15;
   button.style.left=px+'px';button.style.top=py+'px';
  });
  get('marks').setAttribute('aria-pressed',markers&&zoom===1);
  if(zoom===lastZoom)return;
  lastZoom=zoom;
  get('magnify').textContent=zoom.toFixed(1).replace('.',',')+'×';
  controls.querySelector('.orbit span').textContent=zoom>1?'Потяни для перемещения · Сбросить для общего вида':'Потяни для вращения · Колесо или щипок для масштаба';
  get('out').disabled=zoom<=1;get('in').disabled=zoom>=5;
 }
 function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
 function fast(){
   drag=true;clearTimeout(settle);settle=setTimeout(()=>{drag=false;redraw()},140);redraw()
 }
 const pointers=new Map();
 function distance(){const [a,b]=[...pointers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])||1}
 function magnify(v){zoom=clamp(v,1,5);if(zoom===1)focus=fy=0;redraw()}
 canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
 };
 canvas.onpointermove=e=>{
   const a=pointers.get(e.pointerId);if(!a)return;
   const before=pointers.size===2?distance():0;
   pointers.set(e.pointerId,[e.clientX,e.clientY]);
   if(before)magnify(zoom*distance()/before);
   else{
    const dx=(e.clientX-a[0])/canvas.clientWidth;
    if(zoom>1&&!e.shiftKey){
     fy=clamp(fy+(e.clientY-a[1])*4.4/(zoom*canvas.clientHeight),-2,1.6);
     focus=clamp(focus-14*dx/zoom*Math.sign(Math.cos(yaw)),-6.45,6.45);
    }else{yaw+=dx*5;
    pitch+=(e.clientY-a[1])*3/canvas.clientHeight;}
   }
   fast();
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{pointers.delete(e.pointerId);drag=false;redraw()};
 canvas.onwheel=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();magnify(zoom*Math.exp(-.0016*e.deltaY));fast()};
 canvas.onkeydown=e=>{
  const a={ArrowLeft:[-.13,0],ArrowRight:[.13,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];
  if(a){e.preventDefault();yaw+=a[0];pitch+=a[1];fast()}
  if(['+','=','-'].includes(e.key)){e.preventDefault();magnify(zoom+(e.key==='-'?-.5:.5))}
 };
 get('in').onclick=()=>magnify(zoom+.5);get('out').onclick=()=>magnify(zoom-.5);
 get('legs').onclick=e=>{magnify(1);deployed=!deployed;bipod();e.currentTarget.setAttribute('aria-pressed',deployed);redraw()};
 get('marks').onclick=e=>{if(zoom>1){magnify(1);markers=true}else markers=!markers;e.currentTarget.setAttribute('aria-pressed',markers);redraw()};
 side.onclick=()=>{yaw+=Math.PI;redraw()};
 reset.onclick=()=>{
  yaw=-.36;pitch=.2;focus=fy=0;zoom=1;deployed=false;markers=true;bipod();
  get('legs').setAttribute('aria-pressed','false');get('marks').setAttribute('aria-pressed','true');redraw()
 };
 controls.querySelectorAll('[data-part]').forEach(btn=>btn.addEventListener('click',()=>{
   const n=Number(btn.dataset.part);
   yaw=Math.cos(yaw)<0?Math.PI-.14:-.14;pitch=.13;focus=targets[n][0];fy=n===0?.8:0;zoom=n===0?2.2:2.1;redraw()
 }));
 const observer=new ResizeObserver(redraw);observer.observe(canvas);redraw();
 return ()=>{observer.disconnect();cancelAnimationFrame(frame);clearTimeout(settle)};
}
