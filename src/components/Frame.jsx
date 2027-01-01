import { FooterLogo, GleamluxLogo } from './Brand'
import { preview } from '../previews'
import { SocialLinks } from './Social'
import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, Search, Heart, Columns2, ChevronDown, Menu, Sparkles } from 'lucide-react'
import { useStudio } from '../context'
import { image, categories } from '../config/siteConfig'
function House({ compact = false, mobile = false }) {
  return (
    <div className={compact ? 'house compactLux' : 'house'}>
      <Link className="luxlink" to="/gleamlux">
        <GleamluxLogo />
        <small>LUXURY COLLECTION</small>
      </Link>
      {!mobile && (
        <Link className="housePeek" to="/gleamlux">
          <img src={preview('assets/images/22.jpg')} alt="Cascade chandelier" />
          <span>
            Bespoke Luxury Chandeliers &amp; Statement Pieces by FL Lights
            <small>Enter Luxury Atelier →</small>
          </span>
        </Link>
      )}
    </div>
  )
}
export function Links({ mobile = false }) {
  const { products } = useStudio()
  const [menu, show] = useState(false)
  const ref = useRef()
  useEffect(() => {
    function close(e) {
      if (!ref.current?.contains(e.target) || e.key === 'Escape') show(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [])
  const [activeCategory, select] = useState(categories[0])
  const picks = categories.map((c) => products.find((p) => p.category === c)).filter(Boolean)
  const chosen = picks.find((p) => p.category === activeCategory) || picks[0]
  return (
    <nav className={mobile ? 'mobileNav' : 'nav'}>
      <div
        ref={ref}
        className="shopNav"
        onMouseEnter={() => !mobile && matchMedia('(hover:hover)').matches && show(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) show(false)
        }}
        onMouseLeave={() => show(false)}
        onClick={(e) => {
          if (e.target.closest('a')) show(false)
        }}
      >
        <Link to="/shop">Shop Lighting</Link>
        {!mobile && (
          <button aria-expanded={menu} aria-label="Lighting categories" onClick={() => show(!menu)}>
            <ChevronDown size={14} />
          </button>
        )}
        {(menu || mobile) && (
          <div className="mega">
            <div className="menuList">
              {picks.map(({ category: c }) => (
                <Link
                  key={c}
                  to={'/shop?category=' + c}
                  onMouseEnter={() => select(c)}
                  onFocus={() => select(c)}
                  data-active={activeCategory === c}
                >
                  {{
                    Wall: 'Wall Lights',
                    Floor: 'Floor Lamps',
                    Table: 'Table Lamps',
                    Ceiling: 'Ceiling Lights',
                  }[c] || c}
                  {!mobile && <ArrowUpRight size={17} />}
                </Link>
              ))}
            </div>
            {!mobile && chosen && (
              <Link className="menuPreview" to={'/product/' + chosen.id}>
                <div>
                  {picks.map((p) => (
                    <img
                      key={p.id}
                      alt=""
                      src={preview(p.images[0])}
                      data-category={p.category}
                      aria-hidden={chosen.id !== p.id}
                      onLoad={(e) => e.currentTarget.classList.add('loaded')}
                    />
                  ))}
                </div>
                <span>
                  {chosen.name} <ArrowUpRight size={16} />
                </span>
              </Link>
            )}
          </div>
        )}
      </div>
      <Link to="/customisation">Customisation</Link>
      <Link to="/architects">Architects & Designers</Link>
      <Link to="/about">About</Link>
      <House mobile={mobile} />
      {mobile && <Link to="/contact">Contact Us</Link>}
    </nav>
  )
}
export function Header() {
  const { open, saved, compare, site } = useStudio()
  const line = useRef(null)
  useEffect(() => {
    if (CSS.supports('animation-timeline: scroll()')) return
    const update = () => {
      const range = document.documentElement.scrollHeight - innerHeight
      line.current.style.transform = 'scaleX(' + (range > 0 ? scrollY / range : 0) + ')'
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <>
      <div ref={line} aria-hidden="true" className="scrollLine" />
      <div className="ribbon">
        <a href={'tel:+' + site.whatsapp}>{site.phone}</a>
        <SocialLinks compact />
        <Link to="/#stores">
          3 Showrooms <span>Mumbai & Surat</span> ↗
        </Link>
      </div>
      <header className="top">
        <Link to="/" className="brand">
          <img src={image('0.png')} alt="FL Lights" />
        </Link>
        <Links />
        <House compact />
        <div className="utilities">
          {[
            [Search, 'Search'],
            [Heart, 'Project Selection / Moodboard', saved.length],
            [Columns2, 'Compare', compare.length],
            [Menu, 'Menu'],
          ].map(([Icon, kind, count]) => (
            <button key={kind} aria-label={kind} title={kind} onClick={() => open({ kind })}>
              <Icon size={21} />
              {!!count && <sup>{count}</sup>}
            </button>
          ))}
        </div>
        <Link to="/contact" className="pill contact">
          Contact Us <ArrowUpRight size={16} />
        </Link>
      </header>
    </>
  )
}
export function Float() {
  const { open, wa, ask, all } = useStudio(),
    loc = useLocation()
  const item = all.find((p) => loc.pathname === '/product/' + p.id)
  const stack = useRef()
  useEffect(() => {
    const footer = document.querySelector('footer')
    let frame
    const targets = () =>
      document.querySelectorAll(
        (loc.pathname === '/gleamlux'
          ? ''
          : 'main .network,main .socialTiles,main .product,main .arches,main .book,main .compareLine,main .shopTools,main summary,main .galleryFilm,') +
          'main button,main .pill, main .under,main .actions,main .details p,main .sku,main .heroTag,main select, main iframe,main video,main .quickLabel,main .lightControl,main .portalEnter,main .luxCue,main .craftRows,main .book svg,main .chips,main figcaption',
      )
    // Limit synchronous layout reads to nearby controls, including newly filtered cards.
    const nearby = new Set()
    const observer =
      loc.pathname === '/gleamlux'
        ? null
        : new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) nearby.add(entry.target)
                else nearby.delete(entry.target)
              }
              watch()
            },
            { rootMargin: '100px 0px 180px -85%' },
          )
    const tracked = new Set()
    function syncTargets() {
      for (const el of tracked) {
        if (!el.isConnected) {
          observer.unobserve(el)
          tracked.delete(el)
          nearby.delete(el)
        }
      }
      for (const el of targets()) {
        if (!tracked.has(el)) {
          tracked.add(el)
          observer.observe(el)
        }
      }
      watch()
    }
    const changes = observer && new MutationObserver(syncTargets)
    if (changes) {
      syncTargets()
      changes.observe(document.querySelector('main'), { childList: true, subtree: true })
    }
    function measure() {
      const rail = stack.current
      const margin = parseFloat(getComputedStyle(rail).bottom)
      const x = rail.getBoundingClientRect().left - 5
      const height = rail.offsetHeight
      const bottom = innerHeight - margin
      let y = Math.min(bottom, footer.getBoundingClientRect().top - margin)
      // At narrow widths the page gutter cannot hold the full stack.
      if (innerWidth < 1100 || loc.pathname !== '/gleamlux') {
        const blocks = Array.from(observer ? nearby : targets())
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.right > x && r.top < y + 6 && r.bottom > 70)
          .sort((a, b) => b.top - a.top)
        for (const r of blocks) if (r.bottom >= y - height - 6 && r.top <= y + 6) y = r.top - 9
      }
      const visibility = y < height + 85 ? 'hidden' : 'visible'
      const transform = 'translateY(-' + Math.max(0, bottom - y) + 'px)'
      if (rail.style.visibility !== visibility) rail.style.visibility = visibility
      if (rail.style.transform !== transform) rail.style.transform = transform
    }
    function watch() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    const ro = new ResizeObserver(watch)
    ro.observe(document.body)
    window.addEventListener('scroll', watch)
    window.addEventListener('resize', watch)
    return () => {
      changes?.disconnect()
      observer?.disconnect()
      ro.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', watch)
      window.removeEventListener('resize', watch)
    }
  }, [loc])
  return (
    <div ref={stack} className="floatStack">
      <button title="Ask Lumi" aria-label="Ask Lumi" onClick={() => open({ kind: 'Ask Lumi' })}>
        <Sparkles size={19} />
        <span>Ask Lumi</span>
      </button>
      <a
        aria-label="WhatsApp"
        target="_blank"
        rel="noopener noreferrer"
        href={
          item
            ? ask(item)
            : wa(
                loc.pathname === '/gleamlux'
                  ? 'I would like a private Gleamlux consultation.'
                  : undefined,
              )
        }
      >
        <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M12 1a10.8 10.8 0 0 0-9.35 16.2L1 23l6-1.55A10.8 10.8 0 1 0 12 1Zm0 2a8.8 8.8 0 1 1-4.65 16.27l-3.5.93.95-3.4A8.8 8.8 0 0 1 12 3Z"
          />
          <path d="M7.4 6.7c.4-.4 1.5-.4 1.7.1l1 2.4c.2.5-.6 1.3-1 1.8.8 1.6 2 2.7 3.9 3.5l1.3-1.5c.3-.3 2.9.9 3.1 1.3.5 1.8-1.5 3.3-3.3 3-3.6-.7-7.8-4.5-8-8 0-1 .6-2 1.3-2.6Z" />
        </svg>
      </a>
    </div>
  )
}
export function Footer() {
  const { site } = useStudio()
  if (useLocation().pathname !== '/gleamlux')
    return (
      <footer className="houseFooter">
        <div>
          <FooterLogo />
          <p>Mumbai &amp; Surat · Since 2005</p>
          <a href={'tel:+' + site.whatsapp}>{site.phone}</a>
          <a href={'mailto:' + site.email}>{site.email}</a>
        </div>
        <div>
          <small>Collections</small>
          <Link to="/shop">Shop Lighting</Link>
          <Link to="/gleamlux">Gleamlux Luxury Collection</Link>
          <Link to="/#catalogues">Lighting Catalogues</Link>
        </div>
        <div>
          <small>Studio</small>
          <Link to="/customisation">Customisation</Link>
          <Link to="/architects">Architects &amp; Designers</Link>
          <Link to="/about">About FL Lights</Link>
          <Link to="/contact">Contact Us</Link>
        </div>
        <div>
          <small>Showrooms</small>
          {['Mumbai', 'Surat'].map((city) => (
            <Link key={city} to={'/contact?city=' + city}>
              {city} ↗
            </Link>
          ))}
        </div>
        <SocialLinks />
        <div className="legal">
          <span>© {new Date().getFullYear()} FL Lights</span>
          <Link to="/faq">FAQs</Link>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>
        </div>
      </footer>
    )
  return (
    <footer>
      <div>
        <FooterLogo />
        <p>Mumbai & Surat · Since 2005</p>
      </div>
      <div>
        <Link to="/shop">Shop Lighting</Link>
        <Link to="/gleamlux">Gleamlux</Link>
        <Link to="/#catalogues">Catalogues</Link>
        <Link to="/about">About</Link>
      </div>
      <div>
        <Link to="/contact">Showrooms</Link>
        <a href={'tel:+' + site.whatsapp}>{site.phone}</a>
        <a href={'mailto:' + site.email}>{site.email}</a>
      </div>
      <div>
        <Link to="/faq">FAQs</Link>
        <Link to="/privacy-policy">Privacy Policy</Link>
        <Link to="/terms-and-conditions">Terms & Conditions</Link>
      </div>
    </footer>
  )
}
