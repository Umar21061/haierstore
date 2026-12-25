"use client";
import PromoSlider from "./promo-slider";
import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingBag, Menu, X, ArrowRight, ShieldCheck, Truck, MessageCircle, Plus, Minus, Trash2, Zap, Heart, Scale, Eye, Star, MapPin, Phone } from "lucide-react";
import { money } from "@/lib/money";
import HomeHero from "./home-hero";

type Product = { id:string; name:string; model:string; category:string; description:string; price:number; compareAt:number|null; image:string; stock:number; featured:boolean; bestSeller?:boolean; newArrival?:boolean; warranty?:string|null; specifications?:string; images?:{id:string;url:string;alt:string}[] };
type CartLine = { product:Product; quantity:number };
const categories = ["All Products","Air Conditioners","Refrigerators","Washing Machines","LED TVs","Deep Freezers","Microwave Ovens","Kitchen Appliances","Water Dispensers"];

export default function Storefront() {
  const [products,setProducts] = useState<Product[]>([]);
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

    const loadStorefront = async () => {
      try {
        const response = await fetch("/api/products");

        if (!response.ok) {
          throw new Error("Could not load products");
        }

        const data = await response.json();

        if (!cancelled) {
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) {
          setProducts([]);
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
    <header className="tdh-header">

  <div className="tdh-premium-top">
    <div className="tdh-top-left">
      <span><ShieldCheck size={17}/> Haier Home Appliances</span>
      <span>Product Guidance</span>
      <span>Nationwide Assistance</span>
      <span>Customer Support</span>
    </div>

    <div className="tdh-top-right">
      <a href="tel:04235252177">
        <Phone size={16}/> Helpline: 042 35252177
      </a>
      <a href="https://wa.me/923114648875"
        target="_blank" rel="noreferrer">
        <MessageCircle size={19}/>
        WhatsApp: +92 311 4648875
      </a>
    </div>
  </div>

  <div className="tdh-header-inner">

    <a className="brand" href="#">
      <span className="brand-mark">D</span>
      <span className="brand-copy">
        <span className="brand-name">THE DIGITAL HUB</span>
        <span className="brand-light">HAIER STORE</span>
        <small>HAIER HOME APPLIANCES</small>
      </span>
    </a>

    <div className="tdh-haier-partner">
      <strong>Haier</strong>
      <span><ShieldCheck size={15}/> Home Appliances</span>
    </div>

    <div className="tdh-premium-search">
      <Search size={23}/>
      <input
        aria-label="Search products"
        placeholder="Search Haier products, models, or categories..."
        value={search}
        onChange={e=>setSearch(e.target.value)}
        onKeyDown={e=>{
          if(e.key==="Enter"){
            setCategory("All Products");
            setWishlistOnly(false);
            document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});
          }
        }}
      />
      <button onClick={()=>{
        setCategory("All Products");
        setWishlistOnly(false);
        document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});
      }}>
        Search
      </button>
    </div>

    <div className="header-actions">

      <button
        className="tdh-action-card"
        aria-label="Wishlist"
        onClick={()=>{
          setCategory("All Products");
          setSearch("");
          setWishlistOnly(v=>!v);
          document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});
        }}
      >
        <Heart size={27}/>
        <b className="tdh-action-count">{wishlist.length}</b>
        <small>Wishlist</small>
      </button>

      <button
        className="tdh-action-card"
        aria-label="Shopping cart"
        onClick={()=>setCartOpen(true)}
      >
        <ShoppingBag size={27}/>
        <b className="tdh-action-count">
          {cart.reduce((s,l)=>s+l.quantity,0)}
        </b>
        <small>Cart</small>
      </button>

      <a className="tdh-action-card tdh-support-card"
        href="https://wa.me/923114648875"
        target="_blank" rel="noreferrer">
        <MessageCircle size={27}/>
        <small>Support</small>
      </a>

      <button
        className="icon-button tdh-mobile-toggle"
        aria-label="Toggle navigation"
        aria-expanded={mobileMenu}
        onClick={()=>setMobileMenu(!mobileMenu)}
      >
        {mobileMenu?<X/>:<Menu/>}
      </button>

    </div>
  </div>

  <nav
    className={mobileMenu?"tdh-navbar is-open":"tdh-navbar"}
    aria-label="Main navigation"
  >
    <div className="tdh-nav-inner">

      <button className="tdh-home" onClick={()=>{
        setCategory("All Products");
        setSearch("");
        setWishlistOnly(false);
        setMobileMenu(false);
        window.scrollTo({top:0,behavior:"smooth"});
      }}>
        <svg width="20" height="20" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 10L12 3L21 10V21H15V14H9V21H3Z"/>
        </svg>
        Home
      </button>

      <div className="tdh-nav-categories">
        {categories.slice(1,6).map(c=>
          <button
            key={c}
            className={category===c?"selected":""}
            onClick={()=>{
              setCategory(c);
              setSearch("");
              setWishlistOnly(false);
              setMobileMenu(false);
              document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});
            }}
          >
            {c}
          </button>
        )}
      </div>

      <div className="tdh-nav-special">
        <button onClick={()=>{
          setCategory("All Products");
          setSearch("");
          setWishlistOnly(false);
          setMobileMenu(false);
          document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});
        }}>
          <Zap size={18}/> Deals &amp; Offers
        </button>

        <button onClick={()=>{
          setMobileMenu(false);
          const target=Array.from(document.querySelectorAll(".upgrade-heading")).find(el=>el.textContent?.includes("CUSTOMER FAVOURITES"));
          (target||document.getElementById("shop"))?.scrollIntoView({behavior:"smooth"});
        }}>
          <Star size={18}/> Best Sellers
        </button>

        <button onClick={()=>{
          setMobileMenu(false);
          const target=Array.from(document.querySelectorAll(".upgrade-heading")).find(el=>el.textContent?.includes("JUST ADDED"));
          (target||document.getElementById("shop"))?.scrollIntoView({behavior:"smooth"});
        }}>
          <span className="tdh-new-label">New</span>
          New Arrivals
        </button>
      </div>

    </div>
  </nav>
</header>

    <HomeHero />
    <section className="tdh-premium-benefits">

  <div className="tdh-benefit-card">
    <div className="tdh-benefit-main">
      <div className="tdh-benefit-icon"><Zap/></div>
      <div className="tdh-benefit-text">
        <h3>Easy Installment</h3>
        <p>Plans up to 6 months</p>
      </div>
    </div>
    <div className="tdh-benefit-caption">
      Shop with flexibility
    </div>
  </div>

  <div className="tdh-benefit-card">
    <div className="tdh-benefit-main">
      <div className="tdh-benefit-icon"><ShieldCheck/></div>
      <div className="tdh-benefit-text">
        <h3>Flexible Payment</h3>
        <p>0% markup on eligible products</p>
      </div>
    </div>
    <div className="tdh-benefit-caption">
      Convenient payment options
    </div>
  </div>

  <div className="tdh-benefit-card">
    <div className="tdh-benefit-main">
      <div className="tdh-benefit-icon"><MapPin/></div>
      <div className="tdh-benefit-text">
        <h3>Store Assistance</h3>
        <p>Contact us for store details</p>
      </div>
    </div>
    <div className="tdh-benefit-caption">
      We're here to guide you
    </div>
  </div>

  <div className="tdh-benefit-card">
    <div className="tdh-benefit-main">
      <div className="tdh-benefit-icon"><MessageCircle/></div>
      <div className="tdh-benefit-text">
        <h3>Premium Support</h3>
        <p>Outstanding customer support</p>
      </div>
    </div>
    <div className="tdh-benefit-caption">
      Dedicated assistance
    </div>
  </div>

</section>
    <section className="upgrade-sections">
      
      <div className="upgrade-heading compact"><div className="eyebrow">SHOP BY APPLIANCE TYPE</div><h2>Shop by <em>Category</em></h2></div>
      <div className="tdh-showroom-categories">
  {categories.slice(1).map(c=>(
    <button
      key={c}
      className="tdh-showroom-card"
      aria-label={`Explore ${c}`}
      onClick={()=>{
        setCategory(c);
        setSearch("");
        setWishlistOnly(false);
        document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});
      }}
    >
      <img
        src={`/haier-category-images/${c.toLowerCase().replace(/\s+/g,"-")}.webp`}
        alt={`${c} - Explore Collection`}
        loading="lazy"
      />
    </button>
  ))}
</div>
      {products.some(p=>p.bestSeller)&&<><div className="upgrade-heading compact"><div className="eyebrow">CUSTOMER FAVOURITES</div><h2>Best <em>sellers.</em></h2></div><div className="mini-feature-grid">{products.filter(p=>p.bestSeller).slice(0,4).map(p=><button key={p.id} onClick={()=>setDetail(p)}><img src={p.image} alt={p.name}/><b>{p.name}</b><small>{p.model}</small></button>)}</div></>}
      <PromoSlider />
      {products.some(p=>p.newArrival)&&<><div className="upgrade-heading compact"><div className="eyebrow">JUST ADDED</div><h2>New <em>arrivals.</em></h2></div><div className="mini-feature-grid">{products.filter(p=>p.newArrival).slice(0,4).map(p=><button key={p.id} onClick={()=>setDetail(p)}><img src={p.image} alt={p.name}/><b>{p.name}</b><small>{p.model}</small></button>)}</div></>}
      {products.some(p=>p.compareAt&&p.compareAt>p.price)&&<><div className="upgrade-heading compact"><div className="eyebrow">SPECIAL OFFERS</div><h2>Selected <em>offers.</em></h2></div><div className="offer-strip">{products.filter(p=>p.compareAt&&p.compareAt>p.price).slice(0,3).map(p=><button key={p.id} onClick={()=>setDetail(p)}><span>{Math.round((1-p.price/(p.compareAt||p.price))*100)}% OFF</span><b>{p.name}</b><small>{money(p.price)} <del>{money(p.compareAt||0)}</del></small></button>)}</div></>}
    </section>
    <section className="shop-section" id="shop">

  <div className="tdh-collection-header">

    <div className="tdh-collection-copy">
      <div className="tdh-collection-eyebrow">
        THE DIGITAL HUB | HAIER STORE
      </div>

      <h2>Explore Our Products</h2>

      <p>
        Discover smarter appliances for a better everyday life.
      </p>
    </div>

    <div className="tdh-collection-actions">

      <span className="tdh-product-counter">
        <ShoppingBag size={21}/>
        {filtered.length} Products
      </span>

      <button
        className={wishlistOnly?"tdh-collection-wishlist active":"tdh-collection-wishlist"}
        onClick={()=>setWishlistOnly(v=>!v)}
        aria-pressed={wishlistOnly}
      >
        <Heart size={21}/>
        {wishlistOnly?"All Products":"Wishlist"} ({wishlist.length})
      </button>

    </div>
  </div>

  <div className="tdh-filter-panel">

    <div className="tdh-filter-heading">
      <h3>Browse Products</h3>
      
    </div>

    <div className="tdh-product-filters">
      {categories.map(c=>(
        <button
          key={c}
          className={category===c?"active":""}
          aria-pressed={category===c}
          onClick={()=>setCategory(c)}
        >
          {c}
        </button>
      ))}
    </div>

  </div>
<div className="product-grid">{filtered.map((p,i)=><article className="product-card" key={p.id}><div className="product-image"><img src={p.image} alt={p.name} loading={i>3?"lazy":"eager"}/>{p.featured&&<span className="product-tag">FEATURED</span>}{p.compareAt&&p.compareAt>p.price&&<span className="discount-tag">{Math.round((1-p.price/p.compareAt)*100)}% OFF</span>}<button className="quick-add" onClick={()=>add(p)} aria-label="Add to cart"><Plus/></button></div><div className="product-info"><small>{p.category} Ãƒâ€šÃ‚Â· {p.model}</small><h3>{p.name}</h3><div className="price-row"><strong>{p.price>0?money(p.price):"Contact for Price"}</strong>{p.compareAt&&<del>{money(p.compareAt)}</del>}</div><small className={p.stock>0?"product-stock in-stock":"product-stock out-stock"}>{p.stock>0?"Available to enquire":"Check availability"}</small><div className="product-tools"><button onClick={()=>toggleWishlist(p.id)} aria-pressed={wishlist.includes(p.id)}><Heart size={15} fill={wishlist.includes(p.id)?"currentColor":"none"}/>{wishlist.includes(p.id)?"Saved":"Wishlist"}</button><button onClick={()=>toggleCompare(p.id)} aria-pressed={compare.includes(p.id)}><Scale size={15}/>{compare.includes(p.id)?"Added":"Compare"}</button><button onClick={()=>setDetail(p)}><Eye size={15}/>Details</button></div>{p.price>0?<button className="add-button" onClick={()=>add(p)}>Add to cart <ArrowRight size={15}/></button>:<button className="add-button" onClick={()=>setDetail(p)}>Enquire for price <ArrowRight size={15}/></button>}<a className="product-wa" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Assalam-o-Alaikum, please share details for ${p.name} (${p.model}): ${process.env.NEXT_PUBLIC_SITE_URL||""}/products/${p.id}`)}`} target="_blank" rel="noreferrer">WhatsApp Enquiry</a></div></article>)}</div>
      {filtered.length===0&&<div className="empty-state">No products found. Try another search or category.</div>}
    </section>
    <section className="contact-band tdh-premium-contact">
  <div className="tdh-support-content">

    <div className="tdh-support-icon">
      <MessageCircle size={30}/>
    </div>

    <div className="tdh-support-copy">
      <div className="eyebrow">NEED A HAND?</div>

      <h2>
        Not sure which appliance
        <br/>
        <em>is right for you?</em>
      </h2>

      <p>
        Talk to our team for model information,
        availability and delivery enquiries.
      </p>
    </div>

  </div>

  <a
    className="tdh-whatsapp-button"
    href={`https://wa.me/${whatsapp}`}
    target="_blank"
    rel="noopener noreferrer"
  >
    <MessageCircle size={24}/>
    Chat on WhatsApp
    <ArrowRight size={19}/>
  </a>
</section>
    
    <section className="tdh-trust-section">

  <div className="tdh-trust-heading">
    <div className="eyebrow">
      THE DIGITAL HUB &middot; HAIER STORE
    </div>

    <h2>Bringing Smart Living <em>Home.</em></h2>

    <p>
      Explore appliances for everyday comfort,
      backed by product guidance and customer support.
    </p>
  </div>

  <div className="tdh-trust-grid">

    <article className="tdh-trust-card">
      <div className="tdh-trust-icon">
        <ShieldCheck size={30}/>
      </div>

      <h3>Genuine Haier Enquiries</h3>

      <p>
        Product information and availability
        guidance from our team.
      </p>

      <div className="tdh-trust-footer">
        <ShieldCheck size={16}/>
        Product Guidance
      </div>
    </article>

    <article className="tdh-trust-card">
      <div className="tdh-trust-icon">
        <Truck size={30}/>
      </div>

      <h3>Nationwide Assistance</h3>

      <p>
        Ask about delivery support for your
        city and area.
      </p>

      <div className="tdh-trust-footer">
        <MapPin size={16}/>
        Delivery Assistance
      </div>
    </article>

    <article className="tdh-trust-card">
      <div className="tdh-trust-icon">
        <ShieldCheck size={30}/>
      </div>

      <h3>Warranty Guidance</h3>

      <p>
        Get help understanding product-specific
        warranty information.
      </p>

      <div className="tdh-trust-footer">
        <MessageCircle size={16}/>
        Warranty Support
      </div>
    </article>

  </div>
</section>
    <section className="about-contact tdh-premium-about">

  <div className="tdh-about-panel">

    <div className="eyebrow">ABOUT THE DIGITAL HUB</div>

    <h2>
      Haier Home Appliances,
      <em> with support.</em>
    </h2>

    <p>
      Discover Haier home appliances with dedicated
      product guidance, nationwide assistance and
      customer support.
    </p>

    <div className="tdh-about-features">

      <div>
        <span><ShieldCheck size={24}/></span>
        <b>Haier Home Appliances</b>
      </div>

      <div>
        <span><Truck size={24}/></span>
        <b>Nationwide Assistance</b>
      </div>

      <div>
        <span><MessageCircle size={24}/></span>
        <b>Dedicated Customer Support</b>
      </div>

    </div>

    <a
      className="tdh-about-link"
      href="https://www.thedigitalhub.com.pk/elm-about-us/"
      target="_blank"
      rel="noopener noreferrer"
    >
      Learn More About Us <ArrowRight size={18}/>
    </a>

  </div>
<div className="verified-contact"><div className="eyebrow">CONTACT & SUPPORT</div><p><MapPin size={16}/> Lahore, Pakistan</p><p><Phone size={16}/> 042 35252177</p><p><MessageCircle size={16}/> WhatsApp: +92 311 4648875</p><a href="https://www.thedigitalhub.com.pk/our-locations-2/" target="_blank" rel="noreferrer">View official locations</a><form className="enquiry-form" onSubmit={submitEnquiry}><h3>Send a product enquiry</h3><input required placeholder="Your name" value={enquiry.name} onChange={e=>setEnquiry({...enquiry,name:e.target.value})}/><input required placeholder="Phone number" value={enquiry.phone} onChange={e=>setEnquiry({...enquiry,phone:e.target.value})}/><input type="email" placeholder="Email (optional)" value={enquiry.email} onChange={e=>setEnquiry({...enquiry,email:e.target.value})}/><textarea required placeholder="How can we help?" value={enquiry.message} onChange={e=>setEnquiry({...enquiry,message:e.target.value})}/><button className="primary-button" disabled={enquiryBusy}>{enquiryBusy?"Sending...":"Send enquiry"}</button></form></div>
    </section>
    <section className="testimonial-note"><Star/><div><b>Customer feedback</b><p>Verified customer reviews will appear here as we collect feedback from our customers.</p></div></section>
    <section className="faq-section"><div className="eyebrow">HELP CENTRE</div><h2>Frequently Asked <em>Questions.</em></h2><p className="tdh-faq-description">Everything you need to know before shopping with us.</p><details><summary>Can I confirm product availability?</summary><p>Yes. Send the product name and model number to our team on WhatsApp for current availability.</p></details><details><summary>Do you provide delivery nationwide?</summary><p>Contact the team to confirm delivery options for your city and address.</p></details><details><summary>How can I check warranty information?</summary><p>Warranty terms can vary by model. Ask our team for verified details before ordering.</p></details><details><summary>How do I place an order?</summary><p>You can use the cart for a Cash on Delivery order request or contact the team through WhatsApp.</p></details></section>
    <footer className="tdh-slim-footer">

  <div className="tdh-footer-inner">

    <a className="tdh-footer-brand" href="#">
      <span className="tdh-footer-logo">D</span>

      <span className="tdh-footer-brand-copy">
        <strong>THE DIGITAL HUB</strong>
        <b>HAIER HOME APPLIANCES</b>
        <small>Bringing Smart Living Home.</small>
      </span>
    </a>

    <div className="tdh-footer-contact">
      <span>
        <MapPin size={17}/> Lahore, Pakistan
      </span>

      <a href="tel:+924235252177">
        <Phone size={17}/> 042 35252177
      </a>
    </div>

    <a
      className="tdh-footer-whatsapp"
      href={`https://wa.me/${whatsapp}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      <MessageCircle size={21}/>
      WhatsApp Support
      <ArrowRight size={16}/>
    </a>

  </div>

  <div className="tdh-footer-bottom">
    &copy; {new Date().getFullYear()} The Digital Hub. All Rights Reserved.
  </div>

</footer>
    {notice&&<div className="toast" onClick={()=>setNotice("")}>{notice}<button><X size={14}/></button></div>}
    {compare.length>0&&<div className="compare-bar"><b>Compare ({compare.length}/3)</b>{compare.map(id=>{const p=products.find(x=>x.id===id);return p?<span key={id}>{p.name}</span>:null})}<button onClick={()=>setCompareOpen(true)}>Compare now</button><button onClick={()=>setCompare([])}>Clear</button></div>}
    {compareOpen&&<div className="overlay" onClick={()=>setCompareOpen(false)}><section className="compare-dialog" onClick={e=>e.stopPropagation()}><div className="drawer-head"><h2>Compare appliances</h2><button className="icon-button" onClick={()=>setCompareOpen(false)}><X/></button></div>{compare.length<2?<p>Select at least two products to compare.</p>:<div className="compare-table"><div><b>Specification</b>{["Model","Category","Price","Availability","Warranty"].map(x=><b key={x}>{x}</b>)}</div>{compare.map(id=>{const p=products.find(x=>x.id===id);return p?<div key={id}><b>{p.name}</b><span>{p.model}</span><span>{p.category}</span><span>{p.price?money(p.price):"Contact for Price"}</span><span>{p.stock>0?"In stock":"Check availability"}</span><span>{p.warranty||"Ask for details"}</span><button onClick={()=>setCompare(v=>v.filter(x=>x!==id))}>Remove</button></div>:null})}</div>}</section></div>}
    {detail&&<div className="overlay detail-overlay" onClick={()=>setDetail(null)}><section className="detail-card" onClick={e=>e.stopPropagation()}><button className="icon-button detail-close" onClick={()=>setDetail(null)}><X/></button><img src={detail.image} alt={detail.name}/><div><div className="eyebrow">{detail.category} Ãƒâ€šÃ‚Â· {detail.model}</div><h2>{detail.name}</h2><p>{detail.description||"Contact our team for product details and specifications."}</p><strong>{detail.price>0?money(detail.price):"Contact for Price"}</strong><p>{detail.stock>0?"Availability: In stock":"Availability: Contact for confirmation"}</p>{detail.warranty&&<p>Warranty: {detail.warranty}</p>}<a className="primary-button" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Assalam-o-Alaikum, please share product specifications and availability for ${detail.name} (${detail.model}).`)}`} target="_blank" rel="noreferrer">Ask on WhatsApp <ArrowRight size={16}/></a><button className="outline-button" onClick={()=>{setDetail(null);location.href=`/products/${detail.id}`}}>Full product details</button></div></section></div>}
    {cartOpen&&<div className="overlay" onClick={()=>setCartOpen(false)}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><small>YOUR SELECTION</small><h2>{checkout?"Checkout":"Shopping cart"}</h2></div><button className="icon-button" onClick={()=>{setCartOpen(false);setCheckout(false)}}><X/></button></div>
      {!checkout?<><div className="cart-lines">{cart.map(l=><div className="cart-line" key={l.product.id}><img src={l.product.image} alt=""/><div className="cart-line-info"><b>{l.product.name}</b><small>{l.product.model}</small><strong>{money(l.product.price*l.quantity)}</strong><div className="qty"><button onClick={()=>change(l.product.id,-1)}><Minus size={13}/></button><span>{l.quantity}</span><button onClick={()=>change(l.product.id,1)}><Plus size={13}/></button><button className="remove" onClick={()=>setCart(old=>old.filter(x=>x.product.id!==l.product.id))}><Trash2 size={13}/></button></div></div></div>)}{cart.length===0&&<div className="empty-state">Your cart is empty.</div>}</div><div className="drawer-bottom"><div className="total-row"><span>Subtotal</span><b>{money(total)}</b></div><button className="primary-button full" disabled={!cart.length} onClick={()=>setCheckout(true)}>Continue to checkout <ArrowRight size={16}/></button></div></>:<form className="checkout-form" onSubmit={placeOrder}><button type="button" className="back-link" onClick={()=>setCheckout(false)}>ÃƒÂ¢Ã¢â‚¬Â Ã‚Â Back to cart</button><label>Full name<input required value={form.customer} onChange={e=>setForm({...form,customer:e.target.value})}/></label><label>Phone number<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="03XXXXXXXXX"/></label><label>Email (optional)<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Delivery address<textarea required value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/></label><label>City<input required value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/></label><label>Order notes<textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label><label>Payment method<select value={form.payment} onChange={e=>setForm({...form,payment:e.target.value})}><option value="COD">Cash on Delivery</option><option value="WHATSAPP">Confirm via WhatsApp</option></select></label><div className="total-row"><span>Order total</span><b>{money(total)}</b></div><button className="primary-button full" disabled={busy}>{busy?"Placing order...":"Place order"} <ArrowRight size={16}/></button><small className="secure-note">Online card payments will be enabled after payment gateway merchant approval.</small></form>}
    </aside></div>}
  </main>;
}




