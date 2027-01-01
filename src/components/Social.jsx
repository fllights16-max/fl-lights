import { preview } from '../previews'
import { ArrowUpRight, Instagram, Facebook, Youtube } from 'lucide-react'
import { socialLinks, instagramHandle } from '../config/siteConfig'
import { useStudio } from '../context'
import './social.css'

function WhatsApp() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M4 17a9.5 9.5 0 1 1 3 3L2.5 21.5Z" />
      <path
        fill="currentColor"
        stroke="none"
        d="M8 6.7c-.9 0-1.6 1.3-1.6 2.2 0 3.4 5.3 8.5 8.8 8.2 1.2-.1 2.3-1 2.3-2.2 0-.5-2.5-1.8-3-1.6l-1.2 1.4c-1.7-.7-3.2-2.1-4-3.8l1.1-1.4-1.2-2.8z"
      />
    </svg>
  )
}
function Linktree() {
  return (
    <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" aria-hidden="true">
      <path style={{ strokeWidth: 2.4 }} d="M12 2v9M3 10h18M5.5 3.5l13 13m0-13-13 13M12 15v7" />
    </svg>
  )
}
const icons = { Instagram, Facebook, YouTube: Youtube, Linktree, WhatsApp }
const external = { target: '_blank', rel: 'noopener noreferrer' }
export function SocialLinks({ compact = false }) {
  return (
    <nav className={compact ? 'network compact' : 'network'} aria-label="FL Lights social profiles">
      {Object.entries(socialLinks).map(([label, url]) => {
        const Icon = icons[label]
        return (
          <a key={label} href={url} aria-label={label} title={label} {...external}>
            <Icon aria-hidden="true" />
            {!compact && label}
          </a>
        )
      })}
    </nav>
  )
}

export function InstagramShowcase() {
  const {
    site: { instagramFeed },
  } = useStudio()
  return (
    <section className="wrap section journal" aria-label="From Our Instagram">
      <small className="eyebrow">Follow Our Journey</small>
      <div className="heading">
        <div>
          <h2>
            From Our Instagram <em>{instagramHandle}</em>
          </h2>
          <p>
            New chandelier arrivals, bespoke installations and behind the scenes at our Mumbai and Surat
            galleries.
          </p>
        </div>
        <a className="pill" href={socialLinks.Instagram} {...external}>
          Follow Us on Instagram <ArrowUpRight />
        </a>
      </div>
      <div className="socialTiles">
        {instagramFeed.map((tile) => (
          <a key={tile.image} href={socialLinks.Instagram} {...external}>
            <img decoding="async" src={preview(tile.image)} alt={tile.alt} loading="lazy" />
            <span>
              <Instagram />
              View on Instagram ↗
            </span>
          </a>
        ))}
      </div>
    </section>
  )
}
