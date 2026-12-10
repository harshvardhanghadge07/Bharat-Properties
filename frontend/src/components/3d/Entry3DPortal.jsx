import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { motion } from 'framer-motion'
import { ArrowRight, Compass, MapPin, ShieldCheck, Sparkles } from 'lucide-react'
import * as THREE from 'three'

// Deterministic pseudo-random helper so Three.js scene geometry never shifts across renders
function seeded(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

const SKYLINE_TOWERS = [
  // Left architectural wing
  { x: -4.4, z: -2.5, w: 1.45, h: 6.2, d: 1.45, accent: '#3b82f6', crown: true, seed: 1 },
  { x: -6.8, z: -5.2, w: 1.7, h: 8.4, d: 1.7, accent: '#60a5fa', crown: true, seed: 2 },
  { x: -2.9, z: -7.6, w: 1.35, h: 5.4, d: 1.35, accent: '#2563eb', crown: false, seed: 3 },
  { x: -8.6, z: -1.8, w: 1.6, h: 4.8, d: 1.6, accent: '#3b82f6', crown: false, seed: 4 },
  { x: -5.6, z: -10.5, w: 2.1, h: 9.6, d: 2.0, accent: '#60a5fa', crown: true, seed: 5 },
  { x: -11.0, z: -7.0, w: 2.2, h: 7.2, d: 2.2, accent: '#1d4ed8', crown: false, seed: 6 },
  // Right architectural wing
  { x: 4.4, z: -2.5, w: 1.45, h: 6.6, d: 1.45, accent: '#60a5fa', crown: true, seed: 7 },
  { x: 6.9, z: -5.0, w: 1.75, h: 8.8, d: 1.75, accent: '#3b82f6', crown: true, seed: 8 },
  { x: 3.1, z: -7.8, w: 1.3, h: 5.1, d: 1.3, accent: '#2563eb', crown: false, seed: 9 },
  { x: 8.8, z: -1.6, w: 1.65, h: 4.6, d: 1.65, accent: '#3b82f6', crown: false, seed: 10 },
  { x: 5.8, z: -10.8, w: 2.1, h: 10.2, d: 2.1, accent: '#60a5fa', crown: true, seed: 11 },
  { x: 11.2, z: -7.2, w: 2.2, h: 7.4, d: 2.2, accent: '#1d4ed8', crown: false, seed: 12 },
  // Distant center-depth skyline flanking the portal exit
  { x: -2.2, z: -14.5, w: 1.8, h: 9.0, d: 1.8, accent: '#3b82f6', crown: true, seed: 13 },
  { x: 2.2, z: -14.5, w: 1.8, h: 9.4, d: 1.8, accent: '#60a5fa', crown: true, seed: 14 },
]

function SkylineTower({ x, z, w, h, d, accent, crown, seed }) {
  const edgesGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(w, h, d)
    const edges = new THREE.EdgesGeometry(box)
    box.dispose()
    return edges
  }, [w, h, d])

  useEffect(() => () => edgesGeo.dispose(), [edgesGeo])

  const windowBands = useMemo(() => {
    const bands = []
    const rows = Math.max(4, Math.floor(h / 0.68))
    for (let i = 0; i < rows; i += 1) {
      if (seeded(seed * 31 + i) > 0.34) {
        bands.push({
          y: -h / 2 + 0.5 + i * 0.62,
          bright: seeded(seed * 17 + i) > 0.45,
        })
      }
    }
    return bands
  }, [h, seed])

  return (
    <group position={[x, h / 2 - 2.6, z]}>
      {/* Dark metallic obsidian structure */}
      <mesh>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color="#0a101d"
          metalness={0.82}
          roughness={0.28}
        />
      </mesh>

      {/* Architectural wireframe blueprint edges */}
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial color={accent} transparent opacity={0.48} />
      </lineSegments>

      {/* Subtle lit floor bands on front & inward-facing side */}
      {windowBands.map((band, idx) => (
        <mesh key={idx} position={[0, band.y, d / 2 + 0.012]}>
          <planeGeometry args={[w * 0.72, 0.07]} />
          <meshBasicMaterial
            color={band.bright ? '#93c5fd' : '#2563eb'}
            transparent
            opacity={band.bright ? 0.75 : 0.38}
          />
        </mesh>
      ))}

      {/* Rooftop spire beacon */}
      {crown && (
        <group position={[0, h / 2, 0]}>
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[w * 0.78, 0.08, d * 0.78]} />
            <meshBasicMaterial color={accent} transparent opacity={0.85} />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.018, 0.035, 0.95, 6]} />
            <meshBasicMaterial color="#93c5fd" transparent opacity={0.9} />
          </mesh>
        </group>
      )}
    </group>
  )
}

function PortalGateway({ entering }) {
  const outerRing = useRef()
  const innerRing = useRef()
  const coreMesh = useRef()

  useFrame((state, delta) => {
    const speed = entering ? 3.5 : 1
    if (outerRing.current) {
      outerRing.current.rotation.z += delta * 0.28 * speed
      outerRing.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.45) * 0.14
    }
    if (innerRing.current) {
      innerRing.current.rotation.z -= delta * 0.42 * speed
      innerRing.current.rotation.y = Math.cos(state.clock.elapsedTime * 0.5) * 0.18
    }
    if (coreMesh.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.04
      coreMesh.current.scale.setScalar(entering ? 1.35 : pulse)
    }
  })

  return (
    <group position={[0, 1.35, -4.5]}>
      {/* Outer luminous ring */}
      <mesh ref={outerRing}>
        <torusGeometry args={[2.55, 0.035, 16, 96]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.85} />
      </mesh>

      {/* Inner dashed-feel precision ring */}
      <mesh ref={innerRing}>
        <torusGeometry args={[2.05, 0.022, 12, 64]} />
        <meshBasicMaterial color="#93c5fd" transparent opacity={0.6} />
      </mesh>

      {/* Subtle architectural hexagon frame */}
      <mesh ref={coreMesh} rotation={[0, 0, Math.PI / 6]}>
        <ringGeometry args={[1.45, 1.49, 6]} />
        <meshBasicMaterial color="#60a5fa" side={THREE.DoubleSide} transparent opacity={0.5} />
      </mesh>
    </group>
  )
}

function AmbientParticles({ entering }) {
  const pointsRef = useRef()
  const count = 320

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      arr[i * 3] = (seeded(i * 3 + 1) - 0.5) * 28
      arr[i * 3 + 1] = seeded(i * 3 + 2) * 14 - 2.5
      arr[i * 3 + 2] = seeded(i * 3 + 3) * 26 - 20
    }
    return arr
  }, [])

  useFrame((state, delta) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y += delta * (entering ? 0.45 : 0.03)
    pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.25
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.075}
        color="#60a5fa"
        transparent
        opacity={0.75}
        sizeAttenuation
      />
    </points>
  )
}

function CameraRig({ pointerRef, entering }) {
  const { camera } = useThree()
  const mountProgress = useRef(0)
  const warpProgress = useRef(0)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)

    if (entering) {
      warpProgress.current = Math.min(1, warpProgress.current + dt * 1.45)
      const ease = 1 - Math.pow(1 - warpProgress.current, 3)
      camera.position.z = THREE.MathUtils.lerp(11.6, -7.5, ease)
      camera.position.y = THREE.MathUtils.lerp(1.5, 1.35, ease)
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, dt * 6)
      camera.fov = THREE.MathUtils.lerp(50, 74, ease)
      camera.updateProjectionMatrix()
      camera.lookAt(0, 1.35, -14)
      return
    }

    // Smooth cinematic zoom-in when first landing
    mountProgress.current = Math.min(1, mountProgress.current + dt * 0.75)
    const introEase = 1 - Math.pow(1 - mountProgress.current, 3)

    const targetX = pointerRef.current.x * 1.45
    const targetY = 1.45 + pointerRef.current.y * 0.75 + (1 - introEase) * 3.8
    const targetZ = 11.6 + (1 - introEase) * 9.5

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, dt * 3.4)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, dt * 3.4)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, dt * 3.4)
    camera.lookAt(pointerRef.current.x * 0.6, 1.35 + pointerRef.current.y * 0.25, -6)
  })

  return null
}

function ArchitecturalScene({ pointerRef, entering }) {
  return (
    <>
      <color attach="background" args={['#05070b']} />
      <fogExp2 attach="fog" args={['#05070b', 0.048]} />

      <ambientLight intensity={0.45} />
      <directionalLight position={[8, 16, 10]} intensity={1.3} color="#dbeafe" />
      <pointLight position={[0, 2.5, -4.5]} intensity={3.2} distance={18} color="#3b82f6" />
      <pointLight position={[-6, 4, 2]} intensity={1.4} distance={16} color="#60a5fa" />
      <pointLight position={[6, 4, 2]} intensity={1.4} distance={16} color="#2563eb" />

      {/* Ground reflection surface + infinite blueprint architectural grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.62, -6]}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#050811" metalness={0.85} roughness={0.35} />
      </mesh>
      <gridHelper args={[64, 48, '#2563eb', '#111a2e']} position={[0, -2.6, -6]} />

      <PortalGateway entering={entering} />
      <AmbientParticles entering={entering} />

      {SKYLINE_TOWERS.map((tower, idx) => (
        <SkylineTower key={idx} {...tower} />
      ))}

      <CameraRig pointerRef={pointerRef} entering={entering} />
    </>
  )
}

class WebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

export default function Entry3DPortal({ onComplete }) {
  const [entering, setEntering] = useState(false)
  const [fadingOut, setFadingOut] = useState(false)
  const pointerRef = useRef({ x: 0, y: 0 })
  const touchStartY = useRef(null)
  const triggeredRef = useRef(false)

  const triggerEntry = (instant = false) => {
    if (triggeredRef.current) return
    triggeredRef.current = true

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (instant || reducedMotion) {
      setFadingOut(true)
      setTimeout(() => onComplete(), 180)
      return
    }

    setEntering(true)
    setTimeout(() => setFadingOut(true), 460)
    setTimeout(() => onComplete(), 820)
  }

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        triggerEntry(false)
      } else if (e.key === 'Escape') {
        triggerEntry(true)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const handlePointerMove = (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1
    const ny = -((e.clientY / window.innerHeight) * 2 - 1)
    pointerRef.current = { x: nx, y: ny }
  }

  const handleWheel = (e) => {
    if (e.deltaY > 18) triggerEntry(false)
  }

  const handleTouchStart = (e) => {
    touchStartY.current = e.touches?.[0]?.clientY ?? null
  }

  const handleTouchMove = (e) => {
    if (touchStartY.current == null) return
    const currentY = e.touches?.[0]?.clientY ?? touchStartY.current
    if (touchStartY.current - currentY > 42) {
      triggerEntry(false)
    }
  }

  const cssFallback = (
    <div
      className="absolute inset-0 bg-[#05070b] overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(59,130,246,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(59,130,246,0.22) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          transform: 'perspective(540px) rotateX(60deg) scale(1.8)',
          transformOrigin: '50% 80%',
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(59,130,246,0.26),transparent_60%)]" />
    </div>
  )

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Bharat Properties 3D Welcome Experience"
      initial={{ opacity: 1 }}
      animate={{ opacity: fadingOut ? 0 : 1 }}
      transition={{ duration: 0.38, ease: 'easeOut' }}
      onPointerMove={handlePointerMove}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      className="fixed inset-0 z-[2000] bg-[#05070b] overflow-hidden select-none flex flex-col justify-between"
    >
      {/* Fullscreen Three.js 3D Scene */}
      <div className="absolute inset-0 pointer-events-none">
        <WebGLErrorBoundary fallback={cssFallback}>
          <Canvas
            dpr={[1, 1.75]}
            camera={{ position: [0, 5.2, 21], fov: 50, near: 0.1, far: 100 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <ArchitecturalScene pointerRef={pointerRef} entering={entering} />
          </Canvas>
        </WebGLErrorBoundary>
        {/* Soft vignette for crisp HUD legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#05070b] via-transparent to-[#05070b]/70" />
      </div>

      {/* Top Brand & Skip Header */}
      <header className="relative z-10 max-w-7xl w-full mx-auto px-5 pt-5 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: entering ? 0 : 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2.5 bg-[#0e131d]/80 backdrop-blur-md border border-[#20293a] rounded-full pl-2 pr-4 py-1.5"
        >
          <span className="w-7 h-7 rounded-full bg-[#3b82f6] text-white text-xs font-extrabold flex items-center justify-center shadow-lg shadow-[#3b82f6]/40">
            BP
          </span>
          <span className="text-xs font-bold tracking-wide text-[#f4f7fc]">
            Bharat Properties
          </span>
        </motion.div>

        <motion.button
          type="button"
          onClick={() => triggerEntry(true)}
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: entering ? 0 : 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="text-xs font-bold text-[#94a3b8] hover:text-[#f4f7fc] bg-[#0e131d]/80 backdrop-blur-md border border-[#20293a] hover:border-[#3b82f6]/60 rounded-full px-4 py-2 transition-colors"
        >
          Skip intro
        </motion.button>
      </header>

      {/* Center-Bottom Hero HUD */}
      <div className="relative z-10 max-w-4xl w-full mx-auto px-5 pb-10 sm:pb-14 text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: entering ? 0 : 1, y: entering ? -12 : 0 }}
          transition={{ duration: 0.55, delay: 0.12 }}
          className="inline-flex items-center gap-2 bg-[#0e131d]/85 backdrop-blur-md border border-[#20293a] rounded-full px-3.5 py-1.5 mb-5"
        >
          <span className="w-2 h-2 rounded-full bg-[#3b82f6] animate-pulse" />
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#93c5fd]">
            Interactive 3D Real Estate Gateway
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: entering ? 0 : 1, y: entering ? -20 : 0 }}
          transition={{ duration: 0.65, delay: 0.2 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.05] text-[#f4f7fc]"
        >
          Step Inside
          <br />
          <span className="bg-gradient-to-r from-[#60a5fa] via-[#93c5fd] to-[#f4f7fc] bg-clip-text text-transparent">
            India’s Skyline.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: entering ? 0 : 1, y: entering ? -16 : 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-4 max-w-xl text-sm sm:text-base text-[#94a3b8] leading-relaxed"
        >
          Explore verified homes, plots & commercial deals directly from owners — with an interactive 5 km radius map and Ask Bharat AI.
        </motion.p>

        {/* Primary 3D Entry CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: entering ? 0 : 1, scale: entering ? 1.08 : 1 }}
          transition={{ duration: 0.55, delay: 0.38 }}
          className="mt-7 flex flex-col items-center gap-4"
        >
          <button
            type="button"
            onClick={() => triggerEntry(false)}
            disabled={entering}
            className="group relative inline-flex items-center gap-3 bg-[#3b82f6] hover:bg-[#2563eb] text-white font-extrabold text-sm sm:text-base px-8 py-4 rounded-full shadow-[0_0_40px_rgba(59,130,246,0.45)] hover:shadow-[0_0_55px_rgba(96,165,250,0.65)] transition-all duration-300 active:scale-95"
          >
            <Sparkles size={17} className="text-[#dbeafe]" />
            <span>Enter Bharat Properties</span>
            <ArrowRight
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </button>

          {/* Compact feature badges */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-[#94a3b8]">
            <span className="inline-flex items-center gap-1.5 bg-[#0e131d]/75 border border-[#20293a] rounded-full px-3 py-1">
              <ShieldCheck size={12} className="text-[#60a5fa]" /> Verified Owners
            </span>
            <span className="inline-flex items-center gap-1.5 bg-[#0e131d]/75 border border-[#20293a] rounded-full px-3 py-1">
              <MapPin size={12} className="text-[#60a5fa]" /> 5 km Nearby Map
            </span>
            <span className="inline-flex items-center gap-1.5 bg-[#0e131d]/75 border border-[#20293a] rounded-full px-3 py-1">
              <Compass size={12} className="text-[#60a5fa]" /> Zero Brokerage
            </span>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: entering ? 0 : 0.75 }}
          transition={{ duration: 0.6, delay: 0.55 }}
          className="mt-6 text-[11px] font-semibold tracking-wider uppercase text-[#64748b]"
        >
          Move cursor to tilt skyline · Scroll, swipe up, or tap Enter
        </motion.p>
      </div>
    </motion.div>
  )
}
