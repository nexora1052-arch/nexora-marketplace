import {useState,useEffect} from 'react'
import {load,save,uid} from './services/storage'
import {CATEGORIES} from './data/seed'
import {startCheckout} from './services/payments'
const ngn=n=>'₦'+Number(n).toLocaleString('en-NG')
const ADMIN_DEMO=import.meta.env.VITE_ADMIN_DEMO==='true' // prototype-only; real admin needs server-side roles
const STATUS=['pending','confirmed','packed','shipped','delivered','cancelled']
const Stars=({v})=><span className="text-amber-500 text-sm" aria-label={`${v} of 5`}>{'★'.repeat(Math.round(v))}<span className="text-slate-300">{'★'.repeat(5-Math.round(v))}</span> <span className="text-slate-500">{Number(v).toFixed(1)}</span></span>
const Img=({p,big})=><div className={`grid place-items-center overflow-hidden rounded-xl ${big?'h-72 text-8xl':'h-40 text-6xl'}`} style={{background:`linear-gradient(135deg,hsl(${p.hue} 70% 94%),hsl(${p.hue} 80% 82%))`}}>{p.img?<img src={p.img} alt={p.name} className="h-full w-full object-cover"/>:p.emoji}</div>
const Logo=()=><span className="font-display text-xl font-extrabold tracking-tight">NEX<span className="bg-gradient-to-r from-royal to-volt bg-clip-text text-transparent">ORA</span></span>

export default function App(){
 const [db,setDb]=useState(load),[view,setView]=useState({p:'home'}),[mode,setMode]=useState('buyer'),[q,setQ]=useState(''),[cat,setCat]=useState(''),[toast,setToast]=useState(''),[boot,setBoot]=useState(true)
 useEffect(()=>{const t=setTimeout(()=>setBoot(false),500);return()=>clearTimeout(t)},[])
 useEffect(()=>save(db),[db])
 const me=db.users.find(u=>u.id===db.session),up=f=>setDb(d=>f(structuredClone(d))||d),say=m=>{setToast(m);setTimeout(()=>setToast(''),2600)}
 const go=(p,id)=>{setView({p,id});window.scrollTo(0,0)}
 const cart=db.carts[me?.id]||[],cartN=cart.reduce((a,c)=>a+c.qty,0),favs=db.favs[me?.id]||[]
 const prod=id=>db.products.find(p=>p.id===id),seller=id=>db.users.find(u=>u.id===id)
 const need=()=>{if(!me){go('auth');say('Log in to continue');return true}}
 const add=(id,qty=1)=>{if(need())return;const pp=prod(id),have=cart.find(x=>x.id===id)?.qty||0;if(have+qty>pp.stock)return say(`Only ${pp.stock} in stock`);up(d=>{const c=d.carts[me.id]||[],i=c.find(x=>x.id===id),p=d.products.find(x=>x.id===id),n=(i?.qty||0)+qty;if(n>p.stock){return}i?i.qty=n:c.push({id,qty});d.carts[me.id]=c;return d});say('Added to cart')}
 const fav=id=>{if(need())return;up(d=>{const f=d.favs[me.id]||[];d.favs[me.id]=f.includes(id)?f.filter(x=>x!==id):[...f,id];return d})}

 function Auth(){const [m,setM]=useState('up'),[f,setF]=useState({name:'',email:'',password:''}),[err,setErr]=useState('')
  const sub=e=>{e.preventDefault();const em=f.email.trim().toLowerCase();let u=db.users.find(x=>x.email===em)
   if(m==='in'&&!u)return setErr('No account with that email in this browser.')
   if(m==='up'){if(u)return setErr('That email is already registered here.');if(f.password.length<8)return setErr('Use a password of at least 8 characters.');u={id:uid('u'),name:f.name.trim()||'New user',email:em,roles:[],shop:null}}
   // The password is validated but NEVER stored. A real backend must hash and verify it.
   up(d=>{if(m==='up')d.users.push(u);d.session=u.id;return d});go(u.roles.length?'home':'role')}
  return <div className="mx-auto grid max-w-5xl gap-8 p-4 md:grid-cols-2 md:py-16">
   <div className="rounded-3xl bg-navy-900 p-8 text-white"><div className="text-white"><Logo/></div><h1 className="mt-10 font-display text-4xl font-bold leading-tight">Buy and sell across Nigeria.</h1><p className="mt-4 text-slate-300">Browse independent shops, or open your own and reach buyers everywhere.</p><p className="mt-10 rounded-xl bg-white/10 p-3 text-xs text-slate-300">Prototype: accounts live only in this browser. Passwords are never saved.</p></div>
   <form onSubmit={sub} className="card space-y-3 self-center p-6"><h2 className="font-display text-2xl font-bold">{m==='up'?'Create your account':'Welcome back'}</h2>
    {m==='up'&&<input className="inp" required placeholder="Full name" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/>}
    <input className="inp" type="email" required placeholder="Email" value={f.email} onChange={e=>setF({...f,email:e.target.value})}/>
    <input className="inp" type="password" required placeholder="Password" value={f.password} onChange={e=>setF({...f,password:e.target.value})}/>
    {err&&<p role="alert" className="text-sm text-red-600">{err}</p>}
    <button className="btn-p w-full">{m==='up'?'Sign up':'Log in'}</button>
    <button type="button" className="w-full text-sm text-volt" onClick={()=>{setM(m==='up'?'in':'up');setErr('')}}>{m==='up'?'I already have an account':'Create an account'}</button></form></div>}

 function Role(){const [shop,setShop]=useState({name:'',city:''}),[sel,setSel]=useState(false)
  const pick=r=>{up(d=>{const u=d.users.find(x=>x.id===me.id);if(!u.roles.includes(r))u.roles.push(r);return d});setMode(r);go(r==='buyer'?'home':'sdash')}
  return <div className="mx-auto max-w-3xl p-4 md:py-16"><h1 className="font-display text-3xl font-bold">How do you want to use NEXORA?</h1><p className="mt-1 text-slate-500">You can enable both and switch any time.</p>
   <div className="mt-6 grid gap-4 md:grid-cols-2"><button onClick={()=>pick('buyer')} className="card text-left transition hover:border-volt"><div className="text-4xl">🛍️</div><h3 className="mt-3 font-display text-lg font-bold">Buyer</h3><p className="text-sm text-slate-500">Browse, save favourites, order and track.</p></button>
   <div className="card"><button onClick={()=>setSel(true)} className="text-left"><div className="text-4xl">🏪</div><h3 className="mt-3 font-display text-lg font-bold">Seller</h3><p className="text-sm text-slate-500">Open a shop and manage products and orders.</p></button>
    {sel&&<form className="mt-4 space-y-2" onSubmit={e=>{e.preventDefault();up(d=>{d.users.find(x=>x.id===me.id).shop=shop;return d});pick('seller')}}><input className="inp" required placeholder="Shop name" value={shop.name} onChange={e=>setShop({...shop,name:e.target.value})}/><input className="inp" required placeholder="City" value={shop.city} onChange={e=>setShop({...shop,city:e.target.value})}/><button className="btn-p w-full">Create shop</button></form>}</div></div></div>}

 const Card=({p})=><article className="card pc p-3"><button className="block w-full text-left" onClick={()=>go('prod',p.id)}><Img p={p}/><h3 className="mt-3 line-clamp-2 text-sm font-semibold">{p.name}</h3></button>
  <p className="text-xs text-slate-500">by {seller(p.sellerId)?.shop?.name||'Seller'}</p><Stars v={p.rating}/><div className="mt-2 flex items-center justify-between"><b className="font-display">{ngn(p.price)}</b>
  <div className="flex gap-1"><button aria-label="Save to favourites" onClick={()=>fav(p.id)} className="btn-o !px-2.5">{favs.includes(p.id)?'♥':'♡'}</button><button disabled={!p.stock} onClick={()=>add(p.id)} className="btn-p !px-3">{p.stock?'Add':'Sold out'}</button></div></div>{p.sample&&<span className="mt-2 inline-block rounded bg-slate-100 px-1.5 text-[10px] text-slate-500">Sample item</span>}</article>
 const Row=({t,list})=>list.length>0&&<section className="mt-10"><h2 className="font-display text-xl font-bold">{t}</h2><div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">{list.map(p=><Card key={p.id} p={p}/>)}</div></section>

 function Home(){const act=db.products.filter(p=>p.status==='active'),s=q.toLowerCase(),res=act.filter(p=>(!cat||p.category===cat)&&(!s||(p.name+p.desc).toLowerCase().includes(s)))
  return <div className="mx-auto max-w-6xl p-4">
   <div className="hero rounded-3xl p-8 text-white md:p-14"><h1 className="max-w-xl font-display text-3xl font-extrabold md:text-5xl">Shops you can trust. Prices in naira.</h1><p className="mt-3 max-w-md text-slate-300">Sample products below are for demonstration only.</p><button onClick={()=>document.getElementById('shelf')?.scrollIntoView({behavior:'smooth'})} className="btn-p mt-6">Start shopping</button></div>
   <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-slate-600 md:text-sm">{['Prices in ₦','Independent sellers','Pay only on your provider’s page'].map(t=><div key={t} className="card !p-3 font-medium">{t}</div>)}</div>
   <div id="shelf" className="mt-6 flex gap-2 overflow-x-auto pb-1"><button onClick={()=>setCat('')} className={`btn ${!cat?'bg-navy-900 text-white':'border bg-white'}`}>All</button>{CATEGORIES.map(c=><button key={c} onClick={()=>setCat(c)} className={`btn whitespace-nowrap ${cat===c?'bg-navy-900 text-white':'border bg-white'}`}>{c}</button>)}</div>
   {boot?<div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">{[...Array(8)].map((_,i)=><div key={i} className="sk h-64"/>)}</div>:(q||cat)?<Row t={`${res.length} result${res.length===1?'':'s'}`} list={res}/>:<>
    <Row t="Featured" list={act.filter(p=>p.tag==='Featured')}/><Row t="Special offers" list={act.filter(p=>p.tag==='Offer')}/><Row t="Popular" list={act.filter(p=>p.tag==='Popular')}/><Row t="New arrivals" list={[...act].sort((a,b)=>b.createdAt-a.createdAt).slice(0,4)}/></>}
   {!boot&&(q||cat)&&!res.length&&<p className="mt-6 text-slate-500">Nothing matches. Try another word or category.</p>}</div>}

 function Prod(){const p=prod(view.id),[i,setI]=useState(0),[qty,setQty]=useState(1),[rv,setRv]=useState({rating:5,text:''});if(!p)return null
  const rs=db.reviews.filter(r=>r.productId===p.id),s=seller(p.sellerId)
  return <div className="mx-auto max-w-6xl p-4"><button onClick={()=>go('home')} className="mb-3 text-sm text-volt">Back to shop</button>
   <div className="grid gap-8 md:grid-cols-2"><div><Img big p={{...p,hue:p.hue+i*25}}/><div className="mt-2 flex gap-2">{[0,1,2].map(n=><button key={n} aria-label={`Image ${n+1}`} onClick={()=>setI(n)} className={`h-14 w-14 rounded-lg border-2 ${i===n?'border-volt':'border-transparent'}`} style={{background:`hsl(${p.hue+n*25} 75% 85%)`}}>{p.emoji}</button>)}</div></div>
   <div><h1 className="font-display text-3xl font-bold">{p.name}</h1><Stars v={p.rating}/><p className="mt-3 font-display text-3xl font-extrabold">{ngn(p.price)}</p><p className="mt-3 text-slate-600">{p.desc}</p>
    <div className="card mt-4 text-sm"><b>{s?.shop?.name}</b> · {s?.shop?.city}<br/>{p.stock>0?`${p.stock} in stock`:'Out of stock'}</div>
    <div className="mt-4 flex items-center gap-2"><input type="number" min="1" max={p.stock} value={qty} onChange={e=>setQty(Math.max(1,+e.target.value||1))} className="inp !w-20" aria-label="Quantity"/><button disabled={!p.stock} className="btn-o flex-1" onClick={()=>add(p.id,qty)}>Add to cart</button><button disabled={!p.stock} className="btn-p flex-1" onClick={()=>{if(need())return;add(p.id,qty);go('cart')}}>Buy now</button></div>
    <button onClick={()=>{if(need())return;up(d=>{d.reports.push({id:uid('rep'),productId:p.id,by:me.id,at:Date.now()});return d});say('Report sent to admin')}} className="mt-3 text-xs text-slate-400 underline">Report this listing</button></div></div>
   <section className="mt-10"><h2 className="font-display text-xl font-bold">Reviews</h2>{rs.map(r=><div key={r.id} className="card mt-3"><Stars v={r.rating}/><p className="text-sm">{r.text}</p><p className="text-xs text-slate-400">{r.user}</p></div>)}
    {me&&<form className="card mt-3 space-y-2" onSubmit={e=>{e.preventDefault();up(d=>{d.reviews.push({id:uid('r'),productId:p.id,user:me.name,...rv});const l=d.reviews.filter(r=>r.productId===p.id);d.products.find(x=>x.id===p.id).rating=l.reduce((a,r)=>a+r.rating,0)/l.length;return d});setRv({rating:5,text:''})}}><select className="inp" value={rv.rating} onChange={e=>setRv({...rv,rating:+e.target.value})}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} stars</option>)}</select><textarea required className="inp" placeholder="Write a review" value={rv.text} onChange={e=>setRv({...rv,text:e.target.value})}/><button className="btn-p">Post review</button></form>}</section></div>}

 function Cart(){const [busy,setBusy]=useState(false),[msg,setMsg]=useState(''),[addr,setAddr]=useState(''),items=cart.map(c=>({...c,p:prod(c.id)})).filter(c=>c.p),total=items.reduce((a,c)=>a+c.p.price*c.qty,0)
  const place=async()=>{const invalid=items.find(c=>c.qty<1||c.qty>c.p.stock);if(invalid){setMsg(`Stock changed for ${invalid.p.name}. Update your cart before checkout.`);return}setBusy(true);setMsg('');const o={id:uid('NX-'),buyerId:me.id,buyerName:me.name,address:addr,items:items.map(c=>({id:c.id,name:c.p.name,price:c.p.price,qty:c.qty,sellerId:c.p.sellerId})),total,status:'pending',paymentStatus:'unpaid',createdAt:Date.now()}
   up(d=>{d.orders.push(o);d.carts[me.id]=[];return d})
   try{await startCheckout(o)}catch(e){setMsg(e.message||'Checkout could not be started. Your order remains unpaid.')}finally{setBusy(false)}}
  return <div className="mx-auto max-w-3xl p-4"><h1 className="font-display text-2xl font-bold">Your cart</h1>
   {!items.length&&!msg&&<p className="mt-4 text-slate-500">Your cart is empty. <button className="text-volt" onClick={()=>go('home')}>Find something to buy</button></p>}
   {items.map(c=><div key={c.id} className="card mt-3 flex items-center gap-3"><div className="text-3xl">{c.p.emoji}</div><div className="flex-1 text-sm"><b>{c.p.name}</b><br/>{ngn(c.p.price)} × {c.qty}</div><button className="btn-o" onClick={()=>up(d=>{d.carts[me.id]=d.carts[me.id].filter(x=>x.id!==c.id);return d})}>Remove</button></div>)}
   {items.length>0&&<div className="card mt-4 space-y-3"><textarea className="inp" placeholder="Delivery address" value={addr} onChange={e=>setAddr(e.target.value)}/><div className="flex justify-between font-display text-lg font-bold"><span>Total</span><span>{ngn(total)}</span></div><button disabled={busy||!addr.trim()} onClick={place} className="btn-p w-full">{busy?'Placing order…':'Place order and pay'}</button><p className="text-xs text-slate-500">Card details are never entered or stored here. Payment happens on your payment provider's page.</p></div>}
   {msg&&<div role="status" className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm">{msg} <button className="font-semibold text-volt" onClick={()=>go('orders')}>View order</button></div>}</div>}

 const Badge=({o})=><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${o.paymentStatus==='paid'?'bg-emerald-100 text-emerald-700':'bg-amber-100 text-amber-800'}`}>{o.paymentStatus==='paid'?'Paid':'Awaiting payment'}</span>
 function Orders(){const os=db.orders.filter(o=>o.buyerId===me.id).reverse();return <div className="mx-auto max-w-3xl p-4"><h1 className="font-display text-2xl font-bold">Your orders</h1>{!os.length&&<p className="mt-4 text-slate-500">No orders yet.</p>}
  {os.map(o=><div key={o.id} className="card mt-3"><div className="flex justify-between"><b>{o.id}</b><Badge o={o}/></div><p className="text-sm text-slate-500">{o.items.map(i=>`${i.name} × ${i.qty}`).join(', ')}</p><div className="mt-3 flex gap-1" aria-label="Order progress">{STATUS.slice(0,5).map((s,i)=><div key={s} title={s} className={`h-1.5 flex-1 rounded ${i<=STATUS.indexOf(o.status)?'bg-volt':'bg-slate-200'}`}/>)}</div><p className="mt-1 text-xs capitalize">{o.status} · {ngn(o.total)}</p></div>)}</div>}
 function Favs(){const l=db.products.filter(p=>favs.includes(p.id));return <div className="mx-auto max-w-6xl p-4"><Row t="Saved items" list={l}/>{!l.length&&<p className="text-slate-500">Tap the heart on any product to save it.</p>}</div>}

 const mine=db.products.filter(p=>p.sellerId===me?.id),myO=db.orders.filter(o=>o.items.some(i=>i.sellerId===me?.id))
 function SDash(){const paid=myO.filter(o=>o.paymentStatus==='paid'),S=[['Listed products',mine.length],['Total orders',myO.length],['Pending orders',myO.filter(o=>o.status==='pending').length],['Confirmed sales',paid.length]]
  return <div className="mx-auto max-w-5xl p-4"><h1 className="font-display text-2xl font-bold">{me.shop?.name}</h1><div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">{S.map(([l,v])=><div key={l} className="card"><p className="text-xs text-slate-500">{l}</p><p className="font-display text-3xl font-bold">{v}</p></div>)}</div>
   <h2 className="mt-8 font-display text-lg font-bold">Inventory</h2>{mine.map(p=><div key={p.id} className="mt-2 flex items-center gap-3 text-sm"><span className="w-40 truncate">{p.name}</span><div className="h-2 flex-1 rounded bg-slate-200"><div className={`h-2 rounded ${p.stock<5?'bg-red-500':'bg-volt'}`} style={{width:Math.min(100,p.stock*2)+'%'}}/></div><span>{p.stock}</span></div>)}
   <h2 className="mt-8 font-display text-lg font-bold">Recent orders</h2>{myO.slice(-3).reverse().map(o=><div key={o.id} className="card mt-2 flex justify-between text-sm"><span>{o.id}</span><Badge o={o}/></div>)}{!myO.length&&<p className="text-sm text-slate-500">No orders yet.</p>}</div>}

 function SProds(){const blank={name:'',desc:'',category:CATEGORIES[0],price:'',stock:'',img:''},[f,setF]=useState(blank),[eid,setE]=useState(null)
  const file=e=>{const x=e.target.files?.[0];if(!x)return;if(!x.type.startsWith('image/')){say('Choose a valid image file');e.target.value='';return}if(x.size>300000){say('Choose an image under 300 KB');e.target.value='';return}const r=new FileReader();r.onload=()=>setF(v=>({...v,img:String(r.result||'')}));r.onerror=()=>say('Could not read that image. Try another file.');r.readAsDataURL(x)}
  const sub=e=>{e.preventDefault();up(d=>{const v={...f,price:+f.price,stock:+f.stock};if(eid)Object.assign(d.products.find(p=>p.id===eid),v);else d.products.push({...v,id:uid('p'),sellerId:me.id,emoji:'📦',hue:Math.floor(Math.random()*360),rating:0,tag:'New',status:'active',createdAt:Date.now()});return d});setF(blank);setE(null);say('Saved')}
  return <div className="mx-auto max-w-5xl p-4"><h1 className="font-display text-2xl font-bold">Products</h1>
   <form onSubmit={sub} className="card mt-4 grid gap-2 md:grid-cols-2"><input className="inp" required placeholder="Product name" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/><select className="inp" value={f.category} onChange={e=>setF({...f,category:e.target.value})}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select><input className="inp" required type="number" min="1" placeholder="Price (₦)" value={f.price} onChange={e=>setF({...f,price:e.target.value})}/><input className="inp" required type="number" min="0" placeholder="Stock" value={f.stock} onChange={e=>setF({...f,stock:e.target.value})}/><textarea className="inp md:col-span-2" required placeholder="Description" value={f.desc} onChange={e=>setF({...f,desc:e.target.value})}/><input type="file" accept="image/*" onChange={file} className="text-sm"/><button className="btn-p">{eid?'Save changes':'Add product'}</button></form>
   {mine.map(p=><div key={p.id} className="card mt-2 flex items-center gap-3">{p.img?<img src={p.img} alt="" className="h-12 w-12 rounded object-cover"/>:<span className="text-3xl">{p.emoji}</span>}<div className="flex-1 text-sm"><b>{p.name}</b><br/>{ngn(p.price)} · {p.stock} left</div><button className="btn-o" onClick={()=>{setE(p.id);setF({name:p.name,desc:p.desc,category:p.category,price:p.price,stock:p.stock,img:p.img||''});window.scrollTo(0,0)}}>Edit</button><button className="btn-o text-red-600" onClick={()=>confirm('Delete this product?')&&up(d=>{d.products=d.products.filter(x=>x.id!==p.id);return d})}>Delete</button></div>)}</div>}
 function SOrders(){return <div className="mx-auto max-w-4xl p-4"><h1 className="font-display text-2xl font-bold">Orders</h1>{!myO.length&&<p className="mt-4 text-slate-500">Orders for your products will show up here.</p>}
  {[...myO].reverse().map(o=><div key={o.id} className="card mt-3"><div className="flex justify-between"><b>{o.id}</b><Badge o={o}/></div><p className="text-sm text-slate-500">{o.buyerName} · {o.address}</p><p className="text-sm">{o.items.filter(i=>i.sellerId===me.id).map(i=>`${i.name} × ${i.qty}`).join(', ')}</p>
   {o.paymentStatus!=='paid'&&<p className="mt-1 text-xs text-amber-700">Payment not verified. Do not ship yet.</p>}
   <select aria-label={`Fulfilment status for ${o.id}`} className="inp mt-2 !w-auto" value={o.status} onChange={e=>up(d=>{const target=d.orders.find(x=>x.id===o.id),next=e.target.value;if(!target||!target.items.some(i=>i.sellerId===me.id))return d;if(target.paymentStatus!=='paid'&&['packed','shipped','delivered'].includes(next))return d;target.status=next;return d})}>{STATUS.filter(s=>o.paymentStatus==='paid'||!['packed','shipped','delivered'].includes(s)).map(s=><option key={s}>{s}</option>)}</select></div>)}</div>}

 function Admin(){if(!ADMIN_DEMO||!me||!me.roles.includes('admin'))return <p className="p-8">Administrator access is restricted. A server-verified admin role is required.</p>
  const T=({t,rows})=><section className="mt-6"><h2 className="font-display text-lg font-bold">{t} ({rows.length})</h2>{rows.map((r,i)=><div key={i} className="card mt-2 flex items-center justify-between text-sm">{r}</div>)}</section>
  return <div className="mx-auto max-w-4xl p-4"><h1 className="font-display text-2xl font-bold">Admin (demo only)</h1><p className="text-xs text-amber-700">Enabled by VITE_ADMIN_DEMO. Real admin access must be enforced on the server.</p>
   <T t="Users" rows={db.users.map(u=><><span>{u.name} · {u.email}</span><span>{u.roles.join(', ')||'no role'}</span></>)}/>
   <T t="Sellers" rows={db.users.filter(u=>u.shop).map(u=><span>{u.shop.name}, {u.shop.city}</span>)}/>
   <T t="Listings" rows={db.products.map(p=><><span>{p.name}</span><button className="btn-o" onClick={()=>up(d=>{const x=d.products.find(y=>y.id===p.id);x.status=x.status==='active'?'hidden':'active';return d})}>{p.status==='active'?'Hide':'Restore'}</button></>)}/>
   <T t="Orders" rows={db.orders.map(o=><><span>{o.id} · {ngn(o.total)} · {o.paymentStatus==='paid'?'Provider verified paid':'Awaiting payment'}</span><span className="text-xs text-slate-500">Payment status is read-only in this prototype.</span></>)}/>
   <T t="Reported products" rows={db.reports.map(r=><span>{prod(r.productId)?.name}</span>)}/></div>}

 const both=me?.roles.length>1,m=view.p.startsWith('s')?'seller':mode
 const page={auth:Auth,role:Role,home:Home,prod:Prod,cart:Cart,orders:Orders,favs:Favs,sdash:SDash,sprods:SProds,sorders:SOrders,admin:Admin}[view.p]||Home
 const Page=page, guarded=!me&&!['home','prod','auth'].includes(view.p)
 return <div className="min-h-screen"><header className="sticky top-0 z-20 border-b border-white/10 bg-navy-900 text-white"><div className="mx-auto flex max-w-6xl items-center gap-3 p-3">
  <button onClick={()=>go(m==='seller'?'sdash':'home')} className="text-white"><Logo/></button>
  {m==='buyer'&&<input aria-label="Search" value={q} onChange={e=>{setQ(e.target.value);go('home')}} placeholder="Search products" className="hidden flex-1 rounded-xl bg-white/10 px-4 py-2 text-sm text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-volt md:block"/>}
  <nav className="ml-auto flex items-center gap-1 text-sm">{m==='buyer'?<><button className="btn !px-3 hover:bg-white/10" onClick={()=>go('favs')}>♡</button><button className="btn !px-3 hover:bg-white/10" onClick={()=>go('orders')}>Orders</button><button className="btn !px-3 hover:bg-white/10" onClick={()=>go('cart')}>🛒 {cartN>0&&<b className="rounded-full bg-volt px-1.5 text-xs">{cartN}</b>}</button></>:<><button className="btn !px-3 hover:bg-white/10" onClick={()=>go('sprods')}>Products</button><button className="btn !px-3 hover:bg-white/10" onClick={()=>go('sorders')}>Orders</button></>}
   {both&&<button className="btn-p !px-3" onClick={()=>{const n=m==='seller'?'buyer':'seller';setMode(n);go(n==='buyer'?'home':'sdash')}}>{m==='seller'?'Buyer mode':'Seller mode'}</button>}
   {me&&!me.roles.includes('seller')&&<button className="btn !px-3 hover:bg-white/10" onClick={()=>go('role')}>Sell</button>}
   {ADMIN_DEMO&&me?.roles.includes('admin')&&<button className="btn !px-3 hover:bg-white/10" onClick={()=>go('admin')}>Admin</button>}
   {me?<button className="btn !px-3 hover:bg-white/10" onClick={()=>{up(d=>{d.session=null;return d});setMode('buyer');go('home')}}>Log out</button>:<button className="btn-p !px-3" onClick={()=>go('auth')}>Log in</button>}</nav></div>
  {m==='buyer'&&<div className="px-3 pb-3 md:hidden"><input aria-label="Search" value={q} onChange={e=>{setQ(e.target.value);go('home')}} placeholder="Search products" className="w-full rounded-xl bg-white/10 px-4 py-2 text-sm text-white placeholder-slate-400 outline-none"/></div>}</header>
  <div className="bg-amber-100 px-3 py-1 text-center text-xs text-amber-900">Prototype: sample data, browser-only storage, no real payments.</div>
  <main key={view.p} className="page">{guarded?<Auth/>:<Page/>}</main>
  <footer className="mt-16 bg-navy-950 px-4 py-8 text-sm text-slate-400"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3"><span className="text-white"><Logo/></span><span>Prototype build. Sample data only. No real payments are processed.</span></div></footer>
  {toast&&<div role="status" className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-xl bg-navy-900 px-4 py-2 text-sm text-white shadow-lg">{toast}</div>}</div>}
