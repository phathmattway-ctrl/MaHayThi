import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/noto-sans-myanmar/myanmar-400.css'
import './style.css'
import {createClient} from '@supabase/supabase-js'
import {createIcons,ArrowLeft,Search,Heart,ShoppingBag,ArrowRight,SlidersHorizontal,ArrowDownUp,X,LayoutGrid,Shirt,Plus,Minus,Trash2,Check,UserRound} from 'lucide'
import fallback from './catalog.json'

const $=s=>document.querySelector(s)
const icons=()=>createIcons({icons:{ArrowLeft,Search,Heart,ShoppingBag,ArrowRight,SlidersHorizontal,ArrowDownUp,X,LayoutGrid,Shirt,Plus,Minus,Trash2,Check,UserRound}})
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
const palette={Ivory:'eadaca',Blush:'ebc2c2',Mist:'bccfe5',Denim:'94abc3',Slate:'798798',Sage:'98a68d',Butter:'eed39e',Sky:'a1bfde',Rose:'cc9692',Oat:'cab69f',Indigo:'293343',Forest:'234739',Plum:'623449',White:'faf9f7',Black:'222125',Khaki:'aba087',Camel:'bf9364',Mocha:'75503f',Lilac:'b99bc5',Navy:'203251',Sand:'cbb59b',Olive:'54573a',Cream:'efe3ce',Charcoal:'424242'}
const details=$('#details')
let color=''
const sameVariant=l=>l.id===selected.id&&l.size===size&&l.color===color
const preview=(p,c)=>c===p.colors[0]?'none':'url(#tint-'+p.id+'-'+p.colors.indexOf(c)+')'

// Keep highlights and shadows in the preview while mapping the fabric's midtone to the swatch.
function makeFilters(){
 const rgb=c=>(palette[c]||'aaaaaa').match(/../g).map(n=>parseInt(n,16)/255)
 $('#tints').innerHTML=items.map(p=>p.colors.slice(1).map((c,i)=>{
 const base=Math.min(.83,rgb(p.colors[0]).reduce((a,v)=>a+v/3,0))
 const channels=rgb(c).map((v,k)=>{
 const table=Array.from({length:101},(_,j)=>{
 const x=j/100
 return (x<base?v*Math.pow(x/base,.8):v+(1-v)*Math.pow(Math.min(1,(x-base)/(.955-base)),1.4)).toFixed(3)
 })
 return `<feFunc${'RGB'[k]} type="table" tableValues="${table.join(' ')}"/>`
 })
 return `<filter id="tint-${p.id}-${i+1}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>${channels.join('')}</feComponentTransfer></filter>`
 }).join('')).join('')
}
function updateOptions(){
 const p=find(selected.id)
 $('#shade').textContent=color
 $('#preview').style.filter=preview(p,color)
 $('#preview').alt=p.name+' · '+color
 $('#sample').hidden=color===p.colors[0]
 details.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.color===color))
 details.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.size===size))
 const add=$('[data-do=add]')
 const full=bag.some(l=>sameVariant(l)&&l.qty>=20)
 add.disabled=!size||full
 add.textContent=full?'Maximum 20 per selection':size?'Add to Bag':'Select a size'
}
function route(){
 dialog.close()
 const p=find(Number(location.hash.match(/^#product-(\d+)$/)?.[1]))
 $('main').hidden=!!p
 details.hidden=!p
 selected=p
 document.title=p?p.name+' — MaHayThi':'MaHayThi — Everyday Clothing'
 if(!p){
 details.innerHTML=''
 window.scrollTo(0,history.state?.scroll||0)
 return
 }
 size=''
 color=p.colors[0]
 details.innerHTML=`<button class="back" data-do="back">${icon('arrow-left')} Back to shop</button>
 <div class="spread"><div class="studio"><img id="preview" src="/${p.id}.webp" alt=""></div>
 <section class="info"><small>${safe(p.department)} · ${safe(p.category)}</small>
 <h1>${safe(p.name)}</h1><div class="price">${money(p.price)}</div>
 <p lang="my">${safe(p.description)}</p>
 <div>Color <span id="shade"></span></div>
 <div class="swatches">${p.colors.map(c=>`<button data-color="${safe(c)}" title="${safe(c)}" aria-label="${safe(c)}" style="background:#${palette[c]||'aaaaaa'}"></button>`).join('')}</div>
 <div id="sample" lang="my">နမူနာအရောင်ဖြစ်၍ အထည်အစစ်နှင့် အနည်းငယ်ကွာနိုင်ပါသည်။</div>
 Size<div class="sizes">${['XS','S','M','L','XL'].map(s=>'<button data-size="'+s+'">'+s+'</button>').join('')}</div>
 <div class="buy"><button class="cta" data-do="add"></button><button class="circle" aria-label="Save product" data-save="${p.id}" aria-pressed="${saved.includes(p.id)}">${icon('heart')}</button></div>
 </section></div>`
 icons()
 updateOptions()
 window.scrollTo(0,0)
 $('.back').focus({preventScroll:true})
}
history.scrollRestoration='manual'
window.onpopstate=route
function leaveDetail(){
 if(!selected)return
 history.replaceState(null,'',location.pathname+location.search)
 route()
}
function render(){
 if(selected){
 details.querySelector('[data-save]').setAttribute('aria-pressed',saved.includes(selected.id))
 updateOptions()
 }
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
 <div class="line"><img src="/${l.id}.webp" style="filter:${preview(find(l.id),l.color)}" alt=""><div>${safe(find(l.id).name)}<br>${safe(l.color)} · ${l.size}<br>${money(find(l.id).price*l.qty)}
 <div class="qty"><button data-sub="${i}" aria-label="Decrease">${icon('minus')}</button>${l.qty}<button data-inc="${i}" aria-label="Increase" ${l.qty>=20?'disabled':''}>${icon('plus')}</button></div></div>
 <button data-remove="${i}" aria-label="Remove">${icon('trash-2')}</button></div>`).join('')+`<h3>Total · ${money(total())}</h3><button class="cta" data-do="checkout">Checkout</button>`))
}
function go(name){
 if(name==='About')return show('<h2>MaHayThi</h2><p>Everyday clothing in soft colors and relaxed silhouettes, from linen shirts to easy dresses.</p><p>နမူနာဆိုင်ဖြစ်ပါသည်။ စမ်းသပ်အော်ဒါများအတွက် ငွေပေးချေရန် မလိုပါ။</p><button class="cta" data-go="Shop">Shop Now</button>')
 dialog.close()
 leaveDetail()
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
search.oninput=()=>{leaveDetail();category='All';page='Shop';max=100000;render();$('#shop').scrollIntoView()}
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
 history.replaceState({scroll:window.scrollY},'')
 history.pushState({fromShop:true},'','#product-'+d.id)
 route()
 }
 if(d.do==='back')return history.state?.fromShop?history.back():go('Shop')
 if(d.color){color=d.color;updateOptions()}
 if(d.size){size=d.size;updateOptions()}
 if(d.do==='add'){
 const line=bag.find(sameVariant)
 if(line)line.qty++
 else if(bag.length<40)bag.push({id:selected.id,size,color,qty:1})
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
 if(d.do==='checkout')openCheckout()
 if(d.do==='account')customer?account():authenticate(false)
}
const store=createClient('https://pvnjnmuvwlcqiloysjte.supabase.co','sb_publishable_Cmr6Mg8vtv6l0UaPbpL06g_2OErzpqH')
let customer=null
store.auth.onAuthStateChange((event,session)=>{
 customer=session?.user && !session.user.is_anonymous?session.user:null
 const button=$('[data-do=account]')
 button.title=customer?'My account':'Log in or sign up'
 button.setAttribute('aria-label',button.title)
 button.classList.toggle('signed-in',!!customer)
 if(dialog.open && !customer && $('dialog [name=buyer]'))authenticate(true)
 // Email confirmation may sign the customer in from another tab.
 if(dialog.open && customer && $('dialog form[data-confirming]')){
  if($('dialog form').dataset.confirming==='checkout')openCheckout()
  else account()
 }
})
function account(){
 show(`<h2>My account</h2><p>${safe(customer.email)}</p><p role="alert"></p><button class="cta" id="logout">Log out</button>`)
 const button=$('#logout')
 button.onclick=async()=>{
  button.disabled=true
  const {error}=await store.auth.signOut({scope:'local'})
  if(!button.isConnected)return
  if(!error)return dialog.close()
  $('dialog [role=alert]').textContent='Unable to log out. Please try again.'
  button.disabled=false
 }
}
function authenticate(buying,signup=false,email='',notice=''){
 show(`<h2>${signup?'Sign up':'Log in'}</h2>
 <p lang="my">${notice||(signup?'အကောင့်အသစ် ဖွင့်ရန် အီးမေးလ်နှင့် စကားဝှက် ထည့်ပါ။':buying?'ဝယ်ယူရန် အကောင့်ဝင်ပါ။ အကောင့်မရှိသေးပါက Sign up ကိုနှိပ်ပါ။':'အကောင့်ရှိပြီးသားဆိုရင် အီးမေးလ်နှင့် စကားဝှက်ဖြင့် ဝင်ပါ။')}</p>
 <form><label>Email<input type="email" name="email" required autocomplete="email"></label>
 <label>Password<input type="password" name="password" required ${signup?'minlength="8" placeholder="At least 8 characters"':''} autocomplete="${signup?'new':'current'}-password"></label>
 <p role="alert"></p><button class="cta">${signup?'Sign up':'Log in'}</button></form>
 <button class="switch-auth">${signup?'Already have an account? Log in':'New customer? Sign up'}</button>`)
 const form=$('dialog form'),toggle=$('.switch-auth'),submit=form.querySelector('button')
 if(notice)form.dataset.confirming=buying?'checkout':'account'
 form.elements.email.value=email
 form.elements[email?'password':'email'].focus()
 toggle.onclick=()=>authenticate(buying,!signup,form.elements.email.value)
 form.onsubmit=async e=>{
  e.preventDefault()
  submit.disabled=toggle.disabled=true
  const credentials=Object.fromEntries(new FormData(form))
  const alert=form.querySelector('[role=alert]')
  alert.textContent=''
  try{
   const {data,error}=signup
    ?await store.auth.signUp({...credentials,options:{emailRedirectTo:location.origin+location.pathname}})
    :await store.auth.signInWithPassword(credentials)
   if(!form.isConnected||!dialog.open)return
   if(error){
    alert.textContent=error.code==='invalid_credentials'?'အီးမေးလ် သို့မဟုတ် စကားဝှက် မှားနေပါတယ်။':error.message
    return
   }
   if(!data.session)return authenticate(buying,false,credentials.email,'အီးမေးလ်မှ အတည်ပြုလင့်ခ်ကို နှိပ်ပြီး အကောင့်ဝင်ပါ။ အကောင့်ရှိပြီးသားဆိုရင် တိုက်ရိုက်ဝင်နိုင်ပါတယ်။')
   if(buying)openCheckout()
   else account()
  }catch{
   alert.textContent='Please check your connection and try again.'
  }finally{
   submit.disabled=toggle.disabled=false
  }
 }
}
function openCheckout(){
 if(!customer)return authenticate(true)
 show(`<h2>Checkout</h2><p>စမ်းသပ်အော်ဒါသာ ဖြစ်ပါတယ်။ နမူနာအချက်အလက်များသာ ထည့်ပါ။</p>
 <form><label>Name<input required name="buyer" maxlength="80"></label><label>Phone<input type="tel" required name="contact" pattern="[+]?[0-9]{7,15}"></label><label>Delivery address<textarea required minlength="5" maxlength="300" name="delivery"></textarea></label><p role="alert"></p><button class="cta">Place demo order · ${money(total())}</button></form>`)
 $('form').onsubmit=checkout
}
async function checkout(e){
 e.preventDefault()
 const form=e.target
 form.querySelector('button').disabled=true
 try{
 if(!customer)return authenticate(true)
 const {data:id,error,status}=await store.rpc('place_order',{...Object.fromEntries(new FormData(form)),cart:bag.map(l=>({...l,price:find(l.id).price}))})
 if(status===401||status===403)return authenticate(true)
 if(error)throw error
 bag=[];render();show('<h2>Demo order received</h2><p>Order #'+safe(id)+'</p><button class="cta" data-go="Shop">Continue shopping</button>')
 }catch{
 form.querySelector('[role=alert]').textContent='Unable to confirm your order. Check your details and refresh for current prices.'
 form.querySelector('button').disabled=false
 }
}
bag=bag.filter(l=>find(l.id)).map(l=>({...l,color:l.color||find(l.id).colors[0]}))
makeFilters()
render()
route()
store.from('products').select('*').order('id').throwOnError().then(({data:rows})=>{
 items=rows.map(p=>({colors:['Original'],...fallback.find(f=>f.id===p.id),...p}))
 makeFilters()
 bag=bag.filter(l=>find(l.id))
 if(selected){
 const current=find(selected.id)
 if(JSON.stringify(current)!==JSON.stringify(selected)){
 const prevColor=color,prevSize=size,scroll=window.scrollY
 route()
 if(current){color=current.colors.includes(prevColor)?prevColor:current.colors[0];size=prevSize;updateOptions();window.scrollTo(0,scroll)}
 }
 }
 render()
}).catch(()=>console.warn('Using bundled catalog'))
