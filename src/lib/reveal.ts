/** Fades in any element with a data-r attribute as it scrolls into view. Runs once for the whole app. */
export function startReveal() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
  const scan = () => document.querySelectorAll('[data-r]:not(.in):not([data-ro])').forEach(el => { el.setAttribute('data-ro', ''); io.observe(el) })
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true })
  scan()
}
