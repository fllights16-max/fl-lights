import { GleamluxLogo } from '../components/Brand'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUpRight, Plus, Heart } from 'lucide-react'
import { useStudio } from '../context'
import { asset, image, ease } from '../config/siteConfig'
import { Lines, Fixture } from '../components/Pieces'
import './gleamlux.css'

function Piece({ p, feature = false }) {
  const ref = useRef(),
    { open } = useStudio(),
    reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-4%', '4%'])
  return (
    <motion.button
      className={'luxPiece ' + (feature ? 'feature' : '')}
      ref={ref}
      onClick={() => open({ kind: 'Quick View', p })}
      initial={reduce ? false : 'hidden'}
      whileInView="shown"
      viewport={{ once: true, amount: 0.08 }}
    >
      {/* Keep the observed button unclipped so its first intersection can trigger the wipe. */}
      <motion.span
        className="block"
        variants={{
          hidden: { clipPath: 'inset(0 0 100% 0)' },
          shown: { clipPath: 'inset(0 0 0% 0)' },
        }}
        transition={{ duration: 1, ease }}
      >
        <Fixture p={p} parallax={reduce ? 0 : y} />
      </motion.span>
      <span className="pieceCaption">
        <span>
          <small>{p.sku}</small>
          <strong>{p.name}</strong>
        </span>
        <span className="quickLabel">
          <Plus size={17} /> Quick View
        </span>
      </span>
    </motion.button>
  )
}
function Rail({ pieces }) {
  const ref = useRef(),
    drag = useRef(null),
    reduce = useReducedMotion()
  function advance(d) {
    const row = ref.current
    row.scrollBy({
      left: d * (row.children[1].offsetLeft - row.children[0].offsetLeft),
      behavior: reduce ? 'instant' : 'smooth',
    })
  }
  function start(e) {
    if (e.pointerType === 'mouse' && e.button === 0)
      drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false }
  }
  function move(e) {
    const d = drag.current
    if (!d || !e.buttons) return
    if (Math.abs(d.x - e.clientX) > 5) {
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
      ref.current.scrollLeft = d.left + d.x - e.clientX
    }
  }
  return (
    <>
      <div className="railBar">
        <h2>More From The Collection</h2>
        <div>
          <button onClick={() => advance(-1)} aria-label="Previous pieces">
            <ArrowLeft />
          </button>
          <button onClick={() => advance(1)} aria-label="Next pieces">
            <ArrowRight />
          </button>
        </div>
      </div>
      <div
        className="pieceRail"
        ref={ref}
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={start}
        onPointerMove={move}
        onPointerCancel={() => (drag.current = null)}
        onPointerUp={() => setTimeout(() => (drag.current = null), 0)}
        onClickCapture={(e) => {
          if (drag.current?.moved) e.stopPropagation()
        }}
      >
        {pieces.map((p) => (
          <Piece key={p.id} p={p} />
        ))}
      </div>
    </>
  )
}
function Viewing({ children }) {
  const { open } = useStudio(),
    reduce = useReducedMotion()
  const [xy, move] = useState({ x: 0, y: 0 })
  return (
    <motion.button
      className="viewing"
      animate={xy}
      transition={{ duration: 0.5, ease }}
      onMouseMove={(e) => {
        if (reduce) return
        const r = e.currentTarget.getBoundingClientRect()
        move({
          x: (e.clientX - r.left - r.width / 2) * 0.1,
          y: (e.clientY - r.top - r.height / 2) * 0.15,
        })
      }}
      onMouseLeave={() => move({ x: 0, y: 0 })}
      onClick={() => open({ kind: 'Private Consultation' })}
    >
      {children}
      <ArrowUpRight size={17} />
    </motion.button>
  )
}

import { Atmosphere } from '../components/Atmosphere'
const studies = [
  [
    'Mouth-Blown & Fluted Glass',
    '40.jpg',
    'Sculpted ribs spread reflections along the glass. A warm focal light for a dining table.',
    '50% 46%',
  ],
  [
    'Brushed Antique Brass',
    '56.jpg',
    'A satin surface catches a narrow band of light. Pair it with timber in a reading corner.',
    '48% 54%',
  ],
  [
    'Optical Cut Crystal',
    '24.jpg',
    'Faceted surfaces scatter points of light. Allow space for the reflections in a tall foyer.',
    '27% 30%',
  ],
  [
    'Warm Alabaster & Diffused Glow',
    '44.jpg',
    'A soft, luminous surface evens out the light. Use it to quiet the contrast in a bedroom.',
    '55% 50%',
  ],
]
function Craft() {
  const [current, choose] = useState(0),
    reduce = useReducedMotion()
  return (
    <section className="craft">
      <div className="macro">
        {studies.map(([name, file, , position], i) => (
          <motion.img
            key={file}
            loading="lazy"
            src={image(file)}
            alt={name + ' reference detail'}
            aria-hidden={i !== current}
            initial={false}
            animate={{
              opacity: i === current ? 1 : 0,
              clipPath: i === current ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 0% 14%)',
            }}
            transition={{ duration: reduce ? 0 : 0.75, ease }}
            style={{
              objectPosition: position,
              transformOrigin: position,
              zIndex: i === current ? 1 : 0,
            }}
          />
        ))}
      </div>
      <div>
        <small>02 / From The Atelier</small>
        <h2>
          Craft &amp; <em>Materiality</em>
        </h2>
        <div className="craftRows">
          {studies.map(([name, , note], i) => (
            <button
              key={name}
              aria-expanded={i === current}
              onMouseEnter={() => choose(i)}
              onFocus={() => choose(i)}
              onClick={() => choose(i)}
            >
              <span>0{i + 1}</span>
              <span>
                {name}
                <motion.span
                  initial={false}
                  animate={{ height: current === i ? 'auto' : 0, opacity: current === i ? 1 : 0 }}
                  transition={{ duration: reduce ? 0 : 0.45, ease }}
                  aria-hidden={current !== i}
                >
                  {note}
                </motion.span>
              </span>
            </button>
          ))}
        </div>
        <p className="reference">
          Detail photographs illustrate the lighting effects. Confirm the material of your chosen model
          with the atelier.
        </p>
      </div>
    </section>
  )
}
export default function Gleamlux() {
  const { lux, site, wa, open, saved } = useStudio(),
    reduce = useReducedMotion()
  const chandelier = lux.find((p) => p.category === 'Chandeliers') || lux[0],
    others = lux.filter((p) => p !== chandelier)
  return (
    <>
      {!reduce && (
        <motion.div
          className="curtain"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 1.05, ease }}
        />
      )}
      <header className="bridge">
        <Link to="/">
          <ArrowLeft size={17} /> FL Lights
        </Link>
        <Link className="wordmark" to="/gleamlux">
          <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
            <defs>
              {/* Map the original artwork's ink coverage to a single ivory tone. */}
              <filter id="ivorySignature" colorInterpolationFilters="sRGB">
                <feColorMatrix
                  values="0 0 0 0 0.98
                          0 0 0 0 0.96
                          0 0 0 0 0.92
                          -1.4 -2.2 -1.4 4.88 0"
                />
              </filter>
            </defs>
          </svg>
          <GleamluxLogo symbol />
          <GleamluxLogo />
        </Link>
        <Viewing>Private Viewing</Viewing>
      </header>
      <section className="luxHero">
        {site.gleamluxConfig.heroVideoUrl ? (
          <video
            src={asset(site.gleamluxConfig.heroVideoUrl)}
            poster={image('185.png')}
            autoPlay={!reduce}
            muted
            playsInline
            loop
          />
        ) : (
          <img src={image('185.png')} alt="Suspended sculptural lighting in a double-height interior" />
        )}
        <div>
          <small>Gleamlux / Bespoke Atelier Collection</small>
          <h1>
            <Lines lines={['Light In', <em>Residence</em>]} />
          </h1>
          <a className="under" href="#lookbook">
            Enter The Collection <ArrowDown />
          </a>
        </div>
      </section>
      <section id="lookbook" className="exhibit">
        <div className="featureIntro">
          <div>
            <small>01 / Suspended Forms</small>
            <h2>
              The <em>Chandelier</em>
            </h2>
          </div>
          <div className="designerLinks">
            <button onClick={() => open({ kind: 'Project Selection / Moodboard' })}>
              <Heart size={16} /> Moodboard ({saved.length})
            </button>
          </div>
        </div>
        <Piece p={chandelier} feature />
        <div className="offsetPair">
          {others.slice(0, 2).map((p) => (
            <Piece key={p.id} p={p} />
          ))}
        </div>
      </section>
      <section className="railRoom">
        <Rail pieces={others.slice(2)} />
      </section>
      <section className="luxDim">
        <div>
          <small>Lighting Preview</small>
          <h2>
            Atmosphere <em>&amp; Warmth</em>
          </h2>
          <p>Move from clear daylight to a soft evening setting with the {chandelier.name}.</p>
          <Link className="under" to={'/product/' + chandelier.id}>
            View Fixture <ArrowUpRight />
          </Link>
        </div>
        <Atmosphere p={chandelier} initial={100} />
      </section>
      <Craft />
      <section className="lastRoom">
        <small>03 / In Motion</small>
        <h2>
          Atelier <em>Films</em>
        </h2>
        <div className="films">
          <img
            loading="lazy"
            src={asset(site.gleamluxConfig.heroImage)}
            alt={site.gleamluxConfig.heroAlt}
          />
          <img loading="lazy" src={image('184.png')} alt="Sculpted glass pendants" />
          <img loading="lazy" src={image('187.png')} alt="Cluster chandelier above a dining table" />
          <img loading="lazy" src={image('191.png')} alt="Suspended glass globes" />
        </div>
        <div className="concierge">
          <div>
            <small>Gleamlux Concierge</small>
            <h2>
              Private <em>Viewings</em>
            </h2>
          </div>
          <div>
            <p>
              Bring your plans to Mumbai or Surat for a personal selection of lighting for your home or
              hospitality project.
            </p>
            <Viewing>Book Private Viewing</Viewing>
            <a className="under" href={wa('I would like to plan a private Gleamlux viewing.')}>
              WhatsApp Concierge <ArrowUpRight />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
