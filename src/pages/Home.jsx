import { preview } from '../previews'
import { SocialLinks, InstagramShowcase } from '../components/Social'
import { ShowroomFilms, Plate, ProjectNotes } from '../components/Editorial'
import './house.css'
import { Portal } from '../components/Atmosphere'
import { useState, useRef, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  motion,
  useReducedMotion,
  useInView,
  useMotionValue,
  useTransform,
  useAnimationFrame,
  animate,
} from 'motion/react'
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
  MessagesSquare,
  Star,
  Phone,
} from 'lucide-react'
import { image, film, ease, categories, GOOGLE_REVIEWS_URL } from '../config/siteConfig'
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
  const heroRef = useRef(null)
  const inView = useInView(heroRef)
  const step = (d) => set((x) => (x + d + hero.length) % hero.length)
  useEffect(() => {
    if (!inView || pause || hold) return
    const timer = setInterval(() => {
      if (!document.hidden && !document.querySelector('dialog[open]')) step(1)
    }, 5500)
    return () => clearInterval(timer)
  }, [i, pause, hold, inView])
  return (
    <section
      ref={heroRef}
      className="hero"
      data-scene={i}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        let dx = touch.current - e.changedTouches[0].clientX
        if (Math.abs(dx) > 70) step(Math.sign(dx))
      }}
    >
      <svg className="arcs" viewBox="0 0 900 900" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <ellipse
            key={i}
            cx="460"
            cy="450"
            rx={280 + i * 20}
            ry={370 + i * 16}
            transform={'rotate(' + (-44 + i * 4) + ' 460 450)'}
          />
        ))}{' '}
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
            initial={reduced ? false : { scale: 1.055, opacity: j === 0 ? 1 : 0 }}
            animate={{ opacity: i === j ? 1 : 0, scale: i === j ? 1 : 1.09 }}
            transition={{
              opacity: { duration: 0.95, ease },
              scale: { duration: i === j ? 7 : 1.3, ease },
            }}
            fetchPriority={j === 0 ? 'high' : 'low'}
            decoding="async"
            src={preview(products.find((x) => x.id === h.id).images[0], 1440)}
          />
        ))}
      </Link>
      <div className="heroText">
        <small className="eyebrow">Mumbai & Surat / Decorative Lighting</small>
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
        {num(hero.length - 1)}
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
          {p.name}
          <small>View Fixture</small>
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
      <small className="eyebrow">01 / The Collection</small>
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
              <Fixture source={preview} p={products.find((p) => p.category === c)} />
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
  const { open, site } = useStudio(),
    ref = useRef(),
    [step, set] = useState(0)
  const steps = [
    [
      'Concept & Architectural Sketch',
      'Share a sketch or room photograph. We use the furniture plan and ceiling height to set the first dimensions.',
    ],
    [
      'Scale, Drop & Finish Engineering',
      'Review the canopy width, double-height suspension and a finish matched to your hardware.',
    ],
    [
      'Handcrafted Fixture & Installation',
      'Confirm the final dimensions, assembly and installation details with our team before fabrication.',
    ],
  ]
  return (
    <>
      <section className="studio split">
        <div>
          <Film
            src={site.customisationFilm}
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
          <small className="eyebrow">{full ? '01' : '03'} / Customisation</small>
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
            Start a Custom Brief <ArrowUpRight />
          </button>
          {!full && (
            <Link className="under ml-5" to="/customisation">
              Explore Customisation
            </Link>
          )}
        </div>
      </section>
      {full && <ProjectNotes />}
    </>
  )
}
export function Trade({ full = false }) {
  const { open } = useStudio()
  return (
    <>
      <section className="wrap section trade split">
        <div>
          <small className="eyebrow">{full ? '01' : '04'} / Trade Programme</small>
          <h2>
            For Architects & <em>Interior Designers</em>
          </h2>
          {[
            [
              Ruler,
              'Custom Sizing & Drops',
              'Coordinate canopy sizes and suspension lengths with your ceiling plan.',
            ],
            [FileBox, 'IES / Spec Support', 'Request available photometric files and product drawings.'],
            [
              MessagesSquare,
              'Dedicated Project Consultations',
              'Review selections and project pricing with our showroom team.',
            ],
          ].map(([Icon, name, copy]) => (
            <div className="tradeRow" key={name}>
              <Icon />
              <span>
                {name}
                <span>{copy}</span>
              </span>
            </div>
          ))}
          <div className="linksRow">
            <button className="pill" onClick={() => open({ kind: 'Trade Inquiry' })}>
              Request Trade Access <ArrowUpRight />
            </button>
            {!full && (
              <Link className="under" to="/architects">
                Trade Services <ArrowUpRight />
              </Link>
            )}
          </div>
        </div>
        {full ? (
          <Film
            label="Architectural lighting"
            poster={image('architecture.jpg')}
            src={film('architecture')}
          />
        ) : (
          <Link to="/architects">
            <Plate file="154.png" alt="Architectural lighting" />
          </Link>
        )}
      </section>
      {full && <ProjectNotes trade />}
    </>
  )
}
export function Catalogues() {
  const { site } = useStudio(),
    [busy, set] = useState('')
  return (
    <section id="catalogues" className="wrap section">
      <small className="eyebrow">05 / Reference Library</small>
      <h2>
        Lighting <em>Catalogues</em>
      </h2>
      <div className="trio">
        {site.catalogues.map((c, i) => (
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
            <img loading="lazy" alt="" decoding="async" src={preview(c.image)} />
            <div>
              <small>
                Edition {num(i)} / {c.subtitle || 'FL Lights'}
              </small>
              <h3>{c.title}</h3>
              <span>{busy === c.title ? 'Opening…' : 'View / Download'}</span>
              <ExternalLink />
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

function ReviewCard({ r, index, count, position, expanded, expand, stop, goTo }) {
  // Re-enter from the right only after the whole card clears the left edge.
  const x = useTransform(
    position,
    (offset) => (((((index - offset + 1) % count) + count) % count) - 1) * 100 + '%',
  )
  return (
    <motion.figure style={{ x }}>
      <div className="flex gap-1">
        {Array.from({ length: r.rating }, (_, k) => (
          <Star size={14} fill="currentColor" key={k} />
        ))}
      </div>
      <blockquote>
        {expanded === r.name || r.text.length <= 88
          ? '“' + r.text + '”'
          : '“' + r.text.slice(0, 88).replace(/\s+\S*$/, '') + '…”'}
      </blockquote>
      <figcaption>
        {r.name} ·{' '}
        {r.city ||
          new Date(r.date).toLocaleDateString('en-IN', {
            month: 'short',
            year: 'numeric',
          })}
        {r.text.length > 88 && (
          <button
            className="readReview"
            aria-expanded={expanded === r.name}
            onClick={() => {
              stop(true)
              if (expanded !== r.name) goTo(index)
              expand(expanded === r.name ? null : r.name)
            }}
          >
            {expanded === r.name ? 'Show Less' : 'Read Full Review'}
          </button>
        )}
      </figcaption>
    </motion.figure>
  )
}
function ReviewClock({ position, count }) {
  useAnimationFrame((_, delta) => {
    if (!position.isAnimating()) position.set((position.get() + Math.min(delta, 60) / 11500) % count)
  })
  return null
}
function Reviews() {
  const { site } = useStudio()
  const reviews = site.reviews.filter((r) => r.text)
  const count = reviews.length
  const [expanded, expand] = useState(null),
    [i, set] = useState(0)
  const reduce = useReducedMotion()
  const [paused, stop] = useState(Boolean(reduce)),
    [hold, hover] = useState(false)
  const position = useMotionValue(0)
  const viewport = useRef(null)
  const visible = useInView(viewport)
  useEffect(
    () =>
      position.on('change', (value) => {
        const current = ((Math.round(value) % count) + count) % count
        if (current !== i) set(current)
      }),
    [position, i, count],
  )

  function goTo(n) {
    const current = position.get()
    const target = n + Math.round((current - n) / count) * count
    animate(position, target, { duration: reduce ? 0 : 0.62, ease })
  }
  function advance(step) {
    expand(null)
    goTo(i + step)
  }
  return (
    <section className="reviews section" aria-label="Google Reviews">
      <div className="wrap">
        <small className="eyebrow">06 / Client Notes</small>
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

        <div
          className="reviewViewport"
          ref={viewport}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') hover(true)
          }}
          onPointerLeave={() => hover(false)}
          onPointerDown={(e) => {
            if (e.pointerType === 'touch') hover(true)
          }}
          onPointerUp={(e) => {
            if (e.pointerType === 'touch') hover(false)
          }}
          onPointerCancel={() => hover(false)}
        >
          {visible && !paused && !hold && count > 1 && <ReviewClock position={position} count={count} />}
          {reviews.map((r, index) => (
            <ReviewCard key={r.name} {...{ r, index, count, position, expanded, expand, stop, goTo }} />
          ))}
        </div>
        <div className="reviewDots" role="group" aria-label="Choose a review">
          {reviews.map((r, n) => (
            <button
              key={r.name}
              aria-label={'Show review ' + (n + 1) + ' of ' + reviews.length}
              aria-pressed={i === n}
              onClick={() => advance(n - i)}
            />
          ))}
        </div>
        <a className="under mt-8" href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener">
          View On Google <ArrowUpRight />
        </a>
      </div>
    </section>
  )
}
export function Stores({ full = false }) {
  const { site, open } = useStudio(),
    [params] = useSearchParams()
  const initial = params.get('city') === 'Surat' ? 'Surat' : 'Mumbai'
  const [city, set] = useState(initial)
  useEffect(() => set(initial), [initial])
  const stores = site.stores.filter((s) => s.city === city)
  return (
    <section className="wrap section visit" id="stores">
      <ShowroomFilms />
      <div>
        <small className="eyebrow">{full ? '01 / Contact FL Lights' : '07 / Mumbai & Surat'}</small>
        <h2>
          Visit Our <em>Showrooms</em>
        </h2>
        {full && (
          <div className="linksRow">
            <a href={'tel:+' + site.whatsapp}>{site.phone}</a>
            <a href={'mailto:' + site.email}>{site.email}</a>
          </div>
        )}
        <div className="tabLine" role="group" aria-label="Showroom city">
          {['Mumbai', 'Surat'].map((x) => (
            <button key={x} aria-pressed={x === city} onClick={() => set(x)}>
              {x}
            </button>
          ))}
        </div>
        {stores.map((s) => (
          <article key={s.address}>
            <h3>{s.name}</h3>
            <p>{s.address}</p>
            <p>{s.hours || 'Call to confirm opening hours.'}</p>
            <div className="linksRow">
              <a className="under" href={s.directions} target="_blank" rel="noopener">
                Get Directions <ArrowUpRight />
              </a>
              <a className="under" href={'tel:+' + site.whatsapp}>
                Call Showroom <Phone />
              </a>
              <button
                className="under"
                onClick={() => open({ kind: 'Book A Showroom Visit', store: s })}
              >
                Book a Private Visit <ArrowUpRight />
              </button>
            </div>
            <details open={full || undefined}>
              <summary>Show Map</summary>
              <iframe title={s.name + ' map'} src={s.map} loading="lazy" />
            </details>
          </article>
        ))}
        <SocialLinks />
      </div>
    </section>
  )
}
function Featured() {
  const { products, site } = useStudio(),
    [filter, choose] = useState('All')
  const list =
    filter === 'All'
      ? site.featured.map((id) => products.find((p) => p.id === id)).filter(Boolean)
      : products.filter((p) =>
          filter === 'Lamps' ? ['Floor', 'Table'].includes(p.category) : p.category === filter,
        )
  return (
    <section className="wrap section featured">
      <small className="eyebrow">02 / The Edit</small>
      <div className="heading">
        <h2>
          Featured <em>Designs</em>
        </h2>
        <Link className="under" to="/shop">
          View All <ArrowUpRight />
        </Link>
      </div>
      <div className="tabLine" role="group" aria-label="Featured designs">
        {['All', 'Chandeliers', 'Pendants', 'Wall', 'Lamps'].map((name) => (
          <button key={name} aria-pressed={filter === name} onClick={() => choose(name)}>
            {name}
          </button>
        ))}
      </div>
      <div className="cards" key={filter}>
        {list.slice(0, 4).map((p) => (
          <Card p={p} key={p.id} />
        ))}
      </div>
    </section>
  )
}
export default function Home() {
  return (
    <>
      <Hero />
      <Link className="luxCue" to="/gleamlux">
        <strong>
          Gleamlux — Luxury Collection <ArrowRight size={17} />
        </strong>
      </Link>
      <Categories />
      <Featured />
      <Portal />
      <Studio />
      <Trade />
      <Catalogues />
      <Reviews />
      <InstagramShowcase />
      <Stores />
    </>
  )
}
