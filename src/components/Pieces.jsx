import { productSpecs, missingSpecs } from '../services/catalogService'
import { preview } from '../previews'
import { Atmosphere } from './Atmosphere'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Heart, Columns2, Eye } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useStudio } from '../context'
import { asset } from '../config/siteConfig'
export function Reveal({ children, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px 40px' }}
    >
      {children}
    </motion.div>
  )
}
export function Lines({ lines }) {
  return lines.map((text, i) => (
    <span className="mask" key={i}>
      <motion.span initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ delay: i * 0.09 }}>
        {text}
      </motion.span>
    </span>
  ))
}
export function Film({ src, poster, label, videoRef, onTimeUpdate }) {
  const own = useRef(),
    ref = videoRef || own,
    reduce = useReducedMotion()
  useEffect(() => {
    const v = ref.current
    if (reduce) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.2 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [reduce, src])
  return (
    <video
      ref={ref}
      muted
      loop
      controls
      playsInline
      preload="metadata"
      src={src}
      poster={poster}
      aria-label={label}
      onTimeUpdate={onTimeUpdate}
    />
  )
}
export function Actions({ p, quick = false }) {
  const { saved, favourite, compareItem, compare, open } = useStudio(),
    on = saved.includes(p.id)
  return (
    <div className="actions">
      <button
        title="Favourite"
        aria-label={'Favourite ' + p.name}
        aria-pressed={on}
        onClick={() => favourite(p)}
      >
        <Heart fill={on ? 'currentColor' : 'none'} />
      </button>
      <button
        title="Compare"
        aria-label={'Compare ' + p.name}
        aria-pressed={compare.includes(p.id)}
        onClick={() => compareItem(p)}
      >
        <Columns2 />
      </button>
      {quick && (
        <button
          title="Quick View"
          aria-label={'Quick View ' + p.name}
          onClick={() => open({ kind: 'Quick View', p })}
        >
          <Eye />
        </button>
      )}
    </div>
  )
}
export function Fixture({ p, parallax = 0, source = asset }) {
  const [room, studio] = p.images
  return (
    <span className="fixture" data-fixture={p.id}>
      <motion.img
        className="lifestyle"
        loading="lazy"
        src={source(room)}
        alt={p.name}
        style={{ y: parallax }}
      />
      {studio && (
        <span className="studioLayer">
          <img
            className="isolated"
            onLoad={(e) => e.currentTarget.classList.add('ready')}
            loading="lazy"
            src={source(studio)}
            alt=""
          />
        </span>
      )}
    </span>
  )
}
export function Card({ p }) {
  return (
    <article className="product">
      <Link to={'/product/' + p.id}>
        <div className="productImage">
          <Fixture source={preview} p={p} />
        </div>
        <div className="flex justify-between items-center mt-5">
          <small>{p.category}</small>
          <span className="sku">{p.sku}</span>
        </div>
        <h3>{p.name}</h3>
      </Link>
      <Actions p={p} quick />
    </article>
  )
}
export function ProductInformation({ p, showSku = false }) {
  const specs = productSpecs(p)
  const rows = Object.entries(showSku ? { SKU: p.sku, ...specs } : specs)
  return (
    <>
      {p.description?.trim() && <p>{p.description}</p>}
      {rows.length > 0 && (
        <dl>
          {rows.map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {!!p.variants?.length && (
        <details>
          <summary>Available Variants</summary>
          {p.variants.map((x, i) => (
            <p key={i}>{x}</p>
          ))}
        </details>
      )}
      {missingSpecs(p).length > 0 && <p>Contact us on WhatsApp for the full product specifications.</p>}
    </>
  )
}
export function Detail({ p, quick = false }) {
  const [index, show] = useState(0),
    { ask, open } = useStudio()
  return (
    <div className="details">
      <div>
        {!quick && index === 0 ? (
          <Atmosphere p={p} />
        ) : (
          <img
            className="detailPhoto"
            src={index === 0 ? preview(p.images[0], 1440) : asset(p.images[index])}
            alt={p.name}
          />
        )}
        <div className="flex gap-2 my-3">
          {p.images.map((x, i) => (
            <button key={x} aria-pressed={i === index} className="thumb" onClick={() => show(i)}>
              <img decoding="async" src={preview(x, i < 2 ? 640 : 240)} alt={'View ' + (i + 1)} />
            </button>
          ))}
        </div>
      </div>
      <div>
        <small>
          {p.type} · {p.sku}
        </small>
        <h2>{p.name}</h2>
        <ProductInformation p={p} />
        <div className="flex gap-3 flex-wrap items-center my-6">
          <a className="pill" href={ask(p)} target="_blank" rel="noopener noreferrer">
            {missingSpecs(p).length ? 'Ask On WhatsApp' : 'Request A Quote'} <ArrowUpRight />
          </a>
          <Actions p={p} />
        </div>
        {quick ? (
          <Link className="underline" to={'/product/' + p.id}>
            View Product ↗
          </Link>
        ) : (
          <button className="underline" onClick={() => open({ kind: 'Design Brief', p })}>
            Customise This Light ↗
          </button>
        )}
      </div>
    </div>
  )
}
