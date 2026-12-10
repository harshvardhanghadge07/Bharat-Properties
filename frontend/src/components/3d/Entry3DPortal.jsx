import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { motion } from 'framer-motion'
import { ArrowRight, Compass, Home, MapPin, ShieldCheck } from 'lucide-react'
import * as THREE from 'three'

function ModernVillaShowcase({ entering }) {
  const groupRef = useRef()
  const poolRef = useRef()

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (groupRef.current) {
      // Steady architectural turntable showcase (no shaky cursor-tilting skyline)
      groupRef.current.rotation.y += dt * (entering ? 0.45 : 0.16)
      groupRef.current.position.y = 0.25 + Math.sin(state.clock.elapsedTime * 0.9) * 0.05
    }
    if (poolRef.current) {
      poolRef.current.material.opacity = 0.78 + Math.sin(state.clock.elapsedTime * 2.2) * 0.08
    }
  })

  return (
    <group ref={groupRef} position={[0, 0.25, 0]}>
      {/* Landscaped architectural plinth */}
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.28, 5.2]} />
        <meshStandardMaterial color="#111827" metalness={0.45} roughness={0.65} />
      </mesh>
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[6.1, 0.06, 4.9]} />
        <meshStandardMaterial color="#0f2922" metalness={0.1} roughness={0.85} />
      </mesh>

      {/* Main concrete deck & warm front entrance steps */}
      <mesh position={[-0.45, 0.04, 0.25]}>
        <boxGeometry args={[4.4, 0.14, 3.5]} />
        <meshStandardMaterial color="#1e293b" metalness={0.3} roughness={0.6} />
      </mesh>
      <mesh position={[-0.6, 0.01, 2.22]}>
        <boxGeometry args={[1.3, 0.08, 0.55]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
      <mesh position={[-0.6, -0.04, 2.55]}>
        <boxGeometry args={[1.5, 0.06, 0.45]} />
        <meshStandardMaterial color="#475569" roughness={0.5} />
      </mesh>

      {/* Infinity swimming pool along the right terrace */}
      <mesh position={[1.85, 0.02, 0.65]}>
        <boxGeometry args={[1.85, 0.12, 2.95]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh ref={poolRef} position={[1.85, 0.09, 0.65]}>
        <boxGeometry args={[1.7, 0.02, 2.8]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={0.85}
          roughness={0.12}
          metalness={0.35}
          transparent
          opacity={0.82}
        />
      </mesh>

      {/* Ground floor main villa volume */}
      <mesh position={[-0.65, 0.72, -0.25]}>
        <boxGeometry args={[3.4, 1.25, 2.4]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.42} metalness={0.08} />
      </mesh>
      {/* Ground floor dark architectural frame / overhang */}
      <mesh position={[-0.65, 1.38, -0.15]}>
        <boxGeometry args={[3.7, 0.12, 2.75]} />
        <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.35} />
      </mesh>

      {/* Warm illuminated living-room panoramic glass wall */}
      <mesh position={[-0.65, 0.72, 0.96]}>
        <planeGeometry args={[2.75, 0.96]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#f59e0b"
          emissiveIntensity={0.95}
          roughness={0.1}
        />
      </mesh>
      {/* Window mullions */}
      {[-0.9, 0, 0.9].map((mx) => (
        <mesh key={mx} position={[-0.65 + mx, 0.72, 0.975]}>
          <boxGeometry args={[0.04, 0.98, 0.03]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}
      {/* Side glass window facing pool */}
      <mesh position={[1.06, 0.72, -0.25]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.65, 0.88]} />
        <meshStandardMaterial
          color="#fde68a"
          emissive="#f59e0b"
          emissiveIntensity={0.75}
        />
      </mesh>

      {/* Second floor cantilevered penthouse suite */}
      <mesh position={[-0.2, 2.02, -0.35]}>
        <boxGeometry args={[2.85, 1.15, 2.1]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.12} />
      </mesh>
      {/* Penthouse dark architectural roof slab */}
      <mesh position={[-0.2, 2.66, -0.25]}>
        <boxGeometry args={[3.35, 0.14, 2.55]} />
        <meshStandardMaterial color="#0f172a" metalness={0.65} roughness={0.3} />
      </mesh>
      {/* Glowing blue architectural trim under roof */}
      <mesh position={[-0.2, 2.58, 1.01]}>
        <boxGeometry args={[3.28, 0.025, 0.025]} />
        <meshBasicMaterial color="#60a5fa" />
      </mesh>

      {/* Upper floor warm panoramic glass & glass balcony */}
      <mesh position={[-0.2, 2.0, 0.71]}>
        <planeGeometry args={[2.25, 0.86]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#fbbf24"
          emissiveIntensity={0.9}
        />
      </mesh>
      <mesh position={[-1.55, 1.64, 0.98]}>
        <boxGeometry args={[1.65, 0.36, 0.04]} />
        <meshStandardMaterial
          color="#60a5fa"
          transparent
          opacity={0.35}
          metalness={0.6}
          roughness={0.1}
        />
      </mesh>

      {/* Minimalist modern pine / garden accents */}
      {[
        [-2.55, 0.36, 1.55, 0.55],
        [-2.6, 0.45, -1.35, 0.7],
        [2.55, 0.38, -1.65, 0.62],
      ].map(([tx, ty, tz, s], idx) => (
        <group key={idx} position={[tx, ty, tz]}>
          <mesh position={[0, -0.22, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 0.32, 8]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <coneGeometry args={[0.26 * s + 0.12, 0.72 * s + 0.25, 7]} />
            <meshStandardMaterial color="#065f46" roughness={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function SubtleParticles() {
  const pointsRef = useRef()
  const count = 140
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      const s1 = Math.sin((i + 1) * 12.9898) * 43758.5453
      const s2 = Math.sin((i + 1) * 78.233) * 43758.5453
      const s3 = Math.sin((i + 1) * 39.425) * 43758.5453
      arr[i * 3] = ((s1 - Math.floor(s1)) - 0.5) * 20
      arr[i * 3 + 1] = (s2 - Math.floor(s2)) * 8 - 1
      arr[i * 3 + 2] = ((s3 - Math.floor(s3)) - 0.5) * 16 - 2
    }
    return arr
  }, [])

  useFrame((_, delta) => {
    if (pointsRef.current) pointsRef.current.rotation.y += delta * 0.02
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#93c5fd" transparent opacity={0.45} sizeAttenuation />
    </points>
  )
}

function VillaCameraRig({ entering }) {
  const { camera } = useThree()
  const mountProgress = useRef(0)
  const enterProgress = useRef(0)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)

    if (entering) {
      enterProgress.current = Math.min(1, enterProgress.current + dt * 1.5)
      const ease = 1 - Math.pow(1 - enterProgress.current, 3)
      camera.position.x = THREE.MathUtils.lerp(4.4, 0, ease)
      camera.position.y = THREE.MathUtils.lerp(3.1, 1.55, ease)
      camera.position.z = THREE.MathUtils.lerp(7.8, 1.4, ease)
      camera.fov = THREE.MathUtils.lerp(42, 62, ease)
      camera.updateProjectionMatrix()
      camera.lookAt(0, 1.1, 0)
      return
    }

    mountProgress.current = Math.min(1, mountProgress.current + dt * 0.85)
    const ease = 1 - Math.pow(1 - mountProgress.current, 3)

    camera.position.x = THREE.MathUtils.lerp(7.5, 4.4, ease)
    camera.position.y = THREE.MathUtils.lerp(5.2, 3.1, ease)
    camera.position.z = THREE.MathUtils.lerp(11.5, 7.8, ease)
    // Look slightly below the villa center so the 3D house sits in the upper half above the text
    camera.lookAt(0, -0.45, 0)
  })

  return null
}

function PropertyScene({ entering }) {
  return (
    <>
      <color attach="background" args={['#05070b']} />
      <fogExp2 attach="fog" args={['#05070b', 0.045]} />

      <ambientLight intensity={0.65} />
      <directionalLight position={[8, 12, 8]} intensity={1.7} color="#f8fafc" />
      <directionalLight position={[-8, 6, -4]} intensity={0.75} color="#60a5fa" />
      <pointLight position={[0, 1.4, 2.2]} intensity={1.8} distance={10} color="#fbbf24" />
      <pointLight position={[2.5, 1.2, 1.5]} intensity={1.4} distance={9} color="#38bdf8" />

      {/* Ground foundation plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 0]}>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial color="#070b14" roughness={0.7} metalness={0.3} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.13, 0]}>
        <ringGeometry args={[4.4, 4.46, 72]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.4} />
      </mesh>

      <ModernVillaShowcase entering={entering} />
      <SubtleParticles />
      <VillaCameraRig entering={entering} />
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
    setTimeout(() => setFadingOut(true), 420)
    setTimeout(() => onComplete(), 780)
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

  const fallbackBg = (
    <div
      className="absolute inset-0 bg-[#05070b]"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 38%, rgba(59,130,246,0.22), transparent 58%)',
      }}
      aria-hidden="true"
    />
  )

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Bharat Properties Welcome"
      initial={{ opacity: 1 }}
      animate={{ opacity: fadingOut ? 0 : 1 }}
      transition={{ duration: 0.36, ease: 'easeOut' }}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      className="fixed inset-0 z-[2000] bg-[#05070b] overflow-hidden select-none flex flex-col justify-between"
    >
      {/* Fullscreen 3D Luxury Property Model */}
      <div className="absolute inset-0 pointer-events-none">
        <WebGLErrorBoundary fallback={fallbackBg}>
          <Canvas
            dpr={[1, 1.75]}
            camera={{ position: [7.5, 5.2, 11.5], fov: 42, near: 0.1, far: 80 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <PropertyScene entering={entering} />
          </Canvas>
        </WebGLErrorBoundary>
        {/* Gradient vignette so the upper 3D villa pops cleanly & lower text stays readable */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#05070b] via-[#05070b]/35 to-[#05070b]/60" />
      </div>

      {/* Top Brand & Skip Header */}
      <header className="relative z-10 max-w-7xl w-full mx-auto px-5 pt-5 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: entering ? 0 : 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2.5 bg-[#0e131d]/85 backdrop-blur-md border border-[#20293a] rounded-full pl-2 pr-4 py-1.5"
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
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: entering ? 0 : 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="text-xs font-bold text-[#94a3b8] hover:text-[#f4f7fc] bg-[#0e131d]/85 backdrop-blur-md border border-[#20293a] hover:border-[#3b82f6]/60 rounded-full px-4 py-2 transition-colors"
        >
          Skip intro
        </motion.button>
      </header>

      {/* Bottom Property Entrance Content */}
      <div className="relative z-10 max-w-4xl w-full mx-auto px-5 pb-10 sm:pb-12 text-center flex flex-col items-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: entering ? 0 : 1, y: entering ? -16 : 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.06] text-[#f4f7fc]"
        >
          Find Your Next
          <br />
          <span className="bg-gradient-to-r from-[#60a5fa] via-[#93c5fd] to-[#f4f7fc] bg-clip-text text-transparent">
            Home in India.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: entering ? 0 : 1, y: entering ? -12 : 0 }}
          transition={{ duration: 0.55, delay: 0.25 }}
          className="mt-3.5 max-w-xl text-sm sm:text-base text-[#cbd5e1] leading-relaxed"
        >
          Apartments, luxury villas, plots & commercial properties — verified and direct from owners.
        </motion.p>

        {/* Primary Property Entry CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: entering ? 0 : 1, scale: entering ? 1.06 : 1 }}
          transition={{ duration: 0.5, delay: 0.34 }}
          className="mt-6 flex flex-col items-center gap-4"
        >
          <button
            type="button"
            onClick={() => triggerEntry(false)}
            disabled={entering}
            className="group relative inline-flex items-center gap-3 bg-[#3b82f6] hover:bg-[#2563eb] text-white font-extrabold text-sm sm:text-base px-8 py-4 rounded-full shadow-[0_0_40px_rgba(59,130,246,0.45)] hover:shadow-[0_0_55px_rgba(96,165,250,0.65)] transition-all duration-300 active:scale-95"
          >
            <Home size={18} className="text-[#dbeafe]" />
            <span>Explore Properties</span>
            <ArrowRight
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </button>

          {/* Property Highlights */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-[#94a3b8]">
            <span className="inline-flex items-center gap-1.5 bg-[#0e131d]/80 border border-[#20293a] rounded-full px-3 py-1">
              <ShieldCheck size={12} className="text-[#60a5fa]" /> Verified Owners
            </span>
            <span className="inline-flex items-center gap-1.5 bg-[#0e131d]/80 border border-[#20293a] rounded-full px-3 py-1">
              <MapPin size={12} className="text-[#60a5fa]" /> 5 km Nearby Map
            </span>
            <span className="inline-flex items-center gap-1.5 bg-[#0e131d]/80 border border-[#20293a] rounded-full px-3 py-1">
              <Compass size={12} className="text-[#60a5fa]" /> Zero Brokerage
            </span>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: entering ? 0 : 0.7 }}
          transition={{ duration: 0.55, delay: 0.48 }}
          className="mt-5 text-[11px] font-semibold tracking-wider uppercase text-[#64748b]"
        >
          Scroll, swipe up, or tap Explore Properties
        </motion.p>
      </div>
    </motion.div>
  )
}
