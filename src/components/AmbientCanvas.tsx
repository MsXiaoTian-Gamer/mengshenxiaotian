import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  alpha: number
  hue: 'brand' | 'cyan' | 'purple'
}

/** 轻量级交互式粒子星场画布：低占用 60fps，响应鼠标微引力，遵循 prefers-reduced-motion */
export default function AmbientCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (mq?.matches) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let width = 0
    let height = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const mouse = { x: -9999, y: -9999, active: false }
    let particles: Particle[] = []

    const initParticles = () => {
      const count = Math.min(54, Math.max(22, Math.floor((width * height) / 22000)))
      const hues: Particle['hue'][] = ['brand', 'brand', 'cyan', 'purple']
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        r: 1.1 + Math.random() * 1.8,
        alpha: 0.25 + Math.random() * 0.45,
        hue: hues[i % hues.length],
      }))
    }

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      width = rect?.width || window.innerWidth
      height = rect?.height || 680
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initParticles()
    }

    const getPalette = () => {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark'
      return dark
        ? {
            brand: '16, 242, 156',
            cyan: '56, 189, 248',
            purple: '192, 132, 252',
            line: '16, 242, 156',
          }
        : {
            brand: '5, 150, 105',
            cyan: '8, 145, 178',
            purple: '124, 58, 237',
            line: '5, 150, 105',
          }
    }

    const draw = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(draw)
        return
      }
      ctx.clearRect(0, 0, width, height)
      const pal = getPalette()

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy

        if (p.x < -10) p.x = width + 10
        else if (p.x > width + 10) p.x = -10
        if (p.y < -10) p.y = height + 10
        else if (p.y > height + 10) p.y = -10

        // 鼠标靠近时柔和微吸引与提亮
        let boost = 0
        if (mouse.active) {
          const dx = mouse.x - p.x
          const dy = mouse.y - p.y
          const dist = Math.hypot(dx, dy)
          if (dist < 170 && dist > 1) {
            const force = (1 - dist / 170) * 0.015
            p.vx += (dx / dist) * force
            p.vy += (dy / dist) * force
            boost = (1 - dist / 170) * 0.45
          }
        }

        // 速度阻尼，保持丝滑漂浮
        p.vx *= 0.992
        p.vy *= 0.992
        const speed = Math.hypot(p.vx, p.vy)
        if (speed < 0.14) {
          p.vx += (Math.random() - 0.5) * 0.04
          p.vy += (Math.random() - 0.5) * 0.04
        }

        // 连线
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j]
          const dist = Math.hypot(p.x - q.x, p.y - q.y)
          if (dist < 125) {
            const lineAlpha = (1 - dist / 125) * 0.14
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(q.x, q.y)
            ctx.strokeStyle = `rgba(${pal.line}, ${lineAlpha.toFixed(3)})`
            ctx.lineWidth = 0.8
            ctx.stroke()
          }
        }

        // 绘制光点
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r + boost * 1.4, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${pal[p.hue]}, ${Math.min(0.95, p.alpha + boost).toFixed(3)})`
        ctx.fill()
      }

      rafId = requestAnimationFrame(draw)
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
      mouse.active = mouse.x >= 0 && mouse.x <= width && mouse.y >= 0 && mouse.y <= height
    }

    const onPointerLeave = () => {
      mouse.active = false
    }

    resize()
    rafId = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className="st-ambient-canvas" aria-hidden="true" />
}
