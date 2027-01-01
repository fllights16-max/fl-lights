import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { useEffect, lazy, Suspense } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import './style.css'
import { Provider, useStudio } from './context'
import { ease } from './config/siteConfig'
import { Header, Footer, Float } from './components/Frame'
import Home, { Studio, Trade, Stores, Catalogues } from './pages/Home'
const catalogPage = (name) =>
  lazy(() => import('./pages/Catalog').then((module) => ({ default: module[name] })))
const Shop = catalogPage('Shop'),
  Product = catalogPage('Product'),
  Document = catalogPage('Document'),
  About = catalogPage('About'),
  Missing = catalogPage('Missing')
const Panels = lazy(() => import('./components/Panels'))
const Gleamlux = lazy(() => import('./pages/Gleamlux'))
function App() {
  const loc = useLocation(),
    lux = loc.pathname === '/gleamlux'
  const { open, panel } = useStudio()
  useEffect(() => {
    if (!lux || matchMedia('(prefers-reduced-motion:reduce)').matches) return
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 5),
    })
    return () => lenis.destroy()
  }, [lux])
  useEffect(() => {
    open(null)
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (loc.hash)
      requestAnimationFrame(() => document.getElementById(loc.hash.slice(1))?.scrollIntoView())
    document.title = lux ? 'Gleamlux | FL Lights' : 'FL Lights | Decorative Lighting'
  }, [loc])
  useEffect(() => {
    const k = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        open({ kind: 'Search' })
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  return (
    <div className={lux ? 'atelier' : ''}>
      {!lux && <Header />}
      <main
        onLoadCapture={
          lux
            ? undefined
            : (e) => {
                if (e.target.tagName === 'IMG') e.target.classList.add('loaded')
              }
        }
      >
        <Suspense
          fallback={<div className={lux ? 'min-h-screen bg-[#12100f]' : 'min-h-screen bg-[#f5f2ec]'} />}
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/gleamlux" element={<Gleamlux />} />
            <Route path="/customisation" element={<Studio full />} />
            <Route path="/architects" element={<Trade full />} />
            <Route path="/contact" element={<Stores full />} />
            <Route
              path="/about"
              element={
                <>
                  <About />
                  <Catalogues />
                </>
              }
            />
            {['faq', 'privacy-policy', 'terms-and-conditions'].map((k) => (
              <Route key={k} path={'/' + k} element={<Document page={k} />} />
            ))}
            <Route path="*" element={<Missing />} />
          </Routes>
        </Suspense>
      </main>
      <Float />
      <Footer />
      {panel && (
        <Suspense fallback={null}>
          <Panels />
        </Suspense>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user" transition={{ type: 'tween', duration: 0.8, ease }}>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Provider>
        <App />
      </Provider>
    </BrowserRouter>
  </MotionConfig>,
)
