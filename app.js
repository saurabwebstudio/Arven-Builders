'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const homes = [
  {name:"The Horizon House",place:"Alibaug, Maharashtra",size:"6,850 sq ft",rooms:5,material:"Travertine & teak",text:"An infinity pool carries the eye from the living room to the hills. Deep roof overhangs shade two storeys of glass, while a row of teak fins screens the staircase from the afternoon sun.",inside:"Double-height travertine living room beside a pool"},
  {name:"Casa Palma",place:"Assagao, Goa",size:"5,200 sq ft",rooms:4,material:"Laterite & clay",text:"The house wraps around a garden of mature palms. A perforated clay screen casts a moving pattern across the dining table and lets air pass between the courtyard and the shaded veranda.",inside:"Dining table patterned with light from a terracotta screen"},
  {name:"Pinecrest Lodge",place:"Kasauli, Himachal Pradesh",size:"4,100 sq ft",rooms:3,material:"Stone & timber",text:"A stone base steps down the hillside, leaving the pines along the ridge intact. Above it, a folded roof rises towards the valley. A broad picture window brings the mountains into the living room.",inside:"Timber-lined sitting room overlooking the mountains"}
];
const hero = $('.hero'), featured = $('.featured'), scenes = all('.scenes img');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const header = $('header'), menu = $('.menu'), film = $('#film'), video = $('video'), house = $('#house'), enquiry = $('#enquiry');
let index=0, paused=reduce.matches, elapsed=0, last=performance.now(), moving=false;
const period=10500;
function change(n){
  index=(n+homes.length)%homes.length;
  const item=homes[index];
  scenes.forEach((scene,i)=>{
    scene.classList.toggle('current',i===index);
    scene.setAttribute('aria-hidden',i!==index);
  });
  $('#num').textContent='0'+(index+1);
  featured.dataset.project=index;
  $('.featured b').textContent=item.name;
  $('#location').textContent=item.place;
  $('.featured img').src='assets/detail'+index+'.webp';
  if(!reduce.matches) featured.animate([{opacity:.35,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:620});
  elapsed=0;
  bar.style.transform='scaleX(0)';
}
const bar=$('.track i');
function tick(now){
  if(!moving)return;
  elapsed+=Math.min(now-last,150);
  last=now;
  if(elapsed>=period)change(index+1);
  bar.style.transform='scaleX('+elapsed/period+')';
  requestAnimationFrame(tick);
}
let inView=true;
function motion(){
  const blocked=paused||document.hidden||!!$('dialog[open]')||document.body.classList.contains('menu-open');
  document.body.classList.toggle('paused',blocked);
  $('.motion use').setAttribute('href',paused?'#play':'#pause');
  $('.motion').setAttribute('aria-label',paused?'Play animations':'Pause animations');
  if(!blocked&&inView&&!moving){
    moving=true;last=performance.now();requestAnimationFrame(tick);
  }else if(blocked||!inView) moving=false;
}
$('.motion').onclick=()=>{paused=!paused;motion()};
reduce.onchange=e=>{paused=e.matches;motion()};
$('.prev').onclick=()=>change(index-1);
$('.next').onclick=()=>change(index+1);
document.addEventListener('visibilitychange',motion);
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;motion()}).observe(hero);
motion();
let touch;
hero.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
hero.addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>55&&Math.abs(dy)<Math.abs(dx)*.55)change(index+(dx>0?-1:1));
  touch=null;
},{passive:true});
function toggleMenu(open){
  document.body.classList.toggle('menu-open',open);
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  motion();
}
menu.onclick=()=>toggleMenu(!document.body.classList.contains('menu-open'));
document.addEventListener('click',e=>{if(!e.target.closest('.menu')&&document.body.classList.contains('menu-open'))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('menu-open')){toggleMenu(false);menu.focus()}
  if(inView&&!$('dialog[open]')&&!document.body.classList.contains('menu-open')){
    if(e.key==='ArrowRight') change(index+1);
    if(e.key==='ArrowLeft') change(index-1);
  }
});
const links=all('nav a');
function scrollState(){
  header.classList.toggle('down',scrollY>44);
  const active=links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.38).pop()||links[0];
  links.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
addEventListener('scroll',scrollState,{passive:true});
addEventListener('resize',()=>{if(innerWidth>820)toggleMenu(false);scrollState()});
scrollState();
$('#collection').innerHTML=homes.map((h,i)=>`<button class="card reveal" data-project="${i}"><span class="photo"><img loading="lazy" src="assets/home${i}.webp" alt=""><span aria-hidden="true">+</span></span><b>${h.name}</b><small>${h.place}</small></button>`).join('');
$('.ribbon').innerHTML=('<div>'+['Architecture','Construction','Interiors','Landscaping'].map(word=>word+'<img alt="" src="assets/mark.svg">').join('')+'</div>').repeat(3);
if(!reduce.matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.remove('ready');observer.unobserve(entry.target)}
  }),{rootMargin:'0px 0px 40px 0px'});
  all('.reveal').forEach(el=>{el.classList.add('ready');observer.observe(el)});
}
function show(d){d.showModal();d.scrollTop=0;motion()}
all('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.onclick=e=>{
    const r=d.getBoundingClientRect();
    if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
  };
  d.onclose=()=>{if(d===film){video.pause();video.currentTime=0}motion()};
});
$('.watch').onclick=()=>{show(film);video.play().catch(()=>{})};
function project(i){
  const h=homes[i];
  $('article').innerHTML=`<img src="assets/home${i}.webp" alt="${scenes[i].alt}"><div class="pad"><p class="kicker">${h.place}</p><h2 id="house-title">${h.name}</h2><div class="facts"><span>${h.size}</span><span>${h.rooms} bedrooms</span><span>${h.material}</span></div><p>${h.text}</p><button class="solid dark">Enquire About This Design</button></div><img src="assets/detail${i}.webp" alt="${h.inside}">`;
  $('article button').onclick=()=>{house.close();startBrief(i+1)};
  show(house);
}
all('[data-project]').forEach(button=>button.onclick=()=>project(+button.dataset.project));
const form=$('form'),result=$('.result');
function edit(){form.hidden=false;result.hidden=true;enquiry.scrollTop=0}
function startBrief(i){edit();$('select').selectedIndex=i;show(enquiry)}
all('[data-enquire]').forEach(button=>button.onclick=()=>startBrief(0));
let url,brief;
$('#edit').onclick=edit;
form.onsubmit=e=>{
  e.preventDefault();
  const data=new FormData(form);
  brief=['Arven Builders — Project enquiry','','Name: '+data.get('name').trim(),'Location: '+data.get('city').trim(),'Inspiration: '+data.get('home'),'','Project notes',data.get('note').trim()||'To be discussed'].join('\n');
  if(url)URL.revokeObjectURL(url);
  url=URL.createObjectURL(new Blob([brief],{type:'text/plain;charset=utf-8'}));
  $('pre').textContent=brief;
  $('#download').href=url;
  $('#share').hidden=!navigator.share;
  form.hidden=true;result.hidden=false;enquiry.scrollTop=0;
  $('[role=status]').textContent='';
  $('#download').focus({preventScroll:true});
};
$('#share').onclick=async()=>{
  try{await navigator.share({title:'Arven — Project enquiry',text:brief})}
  catch(error){if(error.name!=='AbortError')$('[role=status]').textContent='Sharing is unavailable here. Use Download Brief to save a copy.'}
};
