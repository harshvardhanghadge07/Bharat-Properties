import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export default function VillaCanvas3D({ entering }) {
  const containerRef = useRef(null)
  const enteringRef = useRef(entering)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    enteringRef.current = entering
  }, [entering])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      })
    } catch {
      setFailed(true)
      return
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    renderer.setPixelRatio(dpr)
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setClearColor(0x05070b, 1)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x05070b)
    scene.fog = new THREE.FogExp2(0x05070b, 0.044)

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      80
    )
    camera.position.set(7.2, 4.9, 11.0)

    // Lightweight architectural lighting (fast shader compilation)
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.85))
    const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.35)
    keyLight.position.set(8, 12, 8)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.65)
    rimLight.position.set(-8, 6, -4)
    scene.add(rimLight)

    const warmInterior = new THREE.PointLight(0xfbbf24, 1.6, 10)
    warmInterior.position.set(0, 1.4, 2.2)
    scene.add(warmInterior)

    const disposables = []
    const track = (item) => {
      disposables.push(item)
      return item
    }
    const addMesh = (geo, mat, pos, rot) => {
      const m = new THREE.Mesh(track(geo), track(mat))
      if (pos) m.position.set(...pos)
      if (rot) m.rotation.set(...rot)
      return m
    }

    // Foundation plane & architectural ring
    scene.add(
      addMesh(
        new THREE.CircleGeometry(18, 48),
        new THREE.MeshLambertMaterial({ color: 0x070b14 }),
        [0, -0.15, 0],
        [-Math.PI / 2, 0, 0]
      )
    )
    scene.add(
      addMesh(
        new THREE.RingGeometry(4.4, 4.46, 64),
        new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.4 }),
        [0, -0.13, 0],
        [-Math.PI / 2, 0, 0]
      )
    )

    // Modern 3D Villa assembly
    const villa = new THREE.Group()
    villa.position.set(0, 0.25, 0)
    scene.add(villa)

    // Plinth + lawn pad
    villa.add(
      addMesh(
        new THREE.BoxGeometry(6.4, 0.28, 5.2),
        new THREE.MeshLambertMaterial({ color: 0x111827 }),
        [0, -0.22, 0]
      )
    )
    villa.add(
      addMesh(
        new THREE.BoxGeometry(6.1, 0.06, 4.9),
        new THREE.MeshLambertMaterial({ color: 0x0f2922 }),
        [0, -0.06, 0]
      )
    )

    // Terrace deck & entrance steps
    villa.add(
      addMesh(
        new THREE.BoxGeometry(4.4, 0.14, 3.5),
        new THREE.MeshLambertMaterial({ color: 0x1e293b }),
        [-0.45, 0.04, 0.25]
      )
    )
    villa.add(
      addMesh(
        new THREE.BoxGeometry(1.3, 0.08, 0.55),
        new THREE.MeshLambertMaterial({ color: 0x334155 }),
        [-0.6, 0.01, 2.22]
      )
    )
    villa.add(
      addMesh(
        new THREE.BoxGeometry(1.5, 0.06, 0.45),
        new THREE.MeshLambertMaterial({ color: 0x475569 }),
        [-0.6, -0.04, 2.55]
      )
    )

    // Infinity swimming pool
    villa.add(
      addMesh(
        new THREE.BoxGeometry(1.85, 0.12, 2.95),
        new THREE.MeshLambertMaterial({ color: 0x0f172a }),
        [1.85, 0.02, 0.65]
      )
    )
    const poolMat = track(
      new THREE.MeshPhongMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.75,
        shininess: 85,
        transparent: true,
        opacity: 0.82,
      })
    )
    const poolSurface = new THREE.Mesh(track(new THREE.BoxGeometry(1.7, 0.02, 2.8)), poolMat)
    poolSurface.position.set(1.85, 0.09, 0.65)
    villa.add(poolSurface)

    // Ground floor villa volume + overhang
    villa.add(
      addMesh(
        new THREE.BoxGeometry(3.4, 1.25, 2.4),
        new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }),
        [-0.65, 0.72, -0.25]
      )
    )
    villa.add(
      addMesh(
        new THREE.BoxGeometry(3.7, 0.12, 2.75),
        new THREE.MeshLambertMaterial({ color: 0x0f172a }),
        [-0.65, 1.38, -0.15]
      )
    )

    // Warm illuminated panoramic glass windows
    const glassMat = track(
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
    )
    villa.add(
      addMesh(new THREE.PlaneGeometry(2.75, 0.96), glassMat, [-0.65, 0.72, 0.96])
    )
    const mullionMat = track(new THREE.MeshBasicMaterial({ color: 0x0f172a }))
    for (const mx of [-0.9, 0, 0.9]) {
      const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.98, 0.03)), mullionMat)
      bar.position.set(-0.65 + mx, 0.72, 0.975)
      villa.add(bar)
    }
    villa.add(
      addMesh(
        new THREE.PlaneGeometry(1.65, 0.88),
        new THREE.MeshBasicMaterial({ color: 0xfde68a }),
        [1.06, 0.72, -0.25],
        [0, Math.PI / 2, 0]
      )
    )

    // Second floor penthouse + glowing blue trim + glass balcony
    villa.add(
      addMesh(
        new THREE.BoxGeometry(2.85, 1.15, 2.1),
        new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }),
        [-0.2, 2.02, -0.35]
      )
    )
    villa.add(
      addMesh(
        new THREE.BoxGeometry(3.35, 0.14, 2.55),
        new THREE.MeshLambertMaterial({ color: 0x0f172a }),
        [-0.2, 2.66, -0.25]
      )
    )
    villa.add(
      addMesh(
        new THREE.BoxGeometry(3.28, 0.025, 0.025),
        new THREE.MeshBasicMaterial({ color: 0x60a5fa }),
        [-0.2, 2.58, 1.01]
      )
    )
    villa.add(
      addMesh(
        new THREE.PlaneGeometry(2.25, 0.86),
        new THREE.MeshBasicMaterial({ color: 0xfef3c7 }),
        [-0.2, 2.0, 0.71]
      )
    )
    villa.add(
      addMesh(
        new THREE.BoxGeometry(1.65, 0.36, 0.04),
        new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.35 }),
        [-1.55, 1.64, 0.98]
      )
    )

    // Minimalist pine trees
    const trunkMat = track(new THREE.MeshLambertMaterial({ color: 0x475569 }))
    const foliageMat = track(new THREE.MeshLambertMaterial({ color: 0x065f46 }))
    for (const [tx, ty, tz, s] of [
      [-2.55, 0.36, 1.55, 0.55],
      [-2.6, 0.45, -1.35, 0.7],
      [2.55, 0.38, -1.65, 0.62],
    ]) {
      const tree = new THREE.Group()
      tree.position.set(tx, ty, tz)
      const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.05, 0.32, 6)), trunkMat)
      trunk.position.y = -0.22
      const cone = new THREE.Mesh(
        track(new THREE.ConeGeometry(0.26 * s + 0.12, 0.72 * s + 0.25, 6)),
        foliageMat
      )
      cone.position.y = 0.18
      tree.add(trunk, cone)
      villa.add(tree)
    }

    // Subtle atmospheric dust motes
    const pCount = 110
    const pArr = new Float32Array(pCount * 3)
    for (let i = 0; i < pCount; i += 1) {
      const s1 = Math.sin((i + 1) * 12.9898) * 43758.5453
      const s2 = Math.sin((i + 1) * 78.233) * 43758.5453
      const s3 = Math.sin((i + 1) * 39.425) * 43758.5453
      pArr[i * 3] = ((s1 - Math.floor(s1)) - 0.5) * 20
      pArr[i * 3 + 1] = (s2 - Math.floor(s2)) * 8 - 1
      pArr[i * 3 + 2] = ((s3 - Math.floor(s3)) - 0.5) * 16 - 2
    }
    const pGeo = track(new THREE.BufferGeometry())
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3))
    const particles = new THREE.Points(
      pGeo,
      track(new THREE.PointsMaterial({ size: 0.05, color: 0x93c5fd, transparent: true, opacity: 0.45 }))
    )
    scene.add(particles)

    const onResize = () => {
      if (!container) return
      const w = container.clientWidth
      const h = Math.max(1, container.clientHeight)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    let rafId = 0
    let lastTime = performance.now()
    let elapsed = 0
    let mountProgress = 0
    let enterProgress = 0

    const animate = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      elapsed += dt

      villa.rotation.y += dt * (enteringRef.current ? 0.45 : 0.16)
      villa.position.y = 0.25 + Math.sin(elapsed * 0.9) * 0.05
      poolMat.opacity = 0.78 + Math.sin(elapsed * 2.2) * 0.08
      particles.rotation.y += dt * 0.02

      if (enteringRef.current) {
        enterProgress = Math.min(1, enterProgress + dt * 1.65)
        const ease = 1 - Math.pow(1 - enterProgress, 3)
        camera.position.x = THREE.MathUtils.lerp(4.4, 0, ease)
        camera.position.y = THREE.MathUtils.lerp(3.1, 1.55, ease)
        camera.position.z = THREE.MathUtils.lerp(7.8, 1.4, ease)
        camera.fov = THREE.MathUtils.lerp(42, 62, ease)
        camera.updateProjectionMatrix()
        camera.lookAt(0, 1.1, 0)
      } else {
        mountProgress = Math.min(1, mountProgress + dt * 1.1)
        const ease = 1 - Math.pow(1 - mountProgress, 3)
        camera.position.x = THREE.MathUtils.lerp(7.2, 4.4, ease)
        camera.position.y = THREE.MathUtils.lerp(4.9, 3.1, ease)
        camera.position.z = THREE.MathUtils.lerp(11.0, 7.8, ease)
        camera.lookAt(0, -0.45, 0)
      }

      renderer.render(scene, camera)
      rafId = requestAnimationFrame(animate)
    }

    renderer.render(scene, camera)
    setReady(true)
    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      for (const item of disposables) item.dispose?.()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  if (failed) return null

  return (
    <div
      ref={containerRef}
      className={`w-full h-full transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}
    />
  )
}
