import React, { Component, Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-[74%] h-[74%] rounded-full bg-gradient-to-br from-[#B84A0B] via-[#8F2C04] to-[#591502] shadow-2xl border-4 border-[#C7C6C2]" />
        </div>
      )
    }
    return this.props.children
  }
}

/**
 * Lightweight 256x256 procedural khoya crust textures for crisp rendering & instant upload.
 */
function useGulabJamunTextures() {
  return useMemo(() => {
    const size = 256
    const colorCanvas = document.createElement('canvas')
    const bumpCanvas = document.createElement('canvas')
    colorCanvas.width = bumpCanvas.width = size
    colorCanvas.height = bumpCanvas.height = size

    const cCtx = colorCanvas.getContext('2d')
    const bCtx = bumpCanvas.getContext('2d')

    const baseGrad = cCtx.createRadialGradient(
      size * 0.42,
      size * 0.35,
      size * 0.05,
      size * 0.5,
      size * 0.5,
      size * 0.65
    )
    baseGrad.addColorStop(0, '#C8540D')
    baseGrad.addColorStop(0.45, '#A23505')
    baseGrad.addColorStop(0.85, '#762102')
    baseGrad.addColorStop(1, '#581501')
    cCtx.fillStyle = baseGrad
    cCtx.fillRect(0, 0, size, size)

    bCtx.fillStyle = '#808080'
    bCtx.fillRect(0, 0, size, size)

    let seed = 1975
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }

    for (let i = 0; i < 200; i++) {
      const x = rand() * size
      const y = rand() * size
      const r = 3 + rand() * 12
      const warm = rand() > 0.45
      cCtx.fillStyle = warm
        ? `rgba(218, 102, 20, ${0.05 + rand() * 0.08})`
        : `rgba(68, 16, 2, ${0.06 + rand() * 0.09})`
      cCtx.beginPath()
      cCtx.arc(x, y, r, 0, Math.PI * 2)
      cCtx.fill()
    }

    for (let i = 0; i < 850; i++) {
      const x = rand() * size
      const y = rand() * size
      const r = 0.7 + rand() * 1.9
      const bright = rand() > 0.55

      cCtx.fillStyle = bright
        ? `rgba(232, 128, 38, ${0.08 + rand() * 0.14})`
        : `rgba(52, 11, 1, ${0.12 + rand() * 0.18})`
      cCtx.beginPath()
      cCtx.arc(x, y, r, 0, Math.PI * 2)
      cCtx.fill()

      const bVal = bright ? 165 + Math.floor(rand() * 55) : 65 + Math.floor(rand() * 45)
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`
      bCtx.beginPath()
      bCtx.arc(x, y, r * 1.15, 0, Math.PI * 2)
      bCtx.fill()
    }

    const colorMap = new THREE.CanvasTexture(colorCanvas)
    colorMap.colorSpace = THREE.SRGBColorSpace
    colorMap.wrapS = colorMap.wrapT = THREE.RepeatWrapping

    const bumpMap = new THREE.CanvasTexture(bumpCanvas)
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping

    return { colorMap, bumpMap }
  }, [])
}

function useBrushedSteelTexture() {
  return useMemo(() => {
    const size = 128
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#909090'
    ctx.fillRect(0, 0, size, size)

    for (let y = 0; y < size; y++) {
      const shade = 128 + Math.round(Math.sin(y * 1.1) * 14 + (Math.random() - 0.5) * 20)
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`
      ctx.fillRect(0, y, size, 1)
    }

    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(3, 2)
    return tex
  }, [])
}

// Exact cluster layout matching the silhouette of the gulab jamun bowl in ./references/Frame 1.png
const JAMUN_CLUSTER = [
  { pos: [-0.04, 0.72, -0.78], scale: [0.47, 0.44, 0.45], rot: [0.2, 0.4, -0.15], tint: '#C24D0B' },
  { pos: [-0.74, 0.36, -0.38], scale: [0.45, 0.42, 0.47], rot: [-0.1, 0.9, 0.2], tint: '#B23E07' },
  { pos: [0.46, 0.34, -0.42], scale: [0.44, 0.42, 0.44], rot: [0.3, -0.6, 0.1], tint: '#BA4508' },
  { pos: [0.84, 0.25, -0.06], scale: [0.47, 0.45, 0.49], rot: [0.15, 0.3, -0.25], tint: '#B94207' },
  { pos: [0.02, 0.43, -0.18], scale: [0.46, 0.44, 0.44], rot: [-0.25, 0.5, 0.1], tint: '#B64107' },
  { pos: [-0.54, 0.24, 0.08], scale: [0.46, 0.49, 0.44], rot: [0.18, -0.4, 0.12], tint: '#AE3B06' },
  { pos: [0.08, 0.24, 0.22], scale: [0.46, 0.52, 0.45], rot: [0.25, 0.2, -0.14], tint: '#BD4708' },
  { pos: [0.58, 0.06, 0.24], scale: [0.45, 0.48, 0.44], rot: [-0.15, 0.7, 0.22], tint: '#A63705' },
  { pos: [-0.88, -0.02, 0.02], scale: [0.43, 0.41, 0.43], rot: [0.1, 1.1, 0], tint: '#8F2B04' },
  { pos: [-0.46, -0.16, 0.48], scale: [0.47, 0.44, 0.46], rot: [0.3, -0.2, 0.15], tint: '#9A3104' },
  { pos: [0.24, -0.24, 0.54], scale: [0.45, 0.42, 0.46], rot: [-0.2, 0.4, -0.1], tint: '#8E2B04' },
]

function GulabJamun({ pos, scale, rot, tint, colorMap, bumpMap }) {
  return (
    <mesh position={pos} scale={scale} rotation={rot} castShadow receiveShadow>
      <sphereGeometry args={[1, 28, 22]} />
      <meshPhysicalMaterial
        color={tint}
        map={colorMap}
        bumpMap={bumpMap}
        bumpScale={0.026}
        roughness={0.34}
        metalness={0.02}
        clearcoat={0.94}
        clearcoatRoughness={0.13}
        ior={1.48}
        reflectivity={0.85}
        sheen={0.3}
        sheenColor="#FFB866"
      />
    </mesh>
  )
}

function SteelKatoriBowl({ steelTexture }) {
  const bowlGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.78),
      new THREE.Vector2(0.58, -0.78),
      new THREE.Vector2(0.65, -0.73),
      new THREE.Vector2(1.02, -0.58),
      new THREE.Vector2(1.30, -0.32),
      new THREE.Vector2(1.45, -0.02),
      new THREE.Vector2(1.485, 0.12),
      new THREE.Vector2(1.46, 0.15),
      new THREE.Vector2(1.42, 0.12),
      new THREE.Vector2(1.26, -0.26),
      new THREE.Vector2(0.95, -0.52),
      new THREE.Vector2(0.45, -0.66),
      new THREE.Vector2(0.0, -0.68),
    ]
    return new THREE.LatheGeometry(pts, 56)
  }, [])

  return (
    <group>
      <mesh geometry={bowlGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#C5C4C0"
          roughnessMap={steelTexture}
          bumpMap={steelTexture}
          bumpScale={0.004}
          metalness={0.78}
          roughness={0.32}
          envMapIntensity={1.15}
        />
      </mesh>

      <mesh position={[0, -0.28, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.22, 48]} />
        <meshPhysicalMaterial
          color="#4F1B02"
          roughness={0.08}
          metalness={0.05}
          clearcoat={1.0}
          clearcoatRoughness={0.06}
          ior={1.45}
          reflectivity={0.9}
        />
      </mesh>
    </group>
  )
}

function BowlScene({ groupRef }) {
  const { colorMap, bumpMap } = useGulabJamunTextures()
  const steelTexture = useBrushedSteelTexture()
  const localRef = useRef(null)

  useFrame((state, delta) => {
    const target = groupRef?.current || localRef.current
    if (!target) return

    const targetRotY = state.pointer.x * 0.18
    const targetRotX = 0.08 - state.pointer.y * 0.1
    target.rotation.y = THREE.MathUtils.lerp(target.rotation.y, targetRotY, Math.min(1, delta * 4.5))
    target.rotation.x = THREE.MathUtils.lerp(target.rotation.x, targetRotX, Math.min(1, delta * 4.5))
    target.position.y = Math.sin(state.clock.elapsedTime * 1.15) * 0.03
  })

  return (
    <>
      <ambientLight intensity={0.76} color="#FFF8EA" />
      <directionalLight
        position={[-4.5, 6.5, 4.2]}
        intensity={2.6}
        color="#FFF3DB"
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[4.5, 3.2, 3.5]} intensity={1.15} color="#FFE8C8" />
      <directionalLight position={[0.4, 5.5, -4.0]} intensity={1.75} color="#FFFBF0" />

      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFF7E4"
          position={[-4, 5, 3]}
          scale={[6, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={1.5}
          color="#FFE9C7"
          position={[4, 3, 2]}
          scale={3.5}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.2}
          color="#FFFFFF"
          position={[0, 6, -2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={5}
        />
      </Environment>

      <group
        ref={(node) => {
          localRef.current = node
          if (groupRef) groupRef.current = node
        }}
        position={[0, -0.05, 0]}
      >
        <SteelKatoriBowl steelTexture={steelTexture} />
        {JAMUN_CLUSTER.map((item, idx) => (
          <GulabJamun
            key={idx}
            pos={item.pos}
            scale={item.scale}
            rot={item.rot}
            tint={item.tint}
            colorMap={colorMap}
            bumpMap={bumpMap}
          />
        ))}
      </group>

      {/* Single-frame baked soft contact shadow under the katori bowl */}
      <ContactShadows
        position={[0, -0.88, 0]}
        opacity={0.42}
        scale={5.2}
        blur={2.1}
        far={2.6}
        resolution={256}
        frames={1}
        color="#2B1B0D"
      />
    </>
  )
}

export default function GulabJamunBowlCanvas({ bowlWrapperRef, sceneGroupRef }) {
  return (
    <div
      ref={bowlWrapperRef}
      className="relative w-[min(64vw,430px)] h-[min(64vw,430px)] sm:w-[min(46vw,500px)] sm:h-[min(46vw,500px)] lg:w-[min(37vw,550px)] lg:h-[min(37vw,550px)] will-change-transform cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D bowl of warm gulab jamuns"
    >
      <WebGLErrorBoundary>
        <Suspense fallback={null}>
          <Canvas
            shadows
            dpr={[1, 1.5]}
            camera={{ position: [0, 3.65, 3.65], fov: 38 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.06,
            }}
            style={{ width: '100%', height: '100%', background: 'transparent' }}
          >
            <BowlScene groupRef={sceneGroupRef} />
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>
    </div>
  )
}
