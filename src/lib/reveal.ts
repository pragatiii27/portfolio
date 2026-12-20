/** Fades in any element with a data-r attribute as it scrolls into view. Runs once for the whole app. */
export function startReveal() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
  // headings rise out of a mask line by line (the hero keeps its own intro)
  const heads = () => location.pathname.startsWith('/admin') || document.querySelectorAll('main h1:not([data-r]), main h2:not([data-r]), .skills-h h2, .sec-top h2').forEach(h => { if (!h.closest('.hero') && !h.hasAttribute('data-ro')) h.setAttribute('data-r', 'h') })
  // a masked heading is almost fully clipped, and Chrome measures that clipped box, so watch headings with threshold 0
  const ioH = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ioH.unobserve(e.target) } }), { threshold: 0, rootMargin: '0px 0px -4% 0px' })
  const scan = () => { heads(); document.querySelectorAll('[data-r]:not(.in):not([data-ro])').forEach(el => { el.setAttribute('data-ro', ''); (el.getAttribute('data-r') === 'h' ? ioH : io).observe(el) }) }
  // a fast scroll can jump right past an element without it ever being 'in view'; reveal anything already passed
  let tk = 0
  addEventListener('scroll', () => { if (tk) return; tk = requestAnimationFrame(() => { tk = 0
    document.querySelectorAll('[data-ro]:not(.in)').forEach(el => { if (el.getBoundingClientRect().top < innerHeight) { el.classList.add('in'); io.unobserve(el); ioH.unobserve(el) } }) }) }, { passive: true })
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true })
  scan()
}
