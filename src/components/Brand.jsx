import artwork from '../gleamlux-logo.png'
import { image } from '../config/siteConfig'
import { Link } from 'react-router-dom'

// The supplied brand sheet contains multiple marks. Frame the original artwork
// in its own coordinates, without redrawing the logo.
export function GleamluxLogo({ symbol = false }) {
  return (
    <svg
      className={symbol ? 'luxSymbol' : 'luxSignature'}
      viewBox={symbol ? '410 401 396 396' : '132 811 952 170'}
      role={symbol ? undefined : 'img'}
      aria-label={symbol ? undefined : 'GleamLux'}
      aria-hidden={symbol || undefined}
    >
      <image href={artwork} width="2266" height="1456" />
    </svg>
  )
}

export function FooterLogo() {
  return (
    <Link to="/" className="footerMark">
      <img src={image('0.png')} width="86" height="86" alt="FL Lights" />
    </Link>
  )
}
