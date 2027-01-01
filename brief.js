(()=>{
const form=document.querySelector('#design'),key='fl-light-brief',photos={Pendant:38,Chandelier:22,'Floor Lamp':54,'Wall Light':46,'Ceiling Light':42,'Table Lamp':34,Other:216}
const fields={room:'Room',fixture:'Fixture',size:'Room size',height:'Ceiling height (m)',width:'Fixture width (cm)',drop:'Total drop (cm)',units:'Quantity',ref:'Reference model',finish:'Finish',shade:'Shade',tone:'Light colour',control:'Controls',budget:'Budget (INR)',client:'Name',city:'City',timeline:'Target date',notes:'Notes'}
const info=document.querySelector('#draft')
const params=new URLSearchParams(location.search)
try{
 const draft=JSON.parse(sessionStorage.getItem(key)||'{}')
 for(const k in fields)if(draft[k])form.elements[k].value=draft[k]
}catch{}
const type=params.get('type')
if(params.get('ref')){
 form.elements.ref.value=params.get('ref').slice(0,100)
 form.elements.fixture.value=type==='Hanging Light'?'Pendant':photos[type]?type:'Other'
}
form.elements.units.step='1';form.elements.units.min='1'
let text=''
function render(save){
 const data=Object.fromEntries(new FormData(form))
 const summary=Object.entries(fields).filter(([k])=>data[k]?.trim()).map(([k,label])=>label+': '+data[k].trim())
 text='FL Lights — Customisation Brief\n'+summary.join('\n')
 document.querySelector('#chosen').textContent=data.fixture+' · '+data.room
 document.querySelector('#recap').textContent=[data.ref,data.finish,data.shade,data.tone,data.control,data.units&&data.units+' pcs',data.city].filter(v=>v&&v!=='Open To Advice'&&v!=='Undecided').join(' · ')||'Your choices will appear here.'
 const image=document.querySelector('#example')
 const src='images/'+photos[data.fixture]+(data.fixture==='Other'?'.png':'.jpg')
 if(image.getAttribute('src')!==src)image.src=src
 image.alt=data.fixture+' example'
 document.querySelector('.summary small').textContent='Illustrative Example'
 if(save)try{sessionStorage.setItem(key,JSON.stringify(data));info.textContent='Draft saved in this tab.'}catch{info.textContent='Download a copy to keep your brief.'}
}
form.oninput=()=>render(true)
form.onreset=()=>{try{sessionStorage.removeItem(key)}catch{}info.textContent='';setTimeout(()=>render(false),0)}
form.onsubmit=e=>{
 e.preventDefault();render(true)
 location.href='https://wa.me/918928892889?text='+encodeURIComponent('Hello, please review my design request.\n'+text)
}
document.querySelector('#download').onclick=()=>{
 if(!form.reportValidity())return
 render(true)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
 a.download='FL-Lights-Design-Brief.txt';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
render(false)
})()
