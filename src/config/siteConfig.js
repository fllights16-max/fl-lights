export const COMMERCIAL_SITE_URL = import.meta.env.VITE_COMMERCIAL_SITE_URL || '/commercial'
export const GOOGLE_REVIEWS_URL =
  'https://www.google.com/maps/search/?api=1&query=FL+Lights+Co+Gleamlux&query_place_id=ChIJAQCQZiHO5zsRD_DIvujCSUs'
export const asset = (path) => (/^https?:/.test(path) ? path : import.meta.env.BASE_URL + path)
export const image = (name) => asset('assets/images/' + name)
export const film = (name) => asset('assets/videos/' + name + '.mp4')
export const ease = [0.22, 1, 0.36, 1]
export const categories = ['Pendants', 'Chandeliers', 'Wall', 'Table', 'Floor', 'Ceiling']
