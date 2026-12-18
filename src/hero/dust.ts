import gsap from 'gsap'

/**
 * The hero intro: a ball drops, turns into "!", letters flip out to spell PRAGATI,
 * the word scrambles into PORTFOLIO, then dust falls into Pragati's portrait.
 * Returns a cleanup function.
 */
export function startHero(root: HTMLElement): () => void {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const W = root.querySelector<HTMLElement>('.hero-word')!
  const cv = root.querySelector<HTMLCanvasElement>('canvas')!
  const sub = root.querySelector<HTMLElement>('.hero-sub')!
  const cx = cv.getContext('2d')!
  type P = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; l: number }
  let w = 0, h = 0, dpr = 1, N = 0, P: P[] = [], rain = 0, img: ImageData, buf: Uint32Array
  const mouse = { x: -9e3, y: -9e3 }
  let tl: gsap.core.Timeline | null = null, raf = 0, visible = true, alive = true

  const ME = new Image()
  ME.src = '/me-dust.png'

  function targets() {
    if (!ME.complete || !ME.naturalWidth) return []
    const m = w < 720, bh = h * (m ? 0.64 : 0.9), bw = bh * ME.naturalWidth / ME.naturalHeight, ox = (w - bw) / 2, oy = m ? h * 0.09 : h * 0.08
    const q = document.createElement('canvas'); q.width = ME.naturalWidth; q.height = ME.naturalHeight
    const c = q.getContext('2d')!; c.drawImage(ME, 0, 0)
    const d = c.getImageData(0, 0, q.width, q.height).data, T: number[][] = [], k = bw / q.width
    let tries = 0
    while (T.length < N && tries++ < N * 40) {
      const x = Math.random() * q.width | 0, y = Math.random() * q.height | 0, l = d[(y * q.width + x) * 4] / 255
      if (Math.random() < Math.pow(l, 1.05)) T.push([ox + (x + Math.random()) * k, oy + (y + Math.random()) * k, l])
    }
    return T
  }
  function retarget() {
    P = targets().map((t, i) => {
      const p = P[i] ?? ({ x: t[0] + (Math.random() - 0.5) * w * 0.3, y: -20 - Math.random() * h * 0.45, vx: 0, vy: 0 } as P)
      p.tx = t[0]; p.ty = t[1]; p.l = t[2]; return p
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
      const i = (Y * W2 + X) * 4, a = d8[i + 3] + 70 + p.l * 150
      d8[i] = d8[i + 1] = d8[i + 2] = 255; d8[i + 3] = a > 255 ? 255 : a
    }
    cx.putImageData(img, 0, 0)
  }

  const fin = () => { const m = innerWidth < 720, fs = Math.min(innerWidth * (m ? 0.138 : 0.135), 240); return { fs, y: -(sub.offsetHeight + (m ? 30 : 46) + fs * 0.22) } }
  const done = () => document.body.classList.add('intro-done')

  function build() {
    W.innerHTML = 'PRAGAT'.split('').map(c => `<span class="l">${c}</span>`).join('') + '<span class="i">I<i class="bar"></i><i class="ball"></i></span>'
  }
  function scramble() {
    const s = gsap.timeline(), to = 'PORTFOLIO', spans = [...W.children] as HTMLElement[]
    spans.forEach((e, i) => s.to(e, { rotateX: 90, duration: 0.16, ease: 'power2.in', onComplete: () => { e.textContent = to[i]; e.className = ''; e.style.width = ''; e.style.background = '' } }, i * 0.06)
      .to(e, { rotateX: 0, duration: 0.3, ease: 'back.out(2)' }, i * 0.06 + 0.16))
    s.add(() => {
      for (const c of to.slice(spans.length)) {
        const n = document.createElement('span'); n.textContent = c; W.appendChild(n)
        gsap.fromTo(n, { rotateY: -90, opacity: 0, x: -20 }, { rotateY: 0, opacity: 1, x: 0, duration: 0.4, ease: 'back.out(2)' })
      }
    }, spans.length * 0.06 + 0.1)
    return s
  }
  function intro() {
    build(); rain = 0; document.body.classList.remove('intro-done')
    P.forEach(p => { p.y = -20 - Math.random() * h * 0.45; p.x = p.tx + (Math.random() - 0.5) * w * 0.2 })
    const L = [...W.querySelectorAll<HTMLElement>('.l')], I = W.querySelector<HTMLElement>('.i')!, ball = W.querySelector('.ball')!, bar = W.querySelector('.bar')!
    const widths = L.map(e => e.getBoundingClientRect().width)
    gsap.set(W, { top: '50%', yPercent: -50, y: 0, fontSize: 'clamp(64px,13vw,190px)' })
    gsap.set(L, { width: 0, opacity: 0, rotateY: -100, rotateX: 40, y: -40 }); gsap.set(sub, { opacity: 0 }); gsap.set(I, { background: 'none' })
    tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => { done(); try { sessionStorage.setItem('introSeen', '1') } catch { /* private mode */ } } })
      .fromTo(ball, { y: -innerHeight * 0.6 }, { y: 0, duration: 1.1, ease: 'bounce.out' })
      .to(bar, { scaleY: 1, duration: 0.35, ease: 'back.out(2)' }, '+=.1')
      .to(I, { rotate: -10, duration: 0.25, ease: 'power2.out' }, '+=.15')
      .to(L, { width: (i: number) => widths[i], opacity: 1, rotateY: 0, rotateX: 0, y: 0, duration: 0.55, stagger: 0.07, ease: 'back.out(1.6)' }, '<.05')
      .to(I, { rotate: 0, duration: 0.4, ease: 'elastic.out(1,.5)' }, '-=.25')
      .to(bar, { scaleY: 1.62, duration: 0.25 }, '-=.1').to(ball, { y: '-.06em', opacity: 0, duration: 0.25 }, '<')
      .set(I, { color: '', background: '' }).set([bar, ball], { opacity: 0 })
      .add(scramble(), '+=.55')
      .to(W, { top: '100%', yPercent: -100, y: () => fin().y, fontSize: () => fin().fs + 'px', duration: 1.1, ease: 'expo.inOut' }, '+=.35')
      .add(() => { rain = 1 }, '-=1')
      .add(done, '-=.4')
      .to(sub, { opacity: 1, duration: 0.8 }, '-=.3')
  }
  function finalState() {
    tl?.kill(); tl = null
    W.innerHTML = 'PORTFOLIO'.split('').map(c => `<span>${c}</span>`).join('')
    const f = fin(); gsap.set(W, { top: '100%', yPercent: -100, y: f.y, fontSize: f.fs + 'px' }); gsap.set(sub, { opacity: 1 })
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
