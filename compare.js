(()=>{
 const data=JSON.parse(document.querySelector('#catalogData').textContent)
 const selected=new Set(),bar=document.querySelector('#compareBar'),dialog=document.querySelector('#comparison')
 const open=document.querySelector('#compareNow')
 const buttons=new Map()
 const selectors=document.createElement('div')
 selectors.className='pairSelectors'
 dialog.querySelector('#pair').before(selectors)
 function update(){
   const ready=selected.size===2
   for(const [item,b] of buttons){
     b.disabled=ready&&!selected.has(item)
     b.setAttribute('aria-pressed',selected.has(item))
     b.textContent=selected.has(item)?'✓ Selected':'+ Compare'
   }
   bar.hidden=!selected.size
   bar.querySelector('span').textContent=ready?'2 Lights Selected':'Choose One More Light'
   open.hidden=!ready
 }
 for(const card of document.querySelectorAll('.catalogue .card')){
   const b=document.createElement('button')
   b.className='pick'
   b.setAttribute('aria-label','Compare '+card.querySelector('h3').textContent)
   buttons.set(card,b)
   b.onclick=()=>{selected.has(card)?selected.delete(card):selected.add(card);update()}
   card.append(b)
 }
 update()
 document.querySelector('#clearPair').onclick=()=>{selected.clear();update()}
 dialog.querySelector('button').onclick=()=>dialog.close()
 open.onclick=()=>{
   selectors.replaceChildren()
   Array.from(selected).forEach((current,index)=>{
     const sel=document.createElement('select')
     sel.setAttribute('aria-label','Choose light '+(index+1))
     for(const card of buttons.keys()){
       const opt=new Option(card.querySelector('h3').textContent+' · '+card.dataset.cat,card.dataset.key)
       opt.disabled=current!==card&&selected.has(card)
       sel.add(opt)
     }
     sel.value=current.dataset.key
     sel.onchange=()=>{
       const next=Array.from(selected)
       next[index]=Array.from(buttons.keys()).find(c=>c.dataset.key===sel.value)
       selected.clear();next.forEach(c=>selected.add(c));update();open.onclick()
       selectors.querySelectorAll('select')[index].focus()
     }
     selectors.append(sel)
   })
   const items=[...selected].map(card=>({...data[card.dataset.key],url:card.querySelector('a').href,name:card.querySelector('h3').textContent,type:card.dataset.cat}))
   const pair=dialog.querySelector('#pair')
   pair.replaceChildren()
   const specs=new Set(items.flatMap(item=>Object.keys(item.specs)))
   for(const item of items){
     const column=document.createElement('section')
     const image=new Image()
     image.alt=item.name
     image.src=item.images[0]
     const strip=document.createElement('div')
     strip.className='switchPhotos'
     item.images.forEach((src,i)=>{
       const b=document.createElement('button')
       const thumb=new Image()
       thumb.src=src;thumb.alt=item.name+' photo '+(i+1)
       b.append(thumb)
       b.setAttribute('aria-pressed',i===0)
       b.onclick=()=>{
         image.src=src
         for(const child of strip.children)child.setAttribute('aria-pressed',child===b)
       }
       strip.append(b)
     })
     const link=document.createElement('a')
     link.href=item.url;link.textContent=item.name+' ↗'
     const category=document.createElement('p')
     category.textContent=item.type
     column.append(image,strip,link,category)
     for(const k of specs){
       const row=document.createElement('div'),heading=document.createElement('b')
       heading.textContent=k
       row.append(heading,item.specs[k]||'Ask Showroom')
       column.append(row)
     }
     pair.append(column)
   }
   dialog.querySelector('.solid').href='https://wa.me/918928892889?text='+encodeURIComponent('Please share pricing and availability for both lights:\n'+items.map(i=>i.name+' — '+i.type).join('\n'))
   if(!dialog.open)dialog.showModal()
 }
function quick(id){
 const list=[...buttons.keys()]
 const first=list.find(c=>c.dataset.key===id)||[...selected][0]||list.find(c=>!c.hidden)||list[0]
 const second=list.find(c=>c!==first&&c.dataset.key===new URLSearchParams(location.search).get('other'))||[...selected].find(c=>c!==first)||list.find(c=>c!==first&&c.dataset.cat===first.dataset.cat)||list.find(c=>c!==first)
 selected.clear();selected.add(first);selected.add(second);update();open.onclick()
 }
 const request=new URLSearchParams(location.search).get('compare')
 if(request)quick(request)
 document.querySelector('.quickCompare').onclick=e=>{e.preventDefault();quick()}
 dialog.addEventListener('close',()=>{if(request){try{const u=new URL(location.href);u.searchParams.delete('compare');history.replaceState(null,'',u)}catch{}}})
})()

