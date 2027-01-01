import { preview } from '../previews'
import { useRef, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { Play, Pause, Volume2, VolumeX, ArrowUpRight } from 'lucide-react'
import { useStudio } from '../context'
import { asset, ease } from '../config/siteConfig'

export function Plate({ file, alt }) {
  const frame = useRef(null),
    reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-5%', '5%'])
  return (
    <div ref={frame} className="plate">
      <motion.img
        loading="lazy"
        decoding="async"
        src={preview('assets/images/' + file, 1440)}
        alt={alt}
        initial={reduce ? false : { clipPath: 'inset(0 0 90% 0)' }}
        whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
        viewport={{ once: true }}
        style={{ y: reduce ? 0 : y }}
        transition={{ duration: 1.15, ease }}
      />
    </div>
  )
}

export function ShowroomFilms() {
  const {
    site: { showroomFilms: films },
  } = useStudio()
  const ref = useRef(null),
    reduce = useReducedMotion()
  const [clip, choose] = useState(0),
    [playing, setPlaying] = useState(false),
    [muted, mute] = useState(true)
  const manualPause = useRef(false)
  useEffect(() => {
    const video = ref.current
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.2) video.pause()
        else if (!reduce && !manualPause.current) video.play().catch(() => setPlaying(false))
      },
      { threshold: [0, 0.2] },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [clip, reduce])
  function toggle() {
    const v = ref.current
    manualPause.current = !v.paused
    if (v.paused) v.play().catch(() => setPlaying(false))
    else v.pause()
  }
  return (
    <figure className="galleryFilm">
      <video
        ref={ref}
        src={asset(films[clip])}
        aria-label={'Inside FL Lights · Showroom film ' + (clip + 1)}
        muted={muted}
        playsInline
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <figcaption>
        <span>Experience Our Lighting Galleries in Person</span>
        <div>
          {films.map((file, i) => (
            <button
              key={file}
              aria-label={'Showroom film ' + (i + 1)}
              aria-pressed={i === clip}
              onClick={() => {
                manualPause.current = false
                choose(i)
              }}
            >
              0{i + 1}
            </button>
          ))}
          <button aria-label={playing ? 'Pause showroom film' : 'Play showroom film'} onClick={toggle}>
            {playing ? <Pause /> : <Play />}
          </button>
          <button
            aria-label={muted ? 'Unmute showroom film' : 'Mute showroom film'}
            onClick={() => mute(!muted)}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
        </div>
      </figcaption>
    </figure>
  )
}

export function ProjectNotes({ trade }) {
  const { open } = useStudio()
  const items = trade
    ? [
        ['Lighting Schedule', 'Share the plans, fixture quantities and lighting intent for each room.'],
        [
          'Specification Review',
          'Request available IES files, cut sheets and mounting information for shortlisted designs.',
        ],
        [
          'Project Pricing',
          'Send your schedule for a volume quote and discuss delivery by installation phase.',
        ],
      ]
    : [
        [
          'Room & Proportions',
          'Include the room width, ceiling height and the furniture beneath the light.',
        ],
        [
          'Surface & Colour',
          'Send a close-up of your hardware or stone in daylight for finish matching.',
        ],
        [
          'Installation',
          'Note the ceiling type, power point and desired drop. Include a site photograph if available.',
        ],
      ]
  return (
    <section className="wrap section notes">
      <small className="eyebrow">02 / Project Planning</small>
      <h2>
        {trade ? 'From Plan To ' : 'Preparing Your '}
        <em>{trade ? 'Specification' : 'Design Brief'}</em>
      </h2>
      <div className="trio">
        {items.map(([title, copy], i) => (
          <article key={title}>
            <small>0{i + 1}</small>
            <h3>{title}</h3>
            <p>{copy}</p>
          </article>
        ))}
      </div>
      <div className="linksRow">
        <button
          className="under"
          onClick={() => open({ kind: trade ? 'Trade Inquiry' : 'Design Brief' })}
        >
          {trade ? 'Request Trade Access' : 'Start a Custom Brief'} <ArrowUpRight />
        </button>
        <Link to={trade ? '/#catalogues' : '/contact'} className="under">
          {trade ? 'Browse Catalogues' : 'Visit Our Showrooms'} <ArrowUpRight />
        </Link>
      </div>
    </section>
  )
}
