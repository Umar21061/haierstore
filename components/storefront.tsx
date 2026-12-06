"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingBag, Menu, X, ArrowRight, ArrowLeft, ShieldCheck, Truck, MessageCircle, Plus, Minus, Trash2, Zap, Heart, Scale, Eye, Star, MapPin, Phone } from "lucide-react";
import { money } from "@/lib/money";

type Product = { id:string; name:string; model:string; category:string; description:string; price:number; compareAt:number|null; image:string; stock:number; featured:boolean; bestSeller?:boolean; newArrival?:boolean; warranty?:string|null; specifications?:string; images?:{id:string;url:string;alt:string}[] };
type CartLine = { product:Product; quantity:number };
type Banner = { id:string; title:string; subtitle:string; image:string; ctaLabel:string; ctaUrl:string };
const categories = ["All Products","Air Conditioners","Refrigerators","Washing Machines","LED TVs","Deep Freezers","Microwave Ovens","Kitchen Appliances","Water Dispensers"];

export default function Storefront() {
  const [products,setProducts] = useState<Product[]>([]);
  const [banners,setBanners] = useState<Banner[]>([]);
  const [heroReady,setHeroReady] = useState(false);
  const [bannerIndex,setBannerIndex] = useState(0);
  const [category,setCategory] = useState("All Products");
  const [search,setSearch] = useState("");
  const [cart,setCart] = useState<CartLine[]>([]);
  const [cartOpen,setCartOpen] = useState(false);
  const [checkout,setCheckout] = useState(false);
  const [mobileMenu,setMobileMenu] = useState(false);
  const [notice,setNotice] = useState("");
  const [wishlist,setWishlist] = useState<string[]>([]);
  const [compare,setCompare] = useState<string[]>([]);
  const [detail,setDetail] = useState<Product|null>(null);
  const [wishlistOnly,setWishlistOnly] = useState(false);
  const [compareOpen,setCompareOpen] = useState(false);
  const [enquiry,setEnquiry] = useState({name:"",phone:"",email:"",message:""});
  const [enquiryBusy,setEnquiryBusy] = useState(false);
  const [busy,setBusy] = useState(false);
  const [form,setForm] = useState({customer:"",phone:"",email:"",address:"",city:"",notes:"",payment:"COD"});
  const whatsapp = process.env.NEXT_PUBLIC_STORE_WHATSAPP || "923001234567";

  useEffect(() => {
    let cancelled = false;

    const preloadImage = (src: string) =>
      new Promise<void>((resolve) => {
        if (!src) {
          resolve();
          return;
        }

        const image = new Image();
        const finish = () => resolve();

        image.onload = finish;
        image.onerror = finish;
        image.src = src;

        if (image.complete) finish();
      });

    const loadStorefront = async () => {
      try {
        const [productsResult, bannersResult] = await Promise.allSettled([
          fetch("/api/products").then((response) => {
            if (!response.ok) throw new Error("Could not load products");
            return response.json();
          }),
          fetch("/api/banners").then((response) => {
            if (!response.ok) throw new Error("Could not load banners");
            return response.json();
          }),
        ]);

        const loadedProducts =
          productsResult.status === "fulfilled" &&
          Array.isArray(productsResult.value)
            ? productsResult.value as Product[]
            : [];

        const loadedBanners =
          bannersResult.status === "fulfilled" &&
          Array.isArray(bannersResult.value)
            ? bannersResult.value as Banner[]
            : [];

        const firstHeroImage =
          loadedBanners[0]?.image || loadedProducts[0]?.image || "";

        await preloadImage(firstHeroImage);

        if (cancelled) return;

        setProducts(loadedProducts);
        setBanners(loadedBanners);
        setHeroReady(true);
      } catch {
        if (!cancelled) {
          setProducts([]);
          setBanners([]);
          setHeroReady(true);
        }
      }
    };

    loadStorefront();

    try {
      setWishlist(JSON.parse(localStorage.getItem("tdh-wishlist") || "[]"));
      setCompare(JSON.parse(localStorage.getItem("tdh-compare") || "[]"));
    } catch {}

    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(()=>{ localStorage.setItem("tdh-wishlist",JSON.stringify(wishlist)); },[wishlist]);
  useEffect(()=>{ localStorage.setItem("tdh-compare",JSON.stringify(compare)); },[compare]);
  const toggleWishlist=(id:string)=>setWishlist(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]);
  const toggleCompare=(id:string)=>setCompare(v=>v.includes(id)?v.filter(x=>x!==id):v.length>=3?v:[...v,id]);
  const filtered = useMemo(()=>products.filter(p=>(category==="All Products"||p.category===category) && (!wishlistOnly||wishlist.includes(p.id)) && `${p.name} ${p.model} ${p.category}`.toLowerCase().includes(search.toLowerCase())),[products,category,search,wishlistOnly,wishlist]);
  const total = cart.reduce((s,l)=>s+l.product.price*l.quantity,0);
  const heroSlides: Banner[] = banners.length ? banners : products.slice(0,3).map(p=>({id:p.id,title:p.name,subtitle:p.description||"Explore Haier home appliances at The Digital Hub.",image:p.image,ctaLabel:"View product",ctaUrl:`/products/${p.id}`}));
  useEffect(()=>{ if(heroSlides.length<2)return; const timer=setInterval(()=>setBannerIndex(i=>(i+1)%heroSlides.length),6500); return ()=>clearInterval(timer); },[heroSlides.length]);
  useEffect(()=>{ if(bannerIndex>=heroSlides.length)setBannerIndex(0); },[bannerIndex,heroSlides.length]);
  const add = (p:Product)=>{setCart(old=>{const found=old.find(x=>x.product.id===p.id);return found?old.map(x=>x.product.id===p.id?{...x,quantity:Math.min(x.quantity+1,p.stock)}:x):[...old,{product:p,quantity:1}]});setNotice(`${p.name} added to cart`);setCartOpen(true);};
  const change = (id:string,delta:number)=>setCart(old=>old.map(l=>l.product.id===id?{...l,quantity:Math.max(1,Math.min(l.product.stock,l.quantity+delta))}:l));
  async function submitEnquiry(e:React.FormEvent){e.preventDefault();setEnquiryBusy(true);try{const r=await fetch("/api/enquiries",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(enquiry)});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not send enquiry");setNotice("Thank you. Your enquiry has been sent.");setEnquiry({name:"",phone:"",email:"",message:""});}catch(err){setNotice(err instanceof Error?err.message:"Could not send enquiry");}finally{setEnquiryBusy(false);}}
  async function placeOrder(e:React.FormEvent){
    e.preventDefault();setBusy(true);
    try{
      const r=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,items:cart.map(l=>({productId:l.product.id,quantity:l.quantity}))})});
      const data=await r.json();if(!r.ok)throw new Error(data.error||"Order failed");
      const msg=encodeURIComponent(`Assalam-o-Alaikum, my order ${data.orderNumber}
${cart.map(l=>`${l.product.name} x ${l.quantity}`).join("\n")}
Total: ${money(data.total)}
Name: ${form.customer}
Phone: ${form.phone}
Address: ${form.address}, ${form.city}`);
      setNotice(`Order ${data.orderNumber} received successfully.`);
      if(form.payment==="WHATSAPP") window.open(`https://wa.me/${whatsapp}?text=${msg}`,"_blank");
      setCart([]);setCheckout(false);setCartOpen(false);setForm({customer:"",phone:"",email:"",address:"",city:"",notes:"",payment:"COD"});
    }catch(err){setNotice(err instanceof Error?err.message:"Could not place order");}
    finally{setBusy(false);}
  }
  return <main>
    <div className="announcement">Official Haier appliances · Nationwide order enquiries · Customer support on WhatsApp</div>
    <header className="site-header">
      <a className="brand" href="#"><span className="brand-mark">D</span><span className="brand-copy"><span className="brand-name">THE DIGITAL HUB</span><span className="brand-light">HAIER STORE</span><small>HAIER HOME APPLIANCES</small></span></a>
      <nav className={mobileMenu?"nav open":"nav"}>{categories.slice(1,6).map(c=><button key={c} onClick={()=>{setCategory(c);setMobileMenu(false);document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});}}>{c}</button>)}</nav>
      <div className="header-actions"><label className="searchbox"><Search size={17}/><input placeholder="Search Haier products..." value={search} onChange={e=>setSearch(e.target.value)}/></label><button className="wishlist-shortcut" onClick={()=>{setWishlistOnly(v=>!v);document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});}}><Heart size={16}/> {wishlist.length}</button><button className="icon-button cart-button" onClick={()=>setCartOpen(true)}><ShoppingBag size={19}/><b>{cart.reduce((s,l)=>s+l.quantity,0)}</b></button><button className="icon-button mobile-toggle" onClick={()=>setMobileMenu(!mobileMenu)}>{mobileMenu?<X/>:<Menu/>}</button></div>
    </header>
    {!heroReady ? <section className="hero hero-carousel" aria-label="Loading promotional banner" aria-busy="true" /> : heroSlides.length>0 ? <section className="hero hero-carousel" aria-label="Promotional banners">
      {heroSlides.map((slide,i)=><article key={slide.id} className={i===bannerIndex?"hero-slide active":"hero-slide"} aria-hidden={i!==bannerIndex}>
        <div className="hero-slide-copy"><h1>{slide.title}</h1><p>{slide.subtitle}</p><div className="hero-buttons"><a className="primary-button" href={slide.ctaUrl||"#shop"}>{slide.ctaLabel||"Explore collection"} <ArrowRight size={17}/></a><a className="text-link" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">Talk to our team <MessageCircle size={16}/></a></div><div className="hero-proof"><span><ShieldCheck/> Warranty information</span><span><Truck/> Delivery support</span></div></div>
        <div className="hero-slide-image"><img src={slide.image} alt={slide.title} fetchPriority={i===bannerIndex?"high":"auto"}/></div>
      </article>)}
      {heroSlides.length>1&&<><button className="hero-arrow hero-prev" onClick={()=>setBannerIndex(i=>(i-1+heroSlides.length)%heroSlides.length)} aria-label="Previous banner"><ArrowLeft/></button><button className="hero-arrow hero-next" onClick={()=>setBannerIndex(i=>(i+1)%heroSlides.length)} aria-label="Next banner"><ArrowRight/></button><div className="hero-dots">{heroSlides.map((b,i)=><button key={b.id} className={i===bannerIndex?"active":""} onClick={()=>setBannerIndex(i)} aria-label={`Show banner ${i+1}`}/>)}</div></>}
    </section> : <section className="hero">
      <div className="hero-copy"><h1>Comfort meets<br/><em>smart living.</em></h1><p>Discover thoughtfully designed Haier appliances for every corner of your home. Explore the range and order with confidence.</p><div className="hero-buttons"><button className="primary-button" onClick={()=>document.getElementById("shop")?.scrollIntoView({behavior:"smooth"})}>Explore collection <ArrowRight size={17}/></button><a className="text-link" href={`https://wa.me/${whatsapp}`} target="_blank">Talk to our team <MessageCircle size={16}/></a></div><div className="hero-proof"><span><ShieldCheck/> Warranty information</span><span><Truck/> Delivery support</span></div></div>
      <div className="hero-art"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-card"><span>HAIER</span><div className="hero-fridge"><div/><div/></div><small>DESIGNED FOR EVERYDAY</small></div><div className="floating-note"><Zap size={15}/> Smart home essentials</div></div>
    </section>}
    <section className="benefits benefits-four">
      <div><Zap/><span><b>Easy Installment</b><small>Plans up to 6 months</small></span></div>
      <div><ShieldCheck/><span><b>Flexible Payment</b><small>0% markup on eligible products</small></span></div>
      <div><MapPin/><span><b>Store Assistance</b><small>Contact us for store details</small></span></div>
      <div><MessageCircle/><span><b>Premium Support</b><small>Outstanding customer support</small></span></div>
    </section>
    <section className="upgrade-sections">
      <div className="upgrade-heading"><div className="eyebrow">THE DIGITAL HUB · HAIER STORE</div><h2>Bringing Smart Living <em>Home.</em></h2><p>Explore appliances for everyday comfort, backed by product guidance and customer support.</p></div>
      <div className="upgrade-grid">
        <article><span>01</span><b>Genuine Haier enquiries</b><p>Product information and availability guidance from our team.</p></article>
        <article><span>02</span><b>Nationwide assistance</b><p>Ask about delivery support for your city and area.</p></article>
        <article><span>03</span><b>Warranty guidance</b><p>Get help understanding product-specific warranty information.</p></article>
      </div>
      <div className="upgrade-heading compact"><div className="eyebrow">SHOP BY APPLIANCE TYPE</div><h2>Find the right <em>fit.</em></h2></div>
      <div className="category-tiles">{categories.slice(1).map((c,i)=><button key={c} onClick={()=>{setCategory(c);document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});}}><span className="category-tile-image">{products.find(p=>p.category===c)?.image?<img src={products.find(p=>p.category===c)!.image} alt={c}/>:["❄️","🧊","🧺","📺","🧊","🍲","🍳","🚰"][i]}</span><b>{c}</b><small>Explore range <ArrowRight size={13}/></small></button>)}</div>
      {products.some(p=>p.bestSeller)&&<><div className="upgrade-heading compact"><div className="eyebrow">CUSTOMER FAVOURITES</div><h2>Best <em>sellers.</em></h2></div><div className="mini-feature-grid">{products.filter(p=>p.bestSeller).slice(0,4).map(p=><button key={p.id} onClick={()=>setDetail(p)}><img src={p.image} alt={p.name}/><b>{p.name}</b><small>{p.model}</small></button>)}</div></>}
      {products.some(p=>p.newArrival)&&<><div className="upgrade-heading compact"><div className="eyebrow">JUST ADDED</div><h2>New <em>arrivals.</em></h2></div><div className="mini-feature-grid">{products.filter(p=>p.newArrival).slice(0,4).map(p=><button key={p.id} onClick={()=>setDetail(p)}><img src={p.image} alt={p.name}/><b>{p.name}</b><small>{p.model}</small></button>)}</div></>}
      {products.some(p=>p.compareAt&&p.compareAt>p.price)&&<><div className="upgrade-heading compact"><div className="eyebrow">SPECIAL OFFERS</div><h2>Selected <em>offers.</em></h2></div><div className="offer-strip">{products.filter(p=>p.compareAt&&p.compareAt>p.price).slice(0,3).map(p=><button key={p.id} onClick={()=>setDetail(p)}><span>{Math.round((1-p.price/(p.compareAt||p.price))*100)}% OFF</span><b>{p.name}</b><small>{money(p.price)} <del>{money(p.compareAt||0)}</del></small></button>)}</div></>}
    </section>
    <section className="shop-section" id="shop"><div className="section-heading"><div><div className="eyebrow">OUR COLLECTION</div><h2>Find your <em>everyday upgrade.</em></h2><p>Explore our sample Haier catalogue. Prices and stock are editable in the admin dashboard.</p></div><div className="shop-controls"><button className={wishlistOnly?"active":""} onClick={()=>setWishlistOnly(v=>!v)}><Heart size={15}/> {wishlistOnly?"All products":"Wishlist"} ({wishlist.length})</button><span className="product-count">{filtered.length} products</span></div></div>
      <div className="category-row">{categories.map(c=><button key={c} className={category===c?"active":""} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      <div className="product-grid">{filtered.map((p,i)=><article className="product-card" key={p.id}><div className="product-image"><img src={p.image} alt={p.name} loading={i>3?"lazy":"eager"}/>{p.featured&&<span className="product-tag">FEATURED</span>}{p.compareAt&&p.compareAt>p.price&&<span className="discount-tag">{Math.round((1-p.price/p.compareAt)*100)}% OFF</span>}<button className="quick-add" onClick={()=>add(p)} aria-label="Add to cart"><Plus/></button></div><div className="product-info"><small>{p.category} · {p.model}</small><h3>{p.name}</h3><div className="price-row"><strong>{p.price>0?money(p.price):"Contact for Price"}</strong>{p.compareAt&&<del>{money(p.compareAt)}</del>}</div><small className={p.stock>0?"product-stock in-stock":"product-stock out-stock"}>{p.stock>0?"Available to enquire":"Check availability"}</small><div className="product-tools"><button onClick={()=>toggleWishlist(p.id)} aria-pressed={wishlist.includes(p.id)}><Heart size={15} fill={wishlist.includes(p.id)?"currentColor":"none"}/>{wishlist.includes(p.id)?"Saved":"Wishlist"}</button><button onClick={()=>toggleCompare(p.id)} aria-pressed={compare.includes(p.id)}><Scale size={15}/>{compare.includes(p.id)?"Added":"Compare"}</button><button onClick={()=>setDetail(p)}><Eye size={15}/>Details</button></div>{p.price>0?<button className="add-button" onClick={()=>add(p)}>Add to cart <ArrowRight size={15}/></button>:<button className="add-button" onClick={()=>setDetail(p)}>Enquire for price <ArrowRight size={15}/></button>}<a className="product-wa" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Assalam-o-Alaikum, please share details for ${p.name} (${p.model}): ${process.env.NEXT_PUBLIC_SITE_URL||""}/products/${p.id}`)}`} target="_blank" rel="noreferrer">WhatsApp Enquiry</a></div></article>)}</div>
      {filtered.length===0&&<div className="empty-state">No products found. Try another search or category.</div>}
    </section>
    <section className="contact-band"><div><div className="eyebrow">NEED A HAND?</div><h2>Not sure which appliance<br/><em>is right for you?</em></h2><p>Talk to our team for model information, availability and delivery enquiries.</p></div><a className="primary-button" href={`https://wa.me/${whatsapp}`} target="_blank">Chat on WhatsApp <ArrowRight size={17}/></a></section>
    <section className="about-contact">
      <div><div className="eyebrow">ABOUT THE DIGITAL HUB</div><h2>Haier home appliances, <em>with support.</em></h2><p>The Digital Hub describes itself as an official retail partner of Haier Pakistan, offering services nationwide and focusing on customer experience. Its official About page says the business began its journey in 2017 and includes a CEO message signed by Faisal Asghar.</p><a href="https://www.thedigitalhub.com.pk/elm-about-us/" target="_blank" rel="noreferrer">Read official about page <ArrowRight size={15}/></a></div>
      <div className="verified-contact"><div className="eyebrow">CONTACT & SUPPORT</div><p><MapPin size={16}/> Lahore, Pakistan</p><p><Phone size={16}/> 042 35252177</p><p><MessageCircle size={16}/> WhatsApp: +92 311 4648875</p><a href="https://www.thedigitalhub.com.pk/our-locations-2/" target="_blank" rel="noreferrer">View official locations</a><form className="enquiry-form" onSubmit={submitEnquiry}><h3>Send a product enquiry</h3><input required placeholder="Your name" value={enquiry.name} onChange={e=>setEnquiry({...enquiry,name:e.target.value})}/><input required placeholder="Phone number" value={enquiry.phone} onChange={e=>setEnquiry({...enquiry,phone:e.target.value})}/><input type="email" placeholder="Email (optional)" value={enquiry.email} onChange={e=>setEnquiry({...enquiry,email:e.target.value})}/><textarea required placeholder="How can we help?" value={enquiry.message} onChange={e=>setEnquiry({...enquiry,message:e.target.value})}/><button className="primary-button" disabled={enquiryBusy}>{enquiryBusy?"Sending...":"Send enquiry"}</button></form></div>
    </section>
    <section className="testimonial-note"><Star/><div><b>Customer feedback</b><p>Verified customer testimonials will appear here when genuine reviews are collected. We do not publish invented reviews.</p></div></section>
    <section className="faq-section"><div className="eyebrow">HELP CENTRE</div><h2>Frequently asked <em>questions.</em></h2><details><summary>Can I confirm product availability?</summary><p>Yes. Send the product name and model number to our team on WhatsApp for current availability.</p></details><details><summary>Do you provide delivery nationwide?</summary><p>Contact the team to confirm delivery options for your city and address.</p></details><details><summary>How can I check warranty information?</summary><p>Warranty terms can vary by model. Ask our team for verified details before ordering.</p></details><details><summary>How do I place an order?</summary><p>You can use the cart for a Cash on Delivery order request or contact the team through WhatsApp.</p></details></section>
    <footer><a className="brand" href="#"><span className="brand-mark">D</span><span className="brand-copy"><span className="brand-name">THE DIGITAL HUB</span><span className="brand-light">HAIER STORE</span><small>HAIER HOME APPLIANCES</small></span></a><p>Bringing Smart Living Home. · Lahore, Pakistan · 042 35252177</p><div><a href="/admin">Admin</a><a href="https://www.thedigitalhub.com.pk/" target="_blank" rel="noreferrer">Official website</a><span>© {new Date().getFullYear()} The Digital Hub. All Rights Reserved.</span></div></footer>
    {notice&&<div className="toast" onClick={()=>setNotice("")}>{notice}<button><X size={14}/></button></div>}
    {compare.length>0&&<div className="compare-bar"><b>Compare ({compare.length}/3)</b>{compare.map(id=>{const p=products.find(x=>x.id===id);return p?<span key={id}>{p.name}</span>:null})}<button onClick={()=>setCompareOpen(true)}>Compare now</button><button onClick={()=>setCompare([])}>Clear</button></div>}
    {compareOpen&&<div className="overlay" onClick={()=>setCompareOpen(false)}><section className="compare-dialog" onClick={e=>e.stopPropagation()}><div className="drawer-head"><h2>Compare appliances</h2><button className="icon-button" onClick={()=>setCompareOpen(false)}><X/></button></div>{compare.length<2?<p>Select at least two products to compare.</p>:<div className="compare-table"><div><b>Specification</b>{["Model","Category","Price","Availability","Warranty"].map(x=><b key={x}>{x}</b>)}</div>{compare.map(id=>{const p=products.find(x=>x.id===id);return p?<div key={id}><b>{p.name}</b><span>{p.model}</span><span>{p.category}</span><span>{p.price?money(p.price):"Contact for Price"}</span><span>{p.stock>0?"In stock":"Check availability"}</span><span>{p.warranty||"Ask for details"}</span><button onClick={()=>setCompare(v=>v.filter(x=>x!==id))}>Remove</button></div>:null})}</div>}</section></div>}
    {detail&&<div className="overlay detail-overlay" onClick={()=>setDetail(null)}><section className="detail-card" onClick={e=>e.stopPropagation()}><button className="icon-button detail-close" onClick={()=>setDetail(null)}><X/></button><img src={detail.image} alt={detail.name}/><div><div className="eyebrow">{detail.category} · {detail.model}</div><h2>{detail.name}</h2><p>{detail.description||"Contact our team for product details and specifications."}</p><strong>{detail.price>0?money(detail.price):"Contact for Price"}</strong><p>{detail.stock>0?"Availability: In stock":"Availability: Contact for confirmation"}</p>{detail.warranty&&<p>Warranty: {detail.warranty}</p>}<a className="primary-button" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Assalam-o-Alaikum, please share product specifications and availability for ${detail.name} (${detail.model}).`)}`} target="_blank" rel="noreferrer">Ask on WhatsApp <ArrowRight size={16}/></a><button className="outline-button" onClick={()=>{setDetail(null);location.href=`/products/${detail.id}`}}>Full product details</button></div></section></div>}
    {cartOpen&&<div className="overlay" onClick={()=>setCartOpen(false)}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><small>YOUR SELECTION</small><h2>{checkout?"Checkout":"Shopping cart"}</h2></div><button className="icon-button" onClick={()=>{setCartOpen(false);setCheckout(false)}}><X/></button></div>
      {!checkout?<><div className="cart-lines">{cart.map(l=><div className="cart-line" key={l.product.id}><img src={l.product.image} alt=""/><div className="cart-line-info"><b>{l.product.name}</b><small>{l.product.model}</small><strong>{money(l.product.price*l.quantity)}</strong><div className="qty"><button onClick={()=>change(l.product.id,-1)}><Minus size={13}/></button><span>{l.quantity}</span><button onClick={()=>change(l.product.id,1)}><Plus size={13}/></button><button className="remove" onClick={()=>setCart(old=>old.filter(x=>x.product.id!==l.product.id))}><Trash2 size={13}/></button></div></div></div>)}{cart.length===0&&<div className="empty-state">Your cart is empty.</div>}</div><div className="drawer-bottom"><div className="total-row"><span>Subtotal</span><b>{money(total)}</b></div><button className="primary-button full" disabled={!cart.length} onClick={()=>setCheckout(true)}>Continue to checkout <ArrowRight size={16}/></button></div></>:<form className="checkout-form" onSubmit={placeOrder}><button type="button" className="back-link" onClick={()=>setCheckout(false)}>← Back to cart</button><label>Full name<input required value={form.customer} onChange={e=>setForm({...form,customer:e.target.value})}/></label><label>Phone number<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="03XXXXXXXXX"/></label><label>Email (optional)<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Delivery address<textarea required value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/></label><label>City<input required value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/></label><label>Order notes<textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label><label>Payment method<select value={form.payment} onChange={e=>setForm({...form,payment:e.target.value})}><option value="COD">Cash on Delivery</option><option value="WHATSAPP">Confirm via WhatsApp</option></select></label><div className="total-row"><span>Order total</span><b>{money(total)}</b></div><button className="primary-button full" disabled={busy}>{busy?"Placing order...":"Place order"} <ArrowRight size={16}/></button><small className="secure-note">Online card payments will be enabled after payment gateway merchant approval.</small></form>}
    </aside></div>}
  </main>;
}

