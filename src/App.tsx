import { useState, useEffect } from 'react'
import './App.css'

/* ── Types ── */
interface Product {
  id: string
  name: string
  price: number
  category: string
  description: string
  sizes: string[]
  color: string
  image: string
  imgHeight: 'short' | 'medium' | 'tall'
  nudge: number // vertical offset in px for scattered feel
  width: number // percentage width within column (60-90)
}

interface CartItem {
  product: Product
  size: string
  qty: number
}

type Page = 'home' | 'shop' | 'product' | 'about' | 'contact'

/* ── Placeholder Products ── */
const products: Product[] = [
  { id: '1', name: 'Classic Straight Leg', price: 128, category: 'Pants', description: 'Clean lines, tailored fit. A wardrobe essential built for everyday wear with premium cotton twill.', sizes: ['S', 'M', 'L', 'XL'], color: '#2c2c2c', image: '/images/mim3.png', imgHeight: 'tall', nudge: 0, width: 82 },
  { id: '2', name: 'Raw Selvedge Denim', price: 185, category: 'Denim', description: 'Japanese selvedge denim, raw unwashed. Develops unique fading patterns over time.', sizes: ['S', 'M', 'L', 'XL'], color: '#1a2a3a', image: '/images/mim4.png', imgHeight: 'medium', nudge: 40, width: 70 },
  { id: '3', name: 'Midnight Jogger', price: 95, category: 'Joggers', description: 'Technical fabric meets street style. Tapered fit with ribbed cuffs and hidden zip pockets.', sizes: ['S', 'M', 'L', 'XL'], color: '#1a1a2e', image: '/images/mim5.png', imgHeight: 'short', nudge: 20, width: 75 },
  { id: '4', name: 'Washed Black Slim', price: 145, category: 'Denim', description: 'Washed black stretch denim with a slim silhouette. Comfortable all-day wear.', sizes: ['S', 'M', 'L', 'XL'], color: '#222222', image: '/images/mim6.png', imgHeight: 'tall', nudge: 60, width: 68 },
  { id: '5', name: 'Cargo Wide Leg', price: 158, category: 'Pants', description: 'Oversized cargo pockets on a wide-leg canvas pant. Relaxed, utilitarian, bold.', sizes: ['S', 'M', 'L', 'XL'], color: '#3a3a2e', image: '/images/mim7.png', imgHeight: 'medium', nudge: 10, width: 85 },
  { id: '6', name: 'French Terry Sweatpant', price: 88, category: 'Joggers', description: 'Heavyweight french terry with a relaxed drape. Elevated loungewear.', sizes: ['S', 'M', 'L', 'XL'], color: '#2e2e2e', image: '/images/mim8.png', imgHeight: 'tall', nudge: 50, width: 72 },
  { id: '7', name: 'Tailored Trouser Short', price: 78, category: 'Shorts', description: '7-inch inseam trouser short in structured cotton. Smart-casual summer essential.', sizes: ['S', 'M', 'L', 'XL'], color: '#3a3028', image: '/images/mim9.png', imgHeight: 'short', nudge: 30, width: 78 },
  { id: '8', name: 'Indigo Wash Straight', price: 165, category: 'Denim', description: 'Deep indigo wash on 14oz denim. Classic five-pocket construction.', sizes: ['S', 'M', 'L', 'XL'], color: '#182848', image: '/images/mim3.png', imgHeight: 'medium', nudge: 0, width: 65 },
  { id: '9', name: 'Ripstop Cargo Short', price: 72, category: 'Shorts', description: 'Durable ripstop nylon cargo short. Lightweight, quick-dry, ready for anything.', sizes: ['S', 'M', 'L', 'XL'], color: '#2a3a2a', image: '/images/mim5.png', imgHeight: 'short', nudge: 45, width: 80 },
  { id: '10', name: 'Pleated Wide Leg', price: 168, category: 'Pants', description: 'Double-pleated wide leg in Japanese cotton. Architectural silhouette.', sizes: ['S', 'M', 'L', 'XL'], color: '#1e1e1e', image: '/images/mim7.png', imgHeight: 'tall', nudge: 15, width: 74 },
]


const filterCategories = ['All', 'Pants', 'Denim', 'Joggers', 'Shorts']

/* ── Glass Shards ── */
// dx/dy = lateral velocity. tz = depth toward viewer. rx/ry/dr = spin axes.
// Gravity adds 350px down over the full animation.
const SHARDS = [
  // Row 0 — top
  { clip: 'polygon(0% 0%, 28% 0%, 30% 14%, 0% 16%)',        dx: -320, dy: -200, tz:  280, rx: -280, ry:  180, dr: -420 },
  { clip: 'polygon(28% 0%, 52% 0%, 55% 18%, 30% 14%)',      dx:  -80, dy: -280, tz:  480, rx:  240, ry: -220, dr:  350 },
  { clip: 'polygon(52% 0%, 75% 0%, 78% 13%, 55% 18%)',      dx:   90, dy: -260, tz:  500, rx: -220, ry:  240, dr: -330 },
  { clip: 'polygon(75% 0%, 100% 0%, 100% 17%, 78% 13%)',    dx:  330, dy: -190, tz:  300, rx:  260, ry: -200, dr:  400 },
  // Row 1
  { clip: 'polygon(0% 16%, 30% 14%, 26% 35%, 0% 32%)',      dx: -360, dy: -100, tz:  360, rx:  300, ry: -160, dr: -450 },
  { clip: 'polygon(30% 14%, 55% 18%, 50% 30%, 26% 35%)',    dx: -150, dy: -120, tz:  580, rx: -260, ry:  300, dr:  380 },
  { clip: 'polygon(55% 18%, 78% 13%, 74% 34%, 50% 30%)',    dx:  160, dy: -110, tz:  600, rx:  240, ry: -280, dr: -360 },
  { clip: 'polygon(78% 13%, 100% 17%, 100% 31%, 74% 34%)',  dx:  370, dy:  -90, tz:  380, rx: -280, ry:  200, dr:  440 },
  // Row 2
  { clip: 'polygon(0% 32%, 26% 35%, 32% 50%, 0% 48%)',      dx: -380, dy:  -30, tz:  400, rx: -320, ry:  180, dr: -480 },
  { clip: 'polygon(26% 35%, 50% 30%, 54% 46%, 32% 50%)',    dx: -130, dy:  -50, tz:  650, rx:  280, ry: -320, dr:  420 },
  { clip: 'polygon(50% 30%, 74% 34%, 76% 50%, 54% 46%)',    dx:  140, dy:  -40, tz:  680, rx: -260, ry:  300, dr: -400 },
  { clip: 'polygon(74% 34%, 100% 31%, 100% 48%, 76% 50%)',  dx:  390, dy:  -20, tz:  420, rx:  300, ry: -190, dr:  460 },
  // Row 3 — center, most toward viewer
  { clip: 'polygon(0% 48%, 32% 50%, 28% 65%, 0% 62%)',      dx: -400, dy:   30, tz:  420, rx:  340, ry: -200, dr: -500 },
  { clip: 'polygon(32% 50%, 54% 46%, 52% 60%, 28% 65%)',    dx: -110, dy:   20, tz:  700, rx: -300, ry:  340, dr:  460 },
  { clip: 'polygon(54% 46%, 76% 50%, 78% 64%, 52% 60%)',    dx:  120, dy:   25, tz:  720, rx:  280, ry: -320, dr: -440 },
  { clip: 'polygon(76% 50%, 100% 48%, 100% 62%, 78% 64%)',  dx:  410, dy:   35, tz:  440, rx: -320, ry:  210, dr:  480 },
  // Row 4
  { clip: 'polygon(0% 62%, 28% 65%, 30% 78%, 0% 76%)',      dx: -370, dy:  110, tz:  380, rx: -300, ry:  180, dr: -460 },
  { clip: 'polygon(28% 65%, 52% 60%, 55% 74%, 30% 78%)',    dx: -100, dy:  130, tz:  620, rx:  260, ry: -290, dr:  420 },
  { clip: 'polygon(52% 60%, 78% 64%, 80% 77%, 55% 74%)',    dx:  110, dy:  120, tz:  640, rx: -240, ry:  270, dr: -400 },
  { clip: 'polygon(78% 64%, 100% 62%, 100% 76%, 80% 77%)',  dx:  380, dy:  115, tz:  400, rx:  280, ry: -180, dr:  450 },
  // Row 5
  { clip: 'polygon(0% 76%, 30% 78%, 26% 90%, 0% 88%)',      dx: -340, dy:  190, tz:  320, rx:  260, ry: -160, dr: -420 },
  { clip: 'polygon(30% 78%, 55% 74%, 52% 87%, 26% 90%)',    dx:  -90, dy:  200, tz:  540, rx: -240, ry:  260, dr:  380 },
  { clip: 'polygon(55% 74%, 80% 77%, 76% 91%, 52% 87%)',    dx:   95, dy:  195, tz:  560, rx:  220, ry: -240, dr: -360 },
  { clip: 'polygon(80% 77%, 100% 76%, 100% 88%, 76% 91%)',  dx:  350, dy:  185, tz:  340, rx: -240, ry:  170, dr:  400 },
  // Row 6 — bottom
  { clip: 'polygon(0% 88%, 26% 90%, 28% 100%, 0% 100%)',    dx: -290, dy:  250, tz:  260, rx: -220, ry:  150, dr: -380 },
  { clip: 'polygon(26% 90%, 52% 87%, 52% 100%, 28% 100%)',  dx:  -70, dy:  270, tz:  480, rx:  200, ry: -220, dr:  340 },
  { clip: 'polygon(52% 87%, 76% 91%, 75% 100%, 52% 100%)',  dx:   80, dy:  265, tz:  500, rx: -190, ry:  210, dr: -320 },
  { clip: 'polygon(76% 91%, 100% 88%, 100% 100%, 75% 100%)',dx:  295, dy:  245, tz:  280, rx:  210, ry: -160, dr:  360 },
]

function App() {
  const [page, setPage] = useState<Page>('home')
  const [shopClicked, setShopClicked] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [selectedSize, setSelectedSize] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    window.history.replaceState({ page: 'home' }, '')
    const handlePopState = (e: PopStateEvent) => {
      const state = e.state
      if (!state?.page) { setPage('home'); window.scrollTo(0, 0); return }
      setPage(state.page)
      if (state.filter) setActiveFilter(state.filter)
      if (state.page === 'product' && state.productId) {
        const p = products.find(prod => prod.id === state.productId)
        if (p) { setSelectedProduct(p); setSelectedSize('') }
      }
      window.scrollTo(0, 0)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)
  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0)

  const filteredProducts = activeFilter === 'All'
    ? products
    : products.filter(p => p.category === activeFilter)

  function navigate(p: Page, filter?: string) {
    setPage(p)
    if (p === 'home') setShopClicked(false)
    if (filter) setActiveFilter(filter)
    setMenuOpen(false)
    window.scrollTo(0, 0)
    window.history.pushState({ page: p, filter: filter ?? activeFilter }, '')
  }

  function viewProduct(product: Product) {
    setSelectedProduct(product)
    setSelectedSize('')
    setPage('product')
    window.scrollTo(0, 0)
    window.history.pushState({ page: 'product', productId: product.id }, '')
  }

  function addToCart() {
    if (!selectedProduct || !selectedSize) return
    setCart(prev => {
      const existing = prev.find(
        item => item.product.id === selectedProduct.id && item.size === selectedSize
      )
      if (existing) {
        return prev.map(item =>
          item.product.id === selectedProduct.id && item.size === selectedSize
            ? { ...item, qty: item.qty + 1 }
            : item
        )
      }
      return [...prev, { product: selectedProduct, size: selectedSize, qty: 1 }]
    })
    setCartOpen(true)
  }

  function removeFromCart(productId: string, size: string) {
    setCart(prev => prev.filter(item => !(item.product.id === productId && item.size === size)))
  }

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className={`header ${menuOpen ? 'expanded' : ''}`}>
        <div className="brand" onClick={() => navigate('home')} role="button" tabIndex={0}>
          <img src="/images/mim2.png" alt="Method In Madness" className="brand-logo" />
        </div>

        <button
          className={`hamburger ${menuOpen ? 'active' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <span /><span /><span />
        </button>

        <nav className={`nav ${menuOpen ? 'open' : ''}`}>
          <a onClick={() => navigate('shop')}>Shop</a>
          <a onClick={() => navigate('about')}>About</a>
          <a onClick={() => navigate('contact')}>Contact</a>
          <button className="cart-btn" onClick={() => setCartOpen(true)} aria-label="Cart">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 01-8 0" />
            </svg>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        </nav>
      </header>

      {/* ── Home ── */}
      {page === 'home' && (
        <main className="hero">
          <video
            className="hero-video"
            autoPlay
            muted
            playsInline
            src="/images/A38DE232-1A05-4750-A74C-146338B38ADC.MP4"
            onLoadedMetadata={(e) => { e.currentTarget.playbackRate = 0.30 }}
            onTimeUpdate={(e) => {
              const v = e.currentTarget
              if (v.duration && v.currentTime >= v.duration - 2) {
                v.currentTime = 0
              }
            }}
          />
          <div className="hero-overlay" />
          <div className="shop-container">
            <div
              className={`glass-break ${shopClicked ? 'smashed' : ''}`}
              onClick={() => !shopClicked && setShopClicked(true)}
            >
              <div className={`glass-flash ${shopClicked ? 'active' : ''}`} />
              {SHARDS.map((s, i) => (
                <div
                  key={i}
                  className="shard"
                  style={{
                    '--dx': `${s.dx}px`,
                    '--dy': `${s.dy}px`,
                    '--tz': `${s.tz}px`,
                    '--rx': `${s.rx}deg`,
                    '--ry': `${s.ry}deg`,
                    '--dr': `${s.dr}deg`,
                    '--i': i,
                    clipPath: s.clip,
                  } as React.CSSProperties}
                >
                  <img src="/images/mim2.png" alt="" className="shard-img" />
                </div>
              ))}
              <button
                className="shop-break-btn"
                onClick={(e) => { e.stopPropagation(); navigate('shop') }}
              >
                Shop
              </button>
            </div>
          </div>
        </main>
      )}

      {/* ── Shop ── */}
      {page === 'shop' && (
        <main className="page shop-page">
          <h1 className="page-title">Shop</h1>
          <div className="filter-bar">
            {filterCategories.map(cat => (
              <button
                key={cat}
                className={`filter-btn ${activeFilter === cat ? 'active' : ''}`}
                onClick={() => setActiveFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="product-grid">
            {filteredProducts.map((product, i) => (
              <div
                key={product.id}
                className={`product-card ${i % 2 === 0 ? 'nudge-left' : 'nudge-right'}`}
                onClick={() => viewProduct(product)}
                style={{
                  '--i': i,
                  '--nudge': `${product.nudge}px`,
                  '--card-width': `${product.width}%`,
                } as React.CSSProperties}
              >
                <div className={`product-image img-${product.imgHeight}`}>
                  <img src={product.image} alt={product.name} className="product-img" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; (e.target as HTMLImageElement).parentElement!.style.backgroundColor = product.color }} />
                  <span className="product-image-label">{product.category}</span>
                </div>
                <div className="product-info">
                  <span className="product-name">{product.name}</span>
                  <span className="product-price">${product.price}</span>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ── Product Detail ── */}
      {page === 'product' && selectedProduct && (
        <main className="page product-detail">
          <button className="back-btn" onClick={() => navigate('shop')}>
            &larr; Back to Shop
          </button>
          <div className="product-detail-layout">
            <div className="product-detail-image">
              <img src={selectedProduct.image} alt={selectedProduct.name} className="product-img detail-img" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; (e.target as HTMLImageElement).parentElement!.style.backgroundColor = selectedProduct.color }} />
            </div>
            <div className="product-detail-info">
              <h1 className="product-detail-name">{selectedProduct.name}</h1>
              <p className="product-detail-price">${selectedProduct.price}</p>
              <p className="product-detail-desc">{selectedProduct.description}</p>
              <div className="size-selector">
                <span className="size-label">Size</span>
                <div className="size-options">
                  {selectedProduct.sizes.map(size => (
                    <button
                      key={size}
                      className={`size-btn ${selectedSize === size ? 'active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              <button
                className="add-to-cart-btn"
                onClick={addToCart}
                disabled={!selectedSize}
              >
                {selectedSize ? 'Add to Cart' : 'Select a Size'}
              </button>
            </div>
          </div>
        </main>
      )}

      {/* ── About ── */}
      {page === 'about' && (
        <main className="page about-page">
          <h1 className="page-title">About</h1>
          <div className="about-content">
            <p>
              Method In Madness was born from a simple belief: pants should be more than
              an afterthought. We obsess over every stitch, every fabric choice, every
              silhouette — because what you wear from the waist down defines how you move
              through the world.
            </p>
            <p>
              Founded in 2026, we work with small-batch manufacturers who share our
              commitment to quality over quantity. Each piece is designed to last, to age
              beautifully, and to become a part of your story.
            </p>
            <p>
              No trends. No shortcuts. Just pants, done right.
            </p>
          </div>
        </main>
      )}

      {/* ── Contact ── */}
      {page === 'contact' && (
        <main className="page contact-page">
          <h1 className="page-title">Contact</h1>
          <div className="contact-content">
            <p>We'd love to hear from you.</p>
            <div className="contact-details">
              <div className="contact-item">
                <span className="contact-label">Email</span>
                <span>hello@methodinmadness.com</span>
              </div>
              <div className="contact-item">
                <span className="contact-label">Instagram</span>
                <span>@methodinmadness</span>
              </div>
              <div className="contact-item">
                <span className="contact-label">Based in</span>
                <span>Los Angeles, CA</span>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ── Footer ── */}
      <footer className="footer">
        <div className="footer-links">
          <a onClick={() => navigate('shop')}>Shop</a>
          <a onClick={() => navigate('about')}>About</a>
          <a onClick={() => navigate('contact')}>Contact</a>
        </div>
        <span className="footer-copy">&copy; 2026 Method In Madness</span>
      </footer>

      {/* ── Cart Sidebar ── */}
      <div className={`cart-overlay ${cartOpen ? 'visible' : ''}`} onClick={() => setCartOpen(false)} />
      <aside className={`cart-sidebar ${cartOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>Cart</h2>
          <button className="cart-close" onClick={() => setCartOpen(false)}>&times;</button>
        </div>
        {cart.length === 0 ? (
          <p className="cart-empty">Your cart is empty.</p>
        ) : (
          <>
            <div className="cart-items">
              {cart.map(item => (
                <div key={`${item.product.id}-${item.size}`} className="cart-item">
                  <div className="cart-item-swatch" style={{ backgroundColor: item.product.color }} />
                  <div className="cart-item-details">
                    <span className="cart-item-name">{item.product.name}</span>
                    <span className="cart-item-meta">Size {item.size} &middot; Qty {item.qty}</span>
                    <span className="cart-item-price">${item.product.price * item.qty}</span>
                  </div>
                  <button
                    className="cart-item-remove"
                    onClick={() => removeFromCart(item.product.id, item.size)}
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
            <div className="cart-footer">
              <div className="cart-total">
                <span>Total</span>
                <span>${cartTotal}</span>
              </div>
              <button className="checkout-btn" disabled>Checkout Coming Soon</button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

export default App
