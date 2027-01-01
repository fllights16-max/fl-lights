const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const whatsapp=$('.whats')
const generalEnquiry=whatsapp?.href
function productEnquiry(question='Please share the price, availability and delivery time.'){
 const name=$('.info h1')?.textContent.trim()
 const category=$('.info small')?.textContent.trim()
 const published=location.protocol==='https:'&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname)
 const details=name?'\nModel: '+name+'\nCategory: '+category+(published?'\n'+location.origin+location.pathname:''):''
 return 'https://wa.me/918928892889?text='+encodeURIComponent('Hello FL Lights!'+details+'\n'+question)
}
if($('.info .actions .solid')){
 const quote=$('.info .actions .solid')
 quote.href=productEnquiry()
 quote.target='_blank'
 quote.rel='noopener'
 if(whatsapp)whatsapp.href=quote.href
}
for(const book of all('.book')){
 const label=book.querySelector('b'),original=label.textContent
 let reset
 function opening(){
  clearTimeout(reset)
  book.classList.add('opening')
  label.textContent='Opening Google Drive…'
  reset=setTimeout(()=>{book.classList.remove('opening');label.textContent=original},1600)
 }
 book.addEventListener('pointerdown',e=>{if(e.button===0&&e.pointerType==='mouse')opening()})
 book.addEventListener('click',opening)
}
for(const [trigger,modal] of [['.menu','.drawer'],['.searchOpen','.find']]){
 const el=$(modal)
 $(trigger).onclick=()=>{el.showModal();el.querySelector('input')?.focus()}
 el.querySelector('.close').onclick=()=>el.close()
 el.onclick=e=>{if(e.target===el&&e.clientY>el.getBoundingClientRect().bottom)el.close()}
}
let slide=0
const scenes=all('.scene')
function change(delta){
 scenes[slide].classList.remove('current')
 scenes[slide].inert=true
 slide=(slide+delta+scenes.length)%scenes.length
 scenes[slide].inert=false
 scenes[slide].classList.add('current')
 $('.hero').dataset.scene=slide
 $('#counter').textContent='0'+(slide+1)
 $('.pager').style.setProperty('--step',slide)
}
if(scenes.length){
 const hero=$('.hero'),auto=document.createElement('button')
 auto.type='button'
 auto.className='rotateSlides'
 $('.hero .controls').append(auto)
 let stopped=reduced.matches,timer
 function schedule(){
  clearTimeout(timer)
  auto.setAttribute('aria-label',stopped?'Play slideshow':'Pause slideshow')
  auto.title=auto.getAttribute('aria-label')
  auto.dataset.paused=String(stopped)
  if(stopped||document.hidden)return
  timer=setTimeout(()=>{
   if(!$('.scene.current:focus-within')&&!$('dialog[open]')&&!$('.scene.current .solid:hover')&&!touch)change(1)
   schedule()
  },5500)
 }
 auto.onclick=()=>{stopped=!stopped;schedule()}
 reduced.addEventListener('change',()=>{stopped=reduced.matches;schedule()})
 document.addEventListener('visibilitychange',schedule)
 $('.hero .prev').onclick=()=>{change(-1);schedule()}
 $('.hero .next').onclick=()=>{change(1);schedule()}
 let touch
 schedule()
 hero.ontouchstart=e=>touch=e.touches[0]
 hero.ontouchcancel=()=>{touch=null}
 hero.ontouchend=e=>{
 if(!touch)return
 const x=touch.clientX-e.changedTouches[0].clientX
 if(Math.abs(x)>60&&Math.abs(x)>Math.abs(touch.clientY-e.changedTouches[0].clientY))change(Math.sign(x))
 touch=null;schedule()
 }
 const rail=$('.rail'),toggle=$('.play')
 let originals
 function install(items){
 originals=items
 rail.replaceChildren(...items)
 rail.scrollLeft=0
 $('.reviews .controls').hidden=items.length<2
 if(items.length<2)return
 for(let round=0;round<Math.ceil(4/items.length);round++){
 for(const item of originals){
 const copy=item.cloneNode(true);copy.style.backgroundColor=getComputedStyle(item).backgroundColor
 copy.setAttribute('aria-hidden','true')
 rail.append(copy)
 }
 }}
 install([...rail.children])
 window.startReviewFeed?.(install)
 let paused=reduced.matches,hover=false,held=false,idle=0,visible=false,last=0,subpixel=0,frame=0
 const stride=()=>originals[1].offsetLeft-originals[0].offsetLeft
 const cycle=()=>rail.children[originals.length].offsetLeft-originals[0].offsetLeft
 function animate(t){
 frame=0
 if(paused||!visible||document.hidden)return
 const dt=Math.min(60,t-last)
 last=t
 if(originals.length>1&&!hover&&!held&&t>idle){
 subpixel+=dt*.035
 if(subpixel>=1){
 rail.scrollLeft=(rail.scrollLeft+Math.floor(subpixel))%cycle()
 subpixel%=1
 }
 }
 frame=requestAnimationFrame(animate)
 }
 function start(){if(!frame&&!paused&&visible&&!document.hidden)frame=requestAnimationFrame(animate)}
 function label(){
 toggle.textContent=paused?'▶':'Ⅱ'
 toggle.setAttribute('aria-label',paused?'Play reviews':'Pause reviews')
 }
 label()
 toggle.onclick=()=>{paused=!paused;idle=0;label();start()}
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;start()}).observe(rail)
 document.addEventListener('visibilitychange',start)
 rail.onpointerenter=e=>{if(e.pointerType==='mouse')hover=true}
 rail.onpointerleave=()=>hover=false
 rail.onpointerdown=()=>held=true
 function release(){if(held){held=false;idle=performance.now()+3500}}
 window.addEventListener('pointerup',release)
 window.addEventListener('pointercancel',release)
 rail.onwheel=rail.onkeydown=()=>idle=performance.now()+4500
 all('.reviews .prev,.reviews .next').forEach((b,i)=>b.onclick=()=>{
 idle=performance.now()+3500
 let x=rail.scrollLeft,step=stride(),total=cycle()
 if(x>=total)x-=total
 if(!i&&x<step)x+=total
 rail.scrollLeft=x
 rail.scrollTo({left:Math.round(x/step)*step+(i?step:-step),behavior:reduced.matches?'instant':'smooth'})
 })
}
all('.cities button').forEach(b=>b.onclick=()=>{
 all('.cities button').forEach(c=>c.setAttribute('aria-pressed',String(b===c)))
 all('[data-city]').forEach(c=>c.hidden=b.textContent!=='All'&&c.dataset.city!==b.textContent)
})
all('.copyPlace').forEach(b=>b.onclick=async()=>{
 const p=b.closest('article').querySelector('p')
 try{await navigator.clipboard.writeText(p.textContent);b.textContent='Copied ✓'}
 catch{getSelection().selectAllChildren(p);b.textContent='Address selected'}
 setTimeout(()=>b.textContent='Copy address',2200)
})
const key='fl-selection-v1'
let saved=new Set()
const notice=document.createElement('aside')
notice.className='saveNotice'
notice.hidden=true
notice.innerHTML='<span role="status"></span><a href="shop.html?saved=1">My Collection ↗</a><button type="button">Undo</button>'
document.body.append(notice)
let noticeTimer
$('.drawer a[href*="compare"]')?.insertAdjacentHTML('afterend','<a href="shop.html?saved=1">My Collection</a>')
$('.actions .save')?.insertAdjacentHTML('beforeend','<span></span>')
function sync(){
 try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
 paint()
}
function paint(){
 $('.saved sup').textContent=saved.size||''
 for(let b of all('.save')){
 const on=saved.has(b.dataset.id)
 b.setAttribute('aria-pressed',on)
 b.title=on?'Remove from My Collection':'Add to favourites'
 const model=b.closest('.card')?.querySelector('h3')||$('.info h1')
 b.setAttribute('aria-label',b.title+' — '+(model?.textContent||b.dataset.id))
 if(b.querySelector('span'))b.querySelector('span').textContent=on?'In My Collection':'Add To Favourites'
 }
}
sync()
addEventListener('storage',e=>{if(e.key===key||!e.key){sync();filter();notice.hidden=true}})
addEventListener('pageshow',e=>{if(e.persisted){sync();filter();notice.hidden=true}})
function favourite(id,add,undo=false){
 add?saved.add(id):saved.delete(id)
 let message=add?'Added to favourites':'Removed from favourites'
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{message='Storage unavailable. Change applies only on this page.'}
 paint();filter()
 clearTimeout(noticeTimer)
 notice.hidden=undo
 notice.querySelector('span').textContent=message
 notice.querySelector('a').hidden=short
 notice.querySelector('button').onclick=()=>favourite(id,!add,true)
 noticeTimer=setTimeout(()=>notice.hidden=true,5400)
 if(!add&&short&&!undo)notice.querySelector('button').focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button.save[data-id]')
 if(b)favourite(b.dataset.id,!saved.has(b.dataset.id))
})
const query=$('#query'),params=new URLSearchParams(location.search),short=params.has('saved'),cat=$('.filters select'),sort=$('#sort'),cards=all('.catalogue .card')
function filter(){
 if(!query)return
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===cat.value))
 const words=query.value.trim().toLowerCase().split(/\s+/)
 const selected=cards.filter(c=>saved.has(c.dataset.key))
 let n=0
 for(const c of cards){
 const category=c.dataset.cat
 const label=c.textContent.toLowerCase()+' '+[...cat.options].find(o=>o.value===category)?.textContent.toLowerCase()
 c.hidden=!!((short&&!saved.has(c.dataset.key))||!words.every(w=>label.includes(w))||!(cat.value==='All'||cat.value===category||cat.value==='Decorative'&&!['Commercial Light','YSD Driver'].includes(category)))
 if(!c.hidden)n++
 }
 const ordered=[...cards]
 if(sort.selectedIndex)ordered.sort((a,b)=>(sort.selectedIndex===1?1:-1)*a.textContent.localeCompare(b.textContent,undefined,{numeric:true}))
 if(ordered.some((c,i)=>c!==$('.products').children[i]))$('.products').append(...ordered)
 $('output').textContent=n+(n===1?' product':' products')
 $('#empty').hidden=n!==0
 if(short){
  $('.refine').hidden=!selected.length
  $('#empty').firstChild.textContent=selected.length?'No favourites match your filters. ':'Your collection is empty. Tap the heart on any light to save it here. '
  $('#savedCount').textContent=selected.length+' '+(selected.length===1?'Favourite':'Favourites')+' · Saved in this browser'
  $('#copyList').hidden=!selected.length
  $('#copyList').onclick=async()=>{
   const text='FL Lights · My Collection\n'+selected.map(c=>c.querySelector('h3').textContent+' — '+c.dataset.cat).join('\n')
   try{await navigator.clipboard.writeText(text);$('#copyList').textContent='Copied ✓';setTimeout(()=>$('#copyList').textContent='Copy List',2000)}
   catch{window.prompt('Copy your collection',text)}
  }
 }
 $('#quote').hidden=!short||!selected.length
 $('#quote').href='https://wa.me/918928892889?text='+encodeURIComponent('Hello FL Lights, please quote for these products:\n'+selected.map(c=>c.querySelector('h3').textContent+' — '+c.dataset.cat).join('\n'))
 if(short&&whatsapp)whatsapp.href=selected.length?$('#quote').href:generalEnquiry
}
if(query){
 all('[data-filter]').forEach(b=>b.onclick=()=>{cat.value=b.dataset.filter;cat.onchange()})
 $('#clear').onclick=()=>{query.value='';cat.value='All';sort.selectedIndex=0;cat.onchange()}
 if(short){
  document.title='My Collection | FL Lights'
  $('.catalogue').classList.add('myLights')
  $('.catalogue + section').hidden=true
  $('.libraryJump').hidden=true
  $('.catalogue .bar').insertAdjacentHTML('beforeend','<div class="collectionIntro"><small id="savedCount"></small><h1>My <em>Collection</em></h1></div><div class="collectionLinks"><button id="copyList" hidden>Copy List</button><a href="shop.html">Browse Lights ↗</a></div>')
  $('.catalogue .bar>h1').remove()
  $('#quote').textContent='Get A WhatsApp Quote ↗'
  $('.collectionLinks').prepend($('#quote'))
 }
 query.value=params.get('q')||''
 cat.value=params.get('category')||'All'
 if(!cat.value)cat.value='All'
 query.oninput=cat.onchange=sort.onchange=()=>{
 const u=new URL(location.href)
 for(const [k,v] of [['q',query.value],['category',cat.value==='All'?'':cat.value]])v?u.searchParams.set(k,v):u.searchParams.delete(k)
 try{history.replaceState(null,'',u)}catch{}
 filter()
 }
 filter()
}
all('.enquiry').forEach(f=>f.onsubmit=e=>{
 e.preventDefault()
 location.href='https://wa.me/918928892889?text='+encodeURIComponent('Hello FL Lights, I am '+f.elements.client.value+'. '+f.elements.details.value)
})
const large=document.querySelector('#large')
if(large){
 const thumbs=all('.thumbs button'),hero=large.querySelector('img')
 let position=0
 const dialog=document.createElement('dialog');dialog.className='viewer'
 dialog.setAttribute('aria-label',hero.alt)
 dialog.innerHTML='<button aria-label="Close gallery">×</button><button aria-label="Previous photograph">←</button><img><button aria-label="Next photograph">→</button>'
 document.body.append(dialog)
 const full=dialog.querySelector('img')
 full.alt=hero.alt
 function show(i){
 position=(i+thumbs.length)%thumbs.length
 thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===position)))
 const target=dialog.open?full:hero
 hero.src=full.src=thumbs[position].querySelector('img').src
 
 }
 thumbs.forEach((b,i)=>b.onclick=()=>show(i))
 thumbs[0].setAttribute('aria-pressed','true')
 const expand=document.createElement('button')
 expand.textContent='⤢'
 expand.setAttribute('aria-label','Open full-screen gallery')
 large.append(expand)
 large.onclick=()=>{dialog.showModal();show(position)}
 dialog.children[0].onclick=()=>dialog.close()
 dialog.children[1].onclick=()=>show(position-1)
 dialog.children[3].onclick=()=>show(position+1)
 dialog.onkeydown=e=>{
 if(e.key==='ArrowLeft')show(position-1)
 if(e.key==='ArrowRight')show(position+1)
 }
 let start
 dialog.ontouchstart=e=>start=e.touches[0].clientX
 dialog.ontouchend=e=>{
 const delta=start-e.changedTouches[0].clientX
 if(Math.abs(delta)>50)show(position+Math.sign(delta))
 }
}

all('.drawer a').forEach(a=>a.addEventListener('click',()=>$('.drawer').close()))


// Start each film when it enters the viewport. Respect a visitor's pause.
for(const video of all('video[data-autoplay]')){
 let visible=false,manualPause=false,automaticPause=false
 video.muted=true
 function updatePlayback(){
   if(!visible || document.hidden){
     if(!video.paused){
       automaticPause=true
       video.pause()
     }
   }else if(!manualPause && video.paused){
     video.play().catch(()=>{}) // Native controls remain available if autoplay is blocked.
   }
 }
 video.addEventListener('pause',()=>{
   if(!automaticPause && visible && !document.hidden)manualPause=true
   automaticPause=false
 })
 video.addEventListener('play',()=>{manualPause=false})
 document.addEventListener('visibilitychange',updatePlayback)
 if('IntersectionObserver' in window){
   new IntersectionObserver(([entry])=>{
     visible=entry.isIntersecting && entry.intersectionRatio>=0.15
     updatePlayback()
   },{threshold:[0,0.15]}).observe(video)
 }else video.autoplay=true
}
