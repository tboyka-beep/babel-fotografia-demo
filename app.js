const data=window.BABEL_PORTFOLIO,categories=data.categories,gallery=document.querySelector('#gallery'),filters=document.querySelector('#filters'),cards=document.querySelector('#category-grid'),box=document.querySelector('#lightbox'),boxImg=box.querySelector('img'),boxCaption=box.querySelector('p');let shown=[],active=0,expanded=false;
const all=Object.entries(categories);
function renderCards(){cards.innerHTML=all.map(([key,c])=>{const p=c.photos[0],kicker=({ 'eskuvoi-fotozas':'01 / A NAGY NAP','paros-fotozas':'02 / KETTEN','kismama-fotozas':'03 / VÁRANDÓSSÁG','ujszulott-fotozas':'04 / AZ ELSŐ HETEK','csaladi-fotozas':'05 / EGYÜTT','portre-fotozas':'06 / SZEMÉLYES PORTRÉ','rendezveny-fotozas':'07 / KÖZÖS ÉLMÉNYEK'})[key];return `<a class="category-card" href="#gallery" data-category="${key}"><div class="category-image"><img loading="lazy" src="${p.file}" alt="${c.title} – válogatott fotó"><span class="category-count">${String(c.photos.length).padStart(2,'0')} KÉP</span><span class="category-arrow">↗</span></div><div class="category-copy"><span class="category-kicker">${kicker}</span><h3>${c.title}</h3><p>${c.description}</p></div></a>`}).join('')}
function renderFilters(){filters.innerHTML=`<button class="active" data-filter="all">Összes fotó</button>`+all.map(([k,c])=>`<button data-filter="${k}">${c.title}</button>`).join('');filters.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{filters.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));render(b.dataset.filter)}))}
function mixedPortfolio(){const result=[];for(let i=1;i<Math.max(...all.map(([,c])=>c.photos.length));i++){for(const [,c] of all){if(c.photos[i])result.push(c.photos[i])}}for(const [,c] of all){if(c.photos[0])result.push(c.photos[0])}return result}
function render(filter='all'){expanded=false;shown=filter==='all'?mixedPortfolio():categories[filter].photos;const visible=shown.slice(0,6);gallery.innerHTML=visible.map((p,i)=>`<figure data-index="${i}"><img loading="lazy" src="${p.file}" alt="${p.title} – Bábel Fotográfia"><figcaption>${p.title}</figcaption></figure>`).join('');gallery.querySelectorAll('figure').forEach(el=>el.addEventListener('click',()=>open(+el.dataset.index)));const more=document.querySelector('#gallery-more');more.hidden=shown.length<=6;more.textContent=`TOVÁBBI FOTÓK MEGJELENÍTÉSE (${shown.length-6})`;more.onclick=()=>{expanded=!expanded;gallery.innerHTML=(expanded?shown:shown.slice(0,6)).map((p,i)=>`<figure data-index="${i}"><img loading="lazy" src="${p.file}" alt="${p.title} – Bábel Fotográfia"><figcaption>${p.title}</figcaption></figure>`).join('');gallery.querySelectorAll('figure').forEach(el=>el.addEventListener('click',()=>open(+el.dataset.index)));more.textContent=expanded?'KEVESEBB FOTÓ':'TOVÁBBI FOTÓK MEGJELENÍTÉSE ('+(shown.length-6)+')'}}
function open(i){active=i;const p=shown[active];boxImg.src=p.file;boxImg.alt=p.title;boxCaption.textContent=p.title.toUpperCase();box.classList.add('open');box.setAttribute('aria-hidden','false');document.body.style.overflow='hidden'}function close(){box.classList.remove('open');box.setAttribute('aria-hidden','true');document.body.style.overflow=''}function step(d){open((active+d+shown.length)%shown.length)}
cards.addEventListener('click',e=>{const a=e.target.closest('[data-category]');if(!a)return;const key=a.dataset.category;filters.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.filter===key));render(key)});
box.querySelector('.lightbox-close').addEventListener('click',close);box.querySelector('.lightbox-prev').addEventListener('click',()=>step(-1));box.querySelector('.lightbox-next').addEventListener('click',()=>step(1));box.addEventListener('click',e=>{if(e.target===box)close()});document.addEventListener('keydown',e=>{if(!box.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
const featured=[
  data.hero,
  categories['csaladi-fotozas'].photos.find(p=>p.index===301),
  categories['kismama-fotozas'].photos.find(p=>p.index===278),
  categories['ujszulott-fotozas'].photos.find(p=>p.index===342)
].filter(Boolean);
const heroImage=document.querySelector('#hero-image'),heroCategory=document.querySelector('#hero-category'),heroCount=document.querySelector('#hero-count');
const heroPhoto=document.querySelector('.hero-photo'),heroStage=document.querySelector('.hero-stage'),autoButton=document.querySelector('.hero-autoplay');
const prefersReducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const featureLayers=featured.map((p,i)=>{
  const img=i===0?heroImage:document.createElement('img');
  img.classList.add('hero-slide');img.alt=p.title+' – Bábel Fotográfia';img.decoding='async';
  if(i!==0){img.src=p.file;img.setAttribute('aria-hidden','true');heroStage.append(img)}
  return img;
});
let featuredIndex=0,targetIndex=0,autoplay=!prefersReducedMotion.matches,hovering=false,focused=false,heroVisible=true,autoTimer;
function updateHeroCaption(i){
  const p=featured[i];heroCategory.dataset.jump=p.category;
  heroCategory.replaceChildren(document.createTextNode(p.title+' '));
  const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';heroCategory.append(arrow);
  heroCount.textContent=(i+1)+' / '+featured.length;
}
async function showFeatured(i){
  const next=(i+featured.length)%featured.length;
  targetIndex=next;
  const incoming=featureLayers[next];
  if(!incoming.complete||!incoming.naturalWidth){
    try{await incoming.decode()}catch{return}
  }
  if(targetIndex!==next||next===featuredIndex)return;
  featureLayers.forEach((img,j)=>{
    img.classList.toggle('is-active',j===next);
    if(j===next)img.removeAttribute('aria-hidden');else img.setAttribute('aria-hidden','true');
  });
  featuredIndex=next;updateHeroCaption(next);
}
function scheduleAutoplay(){
  clearTimeout(autoTimer);
  if(!autoplay||hovering||focused||!heroVisible||document.hidden||featured.length<2)return;
  autoTimer=setTimeout(()=>{showFeatured(targetIndex+1);scheduleAutoplay()},6000);
}
function setAutoplay(on){
  autoplay=on;
  autoButton.textContent=on?'Ⅱ':'▶';
  const label=on?'Automatikus képváltás szüneteltetése':'Automatikus képváltás indítása';
  autoButton.setAttribute('aria-label',label);autoButton.title=label;
  heroCount.setAttribute('aria-live',on?'off':'polite');
  scheduleAutoplay();
}
function manualStep(step){showFeatured(targetIndex+step);scheduleAutoplay()}
document.querySelector('.hero-prev').addEventListener('click',()=>manualStep(-1));
document.querySelector('.hero-next').addEventListener('click',()=>manualStep(1));
autoButton.addEventListener('click',()=>{if(!autoplay)focused=false;setAutoplay(!autoplay)});
heroPhoto.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovering=true;scheduleAutoplay()}});
heroPhoto.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovering=false;scheduleAutoplay()}});
heroPhoto.addEventListener('focusin',e=>{focused=e.target.matches(':focus-visible');scheduleAutoplay()});
heroPhoto.addEventListener('focusout',e=>{if(!heroPhoto.contains(e.relatedTarget)){focused=false;scheduleAutoplay()}});
document.addEventListener('visibilitychange',scheduleAutoplay);
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{heroVisible=entry.isIntersecting;scheduleAutoplay()},{threshold:.1}).observe(heroStage);
prefersReducedMotion.addEventListener('change',e=>setAutoplay(!e.matches));
updateHeroCaption(0);setAutoplay(autoplay);
document.querySelector('#about-image').src=categories['portre-fotozas'].photos.find(p=>p.index===365).file;renderCards();renderFilters();render();
document.querySelectorAll('[data-jump]').forEach(a=>a.addEventListener('click',()=>{const b=filters.querySelector(`[data-filter="${a.dataset.jump}"]`);if(b){filters.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));render(a.dataset.jump)}}));
