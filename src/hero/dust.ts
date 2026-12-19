import gsap from 'gsap'

/**
 * The hero: a ball drops, turns into "!", letters flip out to spell PRAGATI, the word fades,
 * and Pragati's photo rises in on the right. Behind her, a field of dots drifts gently,
 * bends away from the cursor and lights up in the site's soft blue, teal and lilac near it.
 * Returns a cleanup function.
 */
export function startHero(root: HTMLElement): () => void {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const W = root.querySelector<HTMLElement>('.hero-word')!
  const cv = root.querySelector<HTMLCanvasElement>('canvas')!
  const cx = cv.getContext('2d')!
  type D = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; s: number; c: number }
  const COLORS: [number, number, number][] = [[143, 168, 255], [124, 207, 196], [196, 168, 245]]
  let w = 0, h = 0, dpr = 1, dots: D[] = []
  const mouse = { x: -9e3, y: -9e3, sx: -9e3, sy: -9e3 }
  let tl: gsap.core.Timeline | null = null, raf = 0, visible = true, alive = true

  function size() {
    dpr = Math.min(devicePixelRatio, 2); w = root.clientWidth; h = root.clientHeight
    cv.width = w * dpr | 0; cv.height = h * dpr | 0; cx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const gap = w < 720 ? 30 : 34
    dots = []
    for (let y = gap / 2; y < h; y += gap) for (let x = gap / 2; x < w; x += gap) {
      const hx = x + (Math.random() - 0.5) * gap * 0.5, hy = y + (Math.random() - 0.5) * gap * 0.5
      dots.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, s: 0.6 + Math.random() * 0.9, c: Math.random() * 3 | 0 })
    }
  }

  let last = performance.now(); const t0 = last
  function frame(now: number) {
    if (!calm) raf = requestAnimationFrame(frame)
    if (!visible) return
    const dt = Math.min((now - last) / 16.67, 3); last = now
    const t = (now - t0) / 1000
    // the glow trails the cursor a little, which feels softer than snapping to it
    mouse.sx += (mouse.x - mouse.sx) * 0.12 * dt; mouse.sy += (mouse.y - mouse.sy) * 0.12 * dt
    cx.clearRect(0, 0, w, h)
    const R = Math.min(260, w * 0.22), R2 = R * R
    for (const d of dots) {
      const wx = Math.sin(t * 0.5 + d.hy * 0.012) * 3, wy = Math.cos(t * 0.4 + d.hx * 0.01) * 3
      let ax = (d.hx + wx - d.x) * 0.05, ay = (d.hy + wy - d.y) * 0.05
      const dx = d.x - mouse.sx, dy = d.y - mouse.sy, q = dx * dx + dy * dy
      let k = 0
      if (q < R2) { k = 1 - q / R2; const m = Math.sqrt(q) + 0.1; ax += dx / m * k * 2.2; ay += dy / m * k * 2.2 }
      d.vx = (d.vx + ax * dt) * 0.8; d.vy = (d.vy + ay * dt) * 0.8; d.x += d.vx * dt; d.y += d.vy * dt
      const [r, g, b] = COLORS[d.c]
      const a = 0.09 + k * 0.75
      cx.fillStyle = k > 0.02 ? `rgba(${r},${g},${b},${a})` : 'rgba(205,210,230,0.09)'
      const s = d.s + k * 1.6
      cx.fillRect(d.x - s / 2, d.y - s / 2, s, s)
    }
  }

  const done = () => document.body.classList.add('intro-done')

  function build() {
    W.innerHTML = 'PRAGAT'.split('').map(c => `<span class="l">${c}</span>`).join('') + '<span class="i">I<i class="bar"></i><i class="ball"></i></span>'
  }
  function intro() {
    build(); document.body.classList.remove('intro-done')
    const L = [...W.querySelectorAll<HTMLElement>('.l')], I = W.querySelector<HTMLElement>('.i')!, ball = W.querySelector('.ball')!, bar = W.querySelector('.bar')!
    const widths = L.map(e => e.getBoundingClientRect().width)
    gsap.set(W, { top: '50%', yPercent: -50, y: 0, opacity: 1, scale: 1, filter: 'none', fontSize: 'clamp(64px,13vw,190px)' })
    gsap.set(L, { width: 0, opacity: 0, rotateY: -100, rotateX: 40, y: -40 }); gsap.set(I, { background: 'none' })
    tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => { done(); try { sessionStorage.setItem('introSeen', '1') } catch { /* private mode */ } } })
      .fromTo(ball, { y: -innerHeight * 0.6 }, { y: 0, duration: 1.1, ease: 'bounce.out' })
      .to(bar, { scaleY: 1, duration: 0.35, ease: 'back.out(2)' }, '+=.1')
      .to(I, { rotate: -10, duration: 0.25, ease: 'power2.out' }, '+=.15')
      .to(L, { width: (i: number) => widths[i], opacity: 1, rotateY: 0, rotateX: 0, y: 0, duration: 0.55, stagger: 0.07, ease: 'back.out(1.6)' }, '<.05')
      .to(I, { rotate: 0, duration: 0.4, ease: 'elastic.out(1,.5)' }, '-=.25')
      .to(bar, { scaleY: 1.62, duration: 0.25 }, '-=.1').to(ball, { y: '-.06em', opacity: 0, duration: 0.25 }, '<')
      .set(I, { color: '', background: '' }).set([bar, ball], { opacity: 0 })
      .to(W, { opacity: 0, scale: 0.9, filter: 'blur(6px)', duration: 0.8, ease: 'power2.in' }, '+=.7')
      .add(done, '-=.2')
  }
  function finalState() {
    tl?.kill(); tl = null
    W.innerHTML = ''; gsap.set(W, { opacity: 0 }); done()
  }
  const skip = () => { if (tl && tl.isActive()) tl.progress(1) }

  // ---------- input: the dots react to the cursor, and the photo leans slightly towards it
  const move = (e: PointerEvent) => {
    const r = root.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top
    if (mouse.sx < -1e3) { mouse.sx = mouse.x; mouse.sy = mouse.y }
    root.style.setProperty('--mx', (mouse.x / w - 0.5).toFixed(3)); root.style.setProperty('--my', (mouse.y / h - 0.5).toFixed(3))
  }
  const leave = () => { mouse.x = mouse.y = -9e3; root.style.setProperty('--mx', '0'); root.style.setProperty('--my', '0') }
  const down = (e: PointerEvent) => {
    if ((e.target as Element).closest('a,button')) return
    if (tl?.isActive()) return skip()
    const r = root.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top
    for (const d of dots) { const dx = d.x - X, dy = d.y - Y, m = Math.hypot(dx, dy) + 1; if (m < 300) { d.vx += dx / m * (300 - m) * 0.09; d.vy += dy / m * (300 - m) * 0.09 } }
  }
  const onResize = () => size()
  root.addEventListener('pointermove', move); root.addEventListener('pointerleave', leave); root.addEventListener('pointerdown', down)
  addEventListener('resize', onResize); addEventListener('keydown', skip); addEventListener('wheel', skip, { passive: true })
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(root)
  const replay = root.querySelector<HTMLButtonElement>('.replay'); const onReplay = () => (calm ? finalState() : intro())
  replay?.addEventListener('click', onReplay)

  let seen = scrollY > 50; try { seen ||= !!sessionStorage.getItem('introSeen') } catch { /* ignore */ }
  document.fonts.ready.then(() => {
    if (!alive) return
    size(); if (calm || seen) finalState(); else intro()
    frame(performance.now())
  })

  return () => {
    alive = false; cancelAnimationFrame(raf); tl?.kill(); io.disconnect()
    root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); root.removeEventListener('pointerdown', down)
    removeEventListener('resize', onResize); removeEventListener('keydown', skip); removeEventListener('wheel', skip)
    replay?.removeEventListener('click', onReplay)
  }
}
