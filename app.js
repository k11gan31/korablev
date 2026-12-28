'use strict';
(()=>{
const $=s=>document.querySelector(s);
const svg=name=>`<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const files={
  ...Object.fromEntries("var lily margaret cats pup ward letterBen winter window tiles oxide rook".split(" ").map(k=>[k,"assets/ink-"+k+".webp"])),
  friends:'assets/friends.webp',home:'assets/home.webp',fold:'assets/fold.webp',brass:'assets/brass.webp',
  metal:'assets/metal.webp',blank:'assets/blank.webp',crossback:'assets/cross-back.webp',medalback:'assets/medal-back.webp',
  cover:'assets/cover.webp',journal:'assets/journal.webp',
  chuvash:'assets/sketch-chuvash.webp',mountains:'assets/sketch-mountains.webp',
  order:'assets/order.webp',medal:'assets/medal.webp',icon:'assets/icon.webp',tag:'assets/tag.webp'
};
const exhibits={
  awards:[
    {pic:'order',title:'Орден Мужества',mark:'Северный Кавказ · 2006',quote:'«Если бы не твой фланг, всем бы хана. Представлю к ордену».',who:'Майор Байкал',
     body:'После засады на пути к точке эвакуации Байкал пообещал представить Илью к ордену. Из восьми человек домой вернулись пятеро. В кармане у Коршуна лежал жетон радиста.',
     related:[['bio/5','Второй заход'],['relics/2','Жетон Чуваша']]},
    {pic:'medal',title:'Медаль «За отвагу»',mark:'Цхинвал · Август 2008',quote:'«Ты защищал. Это война».',who:'Майор Байкал',
     body:'С чердака пятиэтажки Илья прикрывал единственный уцелевший проход, по которому из квартала выходили мирные жители. За Цхинвал он получил вторую награду. В ту ночь Илья не спал.',
     related:[['bio/6','Грузия'],['bio/8','Наконец домой']]}
  ],
  relics:[
    {pic:'icon',title:'Складень',mark:'Сергиев Посад',quote:'«Складень на столе, лампадка теплится. Помолись за меня, Николай Чудотворец».',who:'Из дневника, 15 марта 2017',
     body:'Маленький складень Илье дала мать. Перед первым боевым выходом он перекрестился, поцеловал иконку и спрятал её в карман. Спустя годы складень всё ещё был с ним на базе BSAA.',
     related:[['bio/4','Первый порох'],['diary/1','15 марта 2017']]},
    {pic:'tag',title:'Жетон Чуваша',mark:'Северный Кавказ · 2006',quote:'«Че, Коршун, как ты там? Не скучаешь? Долго еще прятаться будешь?»',who:'Из дневника, 3 июня 2017',
     body:'Серёга, позывной «Чуваш», был радистом. За сутки до засады они с Ильёй сидели в одном окопе. Обратно в вертолёте Коршун вёз его жетон рядом с иконкой. Спустя годы Серёга приснился ему и снова улыбался.',
     related:[['bio/5','Второй заход'],['diary/6','3 июня · Чуваш']]}
  ]
};
const connections={
 'bio/4':[['relics/1','Складень']],
 'bio/5':[['awards/1','Орден Мужества'],['relics/2','Жетон Чуваша']],
 'bio/6':[['awards/2','Медаль «За отвагу»']],
 'bio/8':[['awards/1','Боевые награды']],
 'bio/9':[['diary/1','Начало дневника']],
 'diary/1':[['relics/1','Складень']],
 'diary/6':[['relics/2','Жетон Чуваша'],['bio/5','Второй заход']],
 'diary/5':[['rifle/1','АСВК · Осмотреть']],
 'diary/10':[['radio/1','Запись переговоров']],
 'diary/9':[['bio/4','Первый порох']]
};
const labels={bio:'Личное дело',diary:'Личный дневник',awards:'Боевые награды',relics:'Личные вещи'};
const signs={bio:'folder',diary:'book',awards:'award',relics:'box'};
const sections={bio:archiveData.bio,diary:archiveData.diary,...exhibits};
const viewer=$('#viewer'),pages=$('#pages'),opts=$('#reading-options'),light=$('#lightbox');
const menu=$('#menu'),nav=$('#nav'),wide=$('#wide'),sound=$('#sound'),wind=$('#wind');
const originalTitle=document.title;
const getPref=key=>{try{return localStorage.getItem('korshun.'+key)}catch{return null}};
const setPref=(k,v)=>{try{localStorage.setItem('korshun.'+k,v)}catch{}};
let printed=getPref('printed')==='yes',fontSize=Number(getPref('size'))||0;
let section='',current=0,flashTimer;
const clamp=(v,a,b)=>Math.min(Math.max(v,a),b);
const pad=n=>String(n).padStart(2,'0');
const href=(type,idx)=>'#'+type+'/'+(idx+1);
const notice=message=>{
 const el=$('#notice');
 el.textContent=message;el.hidden=false;
 clearTimeout(flashTimer);flashTimer=setTimeout(()=>el.hidden=true,3000);
};
function toggleMenu(open){
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',open);
 menu.innerHTML=svg(open?'x':'menu');
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{
 if(!e.composedPath().includes(menu) && nav.classList.contains('open'))toggleMenu(false);
 if(e.target.closest('[href="#home"]'))window.scrollTo(0,0);
});
if(!document.fullscreenEnabled)wide.hidden=true;
wide.onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
 }catch{notice('Браузер не разрешил полноэкранный режим.')}
};
document.addEventListener('fullscreenchange',()=>{
 const full=!!document.fullscreenElement;
 wide.innerHTML=svg(full?'normal':'wide');
 wide.title=full?'Выйти из полноэкранного режима':'Во весь экран';
 wide.setAttribute('aria-label',wide.title);
});
wind.volume=.56;
function syncAudio(){
 const play=!wind.paused;
 sound.setAttribute('aria-pressed',play);
 $('#sound-state').textContent=play?'Звук вкл.':'Звук выкл.';
 sound.title=play?'Выключить звуки леса':'Включить звуки леса';
 if($('#quiet'))$('#quiet').hidden=!play; if(!play){$('#bell').pause();$('#pagesound').pause()}
}
wind.onplay=wind.onpause=syncAudio;
sound.onclick=async()=>{
 if(!wind.paused){wind.pause();return}
 try{await wind.play()}catch{syncAudio();notice('Не удалось включить звук в этом браузере.')}
};
const relatedLinks=links=>links?`<div class="links">${links.map(([target,label])=>
 `<a href="#${target}">${svg(signs[target.split('/')[0]])}${safe(label)}</a>`).join('')}</div>`:'';
const zoomButton=(pic,caption,css='')=>
 `<button class="illustration ${css}" data-zoom="${pic}" aria-label="Увеличить изображение. ${safe(caption)}">
 <img src="${files[pic]}" alt="${safe(caption)}"><span>${svg('zoom')}</span></button>`;
function options(reading){
 opts.innerHTML=`<button id="quiet" ${wind.paused?'hidden':''} aria-label="Выключить звук" title="Выключить звук">
 ${$('.wave').outerHTML}</button>`+
 (section==='diary'?'<button id="fontstyle" class="fontstyle"></button>':'')+
 (reading?'<button id="smaller" aria-label="Уменьшить шрифт">А−</button><button id="larger" aria-label="Увеличить шрифт">А+</button>':'');
 $('#quiet').onclick=()=>wind.pause();
 if(!reading)return;
 const adjust=delta=>{
   const el=$('.reading');
   const progress=el.scrollTop/Math.max(1,el.scrollHeight-el.clientHeight);
   fontSize=clamp(fontSize+delta,-1,3);
   setPref('size',fontSize);
   viewer.style.setProperty('--size',fontSize);
   viewer.classList.toggle('printed',printed);
   $('#smaller').disabled=fontSize<=-1;
   $('#larger').disabled=fontSize>=3;
   if($('#fontstyle')){
    $('#fontstyle').textContent=printed?'Рукописный':'Печатный';
    $('#fontstyle').title=printed?'Включить рукописный шрифт':'Включить печатный шрифт';
   }
   el.scrollTop=progress*(el.scrollHeight-el.clientHeight);
 };
 if($('#fontstyle'))$('#fontstyle').onclick=()=>{
   printed=!printed;setPref('printed',printed?'yes':'no');adjust(0);
 };
 $('#smaller').onclick=()=>adjust(-1);
 $('#larger').onclick=()=>adjust(1);
 adjust(0);
}
function reader(entries){
 const book=section==='diary',entry=entries[current],key=section+'/'+(current+1);
 const sketch=book && current===5?['chuvash','Чуваш в учебке']:book && current===8?['mountains','Воспоминания о первых выходах']:null;
 const list=entries.map((e,i)=>`<a href="${href(section,i)}" ${i===current?'aria-current="page"':''}>
   <span>${safe(e.label)}</span>${book?`<small>${safe(e.mark)}</small>`:''}</a>`).join('');
 const select=entries.map((e,i)=>`<option value="${i}" ${i===current?'selected':''}>${safe(e.label)}${book?' · '+safe(e.mark):''}</option>`).join('');
 const details=!book && current===0?`<dl class="details">${archiveData.facts.map(([a,b],i)=>`<div class="${i>5?'long':''}"><dt>${safe(a)}</dt><dd>${safe(b)}</dd></div>`).join('')}</dl>`:'';
 const body=entry.body.map((p,i)=>(entry.art?.[i]?zoomButton(...entry.art[i],"ink"):"")+`<p${p.startsWith('—')?' class="speech"':''}>${safe(p)}</p>`).join('');
 const last=current===entries.length-1;
 const insert=book?([['home','Сергиев Посад'],null,null,null,null,['friends','Серёга и Илья'],null,['home','Снимок из дома']][current]):null;
 pages.innerHTML=`<div class="book-layout">
  <aside class="chapters" aria-label="${book?'Записи':'Оглавление'}">
   <div class="chapter-head"><img src="${files[book?'journal':'cover']}" alt="">
   <div class="mini">${book?'Тетрадь Ильи':'Биография'}</div></div>
   <div class="chapter-list">${list}</div>
  </aside>
  <div class="mobile-list">${svg('list')}<select id="mobile-index" aria-label="${book?'Выбрать запись':'Выбрать главу'}">${select}</select>${svg('down')}</div>
  <div class="reading" role="region" tabindex="0" aria-label="${safe(entry.title)}">
    <div class="sheet">
      ${book?`<div role="navigation" class="tabs-ink" aria-label="Разделы дневника">${[[0,'2017'],[10,'Рисунки'],[18,'После плена']].map(([idx,label],j)=>`<a href="#diary/${idx+1}" ${(current<10?0:current<18?1:2)===j?'aria-current="true"':''}>${label}</a>`).join('')}</div>`:''}
      <div class="entry-head"><div class="mini">${safe(entry.mark)}</div><h3>${safe(entry.title)}</h3></div>
      ${book && current===0?`<p class="inside-cover">${safe(archiveData.intro)}</p>`:''}
      ${details}
      ${book && current===9?'<a class="radio-insert" href="#radio/1">'+svg('radio')+'Слушать переговоры · 00:40</a>':''}
      <article>${book&&current===2&&!printed?'<p class="scratch"><del>Всё в порядке.</del></p>':''}${body}</article>
      ${insert?'<a class="slip" href="'+(current===5?'#photo/1':'#tea/1')+'"><img src="'+files[insert[0]]+'" alt=""><span>'+insert[1]+'</span></a>':''}
      ${sketch?'<button class="pull" data-pull aria-expanded="false">'+svg('photo')+'Достать рисунок</button><div class="sketchslot" hidden>'+zoomButton(...sketch,'sketch')+'</div>':''}
      ${relatedLinks(connections[key])}
      <div class="pager">
        ${current?`<a href="${href(section,current-1)}">Назад</a>`:'<span></span>'}
        <span>${pad(current+1)} / ${pad(entries.length)}</span>
        ${last?'<a href="#home">К досье</a>':`<a href="${href(section,current+1)}">${book?'Следующая запись':current===0?'Читать биографию':'Далее'}</a>`}
      </div>
    </div>
  </div>
 </div>`;
 $('#mobile-index').onchange=e=>location.hash=href(section,Number(e.target.value));
 const active=$('.chapter-list [aria-current]');
 const chapters=$('.chapters');
 if(active.offsetTop+active.offsetHeight>chapters.clientHeight)
  chapters.scrollTop=active.offsetTop-chapters.clientHeight/2;
 const scroller=$('.reading');
 scroller.scrollTop=0;
 if(book){
  let x0=0,y0=0,touched=false;
  scroller.ontouchstart=e=>{
    touched=e.touches.length===1 && !e.target.closest('a,button');
    x0=e.touches[0].clientX;y0=e.touches[0].clientY;
  };
  scroller.ontouchend=e=>{
    if(!touched || e.touches.length || window.getSelection()?.toString())return;
    const x=e.changedTouches[0].clientX-x0,y=e.changedTouches[0].clientY-y0,idx=current+(x<0?1:-1);
    if(Math.abs(x)>65 && Math.abs(x)>Math.abs(y)*1.8 && entries[idx]) location.hash=href(section,idx);
  };
  scroller.classList.toggle('ripped',current===7||current===9);
 }
 scroller.focus({preventScroll:true});
}
// Интерактивные материалы и точки на столе
let returnDesk=false,dispose=null;
const desc={trunk:['Армейский ящик','box'],docs:['Архив BSAA','folder'],atlas:['Карта службы','scope'],tuner:['Приёмник','radio'],last:['Письмо домой','book'],
  case:['Наградной футляр','award'],photo:['Снимок из архива','photo'],tea:['Чай остыл','photo'],
  letter:['Неотправленное письмо','book'],radio:['Радиоэфир','radio'],rifle:['Личное оружие','scope']
};
for(const [key,[title,icon]] of Object.entries(desc)){
 labels[key]=title;signs[key]=icon;sections[key]=[{title}];
}
const pins=[
 ['diary/1','Дневник',37.7,62,19,50],
 ['case/1','Награды',15.5,51,16,32],
 ['relics/1','Складень',13.2,83.5,17,25],
 ['relics/2','Жетон Чуваша',69.3,83,10,12],
 ['photo/1','Фотография',69.5,61,20,28],
 ['radio/1','Рация',89,63,11,46],
 ['rifle/1','Винтовка АСВК',66,16,63,25],
 ['tea/1','Чашка чая',18.4,22,10,18],
 ['lamp','Лампа',6.8,10,11,18]
];
const linkPin=([key,name,x,y,w,h],pin)=>{
 const lamp=key==='lamp',tag=lamp?'button':'a';
 return `<${tag} ${lamp?'data-lamp aria-pressed="true"':`href="#${key}"`} aria-label="${name}" ${pin?`class="hotspot${x<16?' east':x>82?' west':''}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"`:'class="small-link"'}>
 ${pin?`<span class="pin">${svg(lamp?'lamp':'more')}</span><span class="tip">${name}</span>`:name}</${tag}>`;
};
$('#hotspots').innerHTML=pins.map(p=>linkPin(p,true)).join('');
$('#desk-list').innerHTML=pins.map(p=>linkPin(p,false)).join('');
$('.pin-toggle').onclick=()=>{
 const off=$('.desk-scene').classList.toggle('no-mark');
 $('.pin-toggle').setAttribute('aria-pressed',!off);
 $('.pin-toggle b').textContent=off?'Показать метки':'Скрыть метки';
};
document.querySelectorAll('[data-lamp]').forEach(b=>b.onclick=()=>{
 const dim=$('.desk-scene').classList.toggle('dim');
 document.querySelectorAll('[data-lamp]').forEach(a=>{
  a.setAttribute('aria-pressed',!dim);
  const t=a.querySelector('.tip')||a;
  t.textContent=dim?'Включить лампу':'Лампа';
 });
});
$('#back-desk').onclick=()=>{returnDesk=true;closeViewer()};
function setNav(){
 const desk=$('#desk').getBoundingClientRect().top<window.innerHeight*.45 && scrollY>40;
 nav.querySelectorAll('a').forEach(a=>{
  const on=a.hash===(desk?'#desk':'#home');
  a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
}
window.addEventListener('scroll',setNav,{passive:true});setNav();
function soundFx(id,requested=false){
 if(wind.paused&&!requested)return;
 const track=$('#'+id);track.currentTime=0;track.volume=id==='bell'?.42:.56;
 track.play().catch(()=>{});
}
function handleDiary(ev){
 const b=ev.target.closest('[data-pull]');
 if(!b)return;
 const slot=$('.sketchslot');
 slot.hidden=!slot.hidden;
 b.innerHTML=svg('photo')+(slot.hidden?'Достать рисунок':'Убрать рисунок');
 b.setAttribute('aria-expanded',!slot.hidden);
 if(!slot.hidden)slot.scrollIntoView({block:'nearest',behavior:'smooth'});
 soundFx('pagesound');
}
pages.addEventListener('click',handleDiary);
function special(entries){
 const actions={trunk,docs,atlas,tuner,last:lastLetter,radio:showRadio,case:showCase,photo:showPhoto,tea:showPhoto,letter:showLetter,rifle:showModel};
 if(actions[section])actions[section]();else exhibit(entries);
 pages.scrollTop=0;
 const title=pages.querySelector('h3');
 if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
}
function box(left,right,tail=''){
 pages.innerHTML=`<div class="showcase"><div class="display">
 <div class="exhibit-pic">${left}</div>
 <div class="description">${right}</div>${tail}</div></div>`;
}
function summary(o,links=o.related){
 return `<div class="mini">${safe(o.mark)}</div><h3>${safe(o.title)}</h3><p>${safe(o.body)}</p>
 <blockquote>${safe(o.quote)}<cite>${safe(o.who)}</cite></blockquote>${relatedLinks(links)}`;
}
function rotator(face,back,style,label){
 return `<div class="stage"><button class="turn-object ${style}" aria-label="${label}. Повернуть" aria-pressed="false">
 <span class="solid"><span class="front">${face}</span><span class="rear">${back}</span></span></button></div>
 <div class="turn-tools"><button class="control" id="flip">${svg('turn')}Перевернуть</button><button class="control" id="enlarge" aria-label="Увеличить предмет">${svg('zoom')}</button></div>`;
}
function bindTurn(pics,onFlip){
 const obj=$('.turn-object'),solid=$('.solid');
 let angle=0,x=0,y=0,initial=0,moved=false,drag=false,facing=false;
 function set(a,pitch=0){
  angle=a;solid.style.transform=`rotateX(${pitch}deg) rotateY(${a}deg)`;
  solid.style.setProperty('--shine',50+Math.sin(a*Math.PI/180)*46+'%');
 }
 function snap(a){
  solid.classList.remove('dragging');
  set(Math.round(a/180)*180);
  const rear=Math.abs(angle/180)%2===1;
  if(facing!==rear)onFlip?.(rear);
  facing=rear;obj.setAttribute('aria-pressed',rear);
  if(pics)$('#enlarge').dataset.zoom=pics[Number(rear)];
 }
 obj.onpointerdown=e=>{
   drag=true;moved=false;initial=angle;x=e.clientX;y=e.clientY;
   obj.setPointerCapture(e.pointerId);solid.classList.add('dragging');
 };
 obj.onpointermove=e=>{
  if(!drag)return;
  if(Math.hypot(e.clientX-x,e.clientY-y)>5)moved=true;
  if(moved)set(initial+(e.clientX-x)*1.15,clamp((y-e.clientY)*.32,-35,35));
 };
 obj.onpointerup=obj.onpointercancel=()=>{
  drag=false;if(moved)snap(angle);else solid.classList.remove('dragging');
 };
 obj.onclick=e=>{if(!moved||!e.detail)snap(angle+180);moved=false};
 $('#flip').onclick=()=>snap(angle+180);
 snap(0);
}
function exhibit(entries){
 const o=entries[current],aw=section==='awards';
 const other=entries.map((e,i)=>`<a href="${href(section,i)}" ${i===current?'aria-current="page"':''}>
 <img src="${files[e.pic]}" alt=""><span>${safe(e.title)}</span></a>`).join('');
 const sel=`<div class="selections">${other}</div>`;
 if(aw){
  const reverse=current?'medalback':'crossback';
  const ribbon='<span class="ribbon"><img src="'+files[o.pic]+'" alt=""></span>';
  const citation=current?'За мужество и отвагу, проявленные при прикрытии выхода мирных жителей из-под обстрела в г. Цхинвале.':'Во время выхода группы из засады на Северном Кавказе Кораблев И. А. вызвался обойти противника с фланга и обеспечил отход товарищей.';
  const paper=`<details class="citation"><summary>Наградной лист</summary><div class="award-page"><small>Художественная реконструкция</small><strong>Наградной лист</strong><b>Кораблев Илья Андреевич</b><p>${citation}</p><p>Представление к награде<br><b>${o.title}</b></p><span>Командир группы, майор</span><em>Байкал</em></div></details>`;
  box(rotator(`<img src="${files[o.pic]}" alt="">`,`${ribbon}<img class="metal-part" src="${files[reverse]}" alt="">`,'decoration '+o.pic,o.title),
   summary(o)+paper+`<a class="return-case" href="#case/1">${svg('box')}Вернуть в футляр</a>`,sel);
  bindTurn([o.pic,reverse]);
  $('.citation').ontoggle=e=>{if(e.target.open){soundFx('pagesound');e.target.scrollIntoView({block:'nearest'})}};
 }else if(current===1){
  const face=`<img src="${files.metal}" alt="">`,back=`<img src="${files.blank}" alt="">`;
  box(rotator(face,back,'dogtag','Жетон Чуваша')+`<a class="old-shot" href="#photo/1"><img src="${files.friends}" alt="">Достать фотографию</a>`,summary(o),sel);
  bindTurn(['metal','blank']);
 }else{
  box(`<div class="candle"><i></i></div>
   <button id="fold" aria-label="Открыть складень" aria-expanded="false"><span class="panel right-leaf"></span><span class="panel left-leaf"><span class="panel-face"></span><span class="panel-back"></span></span></button>
   <div class="turn-tools"><button id="fold-handle" class="control">Открыть складень</button><button class="control" data-zoom="fold" aria-label="Рассмотреть складень">${svg('zoom')}</button></div>
   <button id="ring" class="control">Услышать звон</button>`,
   `<div class="icon-story">${summary(o)}</div><blockquote id="fathers" hidden>«Защищать слабых — это и есть настоящая вера».<cite>Андрей Иванович, отец Ильи</cite></blockquote>`,sel);
  const fold=$('#fold'),bell=$('#bell');
  $('#fold-handle').onclick=fold.onclick=()=>{
   const open=$('.exhibit-pic').classList.toggle('opened');
   fold.setAttribute('aria-expanded',open);
   const t=open?'Закрыть складень':'Открыть складень';
   fold.setAttribute('aria-label',t);$('#fold-handle').textContent=t;
   $('#fathers').hidden=!open;
   if(open)soundFx('bell');else bell.pause();
  };
  const b=$('#ring');
  b.onclick=()=>{if(bell.paused)soundFx('bell',true);else bell.pause()};
  bell.onplay=()=>b.textContent='Остановить звон';
  bell.onpause=()=>b.textContent='Услышать звон';
  dispose=()=>{bell.onplay=bell.onpause=null};
 }
}
function showCase(){
 box(`<div class="velvet"><div class="tray"><a href="#awards/1" aria-label="Достать орден Мужества"><img src="${files.order}" alt="Орден Мужества"></a>
 <a href="#awards/2" aria-label="Достать медаль За отвагу"><img src="${files.medal}" alt="Медаль «За отвагу»"></a></div>
 <button id="lid" aria-label="Открыть футляр">${svg('award')}<span>И. А. Кораблев</span></button></div>
 <button class="control" id="unlock" aria-expanded="false">Открыть футляр</button>`,
 `<div class="mini">Служба · 2005–2010</div><h3>Два ордена, три медали</h3><p id="case-tip">В левом гнезде лежит орден Мужества, в правом — медаль «За отвагу». Обе награды Илья получил ещё до ухода в запас.</p>
 <blockquote>«Знаю. Чтобы свои домой вернулись».<cite>Коршун, последний разговор с Байкалом</cite></blockquote>
 ${relatedLinks([['bio/8','Наконец домой']])}`);
 const tray=$('.tray');tray.inert=true;
 $('#lid').onclick=$('#unlock').onclick=()=>{
  const opened=$('.velvet').classList.toggle('open');
  tray.inert=!opened;$('#lid').inert=opened;
  $('#unlock').textContent=opened?'Закрыть футляр':'Открыть футляр';
  $('#unlock').setAttribute('aria-expanded',opened);
  $('#case-tip').textContent=opened?'Достань орден Мужества или медаль «За отвагу». У каждой награды есть оборотная сторона и свой наградной лист.':'В левом гнезде лежит орден Мужества, в правом — медаль «За отвагу». Обе награды Илья получил ещё до ухода в запас.';
 };
}
function showPhoto(){
 const home=section==='tea',pic=home?'home':'friends';
 const text=home?'Дом. Сергиев Посад.':'Серёга и я. Кавказ, 2006 г.\nСмеётся, опять про гильзу вспомнил.';
 box(rotator(`<img src="${files[pic]}" alt="">`,`<span class="handnote">${text}</span>`,'snapshot','Фотография'),
 home?`<div class="mini">Сергиев Посад</div><h3>Чай давно остыл</h3><p>Под кружкой лежит фотография. На обороте проступил светлый круг от чая.</p>
 <blockquote>«Сказала, что в Лавру ходила, свечку ставила за мое здравие».<cite>Из дневника, 15 марта</cite></blockquote>${relatedLinks([['bio/2','Детство'],['diary/8','Сон']])}`:
 `<div class="mini">Северный Кавказ · 2006</div><h3>Серёга и Илья</h3><p id="hint">На обороте видны следы карандаша. Один уголок снимка чуть толще остальных.</p>
 <a class="letter-trigger" href="#letter/1" hidden>${svg('book')}Развернуть спрятанное письмо</a>
 ${relatedLinks([['diary/6','Воспоминание о Чуваше'],['relics/2','Жетон Чуваша']])}`);
 let turns=0;
 bindTurn([pic,pic],rear=>{
   turns++;soundFx('pagesound');
   if(!home){
    $('#hint').textContent=turns===1?'Из-под снимка показался край сложенного листка. Переверни фотографию ещё раз.':'Вдвое сложенный листок выпал из-за фотографии. Письмо обрывается на середине строки.';
    if(turns>=2){$('.letter-trigger').hidden=false;$('.snapshot').classList.add('found')}
   }
   $('#enlarge').hidden=rear;
 });
}
function showLetter(){
 pages.innerHTML=`<div class="showcase letter-bg"><section class="letter">
 <div class="mini">Не отправлено</div><h3>Серёг, привет.</h3>
 <p>Хотел тебя нарисовать по памяти. Три раза стирал рот. Получался какой-то серьёзный мужик, а ты ведь и для фотографии не мог двух секунд спокойно посидеть.</p>
 <p>Потом вспомнил, как тебе за шиворот гильза залетела. Вот тогда и получилось.</p>
 <p>У нас тут есть парень, Рук. Сегодня принёс мне чай. Сел рядом, помолчал, забрал обе кружки и ушёл. Ты тоже так делал, когда видел, что я не в духе.</p>
 <p>Слушай, я тебе тогда в вертолёте хотел сказать, что<span class="blot">…</span></p>
 <div class="links"><a href="#photo/1">${svg('photo')}К фотографии</a><a href="#diary/6">${svg('book')}3 июня</a></div></section></div>`;
 soundFx('pagesound');
}
function showRadio(){
 const stream=$('#comms');
 const cues=[
  [0,'Эфир','Помехи. Канал группы «Чарли».'],
  [.79,'Коршун','Альфа, я Коршун. Как слышите меня? Приём.'],
  [5.6,'Рук','Коршун, я Рук. В лаборатории бойцы USS.'],
  [11,'Рук','Внимание всем! Угроза особого уровня! Это Тиран!'],
  [15.77,'Коридор','За стеной слышны тяжёлые шаги.'],
  [18.9,'Коршун','Рук, ты слышишь? Что это за шаги?'],
  [22.76,'Оповещение','Протокол «Немезида» активирован.'],
  [26.63,'Коршун','Я его вижу! Все в лифт! Живо, в лифт!'],
  [30.86,'Эфир','Удар. Сигнал потерян.'],
  [34.65,'Рук','Илья! Ты меня слышишь? Очнись! Илья!'],
  [39,'Эфир','Конец записи.']
 ];
 const peaks=[12, 13, 36, 37, 65, 39, 23, 43, 52, 46, 23, 40, 47, 33, 29, 23, 32, 42, 36, 34, 17, 16, 42, 51, 71, 42, 73, 69, 30, 27, 57, 80, 78, 66, 62, 54, 31, 65, 63, 68, 34, 39, 23, 38, 36, 48, 69, 53, 68, 36, 53, 72, 81, 66, 75, 65, 60, 66, 71, 65, 85, 72, 38, 35, 26, 23, 23, 40, 77, 62, 49, 38, 42, 33, 29, 42, 37, 44, 30, 24, 29, 51, 75, 56, 36, 44, 49, 67, 34, 37, 33, 57, 60, 47, 39, 36, 36, 32, 24, 32, 31, 63, 79, 64, 50, 38, 44, 37, 82, 87, 63, 79, 100, 81, 85, 83, 40, 40, 84, 58, 83, 44, 39, 67, 67, 70, 27, 18, 16, 15, 22, 18, 13, 12, 11, 9, 9, 7, 38, 36, 69, 86, 58, 41, 58, 39, 29, 52, 48, 42, 23, 47, 72, 74, 30, 56, 48, 49, 37, 12];
 const stamp=t=>'00:'+pad(Math.floor(t));
 pages.innerHTML=`<div class="showcase radio-page">
 <div class="transceiver">
 <div class="radio-pane">
 <div class="mini">Группа «Чарли» / Аудиозапись</div>
 <h3>Операция в лаборатории</h3><a class="control tuning" href="#tuner/1">Настроить частоту →</a>
 <div class="receiver"><div class="rline"><span id="station">Канал открыт</span><span class="meter">▂▄▆█</span></div>
 <div class="spectrum">${peaks.map(v=>`<i style="height:${v}%"></i>`).join('')}<input id="seek" type="range" min="0" max="40" value="0" step=".05" aria-label="Перемотать запись"></div>
 <div class="rline"><time id="elapsed">00:00</time><time>00:40</time></div></div>
 <div class="player"><button id="listen" class="control">${svg('play')}Слушать запись</button><button id="rewind" class="control">Сначала</button></div>
 <div id="spoken" aria-live="polite"></div><small class="recon">Реконструкция по записи в дневнике Ильи.</small>
 ${relatedLinks([['diary/10','Запись в дневнике']])}
 </div>
 <div class="log"><div class="mini">Расшифровка</div>
 ${cues.map(([t,s,line],i)=>`<button data-cue="${i}"><time>${stamp(Math.round(t))}</time><span><b>${s}</b>${line}</span></button>`).join('')}
 </div></div></div>`;
 const seek=$('#seek'),play=$('#listen'),log=$('.log'),transmit=$('#spoken');
 let index=-1;
 const bars=Array.from(document.querySelectorAll('.spectrum i')),rows=Array.from(log.querySelectorAll('button'));
 function update(){
   const t=stream.currentTime;
   $('#elapsed').textContent=stamp(t);seek.value=t;
   const n=cues.reduce((a,[k],i)=>t>=k?i:a,0);
   bars.forEach((b,i)=>b.classList.toggle('passed',i<t*4));
   if(n!==index){
     index=n;
     $('#station').textContent=cues[n][1];
     $('.receiver').classList.toggle('alert',n===6);
     transmit.textContent=cues[n][2];
     rows.forEach((el,i)=>el.setAttribute('aria-current',i===n));
     if(log.scrollHeight>log.clientHeight && n>0)
       log.scrollTop=rows[n].offsetTop-log.clientHeight*.33;
     if(!n)log.scrollTop=0;
   }
 }
 const start=async()=>{
   try{await stream.play()}catch{transmit.textContent='Воспроизведение недоступно. Ниже можно прочитать расшифровку.'}
 };
 function playing(){if(stream.ended)mark('audio');
  play.innerHTML=stream.paused?svg('play')+(stream.ended?'Слушать снова':stream.currentTime?'Продолжить':'Слушать запись'):svg('pause')+'Пауза';
  wind.volume=stream.paused?.56:.09;
 }
 stream.onpause=stream.onplay=stream.onended=playing;
 stream.ontimeupdate=update;stream.volume=.85;
 play.onclick=()=>stream.paused?start():stream.pause();
 $('#rewind').onclick=()=>{stream.currentTime=0;update();playing()};
 seek.oninput=()=>{stream.currentTime=Number(seek.value);update()};
 rows.forEach((row,i)=>row.onclick=()=>{stream.currentTime=cues[i][0];update();start()});
 stream.load();update();
 dispose=()=>{stream.onplay=stream.onpause=stream.ontimeupdate=stream.onended=null;stream.pause()};
}
function showModel(){
 const thoughts=[
  ['Прицел','«Ты глаза, но ты еще и мишень».','Мороз, 22 апреля 2017','diary/4','На полигоне'],
  ['Приклад','«Отдача будто лось копытом в плечо дал».','Илья, 15 мая 2017','diary/5','Первая стрельба из АСВК'],
  ['Ствол','«Не убивать — останавливать. Даже если останавливаешь навсегда».','Илья, 15 мая 2017','diary/5','15 мая · Дневник']
 ];
 pages.innerHTML=`<div class="showcase model-page"><div class="armory">
 <div class="mini">Группа «Синяя Роза» · Полигон</div>
 <div class="model-top"><h3>АСВК</h3>
 <div class="scale-box"><button id="out" aria-label="Отдалить">−</button><output id="magnify">1,0×</output><button id="in" aria-label="Приблизить">+</button></div></div>
 <div class="model-window">
 <canvas id="rifle" tabindex="0" aria-label="АСВК. Перетаскивайте для вращения или используйте клавиши со стрелками."></canvas>
 ${thoughts.map(([name],i)=>`<button class="model-pin" data-part="${i}" aria-label="${name}">${svg('more')}</button>`).join('')}
 </div>
 <div class="orbit"><span>Потяни для вращения · Колесо или щипок для масштаба</span>
 <button class="control" id="legs" aria-pressed="false">Сошки</button><button class="control" id="marks" aria-pressed="true">Метки</button><button id="side" class="control">${svg('turn')}Другая сторона</button><button id="reset" class="control">Сбросить</button></div>
 <div class="points">${thoughts.map(([name],i)=>`<button class="control" data-part="${i}">${name}</button>`).join('')}</div>
 <div id="memory"></div></div></div>`;
 function select(n){
  const [part,line,who,target,label]=thoughts[n];
  document.querySelectorAll('[data-part]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.part)===n));
  $('#memory').innerHTML=`<blockquote>${line}<cite>${who}</cite></blockquote>${relatedLinks([[target,label]])}`;
 }
 document.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>select(Number(b.dataset.part)));
 select(0);
 dispose=mountRifle($('#rifle'),Array.from(document.querySelectorAll('.model-pin')),$('#side'),$('#reset'));
}

function route(){
 idle.pause();clearTimeout(timer);const old=section, before=current;
 if(dispose){dispose();dispose=null}
 $('#bell').pause(); $('#pagesound').pause();
 if(!$('#comms').paused)$('#comms').pause();
 wind.volume=.56;
 const next=location.hash.slice(1).split('/')[0];
 if(!old && next!=='home'&&next!=='desk') returnDesk=location.hash==='#desk'||window.scrollY>$('.hero').clientHeight*.55||$('#desk').contains(document.activeElement);
 if(next==='desk'||next==='home')returnDesk=next==='desk';
 toggleMenu(false);
 if(light.open)light.close();
 const match=/^#(bio|diary|awards|relics|case|tea|photo|radio|letter|rifle|trunk|docs|atlas|tuner|last)(?:[/]([0-9]+))?$/.exec(location.hash);
 if(!match){
   if(viewer.open)viewer.close();
   section='';resetIdle();document.title=originalTitle;
   pages.replaceChildren();
   if(next==='desk')requestAnimationFrame(()=>window.centerKorshunDesk ? window.centerKorshunDesk() : $('#desk').scrollIntoView({block:'start'}));
   if(next==='home')window.scrollTo(0,0);
   return;
 }
 section=match[1];
 const entries=sections[section];
 current=clamp(Number(match[2]||1)-1,0,entries.length-1);
 const reading=section==='bio'||section==='diary';
 viewer.dataset.kind=section;
 document.title=entries[current].title+' · Коршун';
 $('#section-name').innerHTML=svg(signs[section])+labels[section];
 if(section==='bio'){if(viewer.open)viewer.close();pages.replaceChildren();openLife(entries);return}
 if(!viewer.open)viewer.showModal();
 if(['relics','photo','rifle','tea','awards'].includes(section))mark(section+'/'+(current+1));
 if(reading)reader(entries);else special(entries);
 if(old==='diary' && section==='diary' && before!==current){
   $('.sheet').classList.add(current>before?'turn-next':'turn-prev');
   soundFx('pagesound');
 }
 options(reading);
 if(section==='diary'){
   const page=$('.reading'),key='d'+current;
   const check=()=>{if(page.isConnected&&page.scrollTop+page.clientHeight>=page.scrollHeight-18)mark(key)};
   page.addEventListener('scroll',check);requestAnimationFrame(check);
   document.querySelectorAll('body > header a[href^="#diary"],main a[href^="#diary"]').forEach(a=>a.href=href('diary',current));
 }
}
function closeViewer(){
 if(!viewer.open)return;
 const dest=returnDesk?'#desk':'#home';
 try{history.replaceState(null,'',dest);route()}catch{location.hash=dest}
}
viewer.oncancel=e=>{e.preventDefault();closeViewer()};
$('#close').onclick=closeViewer;
viewer.addEventListener('click',e=>{
 if(e.target===viewer){
   const r=viewer.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeViewer();
 }
 const trigger=e.target.closest('[data-zoom]');
 if(!trigger)return;
 const pic=trigger.dataset.zoom,img=$('#lightbox img');
 img.src=files[pic];img.alt=trigger.querySelector('img')?.alt||sections[section][current].title;
 light.classList.remove('zoomed');light.showModal();
});
function point(e){
 const r=light.getBoundingClientRect();
 light.style.setProperty('--px',clamp((e.clientX-r.left)/r.width,0,1)*100+'%');
 light.style.setProperty('--py',clamp((e.clientY-r.top)/r.height,0,1)*100+'%');
}
light.onclick=e=>{
 if(e.target.tagName!=='IMG'){light.close();return}
 if(moved){moved=false;return}
 point(e);light.classList.toggle('zoomed');
};
let moved=false,px=0,py=0;
light.onpointerdown=e=>{moved=false;px=e.clientX;py=e.clientY};
light.onpointermove=e=>{
 if(!light.classList.contains('zoomed'))return;
 if(e.buttons && Math.hypot(e.clientX-px,e.clientY-py)>6)moved=true;
 point(e);
};
$('#lightbox img').ondragstart=e=>e.preventDefault();
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && nav.classList.contains('open')){toggleMenu(false);menu.focus()}
 if(section==='bio'&&e.key==='Escape'){location.hash=returnDesk?'#desk':'#home';return}
 if((!viewer.open&&section!=='bio')||light.open||e.altKey||e.metaKey||e.ctrlKey||['SELECT','INPUT','CANVAS'].includes(e.target.tagName))return;
 const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
 if(step && sections[section][current+step]){e.preventDefault();location.hash=href(section,current+step)}
});
// Полноэкранная биография
const life=$('#life'), art=['assets/ch-0.webp','assets/ch-1.webp','assets/ch-2.webp','assets/ch-3.webp','assets/ch-4.webp','assets/ch-5.webp','assets/ch-6.webp','assets/ch-7.webp','assets/ch-8.webp'];
const years=['1988–2017','1988','2005','2006','2006','2008','2009','2010','2016–17'];
function openLife(entries){
 const e=entries[current],n=current+1;
 document.body.classList.add('inlife');life.hidden=false;
 life.innerHTML=`<header class="lifehead"><a href="#home">← <span>Досье</span></a>
 <label>${svg('list')}<select aria-label="Выбрать главу">${entries.map((o,i)=>`<option value="${i+1}" ${current===i?'selected':''}>${pad(i+1)} · ${safe(o.label)}</option>`).join('')}</select></label>
 <button id="ls" aria-label="Уменьшить шрифт">А−</button><button id="ll" aria-label="Увеличить шрифт">А+</button>
 <button id="lquiet" aria-label="Выключить звук" ${wind.paused?'hidden':''}>${svg('radio')}</button>
 <a href="#desk" aria-label="К столу">${svg('table')}<span>К столу</span></a><i></i></header>
 <div class="spread"><aside style="background-image:linear-gradient(0deg,#070e11f5,transparent 74%),url('${art[current]}')">
 <div class="record">Глава ${pad(n)} / ${pad(entries.length)}</div><strong>${years[current]}</strong>
 <div class="spine">${entries.map((o,i)=>`<a href="#bio/${i+1}" aria-label="${safe(o.label)}" title="${safe(o.label)}" aria-current="${i===current}">${pad(i+1)}</a>`).join('')}</div></aside>
 <div class="prose"><div class="mini">${safe(e.mark)}</div><h2 tabindex="-1">${safe(e.title)}</h2>
 ${current?'':`<details><summary>Анкетные данные</summary><dl class="details">${archiveData.facts.map(([a,b])=>`<div><dt>${safe(a)}</dt><dd>${safe(b)}</dd></div>`).join('')}</dl></details>`}
 <article>${e.body.map(p=>`<p>${safe(p)}</p>`).join('')}</article>
 ${relatedLinks([...(connections['bio/'+n]||[]),['atlas/'+[1,1,2,4,4,5,6,7,7][current],'Карта службы']])}
 <div class="pager"><a href="${current?'#bio/'+current:'#home'}">← Назад</a><span>${pad(n)} / 09</span>
 <a href="${n<entries.length?'#bio/'+(n+1):'#diary/1'}">${n<entries.length?'Далее':'Дневник'} →</a></div></div></div>`;
 $('#life select').onchange=e=>location.hash='#bio/'+e.target.value;
 $('#lquiet').onclick=()=>{wind.pause();$('#lquiet').hidden=true};
 function size(d){fontSize=clamp(fontSize+d,-1,3);life.style.setProperty('--size',fontSize);setPref('size',fontSize);$('#ls').disabled=fontSize<=-1;$('#ll').disabled=fontSize>=3}
 $('#ls').onclick=()=>size(-1);$('#ll').onclick=()=>size(1);size(0);
 const progress=()=>$('.lifehead i').style.width=100*clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight),0,1)+'%';
 window.addEventListener('scroll',progress);window.addEventListener('resize',progress);
 window.scrollTo(0,0);$('.prose h2').focus({preventScroll:true});progress();
 dispose=()=>{window.removeEventListener('scroll',progress);window.removeEventListener('resize',progress);life.hidden=true;life.replaceChildren();document.body.classList.remove('inlife')};
}
const keeps=[
 ['Снимок',25,31,29,33,'На этом снимке оба смеются. Чуваш всегда говорил, что по команде «смирно» у него первым сдаётся левый уголок рта.','Серёга и Илья. Второй кадр. Первый засветили.','photo/1','К фотографии со стола'],
 ['Письмо отца',69,29,38,27,'Илюша, ты в прошлый раз так и не забрал свои карандаши. Мама хотела убрать их в шкаф, а я оставил у окна. Приедешь — нарисуем один и тот же двор. Потом поменяемся листами.','Я калитку починил. Теперь открывается внутрь. Папа.','bio/2','Мастерская отца'],
 ['Гильза',21,66,16,17,'Отполирована до блеска. Если повернуть к свету, на боку проступают четыре неровные цифры. Илья хранил её вместе с наброском Чуваша.','2006   •   С.','diary/6','Рисунок из дневника'],
 ['Военный билет',48,65,19,38,'Сгиб обложки заклеен изнутри. На последней странице остался след от фотографии, которую Илья годами носил с собой.','И. А. Кораблев · Выпуск 2005 г. · Уволен в запас в 2010 г.','bio/3','Рязань и Тольятти'],
 ['Чётки и крест',76,64,22,38,'Здесь одна бусина светлее остальных. Отец выточил её из обрезка липовой доски, когда Илья в первый раз приехал в отпуск.','«Защищать слабых — это и есть настоящая вера».','relics/1','Открыть складень']
];
const trunkPic='assets/trunk.webp';
function trunk(){
 let index=current-1,opened=index>=0||!!trunk.open;
 pages.innerHTML=`<div class="showcase vault"><div class="trunk"><div class="chestpan"><img src="${trunkPic}" alt="Вещи Ильи в армейском ящике">
 ${keeps.map(([name,x,y,w,h],i)=>`<a href="#trunk/${i+2}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="${name}" class="hotspot"><span class="pin">${svg('more')}</span></a>`).join('')}
 <button class="lid"><small>И. А. КОРАБЛЕВ</small><strong>№ 0315</strong><span>Открыть ящик</span></button></div>
 <button class="control" id="shutBox">Закрыть ящик</button></div>
 <section class="trunktext"><div class="mini">Личные вещи · Реконструкция</div><h3>Армейский ящик</h3><div id="keeps"></div></section></div>`;
 const labels=keeps.map(([name],i)=>`<a href="#trunk/${i+2}" aria-current="${i===index}">${seen.has('k'+i)?'✓ ':''}${name}</a>`).join('');
 function lid(isOpen){
  trunk.open=isOpen;
  $('.chestpan').classList.toggle('unlocked',isOpen);$('#shutBox').hidden=!isOpen;
  document.querySelectorAll('.chestpan a').forEach(a=>a.inert=!isOpen);
  $('.lid').inert=isOpen;
  $('#keeps').innerHTML=isOpen?`<p>Выбери предмет и посмотри, что на обороте.</p><div class="links">${labels}</div>`:'<p>На крышке под слоем зелёной краски едва видны инициалы. Обе защёлки поддаются с первого раза.</p>';
 }
 $('.lid').onclick=()=>{lid(true);$('#shutBox').focus({preventScroll:true})};
 $('#shutBox').onclick=()=>{trunk.open=false;if(index>=0)location.hash='#trunk/1';else lid(false)};
 lid(opened);
 if(index<0)return;
 const [name,x,y,w,h,body,back,to,title]=keeps[index];
 $('.trunktext h3').textContent=name;
 const face=`<span class="detailpic" style="background-image:url('${trunkPic}');background-size:${10000/w}% auto;background-position:${(x-w/2)/(100-w)*100}% ${(y-h/2)/(100-h)*100}%;width:min(100%,calc(var(--height) * ${1.5*w/h}));aspect-ratio:${1.5*w/h}"></span>`;
 $('#keeps').innerHTML=rotator(face,`<span>${back}</span>`,'souvenir',name)+`<p>${body}</p>${relatedLinks([[to,title],['trunk/1','Положить обратно']])}`;
 $('#enlarge').remove();bindTurn(null,()=>mark('k'+index));
 if(innerWidth<801)requestAnimationFrame(()=>$('.trunktext')?.scrollIntoView({block:'start'}));
}
const reports=[
 ['Психологическое заключение','При разговоре о службе переходит на фамилии и даты. Лишь однажды назвал сослуживца по имени.','Сергей, позывной «Чуваш».','На обороте опросника — карандашный портрет. Просил вернуть лист после беседы.','Психолог группы','diary/6'],
 ['Рапорт командира','Во время отхода боец прикрывал группу. В представлении к награде попросил указать имена тех, кто остался на месте боя.','В кармане гимнастёрки обнаружен жетон погибшего радиста.','При возвращении в часть передан Кораблеву.','Майор «Байкал»','bio/5'],
 ['Медицинская карта','Осмотр после учебного выхода. На переносице глубокий след от края маски. В графе жалоб поставил прочерк.','Со слов напарника, вторую ночь спит при свете.','При повторном опросе попросил разрешить оставить настольную лампу.','Дежурный врач','diary/8'],
 ['Журнал наблюдения','После отбоя сотрудник вернулся в комнату связи. Принёс с собой полевую тетрадь.','Частота 107,3. Передача адресована Сергею.','Вызова в журнале нет. Ответ не получен.','Смена Б','tuner/1']
];
function docs(){
 const [title,a,b,c,author,target]=reports[current],key='doc'+current;
 pages.innerHTML=`<div class="showcase papers"><aside><div class="mini">BSAA / 0315</div>${reports.map(([t],i)=>`<a aria-current="${current===i}" href="#docs/${i+1}">${pad(i+1)} &nbsp; ${t}</a>`).join('')}</aside>
 <section class="pagefile"><strong>СЕКРЕТНО</strong><small>BSAA &nbsp; / &nbsp; ЛИЧНОЕ ДЕЛО &nbsp; 0315–${pad(current+1)}</small><h3>${title}</h3>
 <p>${a}</p><button id="coverline" aria-expanded="false">Открыть скрытую строку</button><p>${c}</p>
 <em>${author}</em><small>Художественная реконструкция</small>${relatedLinks([[target,'К материалам дела']])}</section></div>`;
 let open=seen.has(key);
 function update(){const t=$('#coverline');t.textContent=open?b:'Открыть скрытую строку';t.setAttribute('aria-expanded',open)}
 update();$('#coverline').onclick=()=>{open=!open;if(open)mark(key);else{seen.delete(key);saveProgress()}update();soundFx('pagesound')};
}
const stops=[
 ['Сергиев Посад',30,18,2,1,'Из окна было видно, как снег ложится на колокольню. Если ветер дул в нашу сторону, дрожало стекло.'],
 ['Рязань',37,33,3,2,'Первые недели помню по мокрым беретам. Строем идёшь, а у всех с левого уха капает.'],
 ['Тольятти',76,29,3,2,'После училища — третья бригада. В казарме отвели койку у окна.'],
 ['Северный Кавказ',48,72,4,3,'Осень. Туман стоял так низко, что сосны из него росли сразу с середины.'],
 ['Цхинвал',50,89,6,5,'В пустой раме висела занавеска. Помню, что на ней были вышиты красные петухи.'],
 ['Дагестан',75,80,7,6,'Весна в горах. Издалека казалось, что крыша одного дома служит двором соседнему.'],
 ['Тверская область',14,9,8,7,'В первый день в лесничестве проспал до обеда. Никто не разбудил.']
];
function atlas(){
 const [name,x,y,chapter,pic,note]=stops[current];
 pages.innerHTML=`<div class="showcase atlas"><div class="chart">
 <svg viewBox="0 0 600 620" preserveAspectRatio="none" aria-hidden="true">
 <defs><pattern id="gridK" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" stroke="#755829" opacity=".25" stroke-width="1"/></pattern></defs>
 <path fill="#88a5a0" stroke="#526e69" d="M0 461Q85 500 110 484L146 469 184 497 233 550 219 576 236 620H0ZM600 386L525 390 483 424 472 489 500 534 520 539 504 591 531 620H600"/>
 <path stroke="#557e83" stroke-width="4" d="M27 9 Q105 91 146 60T204 26Q229 5 245 63T288 98Q333 80 340 109T437 121Q490 118 464 166T437 198Q458 211 406 252T432 354L498 410"/>
 <path stroke="#557e83" d="M142 100Q256 139 223 203T287 202Q339 204 340 109M169 159Q90 171 140 288T80 426L90 484"/>
 <path fill="url(#gridK)" stroke="none" d="M0 0H600V620H0Z"/>
 ${Array.from({length:26},(_,i)=>`<path stroke="#806138" opacity=".3" d="M${i*19} 0q-70 140 10 240t-50 160 -20 200"/>`).join('')}
 ${Array.from({length:34},(_,i)=>`<path stroke="#604e36" opacity=".6" transform="translate(${162+i*9},${460+i*2+Math.sin(i)*17})" d="M0 0l10 -16 12 16m-14 -11 9 9"/>`).join('')}
 <polyline points="${stops.map(s=>s[1]*6+','+s[2]*6.2).join(' ')}" stroke="#9d3524" stroke-dasharray="6 6" stroke-width="2.5"/>
 </svg><span class="north">↑<br>С</span><em>Волга</em>
 ${stops.map(([place,a,b],i)=>`<a style="left:${a}%;top:${b}%" aria-current="${i===current}" href="#atlas/${i+1}"><i></i><span style="${a>60?'right:100%':a<20?'left:100%':'left:50%;transform:translateX(-50%);top:85%'}">${place}</span></a>`).join('')}</div>
 <section><div class="mini">Карта-схема · ${pad(current+1)} / 07</div><h3>${name}</h3>
 <figure><img src="${art[pic]}" alt="${name}"><figcaption>${years[chapter-1]} · ${name}</figcaption></figure>
 <p>${note}</p><small>По мотивам биографии · без масштаба</small>
 ${relatedLinks([['bio/'+chapter,archiveData.bio[chapter-1].label],['atlas/'+(current===6?1:current+2),'Следующая точка']])}</section></div>`;
}
const channels=[
 [88.2,'Группа «Чарли»','Переговоры в лаборатории.','assets/charlie.mp3','radio/1','Эфир с расшифровкой'],
 [92.6,'Последний сеанс Чуваша','«Илюх, это Чуваш. Карандаш мой у тебя? Да оставь себе. Только пообещай, что хоть раз нарисуешь меня красивым».','assets/serg.mp3','diary/6','Рисунок Ильи'],
 [96.1,'Синяя Амбрелла','0315 / СР / 07 • 17','assets/packet.mp3','docs/1','К делу BSAA'],
 [101.5,'Неизвестный сигнал','По коридору кто-то идёт. Микрофон включился сам.','assets/hall.mp3','diary/10','Лаборатория'],
 [107.3,'Илья · Личная лента','«Серёг, ты был прав. Я всё-таки начал рисовать. Только когда рисую тебя, всё время хочется рассказать тебе, как выходит». Сохранилась только расшифровка.','assets/hiss.mp3','letter/1','Неотправленное письмо']
];
const hiss=channels[4][3];
function tuner(){
 pages.innerHTML=`<div class="showcase radio-page"><section class="dial"><div class="mini">Архив эфира · Реконструкция</div><h3>Полевой приёмник</h3>
 <div class="glass"><output></output><span id="signal"></span><div class="ticks">${[88,92,96,100,104,108].map(n=>`<span>${n}</span>`).join('')}</div><input aria-label="Частота в МГц" type="range" min="88" max="108" step=".1" value="${tuner.value||88.2}" id="freq"></div>
 <div class="tune"><button id="power" class="control"></button><button id="less" aria-label="Назад на 0,1 МГц">−</button><div id="wheel" role="slider" tabindex="0" aria-label="Ручка настройки" aria-valuemin="88" aria-valuemax="108"></div><button id="more" aria-label="Вперёд на 0,1 МГц">+</button></div>
 <div id="tuned" aria-live="polite"></div><div class="stationlist">${channels.slice(0,4).map(([f,t])=>`<button data-preset="${f}">${f.toFixed(1).replace('.',',')} · ${t}</button>`).join('')}<a href="#docs/4">? · Запись вне сетки</a></div></section></div>`;
 let a=new Audio(),on=false,idx=-2,version=0;
 const r=$('#freq'),wheel=$('#wheel'),power=$('#power');
 function play(){
   const token=++version;a.pause();wind.volume=on?.09:.56;
   power.innerHTML=on?'Выключить':'Включить';
   if(!on)return;
   a.loop=idx<0;a.volume=idx<0||idx===4?.22:.82;a.src=idx<0?hiss:channels[idx][3];
   a.play().catch(()=>{if(token===version){on=false;play();$('#signal').textContent='Нет звука'}});
 }
 function tune(v){
  r.value=clamp(v,88,108).toFixed(1);v=tuner.value=+r.value;
  $('output').textContent=v.toFixed(1).replace('.',',')+' МГц';
  wheel.style.transform='rotate('+((v-88)*45-60)+'deg)';wheel.setAttribute('aria-valuenow',v);
  const i=channels.findIndex(c=>Math.abs(c[0]-v)<.051);
  $('#signal').textContent=i<0?'Поиск':'Сигнал';
  if(idx===i)return;
  idx=i;play();const c=channels[i];
  $('#tuned').innerHTML=c?`<b>${c[1]}</b><p>${c[2]}</p>${i===2?'<details><summary>Показать расшифровку</summary>Кораблев зачислен в «Синюю Розу». Июль 2017 года.</details>':''}${relatedLinks([[c[4],c[5]]])}`:'Вращай ручку или двигай шкалу. Для точной настройки используй кнопки − и +.';
 }
 r.oninput=()=>tune(+r.value);power.onclick=()=>{on=!on;play()};
 a.onended=()=>{if(idx===0)mark('audio');on=false;play()};
 $('#less').onclick=()=>tune(+r.value-.1);$('#more').onclick=()=>tune(+r.value+.1);
 document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>tune(+b.dataset.preset));
 let last;const angle=e=>{let b=wheel.parentNode.getBoundingClientRect(),w=wheel.getBoundingClientRect();return Math.atan2(e.clientY-b.y-b.height/2,e.clientX-w.x-w.width/2)};
 wheel.onpointerdown=e=>{last=angle(e);wheel.setPointerCapture(e.pointerId)};
 wheel.onpointermove=e=>{if(!wheel.hasPointerCapture(e.pointerId))return;let d=angle(e)-last;
 d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)>.04){tune(+r.value+d*4/Math.PI);last=angle(e)}};
 wheel.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.stopPropagation();e.preventDefault();tune(+r.value+(['ArrowUp','ArrowRight'].includes(e.key)?.1:-.1))}};
 tune(+r.value);dispose=()=>{version++;a.pause();a.onended=null};
}

// На этом устройстве сохраняются только отметки прочтения
const seen=new Set((getPref('trail3')||'').split(',').filter(Boolean));
const goals=[...keeps.map(([n],i)=>['k'+i,'trunk/'+(i+2),n+' · оборот']),...['Складень','Жетон','Снимок','Чай','Винтовка','Орден','Медаль'].map((t,i)=>{let k=['relics/1','relics/2','photo/1','tea/1','rifle/1','awards/1','awards/2'][i];return [k,k,t]}),...archiveData.diary.slice(0,10).map((e,i)=>['d'+i,'diary/'+(i+1),e.label+' · '+e.mark]),['audio','radio/1','Эфир «Чарли» до конца']];
const finished=()=>goals.every(([k])=>seen.has(k));
function saveProgress(){
 setPref('trail3',[...seen].join(','));
 const left=goals.filter(([k])=>!seen.has(k));
 $('#seal').hidden=!!left.length;
 $('#track').textContent=left.length?'Следы · '+(goals.length-left.length)+' / '+goals.length:'Конверт найден';
 $('#trail').innerHTML=left.length?`<p>Чтобы найти конверт, переверни вещи в ящике, осмотри предметы, дочитай дневник и дослушай эфир. Остались</p><div class="links">${left.map(([k,path,t])=>`<a href="#${path}">${safe(t)}</a>`).join('')}</div>`:'<a class="control" href="#last/1">Открыть письмо Ильи</a>';
}
function mark(k){if(!seen.has(k)){seen.add(k);saveProgress()}}
$('#track').onclick=()=>{$('#trail').hidden=!$('#trail').hidden;if(!$('#trail').hidden)$('#trail').scrollIntoView({block:'nearest'})};
saveProgress();
function lastLetter(){
 if(!finished()){
  pages.innerHTML='<div class="showcase letter-bg"><section class="letter"><h3>Запечатано</h3><p>На столе под надписью «Следы» отмечены оставшиеся вещи и записи.</p><a href="#desk">К столу →</a></section></div>';return
 }
 const v=wind.volume;
 let fade=setInterval(()=>{wind.volume=Math.max(0,wind.volume-.035);if(!wind.volume)clearInterval(fade)},90);
 dispose=()=>{clearInterval(fade);wind.volume=v};
 pages.innerHTML=`<div class="showcase letter-bg finale"><section class="letter"><div class="mini">Без даты · Эпилог</div><h3>Пап, помнишь, как я окно разбил?</h3>
 <p>Ты тогда дал мне карандаш и велел нарисовать, что за ним.</p><p>А я вот сижу сейчас, рисую наш двор. И всё никак не могу закончить.</p><p>Забыл, в какую сторону у нас калитка открывается. Представляешь?</p><p>Оставь её открытой, ладно? Я сам тихонько войду.</p><p>Твой Илья.</p>
 ${relatedLinks([['trunk/3','Письмо отца'],['bio/2','Сергиев Посад']])}</section></div>`;
}
const isQuiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
let motion=!isQuiet&&getPref('motion')!=='off',night=getPref('night')==='yes',rain=getPref('rain')!=='off';
const particles=(n)=>Array.from({length:n},()=>`<i style="left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:-${Math.random()*12}s;--t:${.6+Math.random()}"></i>`).join('');
$('.hero').insertAdjacentHTML('afterbegin','<div class="shower" aria-hidden="true">'+particles(98)+'</div>');
$('.desk-scene').insertAdjacentHTML('beforeend','<div class="dust" aria-hidden="true">'+particles(36)+'</div><div class="steam" aria-hidden="true"><i></i><i></i><i></i></div>');
function weather(){
 for(let [id,on,t] of [['day',night,night?'Ночь':'День'],['rain',rain,rain?'Дождь вкл.':'Дождь выкл.'],['motion',motion,motion?'Движение вкл.':'Движение выкл.']]){
  $('#'+id).textContent=t;$('#'+id).setAttribute('aria-pressed',on)
 }
 document.body.classList.toggle('night',night);document.body.classList.toggle('raining',rain);document.body.classList.toggle('still',!motion)
}
$('#day').onclick=()=>{night=!night;setPref('night',night?'yes':'no');weather()};
$('#rain').onclick=()=>{rain=!rain;setPref('rain',rain?'on':'off');weather()};
$('#motion').onclick=()=>{motion=!motion;setPref('motion',motion?'on':'off');weather()};weather();
const idle=new Audio('assets/call.mp3');idle.volume=.38;
let timer,called=false;
function resetIdle(){
 clearTimeout(timer);
 if(called||wind.paused||document.hidden||section)return;
 timer=setTimeout(()=>{if(!section&&!wind.paused&&!document.hidden){called=true;idle.play().catch(()=>{});notice('Рук · Илья! Ты меня слышишь?')}},65000)
}
for(const name of ['keydown','pointerdown','pointermove','scroll','visibilitychange'])document.addEventListener(name,resetIdle,{passive:true});
wind.addEventListener('play',resetIdle);
wind.addEventListener('pause',()=>{idle.pause();resetIdle()});


sections.atlas=stops.map(([title])=>({title}));
sections.docs=reports.map(([title])=>({title}));
sections.trunk.push(...keeps.map(([title])=>({title})));
window.addEventListener('hashchange',route);
route();
})();
