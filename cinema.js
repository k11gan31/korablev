(()=>{
 const desk=document.querySelector('.desk-scene'),again=document.querySelector('#again');
 const box=document.createElement('dialog');
 box.id='film';box.setAttribute('aria-label','Воспоминания Ильи Кораблёва');
 box.innerHTML=`<video playsinline preload="none" poster="assets/awake.webp" aria-label="Воспоминания Коршуна. Музыка без речи"></video>
 <div class="title">Коршун &nbsp; / &nbsp; Воспоминания</div>
 <div class="begin"><button class="btn gold" autofocus>▶ &nbsp; Смотреть</button><p role="status">35 секунд · со звуком</p></div>
 <button class="skip">К столу →</button>`;
 document.body.append(box);
 const movie=box.querySelector('video'),play=box.querySelector('.btn'),skip=box.querySelector('.skip'),msg=box.querySelector('p');
 const quiet=matchMedia('(prefers-reduced-motion: reduce)');
 let leaving=false,wasPlaying=[];
 desk.tabIndex=-1;
 function aim(){
   const rect=desk.getBoundingClientRect();
   window.scrollBy({top:Math.max(document.querySelector('#desk').getBoundingClientRect().top,rect.top-Math.max(0,(innerHeight-rect.height)/2)),behavior:'instant'});
   return desk.getBoundingClientRect();
 }
 window.centerKorshunDesk=aim;
 function open(){
   leaving=false;box.className='';movie.controls=false;
   wasPlaying=[...document.querySelectorAll('audio')].filter(a=>!a.paused);
   wasPlaying.forEach(a=>a.pause());
   msg.textContent='35 секунд · со звуком';
   box.showModal();aim();
 }
 function close(){
   movie.pause();box.close();movie.removeAttribute('src');movie.load();
   wasPlaying.forEach(a=>a.play().catch(()=>{}));wasPlaying=[];
 }
 async function finish(ended){
   if(leaving||!box.open)return;
   leaving=true;movie.pause();movie.controls=false;
   history.replaceState(history.state,'','#desk');
   const d=aim(),w=Math.min(innerWidth,innerHeight*2);
   if(ended&&!quiet.matches&&movie.animate){
     const target='translate('+(d.left+d.width/2-innerWidth/2)+'px,'+(d.top+d.height/2-innerHeight/2)+'px) scale('+d.width/w+')';
     const a=movie.animate([{transform:'none'},{transform:target}],{duration:600,easing:'cubic-bezier(.2,.65,.3,1)',fill:'forwards'});
     const bg=box.animate([{backgroundColor:'#050606'},{backgroundColor:'transparent'}],{duration:600,fill:'forwards'});
     box.classList.add('landing');
     await a.finished.catch(()=>{});
     const fade=movie.animate([{opacity:1},{opacity:0}],{duration:370,fill:'forwards'});
     await fade.finished.catch(()=>{});
     a.cancel();bg.cancel();fade.cancel();
   }
   close();aim();desk.focus({preventScroll:true});
 }
 play.onclick=()=>{
   box.classList.add('running');movie.controls=true;
   movie.src='assets/awakening.mp4';
   movie.play().catch(()=>{
    if(leaving||!box.open)return;
    box.classList.remove('running');movie.controls=false;
    msg.textContent='Не удалось запустить видео. Можно сразу перейти к столу.';
   });
 };
 movie.onended=()=>finish(true);
 skip.onclick=()=>finish(false);
 box.oncancel=e=>{e.preventDefault();finish(false)};
 again.hidden=false;again.onclick=open;
 window.addEventListener('hashchange',()=>{if(box.open&&!leaving)close()});
 if(location.hash==="#desk") window.addEventListener("load",()=>{if(location.hash==="#desk")requestAnimationFrame(aim)});
 if(!location.hash||location.hash==='#film')open();
})();
