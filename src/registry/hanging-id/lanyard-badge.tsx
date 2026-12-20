import * as React from 'react'
import { Rotate3D } from 'lucide-react'
import { foil } from './foil'

// #region physics
type Pt = { x: number; y: number; px: number; py: number; w: number }
type Link = [number, number, number]
type Spin = { a: number; v: number }

/** Verlet step. `w` is inverse mass; 0 pins a point in place. */
function integrate(pts: Pt[], dt: number, gravity: number, damping: number) {
  for (const p of pts) {
    if (!p.w) continue
    const vx = (p.x - p.px) * damping
    const vy = (p.y - p.py) * damping
    p.px = p.x
    p.py = p.y
    p.x += vx
    p.y += vy + gravity * dt * dt
  }
}

/** Relax distance constraints, heavier points moving less. */
function solve(pts: Pt[], links: Link[], iterations: number) {
  for (let k = 0; k < iterations; k++) {
    for (const [i, j, rest] of links) {
      const a = pts[i]
      const b = pts[j]
      const ws = a.w + b.w
      if (!ws) continue
      const dx = b.x - a.x
      const dy = b.y - a.y
      const d = Math.hypot(dx, dy) || 1e-6
      const f = (d - rest) / (d * ws)
      a.x += dx * f * a.w
      a.y += dy * f * a.w
      b.x -= dx * f * b.w
      b.y -= dy * f * b.w
    }
  }
}

/**
 * The card's turn on the ring. The strap's own twist is the spring pulling it
 * back to `target`; `drive` is whatever is twisting it right now.
 */
function spinStep(s: Spin, target: number, dt: number, drive: number) {
  s.v += (-(s.a - target) * 18 - s.v * 3.2 + drive) * dt
  s.a += s.v * dt
}

/** How far the card swings from hanging straight down, in radians. Right is positive. */
function swingAngle(top: Pt, bottom: Pt) {
  return Math.atan2(bottom.x - top.x, bottom.y - top.y)
}
// #endregion

const DISPLAY = '"Poppins", sans-serif'


/** A mandala: rings, petals, a bead circle and a flower in the middle. */
function drawMandala(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.lineWidth = Math.max(0.8, r * 0.018)
  for (const k of [1, 0.9, 0.62, 0.26]) {
    ctx.beginPath()
    ctx.arc(0, 0, r * k, 0, Math.PI * 2)
    ctx.stroke()
  }
  for (let i = 0; i < 16; i++) {
    ctx.save()
    ctx.rotate((i / 16) * Math.PI * 2)
    ctx.beginPath()
    ctx.ellipse(0, -r * 0.76, r * 0.07, r * 0.13, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.rotate(Math.PI / 16)
    ctx.beginPath()
    ctx.arc(0, -r * 0.95, r * 0.018, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  for (let i = 0; i < 8; i++) {
    ctx.save()
    ctx.rotate((i / 8) * Math.PI * 2)
    ctx.beginPath()
    ctx.moveTo(0, -r * 0.26)
    ctx.bezierCurveTo(r * 0.12, -r * 0.4, r * 0.1, -r * 0.52, 0, -r * 0.6)
    ctx.bezierCurveTo(-r * 0.1, -r * 0.52, -r * 0.12, -r * 0.4, 0, -r * 0.26)
    ctx.stroke()
    ctx.restore()
  }
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.07, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/**
 * The printed strap, `length` css px long, laid out along the canvas height so
 * each rope segment can crop its own slice. Returns a canvas in device px.
 */
function makeStrap(
  length: number,
  width: number,
  dpr: number,
  opts: { color: string; ink: string; text: string; label: string; plain?: boolean },
) {
  const c = document.createElement("canvas")
  c.width = Math.max(1, Math.round(width * dpr))
  c.height = Math.max(1, Math.round(length * dpr))
  const ctx = c.getContext("2d")!
  // strap space: x runs down the strap, y runs across it
  ctx.setTransform(0, dpr, -dpr, 0, c.width, 0)
  ctx.fillStyle = opts.color
  ctx.fillRect(0, 0, length, width)
  ctx.strokeStyle = ctx.fillStyle = opts.ink

  if (!opts.plain) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, length, width)
    ctx.clip()
    ctx.textBaseline = "middle"
    const scriptFont = "400 " + Math.round(width * 0.5) + "px " + DISPLAY
    const labelFont = "700 " + Math.round(width * 0.36) + "px " + DISPLAY
    ctx.font = scriptFont
    const scriptW = ctx.measureText(opts.text).width
    ctx.font = labelFont
    const labelW = ctx.measureText(opts.label).width
    const gap = width * 0.6
    let x = width * 0.4
    let flip = 1
    while (x < length) {
      // a mandala too big for the strap, so only an arc of it shows
      ctx.globalAlpha = 0.55
      drawMandala(ctx, x + width * 1.3, width * (0.5 + flip * 0.28), width * 1.35)
      x += width * 2.8
      ctx.globalAlpha = 0.95
      ctx.font = scriptFont
      ctx.fillText(opts.text, x, width * 0.52)
      x += scriptW + gap
      if (opts.label) {
        ctx.font = labelFont
        ctx.fillText("-  " + opts.label + "  -", x, width * 0.53)
        x += labelW + ctx.measureText("-    -").width + gap
      }
      flip = -flip
    }
    ctx.restore()
  }

  // woven edges catch a little light
  ctx.globalAlpha = 0.35
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, 1.5)
  ctx.lineTo(length, 1.5)
  ctx.moveTo(0, width - 1.5)
  ctx.lineTo(length, width - 1.5)
  ctx.stroke()
  return c
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches)
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const h = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener("change", h)
    return () => mq.removeEventListener("change", h)
  }, [])
  return reduced
}


export interface LanyardBadgeProps {
  companyName: string
  front: React.ReactNode
  back: React.ReactNode
}

export default function LanyardBadge({ companyName, front, back }: LanyardBadgeProps) {
  const rootRef = React.useRef<HTMLElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const cardRef = React.useRef<HTMLDivElement | null>(null)
  const innerRef = React.useRef<HTMLDivElement | null>(null)
  const reduced = usePrefersReducedMotion()
  const flipRef = React.useRef<() => void>(() => {})
  // which face is turned toward the viewer; the effect owns the physics, this
  // mirrors it for the button label and survives the effect rebuilding
  const [showBack, setShowBack] = React.useState(false)
  const backRef = React.useRef(showBack)

  React.useLayoutEffect(() => { backRef.current = showBack }, [showBack])

  React.useLayoutEffect(() => {
    const root = rootRef.current!
    const canvas = canvasRef.current!
    const card = cardRef.current!
    const inner = innerRef.current!
    const ctx = canvas.getContext("2d")!
    const buckle = root.querySelector<HTMLElement>('.upper-buckle')!
    const clip = card.querySelector<HTMLElement>('.clip')!
    const light = foil(inner)
    let cw = 0, ch = 0, ringR = 0, clipH = 0, sw = 0, lowLen = 0, arm = 0
    const N = 24

    let pts: Pt[] = []
    let links: Link[] = []
    let left: number[] = []
    let right: number[] = []
    let low: number[] = []
    let iB = 0
    let iT = 0
    let iC = 0
    let strandRest = 1
    let dpr = 1
    let W = 1
    let H = 1
    let strapTex: HTMLCanvasElement | null = null
    let plainTex: HTMLCanvasElement | null = null
    const spin: Spin = { a: 0, v: 0 }
    let spinTarget = backRef.current ? Math.PI : 0
    spin.a = spinTarget

    const add = (x: number, y: number, w: number) => {
      pts.push({ x, y, px: x, py: y, w })
      return pts.length - 1
    }
    const strand = (from: number, to: number, n: number, slack: number) => {
      const a = pts[from]
      const b = pts[to]
      const rest = (Math.hypot(b.x - a.x, b.y - a.y) * slack) / n
      const ids = [from]
      for (let i = 1; i < n; i++) ids.push(add(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, 1))
      ids.push(to)
      for (let i = 0; i < n; i++) links.push([ids[i], ids[i + 1], rest])
      return { ids, rest }
    }

    let homeY = 0
    const refreshStrap = () => {
      const name = companyName.trim() || 'Company'
      const opts = { color: '#191a1d', ink: '#dedbd5', text: name, label: name.toUpperCase() }
      strapTex = makeStrap(strandRest * N + 4, sw, dpr, opts)
      plainTex = makeStrap(lowLen + 4, sw * .8, dpr, { ...opts, plain: true })
    }
    let initialized = false
    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = Math.max(1, root.clientWidth)
      H = Math.max(1, root.clientHeight)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)


      cw = Math.round(Math.min(W - 32, Math.max(186, Math.min(352, (H - 98) * .46))))
      ch = Math.round(cw * 1.5)
      ringR = cw * .036
      clipH = cw * .1
      sw = Math.max(14, Math.round(cw * .095))
      lowLen = sw * 2.2
      arm = ringR * 2 + clipH + ch * .55
      buckle.style.width = cw + 'px'
      card.style.width = cw + 'px'
      card.style.height = ch + ringR + clipH * .6 + 'px'
      inner.style.top = ringR + clipH * .6 + 'px'
      drag = null
      card.style.cursor = 'grab'
      pts = []
      links = []
      const cx = W / 2
      const spread = Math.min(W * 0.16, cw * 0.55)
      const top = -sw * 2
      const bY = Math.max(H * 0.13, Math.min(H * 0.42, H - (lowLen + ringR * 2 + clipH + ch) - 98))

      homeY = bY + lowLen
      const aL = add(cx - spread, top, 0)
      iB = add(cx, bY, 1.4)
      const l = strand(aL, iB, N, 1.03)
      const aR = add(cx + spread, top, 0)
      const r = strand(aR, iB, N, 1.03)
      iT = add(cx, bY + lowLen, 0.8)
      const lo = strand(iB, iT, 3, 1)
      iC = add(cx, bY + lowLen + arm, 0.25)
      links.push([iT, iC, arm])
      left = l.ids
      right = r.ids
      low = lo.ids
      strandRest = l.rest


      refreshStrap()
      if (reduced || initialized) {
        for (let i = 0; i < 900; i++) {
          integrate(pts, STEP, GRAVITY, 0.98)
          solve(pts, links, ITER)
        }
      } else {
        // enter mid-swing, as if someone just let go of it
        pts[iC].x += cw * 0.3
        pts[iC].px = pts[iC].x - 2
        spin.v = 3
        initialized = true
      }
    }

    const STEP = 1 / 120
    const GRAVITY = 2400
    const ITER = 18

    // ---- drawing ---------------------------------------------------------
    const ribbon = (ids: number[], tex: HTMLCanvasElement, rest: number, light: number) => {
      const Wt = tex.width
      for (let i = 0; i < ids.length - 1; i++) {
        const a = pts[ids[i]]
        const b = pts[ids[i + 1]]
        const dx = (b.x - a.x) * dpr
        const dy = (b.y - a.y) * dpr
        const len = Math.hypot(dx, dy) || 1e-6
        const tx = dx / len
        const ty = dy / len
        // glyph tops face +n; this pairing keeps the print readable, not mirrored
        const nx = ty
        const ny = -tx
        const v0 = i * rest * dpr
        const dv = rest * dpr
        const k = len / dv
        ctx.setTransform(nx, ny, tx * k, ty * k, a.x * dpr - (nx * Wt) / 2 - tx * k * v0, a.y * dpr - (ny * Wt) / 2 - ty * k * v0)
        // +1.5 overlaps the next slice, so bends never show a hairline seam
        const src = Math.min(dv + 1.5, tex.height - v0)
        if (src > 0) ctx.drawImage(tex, 0, v0, Wt, src, 0, v0, Wt, src)
        // a strand turned away from the light reads darker, which sells the 3D
        const shade = 0.22 * (1 - Math.max(0, nx * light))
        ctx.fillStyle = "rgba(0,0,0," + shade.toFixed(3) + ")"
        ctx.fillRect(0, v0, Wt, dv + 1)
      }
    }

    const metal = (x0: number, y0: number, x1: number, y1: number) => {
      const glint = (Math.sin(pts[iB].x / W * Math.PI + spin.a) + 1) / 2
      const g = ctx.createLinearGradient(x0, y0, x1, y1)
      g.addColorStop(0, "#77766f")
      g.addColorStop(0.18, "#e0dcd2")
      g.addColorStop(0.38, "#99988f")
      g.addColorStop(0.48, "#fbfaf4")
      g.addColorStop(0.5, `rgba(255,255,255,${0.55 + glint * 0.4})`)
      g.addColorStop(0.57, "#aaa99f")
      g.addColorStop(0.8, "#e9e6dd")
      g.addColorStop(1, "#706f69")
      return g
    }

    const draw = () => {
      if (!ctx) return
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (!strapTex || !plainTex) return
      ctx.imageSmoothingEnabled = true
      ribbon(left, strapTex, strandRest, -1)
      ribbon(right, strapTex, strandRest, 1)
      ribbon(low, plainTex, (lowLen * 1) / 3, 0)

      // side-release buckle, turned to follow the short strap
      const B = pts[iB]
      const T = pts[iT]
      const ang = Math.atan2(T.x - B.x, T.y - B.y)
      buckle.style.transform = `translate3d(${B.x - cw / 2}px, ${B.y}px, 0) rotate(${-ang}rad)`
      buckle.style.setProperty('--glint', `${50 + 40 * Math.sin(spin.a + ang)}%`)

      // Layer the wire's shaded underside, polished face and bevel around the swivel.
      ctx.save()
      ctx.setTransform(dpr, 0, 0, dpr, T.x * dpr, (T.y + ringR * .8) * dpr)
      ctx.rotate(-ang)
      ctx.scale(1 - .24 * Math.sin(spin.a) ** 2, 1)
      const wire = ringR * .4
      const loop = (offset: number, width: number, finish: string | CanvasGradient) => {
        ctx.beginPath()
        ctx.arc(0, offset, ringR, 0, Math.PI * 2)
        ctx.lineWidth = width
        ctx.strokeStyle = finish
        ctx.stroke()
      }
      const reflection = Math.sin(spin.a + ang) * ringR * .5
      loop(wire * .25, wire * 1.2, '#313339')
      loop(0, wire, metal(-ringR + reflection, -ringR, ringR + reflection, ringR))
      loop(-wire * .18, wire * .18, '#ffffffbb')
      ctx.restore()
    }

    const place = () => {
      const T = pts[iT]
      const C = pts[iC]
      const swing = swingAngle(T, C)
      card.style.transform =
        "translate3d(" + (T.x - cw / 2).toFixed(2) + "px," + (T.y + ringR).toFixed(2) + "px,0) rotate(" + (-swing).toFixed(4) + "rad)"
      clip.style.transform = `perspective(1100px) rotateY(${spin.a}rad)`
      clip.style.setProperty('--glint', `${50 + 40 * Math.sin(spin.a + swing)}%`)
      // Keep the artwork facing forward even if a browser flattens the 3D layers.
      const facingBack = Math.cos(spin.a) < 0
      const face = facingBack ? 'back' : 'front'
      if (inner.dataset.face !== face) inner.dataset.face = face
      const angle = spin.a - (facingBack ? Math.PI : 0)
      inner.style.transform = `perspective(1100px) rotateY(${angle}rad)`
      light.update(
        .48 + Math.sin(spin.a) * .5 + swing * .5 + (T.x - W / 2) / cw,
        .42 + (T.y - homeY) / cw,
      )
      const edge = 1 - Math.abs(Math.cos(spin.a))
      inner.style.setProperty("--lyd-dim", (edge * 0.5).toFixed(3))
      inner.style.setProperty("--lyd-shine", (50 + Math.sin(spin.a) * 70 + swing * 90).toFixed(1) + "%")
    }


    // ---- interaction
    type Drag = { id: number; ox: number; oy: number; tx: number; ty: number; sx: number; sy: number; moved: boolean }
    let drag: Drag | null = null
    const local = (e: PointerEvent) => {
      const r = root.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top]
    }
    const flip = () => {
      spinTarget = spinTarget === 0 ? Math.PI : 0

      setShowBack(spinTarget !== 0)
      if (document.activeElement?.closest('.controls')) card.focus({ preventScroll: true })
      if (reduced) {
        spin.a = spinTarget
        place()
      } else wake()
    }
    flipRef.current = flip
    const onDown = (e: PointerEvent) => {
      if (e.button || !e.isPrimary || drag || (e.target as Element).closest("button,a")) return
      wake()
      const [x, y] = local(e)
      const T = pts[iT]
      drag = { id: e.pointerId, ox: T.x - x, oy: T.y - y, tx: T.x, ty: T.y, sx: x, sy: y, moved: false }
      if (!reduced) pts[iT].w = 0
      card.setPointerCapture(e.pointerId)
      card.style.cursor = "grabbing"
    }
    const onMove = (e: PointerEvent) => {
      const [x, y] = local(e)
      if (!drag) {
        if (reduced || e.pointerType !== 'mouse' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
        const center = pts[iC]
        center.px -= (x - W / 2) * .00012
        center.py -= (y - H / 2) * .00006
        wake()
        return
      }
      if (e.pointerId !== drag.id) return
      drag.tx = Math.max(cw * .25, Math.min(W - cw * .25, x + drag.ox))
      drag.ty = Math.max(40, Math.min(H - ch * .6, y + drag.oy))
      if (Math.hypot(x - drag.sx, y - drag.sy) > 5) drag.moved = true
    }
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return
      const dx = local(e)[0] - drag.sx
      if (e.type === "pointerup" && (!drag.moved || (!reduced && Math.abs(dx) >= 70))) flip()
      drag = null
      if (!reduced) pts[iT].w = 0.8
      card.style.cursor = "grab"
    }
    card.addEventListener("pointerdown", onDown)
    card.addEventListener("pointermove", onMove)
    card.addEventListener("pointerup", onUp)
    card.addEventListener("pointercancel", onUp)
    card.addEventListener("lostpointercapture", onUp)

    // ---- loop --------------------------------------------------------------

    let raf = 0
    let acc = 0
    let last = 0
    let quiet = 0
    function wake() {
      quiet = 0
      if (!raf && !document.hidden && !reduced) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }
    function tick(now: number) {
      raf = 0
      acc += Math.min(.05, (now - last) / 1000)
      last = now
      while (acc >= STEP) {
        acc -= STEP
        if (drag) {
          const T = pts[iT]
          T.px = T.x
          T.py = T.y
          T.x += (drag.tx - T.x) * .35
          T.y += (drag.ty - T.y) * .35
        }
        integrate(pts, STEP, GRAVITY, .986)
        solve(pts, links, ITER)
        const C = pts[iC]
        spinStep(spin, spinTarget, STEP, ((C.x - C.px) / STEP) * .03)
        const resting = !drag && Math.abs(spin.a - spinTarget) < .002 && Math.abs(spin.v) < .01 &&
          pts.every(p => Math.abs(p.x - p.px) + Math.abs(p.y - p.py) < .012)
        quiet = resting ? quiet + 1 : 0
      }
      if (quiet > 20) {
        spin.a = spinTarget
        spin.v = 0
      } else raf = requestAnimationFrame(tick)
      draw()
      place()
    }
    function visibility() {
      if (document.hidden) {
        cancelAnimationFrame(raf)
        raf = 0
        drag = null
        pts[iT].w = .8
        card.style.cursor = 'grab'
      } else wake()
    }
    document.addEventListener('visibilitychange', visibility)
    function resize() {
      if (root.clientWidth <= 32 || !root.clientHeight) return
      if (root.clientWidth === W && root.clientHeight === H && dpr === Math.min(devicePixelRatio, 2)) return
      build()
      draw()
      place()
      wake()
    }
    resize()
    let disposed = false
    document.fonts.load('700 20px Poppins').then(() => {
      if (disposed || !sw) return
      refreshStrap()
      draw()
    })
    const observer = new ResizeObserver(resize)
    observer.observe(root)
    window.addEventListener('resize', resize)
    return () => {
      disposed = true
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('resize', resize)
      card.removeEventListener("lostpointercapture", onUp)
      cancelAnimationFrame(raf)
      observer.disconnect()
      card.removeEventListener("pointerdown", onDown)
      card.removeEventListener("pointermove", onMove)
      card.removeEventListener("pointerup", onUp)
      card.removeEventListener("pointercancel", onUp)
      light.dispose()
    }
  }, [reduced, companyName])

  return (
    <section ref={rootRef} className="lanyard" aria-label="Profile badge">
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="upper-buckle" aria-hidden="true">
        <span className="clasp" />
        <span className="hinge" />
      </div>
      <div ref={cardRef} className="badge-body" tabIndex={0}
        aria-label="Drag to swing, press Enter to flip" role="group"
        onKeyDown={e => {
          if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            flipRef.current()
          }
        }}>
        <div className="clip" aria-hidden="true">
          <i /><i />
          <span className="clasp" />
          <span className="clasp rear" />
          <span className="hinge" />
          <span className="hinge rear" />
        </div>
        <div ref={innerRef} className="rotor">
          <div className="face front" inert={showBack}>{front}</div>
          <div className="face reverse" inert={!showBack}>{back}</div>
        </div>
      </div>
      <div className="controls">
        {!reduced && <span>Drag to swing</span>}
        <button onClick={() => flipRef.current()}><Rotate3D />{showBack ? "Show profile" : "Flip card"}</button>
      </div>
    </section>
  )
}
