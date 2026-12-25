const $=s=>document.querySelector(s)
const api=async(path,data)=>{
 const r=await fetch('https://pvnjnmuvwlcqiloysjte.supabase.co/rest/v1/'+path,{headers:{apikey:'sb_publishable_Cmr6Mg8vtv6l0UaPbpL06g_2OErzpqH','Content-Type':'application/json'},method:data?'POST':'GET',body:JSON.stringify(data)})
 if(!r.ok) throw Error(r.status)
 return r.json()
}
const heart='<svg viewBox="0 0 24 24"><path d="M12 21 3 12C-3 4 7 0 12 6c5-6 15-2 9 6Z"/></svg>'
$('aside button').innerHTML='<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6"/></svg>'
$('aside [data-do=saved]').innerHTML=heart
$('aside [data-do=bag]').innerHTML='<svg viewBox="0 0 24 24"><path d="M4 7h16l1 15H3ZM8 9V6a4 4 0 0 1 8 0v3"/></svg><b></b>'
let products=[],category='All',slide=0,current,size
let bag=JSON.parse(localStorage.bag||'[]'),liked=JSON.parse(localStorage.liked||'[]')
const find=id=>products.find(p=>p.id===id)
const price=n=>n.toLocaleString('en-US')+' MMK'
const total=()=>price(bag.reduce((n,l)=>n+find(l.id).price*l.qty,0))
const btn=(action,label,id='',cls='')=>`<button class="${cls}" data-do="${action}" data-id="${id}">${label}</button>`
const dialog=$('dialog'),panel=$('#panel')
function open(title,html){
 $('#title').textContent=title
 panel.innerHTML=html
 if(!dialog.open) dialog.showModal()
 dialog.scrollTop=0
}
function render(){
 localStorage.bag=JSON.stringify(bag)
 localStorage.liked=JSON.stringify(liked)
 $('b').textContent=bag.reduce((n,l)=>n+l.qty,0)
 $('#filters').innerHTML=['All','Dresses','Tops','Bottoms','Outerwear'].map(c=>btn('filter',c,c,c===category?'active':'')).join('')
 $('#grid').innerHTML=products.filter(p=>category==='All'||(category==='New'?p.id<=3:p.category===category)).map(p=>`
 <div class=card>${btn('product',`<img src="${p.photo}.jpg" alt=""><br>${p.name}<br><em>${price(p.price)}</em>${p.id<=3?'<span class=badge>NEW</span>':''}`,p.id,'product')}
 <button aria-label="Save ${p.name}" aria-pressed="${liked.includes(p.id)}" data-do=like data-id="${p.id}" class="heart ${liked.includes(p.id)?'liked':''}">${heart}</button></div>`).join('')
}
function carousel(i){
 slide=(i+3)%3
 let [img,h,p]=[[17,'Quiet Elegance','Timeless pieces for your everyday wardrobe.'],[2,'City Layers','Tailored silhouettes for days on the move.'],[8,'Summer Muse','Light dresses for sunlit afternoons.']][slide]
 $('#cover').src=img+'.jpg'
 $('#headline').textContent=h
 $('#sub').textContent=p
 $('#dots').innerHTML=[0,1,2].map(j=>`<button aria-label="Slide ${j+1}" data-do=slide data-id="${j}" class="${slide===j?'active':''}"></button>`).join('')
}
carousel(0)
const list=items=>items.map(p=>btn('product',`<img src="${p.photo}.jpg" alt=""><span>${p.name}<br>${price(p.price)}</span>`,p.id,'line')).join('')||'<p>No items found.</p>'
function showBag(){
 open('Shopping Bag',bag.length?bag.map((l,i)=>{
 let p=find(l.id)
 return `<div class=line><img src="${p.photo}.jpg" alt=""><div>${p.name} · ${l.size}<br>${price(p.price*l.qty)}<br>${btn('minus','−',i)} ${l.qty} ${btn('plus','+',i)} ${btn('remove','Remove',i)}</div></div>`
 }).join('')+'<hr><p>Subtotal · '+total()+'</p>'+btn('checkout','Checkout','','primary'):'Your bag is empty.')
}
function filter(c){
 dialog.close()
 category=c
 $('#collection h2').textContent=c==='New'?'New Arrivals':'Shop Collection'
 render()
 $('#collection').scrollIntoView()
}
document.onclick=e=>{
 const button=e.target.closest('[data-do]')
 if(!button)return
 const {do:a,id}=button.dataset,n=Number(id)
 switch(a){
 case 'prev':carousel(slide-1);break
 case 'next':carousel(slide+1);break
 case 'slide':carousel(n);break
 case 'close':dialog.close();break
 case 'filter':filter(id);break
 case 'new':filter('New');break
 case 'menu':open('MaHayThi',btn('filter','Shop all','All','line')+btn('new','New Arrivals','','line')+btn('about','About','','line'));break
 case 'about':open('MaHayThi','<p>Everyday womenswear, from relaxed tees to tailored coats. Prices are in Myanmar kyat.</p><p>This is a demo collection. Orders are saved for testing only.</p>');break
 case 'like':liked=liked.includes(n)?liked.filter(x=>x!==n):[...liked,n];render();break
 case 'saved':open('Wishlist',list(products.filter(p=>liked.includes(p.id))));break
 case 'search':
 open('Search','<input type=search placeholder="Search by name or category"><div id=results></div>')
 $('input').oninput=()=>$('#results').innerHTML=list(products.filter(p=>(p.name+' '+p.category).toLowerCase().includes($('input').value.trim().toLowerCase())))
 $('input').oninput();$('input').focus();break
 case 'product':
 current=find(n);size=null
 open(current.name,`<img class=detail src="${current.photo}.jpg" alt=""><p>${price(current.price)} · Select size</p><div class=sizes>${['XS','S','M','L','XL'].map(s=>btn('size',s,s)).join('')}</div>`+btn('add','Add to Bag','','primary'));break
 case 'size':size=id;document.querySelectorAll('.sizes button').forEach(b=>b.classList.toggle('active',b===button));break
 case 'add':{
 if(!size){button.textContent='Please select a size';return}
 let line=bag.find(l=>l.id===current.id&&l.size===size)
 if(!line)bag.push({id:current.id,size,qty:1})
 else if(line.qty<20)line.qty++
 render();showBag();break}
 case 'bag':showBag();break
 case 'plus':case 'minus':case 'remove':
 if(a==='remove'||(a==='minus'&&bag[n].qty===1))bag.splice(n,1)
 else bag[n].qty=Math.min(20,bag[n].qty+(a==='plus'?1:-1))
 render();showBag();break
 case 'checkout':
 open('Checkout',`<p>Demo only · No payment or delivery. Use sample details. Test orders are stored.</p><form><label>Name<input name=buyer required maxlength=80></label><label>Phone<input type=tel name=contact pattern="[+]?[0-9]{7,15}" required></label><label>Delivery address<textarea name=delivery required minlength=5 maxlength=300></textarea></label>Total · ${total()}<button class=primary>Place demo order</button><output></output></form>`)
 $('form').onsubmit=async ev=>{
 ev.preventDefault()
 const form=ev.target
 form.querySelector('button').disabled=true
 try{
 const ref=await api('rpc/place_order',{...Object.fromEntries(new FormData(form)),cart:bag})
 bag=[];render();open('Demo order saved','<p>Reference · '+ref+'</p>')
 }catch{form.querySelector('output').textContent='Could not confirm order. Check your details and connection.';form.querySelector('button').disabled=false}
 };break
 }
}
try{
 products=await api('products?select=*&order=id')
 bag=bag.filter(l=>find(l.id))
 render()
}catch{$('#grid').innerHTML='Unable to load products. <a href="">Reload</a>'}
