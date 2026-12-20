import Lenis from 'lenis'

/**
 * Site-wide feel: smooth scrolling, a soft pastel cursor with a short tail (grows into "View" over projects),
 * magnetic main buttons, and click-to-copy email links. Turned off where it doesn't belong:
 * no smooth scroll for reduced motion, no cursor or magnet on touch screens.
 */
export let lenis: Lenis | null = null

export function startFx() {
  if (typeof window === 'undefined') return
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches

  // ---------- smooth scrolling
  if (!calm) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true })
    const raf = (t: number) => { lenis!.raf(t); requestAnimationFrame(raf) }
    requestAnimationFrame(raf)
  }

  // ---------- copy email on click
  document.addEventListener('click', e => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="mailto:"]')
    if (!a || !navigator.clipboard) return
    e.preventDefault()
    const email = a.href.replace(/^mailto:/, '').split('?')[0]
    navigator.clipboard.writeText(email).then(() => pop(a, 'Copied!'), () => { location.href = a.href })
  })

  if (!fine) return

  // ---------- cursor: one soft dot plus a short tail of fainter dots
  const TAIL = 6
  const dots = Array.from({ length: TAIL + 1 }, (_, i) => {
    const d = document.createElement('div')
    d.className = i === 0 ? 'cur' : 'cur tail'
    d.setAttribute('aria-hidden', 'true')
    if (i === 0) d.innerHTML = '<span>View</span>'
    else { const f = 1 - i / (TAIL + 1); d.style.setProperty('--f', f.toFixed(2)) }
    document.body.appendChild(d)
    return { el: d, x: -100, y: -100 }
  })
  const m = { x: -100, y: -100 }
  let shown = false
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return
    m.x = e.clientX; m.y = e.clientY
    if (!shown) { shown = true; dots.forEach(d => { d.x = m.x; d.y = m.y }); document.body.classList.add('cur-on') }
    const t = e.target as Element
    document.body.classList.toggle('cur-view', !!t.closest('.card-img, .strip a, [data-cursor="view"]'))
    document.body.classList.toggle('cur-link', !t.closest('.card-img, .strip a') && !!t.closest('a, button, [role="button"], input, textarea, select'))
  }, { passive: true })
  document.addEventListener('pointerleave', () => document.body.classList.remove('cur-on'))
  const tick = () => {
    let px = m.x, py = m.y
    dots.forEach((d, i) => {
      const k = i === 0 ? 0.35 : 0.45
      d.x += (px - d.x) * k; d.y += (py - d.y) * k
      d.el.style.transform = `translate3d(${d.x}px,${d.y}px,0) translate(-50%,-50%)`
      px = d.x; py = d.y
    })
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)

  // ---------- magnetic buttons
  let mag: HTMLElement | null = null
  addEventListener('pointermove', e => {
    const b = (e.target as Element).closest<HTMLElement>('.btn, .hero-social a')
    if (mag && mag !== b) { mag.style.translate = ''; mag = null }
    if (!b) return
    mag = b
    const r = b.getBoundingClientRect()
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height
    b.style.translate = `${(dx * 10).toFixed(1)}px ${(dy * 8).toFixed(1)}px`
  }, { passive: true })
}

function pop(el: Element, text: string) {
  const r = el.getBoundingClientRect(), p = document.createElement('div')
  p.className = 'copied'; p.setAttribute('role', 'status'); p.textContent = text
  p.style.left = `${r.left + r.width / 2}px`; p.style.top = `${r.top - 8}px`
  document.body.appendChild(p)
  setTimeout(() => p.remove(), 1400)
}
