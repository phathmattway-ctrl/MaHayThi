import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/noto-sans-myanmar/myanmar-400.css'
import './style.css'
import {createIcons,Search,Heart,ShoppingBag,ArrowRight,SlidersHorizontal,ArrowDownUp,X,LayoutGrid,Shirt,Plus,Minus,Trash2,Check} from 'lucide'
import fallback from './catalog.json'

const $=s=>document.querySelector(s)
const icons=()=>createIcons({icons:{Search,Heart,ShoppingBag,ArrowRight,SlidersHorizontal,ArrowDownUp,X,LayoutGrid,Shirt,Plus,Minus,Trash2,Check}})
const icon=name=>'<i data-lucide="'+name+'"></i>'
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const money=n=>n.toLocaleString('en-US')+' Ks'
const dialog=$('dialog')
const search=$('input')
let items=fallback, page='Home', category='All', max=100000, selected, size=''
let saved=JSON.parse(localStorage.mhtSaved||'[]'), bag=JSON.parse(localStorage.mhtBag||'[]')
const find=id=>items.find(p=>p.id===id)
const total=()=>bag.reduce((n,l)=>n+l.qty*find(l.id).price,0)
const featured=[1,17,3,18,2,4,19,6,20,5,21,7,22]
const rank=p=>featured.includes(p.id)?featured.indexOf(p.id):featured.length+p.id
const isNew=p=>p.id>=17||p.id<=4
const paths={
Bottoms:'M6 3h12l3 18h-7L12 9l-2 12H3zM6 6h12',
Dresses:'M9 2v3q3 3 6 0V2m-6 3L8 7l2 3-6 10q8 3 16 0l-6-10 2-3-1-2m-5 8h4',
Skirts:'M7 4h10l4 15q-9 3-18 0zM7 7h10M11 7 9 20m4-13 2 13',
Knitwear:'M9 3q3 5 6 0l5 3 2 13-4 1-2-10v11H8V10L6 20l-4-1L4 6zM8 17h8',
Outerwear:'M9 3h6l5 3 2 13-4 1-2-10v11H8V10L6 20l-4-1L4 6zM9 3l3 7 3-7m-3 7v11'}
function render(){
 localStorage.mhtBag=JSON.stringify(bag)
 localStorage.mhtSaved=JSON.stringify(saved)
 $('#count').textContent=bag.reduce((n,l)=>n+l.qty,0)
 document.querySelectorAll('header button[data-go]').forEach(b=>b.classList.toggle('on',b.dataset.go===page))
 $('#title').textContent=search.value?'Search results':['Men','Women'].includes(page)?page+'’s Clothing':['Wishlist','New Arrivals'].includes(page)?page:'Shop by Category'
 $('#filter').textContent=max<100000?'Filters (1)':'Filters'
 const collection=items.filter(p=>!['Men','Women'].includes(page)||p.department===page)
 $('#cats').innerHTML=['All','Tops',...Object.keys(paths)].filter(c=>c==='All'||collection.some(p=>p.category===c)).map(c=>`<button data-cat="${c}" aria-pressed="${c===category}">${paths[c]?`<svg viewBox="0 0 24 24"><path d="${paths[c]}"/></svg>`:icon(c==='All'?'layout-grid':'shirt')}${c}</button>`).join('')
 const list=collection.filter(p=>(category==='All'||p.category===category)&&p.price<=max&&(page!=='Wishlist'||saved.includes(p.id))&&(page!=='New Arrivals'||isNew(p))&&search.value.trim().toLowerCase().replaceAll("'",'’').split(/\s+/).every(word=>
   word==='men'||word==='women'?p.department.toLowerCase()===word:(p.name+' '+p.category).toLowerCase().includes(word)))
 const sort=$('#sort').selectedIndex
 list.sort((a,b)=>!sort?rank(a)-rank(b):sort===1?Number(isNew(b))-Number(isNew(a))||b.id-a.id:(a.price-b.price)*(sort===2?1:-1))
 $('#grid').innerHTML=list.map(p=>`<article>
 <button class="product" data-id="${p.id}"><div class="photo"><img src="/${p.id}.webp" alt="">${isNew(p)?'<small>New</small>':''}</div>
 <strong>${safe(p.name)}</strong>${money(p.price)}</button>
 <button class="circle" aria-label="Save ${safe(p.name)}" aria-pressed="${saved.includes(p.id)}" data-save="${p.id}">${icon('heart')}</button>
 <button class="plus" aria-label="Choose size for ${safe(p.name)}" data-id="${p.id}">${icon('plus')}</button></article>`).join('')||`<center>${page==='Wishlist'&&!saved.length?'Your wishlist is empty':'No matching products'}<p><button class="cta" data-go="Shop">View all products</button></p></center>`
 icons()
}
function show(html){
 $('#content').innerHTML=html
 icons()
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function cart(){
 show('<h2>Shopping Bag</h2>'+(!bag.length?'<p>Your bag is empty.</p><button class="cta" data-go="Shop">Shop Now</button>':bag.map((l,i)=>`
 <div class="line"><img src="/${l.id}.webp" alt=""><div>${safe(find(l.id).name)} · ${l.size}<br>${money(find(l.id).price*l.qty)}
 <div class="qty"><button data-sub="${i}" aria-label="Decrease">${icon('minus')}</button>${l.qty}<button data-inc="${i}" aria-label="Increase" ${l.qty>=20?'disabled':''}>${icon('plus')}</button></div></div>
 <button data-remove="${i}" aria-label="Remove">${icon('trash-2')}</button></div>`).join('')+`<h3>Total · ${money(total())}</h3><button class="cta" data-do="checkout">Checkout</button>`))
}
function go(name){
 if(name==='About')return show('<h2>MaHayThi</h2><p>Everyday clothing in soft colors and relaxed silhouettes, from linen shirts to easy dresses.</p><p>နမူနာဆိုင်ဖြစ်ပါသည်။ စမ်းသပ်အော်ဒါများအတွက် ငွေပေးချေရန် မလိုပါ။</p><button class="cta" data-go="Shop">Shop Now</button>')
 dialog.close()
 page=name
 category='All'
 $('#cats').scrollLeft=0
 search.value=''
 max=100000
 $('#sort').selectedIndex=0
 render()
 if(name==='Home')window.scrollTo(0,0)
 else $('#shop').scrollIntoView()
}
search.oninput=()=>{category='All';page='Shop';max=100000;render();$('#shop').scrollIntoView()}
$('#sort').onchange=render
document.onclick=e=>{
 if(e.target===dialog)dialog.close()
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.go)return go(d.go)
 if(d.cat){category=d.cat;render()}
 if(d.save){const id=+d.save;saved=saved.includes(id)?saved.filter(v=>v!==id):[...saved,id];render()}
 if(d.id){
 selected=find(+d.id);size=''
 show(`<img class="detail" src="/${selected.id}.webp" alt=""><h2>${safe(selected.name)}</h2>${money(selected.price)}<p>Select size</p><div class="sizes">${['XS','S','M','L','XL'].map(s=>'<button data-size="'+s+'">'+s+'</button>').join('')}</div><button class="cta" data-do="add" disabled>Add to Bag ${icon('shopping-bag')}</button>`)
 }
 if(d.size){
 size=d.size
 document.querySelectorAll('[data-size]').forEach(el=>el.setAttribute('aria-pressed',el===b))
 const add=$('[data-do=add]')
 add.disabled=bag.some(l=>l.id===selected.id&&l.size===size&&l.qty>=20)
 add.textContent=add.disabled?'Maximum 20 per size':'Add to Bag'
 }
 if(d.do==='add'){
 const line=bag.find(l=>l.id===selected.id&&l.size===size)
 if(line)line.qty++
 else if(bag.length<40)bag.push({id:selected.id,size,qty:1})
 else return show('Your bag holds up to 40 different selections.')
 render();cart()
 }
 if(d.inc||d.sub||d.remove){
 if(d.inc)bag[d.inc].qty++
 else if(d.remove||!--bag[d.sub].qty)bag.splice(+(d.remove||d.sub),1)
 render();cart()
 }
 if(d.do==='close')dialog.close()
 if(d.do==='bag')cart()
 if(d.do==='filter'){
 show(`<h2>Filters</h2><p>Maximum price · <output>${money(max)}</output></p><input type="range" min="20000" max="100000" step="1000" value="${max}" aria-label="Maximum price"><p><button data-do="reset">Reset</button></p><button class="cta" data-do="apply">Apply filters</button>`)
 $('dialog input').oninput=e=>$('output').textContent=money(+e.target.value)
 }
 if(['reset','apply'].includes(d.do)){max=d.do==='reset'?100000:+$('dialog input').value;dialog.close();render()}
 if(d.do==='checkout'){
 show(`<h2>Checkout</h2><p>စမ်းသပ်အော်ဒါသာ ဖြစ်ပါတယ်။ နမူနာအချက်အလက်များသာ ထည့်ပါ။</p>
 <form><label>Name<input required name="buyer" maxlength="80"></label><label>Phone<input type="tel" required name="contact" pattern="[+]?[0-9]{7,15}"></label><label>Delivery address<textarea required minlength="5" maxlength="300" name="delivery"></textarea></label><p role="alert"></p><button class="cta">Place demo order · ${money(total())}</button></form>`)
 $('form').onsubmit=checkout
 }
}
async function api(path,data){
 const res=await fetch('https://pvnjnmuvwlcqiloysjte.supabase.co/rest/v1/'+path,{headers:{apikey:'sb_publishable_Cmr6Mg8vtv6l0UaPbpL06g_2OErzpqH','Content-Type':'application/json'},method:data?'POST':'GET',body:JSON.stringify(data)})
 if(!res.ok)throw Error(res.status)
 return res.json()
}
async function checkout(e){
 e.preventDefault()
 const form=e.target
 form.querySelector('button').disabled=true
 try{
 const id=await api('rpc/place_order',{...Object.fromEntries(new FormData(form)),cart:bag.map(l=>({...l,price:find(l.id).price}))})
 bag=[];render();show('<h2>Demo order received</h2><p>Order #'+safe(id)+'</p><button class="cta" data-go="Shop">Continue shopping</button>')
 }catch{
 form.querySelector('[role=alert]').textContent='Unable to confirm your order. Check your details and refresh for current prices.'
 form.querySelector('button').disabled=false
 }
}
render()
api('products?select=*&order=id').then(rows=>{
 items=rows.map(p=>({...p,department:p.department||'Women'}))
 bag=bag.filter(l=>find(l.id))
 render()
}).catch(()=>console.warn('Using bundled catalog'))

