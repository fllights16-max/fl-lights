import { Portal } from '../components/Atmosphere'
import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Play,
  Pause,
  MoveRight,
  ExternalLink,
  Ruler,
  FileBox,
  BadgeIndianRupee,
  Star,
  MapPin,
} from 'lucide-react'
import { asset, image, film, categories, GOOGLE_REVIEWS_URL } from '../config/siteConfig'
import { useStudio } from '../context'
import { Card, Fixture, Film, Lines } from '../components/Pieces'
const num = (i) => String(i + 1).padStart(2, '0')
function Hero() {
  const {
      site: { hero },
      products,
    } = useStudio(),
    [i, set] = useState(0),
    reduced = useReducedMotion(),
    [pause, stop] = useState(reduced),
    [hold, hover] = useState(false),
    touch = useRef()
  const s = hero[i],
    p = products.find((x) => x.id === s.id)
  const step = (d) => set((x) => (x + d + hero.length) % hero.length)
  useEffect(() => {
    if (pause || hold) return
    const timer = setInterval(() => {
      if (!document.hidden && !document.querySelector('dialog[open]')) step(1)
    }, 5500)
    return () => clearInterval(timer)
  }, [i, pause, hold])
  return (
    <section
      className="hero"
      data-scene={i}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        let dx = touch.current - e.changedTouches[0].clientX
        if (Math.abs(dx) > 70) step(Math.sign(dx))
      }}
    >
      <svg className="arcs" viewBox="0 0 900 900" aria-hidden="true">
        <ellipse cx="460" cy="450" rx="245" ry="340" transform="rotate(-48 460 450)" />
        <ellipse cx="460" cy="450" rx="256" ry="350" transform="rotate(-46 460 450)" />
        <ellipse cx="460" cy="450" rx="267" ry="360" transform="rotate(-44 460 450)" />
        <ellipse cx="460" cy="450" rx="278" ry="370" transform="rotate(-42 460 450)" />
        <ellipse cx="460" cy="450" rx="289" ry="380" transform="rotate(-40 460 450)" />
        <ellipse cx="460" cy="450" rx="300" ry="390" transform="rotate(-38 460 450)" />
        <ellipse cx="460" cy="450" rx="311" ry="400" transform="rotate(-36 460 450)" />
        <ellipse cx="460" cy="450" rx="322" ry="410" transform="rotate(-34 460 450)" />
        <ellipse cx="460" cy="450" rx="333" ry="420" transform="rotate(-32 460 450)" />
        <ellipse cx="460" cy="450" rx="344" ry="430" transform="rotate(-30 460 450)" />
        <ellipse cx="460" cy="450" rx="355" ry="440" transform="rotate(-28 460 450)" />
        <ellipse cx="460" cy="450" rx="366" ry="450" transform="rotate(-26 460 450)" />
        <ellipse cx="460" cy="450" rx="377" ry="460" transform="rotate(-24 460 450)" />
        <ellipse cx="460" cy="450" rx="388" ry="470" transform="rotate(-22 460 450)" />
        <ellipse cx="460" cy="450" rx="399" ry="480" transform="rotate(-20 460 450)" />
        <ellipse cx="460" cy="450" rx="410" ry="490" transform="rotate(-18 460 450)" />
        <ellipse cx="460" cy="450" rx="421" ry="500" transform="rotate(-16 460 450)" />
        <ellipse cx="460" cy="450" rx="432" ry="510" transform="rotate(-14 460 450)" />
        <ellipse cx="460" cy="450" rx="443" ry="520" transform="rotate(-12 460 450)" />
        <ellipse cx="460" cy="450" rx="454" ry="530" transform="rotate(-10 460 450)" />
      </svg>
      <Link
        className="heroArt"
        onMouseEnter={() => hover(true)}
        onMouseLeave={() => hover(false)}
        to={'/product/' + p.id}
        aria-label={'View ' + p.name}
      >
        {hero.map((h, j) => (
          <motion.img
            key={h.id}
            alt=""
            initial={false}
            animate={{ opacity: i === j ? 1 : 0, scale: i === j ? 1 : 1.09 }}
            transition={{ opacity: { duration: 1 }, scale: { duration: 1.5 } }}
            src={asset(products.find((x) => x.id === h.id).images[0])}
          />
        ))}
      </Link>
      <div className="heroText">
        <small className="eyebrow">FL Lights · Decorative Series</small>
        <h1 key={i}>
          <Lines lines={[s.title, <em>Lighting</em>]} />
        </h1>
        <motion.p key={s.copy} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {s.copy}
        </motion.p>
        <Link
          className="pill light"
          onFocus={() => hover(true)}
          onBlur={() => hover(false)}
          onMouseEnter={() => hover(true)}
          onMouseLeave={() => hover(false)}
          onClick={() => hover(false)}
          to={'/shop?category=' + p.category}
        >
          {s.cta} <MoveRight />
        </Link>
      </div>
      <div className="pager">
        <button aria-label="Previous collection" onClick={() => step(-1)}>
          <ArrowLeft />
        </button>
        <button aria-label="Next collection" onClick={() => step(1)}>
          <ArrowRight />
        </button>
        <span>{num(i)}</span>
        <div className="track">
          <i style={{ transform: 'translateX(' + i * 100 + '%)' }} />
        </div>
        03
        <button
          className="pause"
          aria-label={pause ? 'Play slideshow' : 'Pause slideshow'}
          onClick={() => stop(!pause)}
        >
          {pause ? <Play /> : <Pause />}
        </button>
      </div>
      <Link className="heroTag" to={'/product/' + p.id}>
        <span>
          {p.sku}
          <small>View Product</small>
        </span>
        <ArrowUpRight />
      </Link>
    </section>
  )
}
function Categories() {
  const { products } = useStudio()
  return (
    <section className="wrap section categories">
      <div className="heading">
        <h2>
          Explore By <em>Category</em>
        </h2>
        <Link className="under" to="/shop">
          Shop All Lighting <ArrowUpRight />
        </Link>
      </div>
      <div className="arches">
        {categories.map((c) => (
          <Link key={c} to={'/shop?category=' + c}>
            <div>
              <Fixture p={products.find((p) => p.category === c)} />
            </div>
            <h3>
              {{
                Wall: 'Wall Lights',
                Floor: 'Floor Lamps',
                Table: 'Table Lamps',
                Ceiling: 'Ceiling Lights',
              }[c] || c}
              <ArrowUpRight />
            </h3>
          </Link>
        ))}
      </div>
    </section>
  )
}
export function Studio({ full = false }) {
  const { open } = useStudio(),
    ref = useRef(),
    [step, set] = useState(0)
  const steps = [
    ['Sketch & Vision', 'Bring a reference image or floor plan. We start with the shape and placement.'],
    ['Engineering & Finishes', 'Define the width, drop, finish and light colour for your room.'],
    ['Bespoke Creation', 'Review the final details with our team before fabrication.'],
  ]
  return (
    <section className="studio split">
      <div>
        <Film
          src={film(155)}
          label="From sketch to fixture"
          poster={image('workshop.jpg')}
          videoRef={ref}
          onTimeUpdate={(e) => {
            const v = e.target
            if (v.duration) set(Math.min(2, Math.floor((v.currentTime / v.duration) * 3)))
          }}
        />
      </div>
      <div>
        <small className="eyebrow">Customisation</small>
        <h2>
          Designed For <em>Your Space</em>
        </h2>
        {steps.map(([title, copy], i) => (
          <button
            key={title}
            aria-pressed={step === i}
            className="stage"
            onClick={() => {
              const v = ref.current
              set(i)
              if (v.duration) v.currentTime = (v.duration * i) / 3 + 0.01
              v.play().catch(() => {})
            }}
          >
            <span>{num(i)}</span>
            {title}
          </button>
        ))}
        <p>{steps[step][1]}</p>
        <button className="pill light" onClick={() => open({ kind: 'Design Brief' })}>
          Build Your Brief <ArrowUpRight />
        </button>
        {!full && (
          <Link className="under ml-5" to="/customisation">
            Explore
          </Link>
        )}
      </div>
    </section>
  )
}
export function Trade({ full = false }) {
  const { open } = useStudio()
  return (
    <section className="wrap section trade split">
      <div>
        <small className="eyebrow">Trade Programme</small>
        <h2>
          For Architects & <em>Interior Designers</em>
        </h2>
        {[
          [Ruler, 'Custom Sizing'],
          [FileBox, 'IES / CAD Support'],
          [BadgeIndianRupee, 'Dedicated Project Pricing'],
        ].map(([Icon, name]) => (
          <div className="tradeRow" key={name}>
            <Icon />
            {name}
          </div>
        ))}
        <button className="pill mt-6" onClick={() => open({ kind: 'Trade Inquiry' })}>
          Trade Inquiry <ArrowUpRight />
        </button>
      </div>
      {full ? (
        <Film
          label="Architectural lighting"
          poster={image('architecture.jpg')}
          src={film('architecture')}
        />
      ) : (
        <Link to="/architects">
          <img loading="lazy" alt="Architectural lighting" src={image('154.png')} />
        </Link>
      )}
    </section>
  )
}
export function Catalogues() {
  const { site } = useStudio(),
    [busy, set] = useState('')
  return (
    <section id="catalogues" className="wrap section">
      <h2>
        Lighting <em>Catalogues</em>
      </h2>
      <div className="trio">
        {site.catalogues.map((c) => (
          <a
            className="book"
            key={c.title}
            href={c.url}
            target="_blank"
            rel="noopener"
            onClick={() => {
              set(c.title)
              setTimeout(() => set(''), 1600)
            }}
          >
            <img loading="lazy" alt="" src={asset(c.image)} />
            <div>
              <small>{busy === c.title ? 'Opening…' : 'View Catalogue'}</small>
              <h3>{c.title}</h3>
              <ExternalLink />
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
function Reviews() {
  const {
      site: { reviews },
    } = useStudio(),
    [i, set] = useState(0),
    [paused, stop] = useState(useReducedMotion()),
    [hold, hover] = useState(false)
  const advance = (d) => set((x) => (x + d + reviews.length) % reviews.length)
  useEffect(() => {
    if (paused || hold) return
    const id = setInterval(() => advance(1), 5500)
    return () => clearInterval(id)
  }, [paused, hold])
  return (
    <section className="reviews section">
      <div className="wrap">
        <div className="heading">
          <h2>
            Google <em>Reviews</em>
          </h2>
          <div className="flex items-center gap-4">
            <button aria-label="Previous review" onClick={() => advance(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label={paused ? 'Play reviews' : 'Pause reviews'} onClick={() => stop(!paused)}>
              {paused ? <Play /> : <Pause />}
            </button>
            <button aria-label="Next review" onClick={() => advance(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
        <div className="trio" onMouseEnter={() => hover(true)} onMouseLeave={() => hover(false)}>
          {[0, 1, 2]
            .map((n) => reviews[(i + n) % reviews.length])
            .map((r) => (
              <motion.figure
                layout="position"
                key={r.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="flex gap-1">
                  {Array.from({ length: r.rating }, (_, k) => (
                    <Star size={14} fill="currentColor" key={k} />
                  ))}
                </div>
                {r.text ? (
                  <blockquote>“{r.text}”</blockquote>
                ) : (
                  <blockquote>{r.rating} out of 5 on Google</blockquote>
                )}
                <figcaption>
                  {r.name} · {r.date}
                </figcaption>
              </motion.figure>
            ))}
        </div>
        <a className="under mt-8" href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener">
          View On Google <ArrowUpRight />
        </a>
      </div>
    </section>
  )
}
function ShowroomFilms({ films }) {
  const [clip, choose] = useState(0)
  return (
    <figure className="showroomFilms">
      <Film
        key={clip}
        src={asset(films[clip])}
        label={'Inside FL Lights · Showroom film ' + (clip + 1)}
      />
      <figcaption>
        <span>Inside FL Lights</span>
        <div>
          {films.map((file, i) => (
            <button
              key={file}
              aria-label={'Showroom film ' + (i + 1)}
              aria-pressed={i === clip}
              onClick={() => choose(i)}
            >
              {num(i)}
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  )
}
export function Stores({ full = false }) {
  const { site, open } = useStudio(),
    [city, set] = useState('Mumbai')
  return (
    <section className="wrap section" id="stores">
      <div className="heading">
        <h2>
          Visit Our <em>Showrooms</em>
        </h2>
        <div className="chips">
          {['Mumbai', 'Surat'].map((x) => (
            <button key={x} aria-pressed={city === x} onClick={() => set(x)}>
              {x}
            </button>
          ))}
        </div>
      </div>
      {full && (
        <div className="flex gap-6 flex-wrap mb-6">
          <a href={'tel:+' + site.whatsapp}>{site.phone}</a>
          <a href={'mailto:' + site.email}>{site.email}</a>
        </div>
      )}
      <div className="stores">
        <ShowroomFilms films={site.showroomFilms} />
        {site.stores
          .filter((s) => s.city === city)
          .map((s) => (
            <article key={s.address}>
              <div className="storeImage">
                {s.photo ? (
                  <img alt={s.name} src={asset(s.photo)} />
                ) : (
                  <img loading="lazy" alt="" src={image('201.webp')} />
                )}
                <small>
                  <MapPin size={15} />
                  {city}
                </small>
              </div>
              <div>
                <h3>{s.name}</h3>
                <p>{s.address}</p>
                <p>{s.hours || 'Please call to confirm visiting hours.'}</p>
                <div className="flex flex-wrap gap-5 items-center">
                  <a className="under" target="_blank" rel="noopener" href={s.directions}>
                    Get Directions <ArrowUpRight />
                  </a>
                  <button
                    className="pill"
                    onClick={() => open({ kind: 'Book A Showroom Visit', store: s })}
                  >
                    Book A Showroom Visit
                  </button>
                </div>
              </div>
              <iframe loading="lazy" src={s.map} title={s.name + ' map'} />
            </article>
          ))}
      </div>
    </section>
  )
}
export default function Home() {
  const { products, site } = useStudio()
  return (
    <>
      <Hero />
      <Link className="luxCue" to="/gleamlux">
        <span>Looking for Bespoke Statement Chandeliers?</span>
        <strong>
          Explore Gleamlux — Our Luxury Range <ArrowRight size={17} />
        </strong>
      </Link>
      <Categories />
      <Studio />
      <section className="wrap section">
        <div className="heading">
          <h2>
            Featured <em>Designs</em>
          </h2>
          <Link className="under" to="/shop">
            View All <ArrowUpRight />
          </Link>
        </div>
        <div className="cards">
          {site.featured
            .map((id) => products.find((p) => p.id === id))
            .filter(Boolean)
            .map((p) => (
              <Card p={p} key={p.id} />
            ))}
        </div>
      </section>
      <Portal />
      <Trade />
      <Catalogues />
      <Reviews />
      <Stores />
    </>
  )
}
