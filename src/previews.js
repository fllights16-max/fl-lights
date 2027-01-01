import { asset } from './config/siteConfig'

// Only local catalogue photos have resized copies. New uploads fall back to their source.
const files = import.meta.glob('./previews/*.webp', { query: '?no-inline', eager: true, import: 'default' })
export function preview(path, width = 640) {
  if (path.startsWith('assets/images/')) {
    const url = files['./previews/' + width + '-' + path.slice(14) + '.webp']
    if (url) return url
  }
  return asset(path)
}
