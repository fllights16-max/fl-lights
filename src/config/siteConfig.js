export const GOOGLE_REVIEWS_URL =
  'https://www.google.com/maps/search/?api=1&query=FL+Lights+Co+Gleamlux&query_place_id=ChIJAQCQZiHO5zsRD_DIvujCSUs'
export const asset = (path) => (/^https?:/.test(path) ? path : import.meta.env.BASE_URL + path)
export const image = (name) => asset('assets/images/' + name)
export const film = (name) => asset('assets/videos/' + name + '.mp4')
export const ease = [0.22, 1, 0.36, 1]
export const categories = ['Pendants', 'Chandeliers', 'Wall', 'Table', 'Floor', 'Ceiling']

// WordPress footer accounts and the original FL Lights enquiry link.
export const socialLinks = {
  Instagram: 'https://www.instagram.com/fl_lights/',
  Facebook: 'https://www.facebook.com/fllights2006',
  YouTube: 'https://www.youtube.com/@Fllightsmumbai',
  Linktree:
    'https://linktr.ee/fllights?fbclid=PAZXh0bgNhZW0CMTEAAacAURM94B6lSi6QrCHSoccvXHyuG5dcaaCYntePqt-0oblw_ZIJfFAwkchYLQ_aem_-TwWw7C4qdt5I9Ou3ssFxQ',
  WhatsApp:
    'https://wa.me/918928892889?text=Hello%20FL%20Lights%2C%20I%20have%20a%20lighting%20enquiry.',
}
export const instagramHandle = '@' + new URL(socialLinks.Instagram).pathname.split('/')[1]
