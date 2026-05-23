'use client'

import { useEffect, useRef } from 'react'

export default function CosmicBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let width = window.innerWidth
    let height = window.innerHeight

    canvas.width = width
    canvas.height = height

    // Stars
    const stars: { x: number; y: number; r: number; opacity: number; speed: number; twinkleSpeed: number; twinklePhase: number }[] = []
    for (let i = 0; i < 200; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.5 + 0.3,
        opacity: Math.random() * 0.8 + 0.2,
        speed: Math.random() * 0.02 + 0.005,
        twinkleSpeed: Math.random() * 0.03 + 0.01,
        twinklePhase: Math.random() * Math.PI * 2,
      })
    }

    // Shooting stars
    const shootingStars: { x: number; y: number; len: number; speed: number; opacity: number; angle: number; active: boolean; life: number }[] = []

    function spawnShootingStar() {
      if (shootingStars.filter(s => s.active).length > 2) return
      shootingStars.push({
        x: Math.random() * width * 0.8,
        y: Math.random() * height * 0.3,
        len: Math.random() * 80 + 40,
        speed: Math.random() * 8 + 6,
        opacity: 1,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
        active: true,
        life: 0,
      })
    }

    // Floating particles (dust)
    const particles: { x: number; y: number; r: number; vx: number; vy: number; opacity: number }[] = []
    for (let i = 0; i < 30; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2 + 0.5,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -Math.random() * 0.2 - 0.05,
        opacity: Math.random() * 0.4 + 0.1,
      })
    }

    let frame = 0

    function draw() {
      ctx!.clearRect(0, 0, width, height)

      // Deep space gradient
      const grad = ctx!.createRadialGradient(width * 0.3, height * 0.2, 0, width * 0.5, height * 0.5, Math.max(width, height))
      grad.addColorStop(0, 'rgba(15, 20, 50, 0.02)')
      grad.addColorStop(0.5, 'rgba(10, 15, 40, 0.015)')
      grad.addColorStop(1, 'transparent')
      ctx!.fillStyle = grad
      ctx!.fillRect(0, 0, width, height)

      // Moon
      const moonX = width * 0.85
      const moonY = height * 0.12
      const moonR = 35

      // Moon glow
      const moonGlow = ctx!.createRadialGradient(moonX, moonY, moonR * 0.8, moonX, moonY, moonR * 4)
      moonGlow.addColorStop(0, 'rgba(200, 210, 255, 0.08)')
      moonGlow.addColorStop(0.5, 'rgba(150, 170, 220, 0.03)')
      moonGlow.addColorStop(1, 'transparent')
      ctx!.fillStyle = moonGlow
      ctx!.beginPath()
      ctx!.arc(moonX, moonY, moonR * 4, 0, Math.PI * 2)
      ctx!.fill()

      // Moon body
      const moonGrad = ctx!.createRadialGradient(moonX - 8, moonY - 8, 0, moonX, moonY, moonR)
      moonGrad.addColorStop(0, 'rgba(230, 235, 255, 0.9)')
      moonGrad.addColorStop(0.7, 'rgba(180, 195, 230, 0.7)')
      moonGrad.addColorStop(1, 'rgba(140, 160, 200, 0.5)')
      ctx!.fillStyle = moonGrad
      ctx!.beginPath()
      ctx!.arc(moonX, moonY, moonR, 0, Math.PI * 2)
      ctx!.fill()

      // Moon craters
      ctx!.fillStyle = 'rgba(120, 140, 180, 0.2)'
      ctx!.beginPath(); ctx!.arc(moonX - 8, moonY - 5, 6, 0, Math.PI * 2); ctx!.fill()
      ctx!.beginPath(); ctx!.arc(moonX + 10, moonY + 8, 4, 0, Math.PI * 2); ctx!.fill()
      ctx!.beginPath(); ctx!.arc(moonX - 2, moonY + 12, 3, 0, Math.PI * 2); ctx!.fill()

      // Stars with twinkling
      for (const star of stars) {
        star.twinklePhase += star.twinkleSpeed
        const twinkle = Math.sin(star.twinklePhase) * 0.3 + 0.7
        const alpha = star.opacity * twinkle

        ctx!.fillStyle = `rgba(200, 215, 255, ${alpha})`
        ctx!.beginPath()
        ctx!.arc(star.x, star.y, star.r, 0, Math.PI * 2)
        ctx!.fill()

        // Bright star cross glow for larger stars
        if (star.r > 1.2) {
          ctx!.strokeStyle = `rgba(200, 215, 255, ${alpha * 0.3})`
          ctx!.lineWidth = 0.5
          ctx!.beginPath()
          ctx!.moveTo(star.x - star.r * 3, star.y)
          ctx!.lineTo(star.x + star.r * 3, star.y)
          ctx!.moveTo(star.x, star.y - star.r * 3)
          ctx!.lineTo(star.x, star.y + star.r * 3)
          ctx!.stroke()
        }
      }

      // Shooting stars
      if (frame % 180 === 0) spawnShootingStar()
      for (const ss of shootingStars) {
        if (!ss.active) continue
        ss.x += Math.cos(ss.angle) * ss.speed
        ss.y += Math.sin(ss.angle) * ss.speed
        ss.life++
        ss.opacity = Math.max(0, 1 - ss.life / 40)

        if (ss.opacity <= 0 || ss.x > width + 100 || ss.y > height + 100) {
          ss.active = false
          continue
        }

        const tailX = ss.x - Math.cos(ss.angle) * ss.len
        const tailY = ss.y - Math.sin(ss.angle) * ss.len

        const ssGrad = ctx!.createLinearGradient(tailX, tailY, ss.x, ss.y)
        ssGrad.addColorStop(0, 'transparent')
        ssGrad.addColorStop(0.7, `rgba(200, 220, 255, ${ss.opacity * 0.5})`)
        ssGrad.addColorStop(1, `rgba(255, 255, 255, ${ss.opacity})`)

        ctx!.strokeStyle = ssGrad
        ctx!.lineWidth = 2
        ctx!.lineCap = 'round'
        ctx!.beginPath()
        ctx!.moveTo(tailX, tailY)
        ctx!.lineTo(ss.x, ss.y)
        ctx!.stroke()

        // Head glow
        ctx!.fillStyle = `rgba(255, 255, 255, ${ss.opacity})`
        ctx!.beginPath()
        ctx!.arc(ss.x, ss.y, 2, 0, Math.PI * 2)
        ctx!.fill()
      }

      // Floating particles
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        if (p.y < -10) { p.y = height + 10; p.x = Math.random() * width }
        if (p.x < -10) p.x = width + 10
        if (p.x > width + 10) p.x = -10

        ctx!.fillStyle = `rgba(99, 102, 241, ${p.opacity})`
        ctx!.beginPath()
        ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx!.fill()
      }

      frame++
      animationId = requestAnimationFrame(draw)
    }

    draw()

    const handleResize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width
      canvas.height = height
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.6 }}
    />
  )
}
