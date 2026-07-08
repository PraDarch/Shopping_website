import { useEffect, useMemo, useState } from 'react';
import { products as fallbackProducts } from './data/products.js';

const Icon = ({ children }) => <span aria-hidden="true">{children}</span>;
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

export default function App() {
  const [products, setProducts] = useState(fallbackProducts);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('featured');
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('nova-cart-in') || '[]'));
  const [wishes, setWishes] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => { fetch('/api/products').then(r => r.ok ? r.json() : Promise.reject()).then(setProducts).catch(() => {}); }, []);
  useEffect(() => localStorage.setItem('nova-cart-in', JSON.stringify(cart)), [cart]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 2200); return () => clearTimeout(t); } }, [toast]);

  const categories = ['All', ...new Set(products.map(p => p.category))];
  const visible = useMemo(() => {
    let list = products.filter(p => (category === 'All' || p.category === category) && p.name.toLowerCase().includes(query.toLowerCase()));
    if (sort === 'low') list = [...list].sort((a,b) => a.price-b.price);
    if (sort === 'high') list = [...list].sort((a,b) => b.price-a.price);
    if (sort === 'rating') list = [...list].sort((a,b) => b.rating-a.rating);
    return list;
  }, [products, category, query, sort]);

  const count = cart.reduce((n, item) => n + item.qty, 0);
  const total = cart.reduce((n, item) => n + item.price * item.qty, 0);
  const delivery = total >= 1999 ? 0 : 99;
  const add = (product) => {
    setCart(c => c.some(i => (i.id || i._id) === (product.id || product._id)) ? c.map(i => (i.id || i._id) === (product.id || product._id) ? {...i, qty:i.qty+1} : i) : [...c, {...product, qty:1}]);
    setToast(`${product.name} added to your bag`);
  };
  const updateQty = (id, change) => setCart(c => c.map(i => (i.id || i._id) === id ? {...i, qty:i.qty+change} : i).filter(i => i.qty > 0));

  return <div className="site-shell">
    <div className="announcement">Free delivery over ₹1,999 <span>•</span> Easy 30-day returns across India <button>Shop the drop →</button></div>
    <header>
      <a className="logo" href="#top">NO<span>V</span>A<i>.</i></a>
      <nav className={menuOpen ? 'open' : ''}>
        <a href="#shop" onClick={() => setMenuOpen(false)}>New in</a><a href="#shop">Shop</a><a href="#categories">Categories</a><a href="#story">Our story</a>
      </nav>
      <div className="header-actions">
        <button className="icon-btn search-jump" onClick={() => document.querySelector('.search-box input')?.focus()} aria-label="Search"><Icon>⌕</Icon></button>
        <button className="icon-btn" aria-label="Wishlist"><Icon>♡</Icon><b>{wishes.length || ''}</b></button>
        <button className="bag-btn" onClick={() => setCartOpen(true)}><Icon>◌</Icon> Bag <b>{count}</b></button>
        <button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
      </div>
    </header>

    <main id="top">
      <section className="hero">
        <div className="hero-copy reveal">
          <span className="eyebrow">THE GOOD STUFF, CURATED</span>
          <h1>Find your next<br/><em>favourite.</em></h1>
          <p>Fresh finds, bold design and everyday upgrades—picked to make your world a little more wonderful.</p>
          <div className="hero-buttons"><a className="primary" href="#shop">Shop the collection <span>↗</span></a><a className="text-link" href="#story">See what's new →</a></div>
          <div className="social-proof"><div className="faces"><i>😎</i><i>🤩</i><i>😊</i></div><div><strong>4.9 / 5 ★</strong><small>Loved by 12,000+ shoppers</small></div></div>
        </div>
        <div className="hero-art" role="img" aria-label="Colourful headphones, shoes and accessories"><span className="float-tag tag-one">NEW DROP <b>✦</b></span><span className="float-tag tag-two">UP TO 30% OFF</span></div>
        <a href="#categories" className="scroll-cue">SCROLL TO DISCOVER <span>↓</span></a>
      </section>

      <section className="perks">
        <div><b>⌁</b><span><strong>Free delivery</strong><small>On orders over ₹1,999</small></span></div>
        <div><b>↻</b><span><strong>Easy returns</strong><small>30 days, no stress</small></span></div>
        <div><b>♢</b><span><strong>Curated quality</strong><small>Only things we love</small></span></div>
        <div><b>♧</b><span><strong>Human support</strong><small>Real people, real help</small></span></div>
      </section>

      <section className="category-section" id="categories">
        <div className="section-heading"><div><span className="eyebrow dark">SHOP YOUR MOOD</span><h2>Pick a playground.</h2></div><p>Everyday objects, but with main-character energy.</p></div>
        <div className="category-grid">
          {[['Tech','🎧','Plug into better.'],['Sneakers','👟','Move differently.'],['Home','🛋️','Make space yours.'],['Lifestyle','🕶️','Little joys, daily.']].map((c,i) => <button key={c[0]} className={`category-card c${i}`} onClick={() => {setCategory(c[0]); document.querySelector('#shop').scrollIntoView({behavior:'smooth'})}}><span>{c[1]}</span><div><small>0{products.filter(p=>p.category===c[0]).length} PICKS</small><h3>{c[0]}</h3><p>{c[2]}</p><b>→</b></div></button>)}
        </div>
      </section>

      <section className="shop-section" id="shop">
        <div className="section-heading"><div><span className="eyebrow dark">TRENDING RIGHT NOW</span><h2>Objects of desire.</h2></div><p>Good design shouldn't whisper. These favourites speak up.</p></div>
        <div className="shop-tools">
          <div className="filters">{categories.map(c => <button className={category===c?'active':''} onClick={()=>setCategory(c)} key={c}>{c}</button>)}</div>
          <div className="tool-right"><label className="search-box">⌕ <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products"/></label><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: Low</option><option value="high">Price: High</option><option value="rating">Top rated</option></select></div>
        </div>
        <div className="product-grid">
          {visible.map((p,i) => <article className="product-card" key={p.id || p._id} style={{'--delay':`${i*.06}s`}}>
            <div className="product-visual" style={{'--product':p.color}} onClick={()=>setSelected(p)}><span className="badge">{p.badge}</span><button className={`heart ${wishes.includes(p.id || p._id)?'liked':''}`} onClick={e=>{e.stopPropagation();setWishes(w=>w.includes(p.id||p._id)?w.filter(x=>x!==(p.id||p._id)):[...w,p.id||p._id])}}>♥</button><i>{p.emoji}</i><button className="quick">Quick view</button></div>
            <div className="product-info"><small>{p.category}</small><h3>{p.name}</h3><div className="rating">★ {p.rating} <span>({p.reviews})</span></div><div className="price"><strong>{money(p.price)}</strong><del>{money(p.oldPrice)}</del><button onClick={()=>add(p)} aria-label={`Add ${p.name}`}>＋</button></div></div>
          </article>)}
        </div>
        {!visible.length && <div className="empty">No treasures found. Try a different search.</div>}
      </section>

      <section className="story" id="story"><span className="orb">✦</span><div><span className="eyebrow">WHY NOVA?</span><h2>Life's too short<br/>for <em>boring stuff.</em></h2></div><div><p>We hunt down objects with personality—the useful, joyful, beautifully made things that earn their place in your life.</p><a href="#shop">Meet the collection →</a></div></section>
      <section className="newsletter"><span>STAY IN THE LOOP ✦ STAY IN THE LOOP ✦ STAY IN THE LOOP</span><div><div><small>THE GOOD EMAIL</small><h2>Fresh finds.<br/><em>Zero clutter.</em></h2></div><form onSubmit={e=>{e.preventDefault();setToast('Welcome to the NOVA list ✦');e.currentTarget.reset()}}><p>New drops, nice stories and subscriber-only treats. Once a week, tops.</p><label><input required type="email" placeholder="you@email.com"/><button>Join the club →</button></label></form></div></section>
    </main>

    <footer><a className="logo" href="#top">NO<span>V</span>A<i>.</i></a><p>Bright things for modern life.</p><div><a href="#shop">Shop</a><a href="#story">About</a><a href="mailto:hello@nova.shop">Contact</a></div><small>© 2026 NOVA. Made with good energy.</small></footer>

    <div className={`overlay ${cartOpen||selected?'show':''}`} onClick={()=>{setCartOpen(false);setSelected(null)}}></div>
    <aside className={`cart ${cartOpen?'open':''}`}><div className="drawer-head"><h2>Your bag <span>{count}</span></h2><button onClick={()=>setCartOpen(false)}>×</button></div>{cart.length ? <><div className="cart-list">{cart.map(item=><div className="cart-item" key={item.id||item._id}><i style={{background:item.color}}>{item.emoji}</i><div><small>{item.category}</small><h4>{item.name}</h4><div className="qty"><button onClick={()=>updateQty(item.id||item._id,-1)}>−</button><span>{item.qty}</span><button onClick={()=>updateQty(item.id||item._id,1)}>＋</button></div></div><strong>{money(item.price*item.qty)}</strong></div>)}</div><div className="cart-total"><div><span>Subtotal</span><strong>{money(total)}</strong></div><small>{delivery ? `${money(delivery)} delivery fee` : 'You unlocked free delivery!'}</small><button onClick={()=>{setCartOpen(false);setCheckoutOpen(true);window.scrollTo(0,0)}}>Checkout securely →</button></div></> : <div className="empty-bag"><span>🛍️</span><h3>Your bag is feeling light</h3><p>Let's find it something wonderful.</p><button onClick={()=>setCartOpen(false)}>Start shopping</button></div>}</aside>
    {selected && <div className="modal"><button className="modal-close" onClick={()=>setSelected(null)}>×</button><div className="modal-art" style={{background:selected.color}}>{selected.emoji}</div><div className="modal-copy"><span>{selected.badge}</span><small>{selected.category}</small><h2>{selected.name}</h2><div className="rating">★ {selected.rating} ({selected.reviews} reviews)</div><p>{selected.description}</p><div><strong>{money(selected.price)}</strong><del>{money(selected.oldPrice)}</del></div><button onClick={()=>{add(selected);setSelected(null)}}>Add to bag →</button></div></div>}
    {checkoutOpen && <Checkout cart={cart} subtotal={total} delivery={delivery} onBack={()=>{setCheckoutOpen(false);setOrderPlaced(false)}} placed={orderPlaced} onPlace={()=>{setOrderPlaced(true);setCart([]);window.scrollTo(0,0)}} />}
    <div className={`toast ${toast?'show':''}`}>✓ {toast}</div>
  </div>;
}

function Checkout({ cart, subtotal, delivery, onBack, placed, onPlace }) {
  const [payment, setPayment] = useState('upi');
  if (placed) return <section className="checkout-page success-page"><div className="success-card"><span>✓</span><small>ORDER CONFIRMED</small><h1>Shukriya!</h1><p>Your NOVA order is confirmed. We'll send tracking updates by SMS and email shortly.</p><div><b>Order</b><strong>NV{Date.now().toString().slice(-6)}</strong></div><button onClick={onBack}>Continue shopping →</button></div></section>;
  return <section className="checkout-page">
    <header className="checkout-header"><button onClick={onBack}>← Back to shop</button><a className="logo">NO<span>V</span>A<i>.</i></a><small>🔒 SECURE CHECKOUT</small></header>
    <div className="checkout-wrap">
      <form className="checkout-form" onSubmit={e=>{e.preventDefault();onPlace()}}>
        <div className="checkout-title"><span>CHECKOUT</span><h1>Almost yours.</h1><p>Enter your details and we'll get the good stuff moving.</p></div>
        <div className="form-section"><div className="step">1</div><div className="form-body"><h2>Contact details</h2><div className="field-grid"><label className="wide">Email address<input required type="email" placeholder="you@example.com"/></label><label>Mobile number<div className="phone-input"><span>+91</span><input required type="tel" pattern="[6-9][0-9]{9}" maxLength="10" placeholder="98765 43210"/></div></label></div></div></div>
        <div className="form-section"><div className="step">2</div><div className="form-body"><h2>Delivery address</h2><div className="field-grid"><label>First name<input required placeholder="Pramod"/></label><label>Last name<input required placeholder="Kumar"/></label><label className="wide">Flat, house no., building<input required placeholder="Flat 4B, Sunshine Apartments"/></label><label className="wide">Area, street, landmark<input required placeholder="MG Road, near Metro Station"/></label><label>PIN code<input required inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength="6" placeholder="560001"/></label><label>City<input required placeholder="Bengaluru"/></label><label>State<select required defaultValue="Karnataka"><option>Karnataka</option><option>Maharashtra</option><option>Tamil Nadu</option><option>Delhi</option><option>Telangana</option><option>Kerala</option><option>Uttar Pradesh</option><option>West Bengal</option><option>Gujarat</option><option>Rajasthan</option></select></label><label>Country<input value="India" readOnly/></label></div></div></div>
        <div className="form-section"><div className="step">3</div><div className="form-body"><h2>Payment method</h2><div className="payment-options">
          <label className={payment==='upi'?'selected':''}><input type="radio" name="payment" value="upi" checked={payment==='upi'} onChange={e=>setPayment(e.target.value)}/><span>▣</span><div><strong>UPI</strong><small>Google Pay, PhonePe, Paytm or any UPI app</small></div></label>
          {payment==='upi' && <input className="payment-detail" required placeholder="yourname@upi" pattern=".+@.+"/>}
          <label className={payment==='card'?'selected':''}><input type="radio" name="payment" value="card" checked={payment==='card'} onChange={e=>setPayment(e.target.value)}/><span>▤</span><div><strong>Credit / Debit card</strong><small>Visa, Mastercard, RuPay and more</small></div></label>
          {payment==='card' && <div className="card-fields"><input required placeholder="Card number" inputMode="numeric"/><input required placeholder="MM / YY"/><input required placeholder="CVV" type="password" maxLength="3"/></div>}
          <label className={payment==='cod'?'selected':''}><input type="radio" name="payment" value="cod" checked={payment==='cod'} onChange={e=>setPayment(e.target.value)}/><span>₹</span><div><strong>Cash on delivery</strong><small>Pay when your order arrives</small></div></label>
        </div></div></div>
        <button className="place-order">Pay {money(subtotal+delivery)} securely <span>→</span></button><p className="terms">By placing your order, you agree to NOVA's terms and privacy policy.</p>
      </form>
      <aside className="order-summary"><div className="summary-head"><h2>Order summary</h2><span>{cart.reduce((n,i)=>n+i.qty,0)} items</span></div><div className="summary-items">{cart.map(item=><div className="summary-item" key={item.id||item._id}><i style={{background:item.color}}>{item.emoji}<b>{item.qty}</b></i><div><small>{item.category}</small><strong>{item.name}</strong></div><span>{money(item.price*item.qty)}</span></div>)}</div><label className="coupon"><input placeholder="Discount code"/><button type="button">Apply</button></label><div className="totals"><p><span>Subtotal</span><strong>{money(subtotal)}</strong></p><p><span>Delivery</span><strong className={!delivery?'free':''}>{delivery?money(delivery):'FREE'}</strong></p><p><span>GST</span><small>Included in product prices</small></p><div><span>Total</span><strong>{money(subtotal+delivery)}</strong></div></div><p className="delivery-note">🚚 Estimated delivery in 3–5 business days</p></aside>
    </div>
  </section>;
}
