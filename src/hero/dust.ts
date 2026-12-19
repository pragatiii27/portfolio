import gsap from 'gsap'

/**
 * The hero intro: a ball drops, turns into "!", letters flip out to spell PRAGATI,
 * the word fades, then dust falls into Pragati's portrait on the right while her details appear on the left.
 * Returns a cleanup function.
 */
export function startHero(root: HTMLElement): () => void {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const W = root.querySelector<HTMLElement>('.hero-word')!
  const cv = root.querySelector<HTMLCanvasElement>('canvas')!
  const cx = cv.getContext('2d')!
  type P = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; l: number; e: number; rim: boolean }
  let w = 0, h = 0, dpr = 1, N = 0, P: P[] = [], rain = 0, img: ImageData, buf: Uint32Array
  const mouse = { x: -9e3, y: -9e3 }
  let tl: gsap.core.Timeline | null = null, raf = 0, visible = true, alive = true

  const ME = new Image()
  ME.src = '/me-dust.png'

  function targets() {
    if (!ME.complete || !ME.naturalWidth) return []
    // split layout: portrait on the right on wide screens, top centre on narrow ones
    const m = w < 900, bh = h * (m ? 0.56 : 0.94), bw = bh * ME.naturalWidth / ME.naturalHeight
    const ox = m ? (w - bw) / 2 : Math.min(w * 0.73 - bw / 2, w - bw * 0.9), oy = m ? h * 0.05 : h * 0.06, mid = ox + bw / 2
    const q = document.createElement('canvas'); q.width = ME.naturalWidth; q.height = ME.naturalHeight
    const c = q.getContext('2d')!; c.drawImage(ME, 0, 0)
    const d = c.getImageData(0, 0, q.width, q.height).data, T: number[][] = [], k = bw / q.width, QW = q.width
    const lum = (x: number, y: number) => d[(Math.min(y, q.height - 1) * QW + Math.min(x, QW - 1)) * 4] / 255
    let tries = 0
    while (T.length < N && tries++ < N * 40) {
      const x = Math.random() * QW | 0, y = Math.random() * q.height | 0, l = lum(x, y)
      // edges (face, hair, shoulders) get extra dots so the outline reads sharply
      const e = Math.min(1, (Math.abs(l - lum(x + 2, y)) + Math.abs(l - lum(x, y + 2))) * 3)
      if (Math.random() < Math.max(Math.pow(l, 1.05) * 0.9, e * 0.85)) T.push([ox + (x + Math.random()) * k, oy + (y + Math.random()) * k, l, e, ox + x * k > mid && Math.min(lum(x + 3, y), lum(x + 5, y)) < 0.07 ? 1 : 0])
    }
    return T
  }
  function retarget() {
    P = targets().map((t, i) => {
      const p = P[i] ?? ({ x: t[0] + (Math.random() - 0.5) * w * 0.3, y: -20 - Math.random() * h * 0.45, vx: 0, vy: 0 } as P)
      p.tx = t[0]; p.ty = t[1]; p.l = t[2]; p.e = t[3]; p.rim = t[4] === 1; return p
    })
  }
  function size() {
    dpr = Math.min(devicePixelRatio, 1.5); w = root.clientWidth; h = root.clientHeight
    cv.width = w * dpr | 0; cv.height = h * dpr | 0
    img = cx.createImageData(cv.width, cv.height); buf = new Uint32Array(img.data.buffer)
    N = w < 720 ? 22000 : 70000; retarget()
  }

  let last = performance.now(); const t0 = last
  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    if (!visible) return
    const dt = Math.min((now - last) / 16.67, 3); last = now
    const t = (now - t0) / 1000, W2 = cv.width, H2 = cv.height, d8 = img.data
    buf.fill(0)
    if (rain > 0) for (const p of P) {
      if (p.y < -10 && Math.random() > 0.35) continue
      let ax = (p.tx - p.x) * 0.024, ay = (p.ty - p.y) * 0.024 + (p.y < p.ty - 60 ? 0.9 : 0)
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy
      if (d2 < 12000) { const f = (12000 - d2) / 12000 * 2.4, d = Math.sqrt(d2) + 0.1; ax += dx / d * f; ay += dy / d * f }
      ax += Math.sin(t * 0.7 + p.ty * 0.03) * 0.02
      p.vx = (p.vx + ax * dt) * 0.82; p.vy = (p.vy + ay * dt) * 0.82; p.x += p.vx * dt; p.y += p.vy * dt
      const X = p.x * dpr | 0, Y = p.y * dpr | 0
      if (X < 0 || Y < 0 || X >= W2 || Y >= H2) continue
      // brighter areas get bigger dots; the right-hand edge catches a soft blue rim light
      const rim = p.rim && p.e > 0.2, r = rim ? 160 : 255, g = rim ? 184 : 255, a0 = 55 + p.l * 125 + p.e * 55
      const n = p.l > 0.8 && X + 1 < W2 && Y + 1 < H2 ? 2 : 1
      for (let oy2 = 0; oy2 < n; oy2++) for (let ox2 = 0; ox2 < n; ox2++) {
        const i = ((Y + oy2) * W2 + X + ox2) * 4, a = d8[i + 3] + a0
        d8[i] = r; d8[i + 1] = g; d8[i + 2] = 255; d8[i + 3] = a > 255 ? 255 : a
      }
    }
    cx.putImageData(img, 0, 0)
  }

  const done = () => document.body.classList.add('intro-done')

  function build() {
    W.innerHTML = 'PRAGAT'.split('').map(c => `<span class="l">${c}</span>`).join('') + '<span class="i">I<i class="bar"></i><i class="ball"></i></span>'
  }
  function intro() {
    build(); rain = 0; document.body.classList.remove('intro-done')
    P.forEach(p => { p.y = -20 - Math.random() * h * 0.45; p.x = p.tx + (Math.random() - 0.5) * w * 0.2 })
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
      .add(() => { rain = 1 }, '-=.5')
      .add(done, '+=.3')
  }
  function finalState() {
    tl?.kill(); tl = null
    W.innerHTML = ''; gsap.set(W, { opacity: 0 })
    rain = 1; P.forEach(p => { p.x = p.tx; p.y = p.ty }); done()
  }
  const skip = () => { if (tl && tl.isActive()) { tl.progress(1); P.forEach(p => { p.x = p.tx; p.y = p.ty }) } }

  // ---------- input
  const move = (e: PointerEvent) => { const r = root.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; W.style.setProperty('--sy', (mouse.y / h * 30 - 15) + '%') }
  const leave = () => { mouse.x = mouse.y = -9e3 }
  const down = (e: PointerEvent) => {
    if ((e.target as Element).closest('a,button')) return
    if (tl?.isActive()) return skip()
    const r = root.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top
    for (const p of P) { const dx = p.x - X, dy = p.y - Y, d = Math.hypot(dx, dy) + 1; if (d < 260) { p.vx += dx / d * (260 - d) * 0.12; p.vy += dy / d * (260 - d) * 0.12 } }
  }
  const onResize = () => { size(); if (!tl || !tl.isActive()) finalState() }
  root.addEventListener('pointermove', move); root.addEventListener('pointerleave', leave); root.addEventListener('pointerdown', down)
  addEventListener('resize', onResize); addEventListener('keydown', skip); addEventListener('wheel', skip, { passive: true })
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(root)
  const replay = root.querySelector<HTMLButtonElement>('.replay'); const onReplay = () => (calm ? finalState() : intro())
  replay?.addEventListener('click', onReplay)

  let seen = scrollY > 50; try { seen ||= !!sessionStorage.getItem('introSeen') } catch { /* ignore */ }
  ME.decode().catch(() => {}).then(async () => {
    if (!alive) return
    await document.fonts.ready
    size(); if (calm || seen) finalState(); else intro()
    raf = requestAnimationFrame(frame)
  })

  return () => {
    alive = false; cancelAnimationFrame(raf); tl?.kill(); io.disconnect()
    root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); root.removeEventListener('pointerdown', down)
    removeEventListener('resize', onResize); removeEventListener('keydown', skip); removeEventListener('wheel', skip)
    replay?.removeEventListener('click', onReplay)
  }
}
