// Paste the public Apps Script deployment URL here after completing review-setup.
const REVIEW_ENDPOINT = '';
function startReviewFeed(install){
 if(!REVIEW_ENDPOINT)return
 const status=document.getElementById('feedStatus')
 const el=(tag,text,cls)=>{
 const node=document.createElement(tag)
 if(cls)node.className=cls
 node.textContent=text
 return node
 }
 function card(r){
 const f=document.createElement('figure'),caption=document.createElement('figcaption')
 const stars=el('small','★'.repeat(r.rating)+'☆'.repeat(5-r.rating))
 stars.setAttribute('aria-label',r.rating+' stars')
 const name=el('div',r.name)
 name.append(el('time',r.date.slice(0,10)))
 caption.append(el('span',r.name.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase(),'avatar'),name)
 f.append(stars,r.text?el('blockquote',r.text):el('p','Google rating'),caption)
 return f
 }
 let last='',pending=false
 async function refresh(){
 if(document.hidden||pending)return
 pending=true
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),18000)
 try{
 const response=await fetch(REVIEW_ENDPOINT,{cache:'no-store',credentials:'omit',signal:controller.signal})
 const {reviews}=await response.json()
 if(!response.ok||!Array.isArray(reviews)||!reviews.every(r=>Number.isInteger(r.rating)&&r.rating>0&&r.rating<=5&&typeof r.name==='string'&&typeof r.date==='string'&&typeof r.text==='string'))throw Error()
 const signature=JSON.stringify(reviews)
 if(signature!==last){install(reviews.map(card));last=signature}
 status.textContent=reviews.length?'FL Lights Co. / Gleamlux · Latest Google Reviews':'No reviews available yet.'
 }catch{
 status.textContent=last?'Showing previously loaded reviews · Retrying shortly':'What Our Customers Say · Retrying shortly'
 }finally{clearTimeout(timeout);pending=false}
 }
 refresh()
 setInterval(refresh,60000)
 document.addEventListener('visibilitychange',refresh)
}
