(()=>{
const q=s=>document.querySelector(s),items=window.lightingRange
const make=(tag,cls,text)=>{const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el}
function modal(name,title){
 const d=make('dialog',name)
 d.setAttribute('aria-label',title)
 d.innerHTML='<div class="dialogTop"><h3></h3><button type="button" aria-label="Close">×</button></div>'
 d.querySelector('h3').textContent=title
 d.querySelector('button').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}
 document.body.append(d);return d
}
function photo(src){const img=new Image();img.src=src;img.alt='';return img}
function card(p){
 const a=make('a','miniProduct')
 a.href=p.key+'.html'
 const label=make('div','',p.name)
 label.append(make('small','',p.category))
 a.append(photo(p.images[0]),label,make('span','','↗'))
 return a
}
const normalize=text=>text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const search=text=>items.filter(p=>normalize(text).split(' ').every(w=>normalize(p.name+' '+p.category+' '+(p.category==='Hanging Light'?'pendant':'' )).includes(w.replace(/s$/,''))))
const find=q('.find'),input=find.querySelector('input'),results=make('div','matches')
find.append(results)
input.oninput=()=>{
 const matches=search(input.value)
 results.replaceChildren()
 if(!input.value.trim())return
 results.append(make('small','',matches.length?matches.length+' matching products':'No matches. Try a model number or a category above.'))
 results.append(...matches.slice(0,5).map(card))
}
find.querySelector('form').onsubmit=e=>{
 const matches=search(input.value)
 if(!matches.length){e.preventDefault();input.oninput()}
 else if(matches.length===1){e.preventDefault();location.href=matches[0].key+'.html'}
}
// Keep the original form controls as the source of truth for filters and briefs.
const chooser=modal('chooser','Choose An Option')
const lookup=make('input','optionSearch'),list=make('div','pickList')
lookup.type='search';lookup.placeholder='Find A Light';lookup.setAttribute('aria-label','Search available lights')
chooser.append(lookup,list)
function enhance(s){
 if(s.hidden||s.dataset.styled)return
 s.dataset.styled='yes'
 const compare=!!s.closest('.pairSelectors')
 const title=s.getAttribute('aria-label')||s.closest('label')?.firstChild.textContent.trim()||'Choose'
 const button=make('button','selectFace')
 button.type='button';button.setAttribute('aria-haspopup','dialog')
 function current(){
  const label=s.selectedOptions[0]?.textContent||'Select'
  button.replaceChildren()
  if(compare&&items.some(p=>p.key===s.value))button.append(photo(items.find(p=>p.key===s.value).images[0]))
  button.append(make('span','',label),make('b','','⌄'))
  button.setAttribute('aria-label',title+': '+label)
 }
 s.hidden=true
 s.after(button)
 current()
 s.addEventListener('change',current)
 s.form?.addEventListener('reset',()=>setTimeout(current,0))
 button.onclick=e=>{
  e.preventDefault()
  chooser.querySelector('h3').textContent=title
  lookup.hidden=!compare;lookup.value=''
  const show=()=>{
   list.replaceChildren()
   for(const option of s.options){
    if(!normalize(option.text).includes(normalize(lookup.value)))continue
    const row=make('button','optionRow')
    row.disabled=option.disabled
    const product=items.find(p=>p.key===option.value)
    if(product)row.append(photo(product.images[0]))
    row.append(make('span','',option.text),make('b','',option.selected?'✓':''))
    row.setAttribute('aria-pressed',option.selected)
    row.onclick=()=>{
     chooser.close();s.value=option.value;current()
     s.dispatchEvent(new Event('input',{bubbles:true}))
     s.dispatchEvent(new Event('change',{bubbles:true}))
     queueMicrotask(()=>{if(compare)document.querySelectorAll('.pairSelectors .selectFace')[title.endsWith('2')?1:0]?.focus();else button.focus()})
    }
    list.append(row)
   }
   if(!list.children.length)list.append(make('p','','No matching lights.'))
   list.scrollTop=0
  }
  lookup.oninput=show;show();chooser.showModal()
  if(compare)lookup.focus();else list.querySelector('[aria-pressed=true]')?.focus()
 }
}
const enhanceAll=()=>document.querySelectorAll('select:not([hidden])').forEach(enhance)
document.addEventListener('DOMContentLoaded',enhanceAll)
if(q('#comparison'))new MutationObserver(enhanceAll).observe(q('#comparison'),{childList:true,subtree:true})
q('#clear')?.addEventListener('click',()=>q('#sort').dispatchEvent(new Event('change')))
// A small multinomial Naive Bayes classifier trained locally on lighting requests.
// The response library only references models present in the FL Lights catalogue.
const examples=[
 ['living lounge sofa living living hall sitting drawing family living lounge corner relaxing cozy warm floor floor standing lamp corner cosier living ambient accent', [54,30,46],'A floor lamp beside the sofa creates a pool of light without filling the room. Add a wall light for a softer background.'],
 ['dining dining table dinner dining pendant pendant hanging hanging pendant breakfast island kitchen kitchen dining counter bar cafe restaurant pendant', [38,50,22],'For a table or island, start with a pendant centred over the surface. A cluster suits a larger dining table. Check the drop against seated sightlines.'],
 ['bedroom bedroom bed bedside bedside bedroom nightstand night reading bedroom guest sleeping relaxing warm hotel bed', [34,46,38],'For a bedside, a table lamp is easy to reposition. Wall lights or hanging pendants free up the bedside surface.'],
 ['office office commercial workspace showroom recessed shop store retail studio office spot downlight downlight commercial reception cob work bright', [1,4,7],'For a workspace, compare recessed lights for general coverage with directional fixtures for highlighting a display. Confirm beam angles and cutouts before ordering.'],
 ['wall wall wall sconce sconces passage hallway corridor staircase stair stairs entry accent mirror wall art artwork picture', [46,42],'Wall lights can lead the eye along a passage. A ceiling light adds general light where a wall fitting would project into the walkway.'],
 ['ceiling ceiling ceiling low low small flat compact limited height headroom flush ceiling apartment short', [42,126,134],'For limited headroom, compare ceiling-mounted options first. Ask for the actual fixture depth before you decide.'],
 ['chandelier chandelier chandelier grand statement luxury luxurious double height high high foyer entrance lobby villa large dramatic chandelier', [22,62,66],'A chandelier can anchor a tall room. Compare it with a wide ceiling fixture if you prefer a shallower silhouette.'],
 ['study reading reading desk task lamp desk table lamp books study library work homework desk table', [34,54],'For reading, place a lamp beside your chair or desk. Check that the shade shields the light source from your eyes.'],
 ['driver drivers driver smps 12v 12v strip driver power supply ysd', [136,138,140],'These are driver examples. Share your strip voltage, total wattage and dimming requirements with the team before choosing a compatible driver.']
]
const tokens=s=>normalize(s).split(' ').map(x=>x.replace(/s$/,''))
const models=examples.map(([s])=>tokens(s)),vocab=new Set(models.flat())
function classify(s){
 const fixture=normalize(s).match(/\b(floor|table|desk|wall|ceiling|hanging|commercial) (?:lights?|lamps?)\b/)
 if(fixture)return {floor:0,table:7,desk:7,wall:4,ceiling:5,hanging:1,commercial:3}[fixture[1]]
 const words=tokens(s).filter(w=>vocab.has(w))
 if(!words.length)return -1
 const scores=models.map(m=>words.reduce((v,w)=>v+Math.log((1+m.filter(x=>x===w).length)/(m.length+vocab.size)),0))
 return scores.indexOf(Math.max(...scores))
}
const chat=modal('lumi','Lumi · Lighting Guide')
chat.insertAdjacentHTML('beforeend','<small>On-device AI · Product recommendations</small><div class="messages" role="log"></div><div class="prompts"></div><form><input aria-label="Ask Lumi" placeholder="Describe your room…" maxlength="250" required><button aria-label="Send question">↑</button></form><button class="restart">Start Over</button>')
const log=chat.querySelector('.messages'),box=chat.querySelector('input'),prompts=chat.querySelector('.prompts')
let previous=-1,offset=0
function choices(labels){
 prompts.replaceChildren()
 labels.forEach(t=>{const b=make('button','',t);b.onclick=()=>reply(t);prompts.append(b)})
}
function welcome(){
 previous=-1;log.replaceChildren(make('p','answer','Hi, I’m Lumi. What room are you lighting? Tell me the mood or fixture you have in mind and I’ll suggest FL Lights products.'))
 choices(['Living room','Dining table','Bedroom','Office','Low ceiling'])
}
function reply(text){
 if(!text.trim())return
 log.append(make('p','question',text));box.value=''
 let id=classify(text)
 const answer=make('div','answer')
 const matched=items.find(p=>normalize(text)===normalize(p.name))
 if(/price|budget|cost|rupee|₹|availability|stock/i.test(text)){
 answer.textContent='I don’t have live prices or stock. Ask the showroom for a quote with your preferred style and budget.'
 const a=make('a','line','Ask On WhatsApp ↗')
 a.href=productEnquiry(text);a.target='_blank';a.rel='noopener';answer.append(a)
 }else if(matched){answer.append(card(matched))}
 else if(/custom|bespoke|made to order/i.test(text)){
 answer.textContent='You can specify dimensions, finish and light colour in the design brief.'
 const a=make('a','line','Build A Brief ↗');a.href='customization.html#brief';answer.append(a)
 }else if(/outdoor|bathroom|waterproof|wet room|garden/i.test(text)){
 answer.textContent='I can’t confirm wet-area or outdoor suitability from this catalogue. Ask the showroom for a fitting rated for your space.'
 const a=make('a','line','Contact The Showroom ↗');a.href='contact-us.html';answer.append(a)
 }else{
 if(id<0&&previous>=0&&/more|other|another|alternative/i.test(text))id=previous
 if(id<0){answer.textContent='I can help with room lighting, fixture types and custom designs. Try “reading corner” or “pendant for a dining table”.'}
 else{
 const [,ids,tip]=examples[id]
 const picks=ids.map(n=>items.find(p=>p.images[0].startsWith('images/'+n+'.'))).filter(Boolean)
 for(const p of items)if(p.category===picks[0].category&&!picks.includes(p))picks.push(p)
 if(id===4)picks.push(items.find(p=>p.images[0]==='images/62.jpg'))
 if(id===7)picks.push(items.find(p=>p.images[0]==='images/30.jpg'))
 offset=previous===id?(offset+2)%picks.length:0
 picks.push(...picks.splice(0,offset))
 previous=id;answer.textContent=tip
 for(const p of picks.slice(0,2))answer.append(card(p))
 const a=make('a','line','Compare These Lights ↗');a.href='shop.html?compare='+picks[0].key+'&other='+picks[1].key;answer.append(a)
 }
 }
 log.append(answer);choices(previous>=0?['Other options','Low ceiling','Custom design','Price']:['Living room','Kitchen','Office','Bedroom'])
 log.scrollTop=answer.offsetTop-log.offsetTop-8
}
welcome()
chat.querySelector('.restart').onclick=welcome
chat.querySelector('form').onsubmit=e=>{e.preventDefault();reply(box.value)}
q('.askGuide').onclick=()=>{chat.showModal();if(innerWidth>760)box.focus()}
})()

