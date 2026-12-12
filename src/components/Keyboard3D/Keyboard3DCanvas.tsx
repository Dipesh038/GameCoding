import React, { Component, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  Float,
  OrbitControls,
  RoundedBox,
  Sparkles,
  Text,
} from '@react-three/drei'
import * as THREE from 'three'
import { PhysicalKeySpec } from '../../types'
import { getKeyboardRows } from '../../data/keyboardLayouts'
import { isWebGLAvailable } from '../../utils/webglSupport'
import {
  KeyboardFallback2D,
  KeyboardVisualProps,
} from './KeyboardFallback2D'
import { useSettingsStore } from '../../stores/settingsStore'

interface Extended3DProps extends KeyboardVisualProps {
  floatingCommandText?: string
  progressPercent?: number
  heightClass?: string
  showMonitor?: boolean
  terminalLinePreview?: string
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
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

function createProceduralKeyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#8080ff'
    ctx.fillRect(0, 0, 128, 128)
    for (let i = 0; i < 650; i++) {
      const x = Math.random() * 128
      const y = Math.random() * 128
      const v = 120 + Math.floor(Math.random() * 20)
      ctx.fillStyle = `rgb(${v},${v},255)`
      ctx.fillRect(x, y, 2, 2)
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  return tex
}

interface Keycap3DProps {
  spec: PhysicalKeySpec
  position: [number, number, number]
  unitSize: number
  gap: number
  isPressed: boolean
  isHighlighted: boolean
  isError: boolean
  isSuccess: boolean
  reducedMotion: boolean
  normalMap: THREE.CanvasTexture
}

function Keycap3D({
  spec,
  position,
  unitSize,
  gap,
  isPressed,
  isHighlighted,
  isError,
  isSuccess,
  reducedMotion,
  normalMap,
}: Keycap3DProps) {
  const groupRef = useRef<THREE.Group>(null)
  const matRef = useRef<THREE.MeshStandardMaterial>(null)
  const travelRef = useRef(0)

  const width = spec.width * unitSize - gap
  const depth = unitSize - gap
  const height = 0.24

  useFrame((state, delta) => {
    if (!groupRef.current || !matRef.current) return
    const targetTravel = isPressed ? -0.095 : 0
    if (reducedMotion) {
      travelRef.current = targetTravel
    } else {
      const stiffness = 1 - Math.exp(-26 * delta)
      travelRef.current = THREE.MathUtils.lerp(
        travelRef.current,
        targetTravel,
        stiffness,
      )
    }
    groupRef.current.position.y = position[1] + travelRef.current

    let targetEmissiveIntensity = 0.08
    if (isError) {
      matRef.current.emissive.set('#f43f5e')
      matRef.current.color.set('#4c0519')
      targetEmissiveIntensity = 1.65
    } else if (isSuccess) {
      matRef.current.emissive.set('#10b981')
      matRef.current.color.set('#064e3b')
      targetEmissiveIntensity = 1.6
    } else if (isPressed) {
      matRef.current.emissive.set('#22d3ee')
      matRef.current.color.set('#0e7490')
      targetEmissiveIntensity = 1.5
    } else if (isHighlighted) {
      matRef.current.emissive.set('#38bdf8')
      matRef.current.color.set('#0f2942')
      const pulse = reducedMotion
        ? 0.9
        : 0.65 + 0.45 * Math.sin(state.clock.elapsedTime * 5.2)
      targetEmissiveIntensity = pulse
    } else {
      const baseColor = spec.isModifier ? '#131d36' : '#0f172a'
      const baseEmissive =
        spec.accentColor === 'purple'
          ? '#6d28d9'
          : spec.accentColor === 'emerald'
            ? '#059669'
            : spec.accentColor === 'amber'
              ? '#d97706'
              : '#0ea5e9'
      matRef.current.color.set(baseColor)
      matRef.current.emissive.set(baseEmissive)
      targetEmissiveIntensity = spec.isModifier ? 0.16 : 0.06
    }

    matRef.current.emissiveIntensity = THREE.MathUtils.lerp(
      matRef.current.emissiveIntensity,
      targetEmissiveIntensity,
      reducedMotion ? 1 : Math.min(1, delta * 14),
    )
  })

  return (
    <group ref={groupRef} position={position}>
      <RoundedBox
        args={[width, height, depth]}
        radius={0.05}
        smoothness={3}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          ref={matRef}
          color={spec.isModifier ? '#131d36' : '#0f172a'}
          roughness={0.38}
          metalness={0.35}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(0.18, 0.18)}
          emissive="#0ea5e9"
          emissiveIntensity={0.08}
        />
      </RoundedBox>
      <Text
        position={[0, height / 2 + 0.008, 0.02]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={spec.label.length > 3 ? 0.115 : 0.155}
        color={isPressed || isError || isSuccess ? '#ffffff' : '#cbd5e1'}
        anchorX="center"
        anchorY="middle"
        maxWidth={width - 0.08}
      >
        {spec.label}
      </Text>
      {spec.subLabel && (
        <Text
          position={[0, height / 2 + 0.008, -depth * 0.23]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.09}
          color="#7dd3fc"
          anchorX="center"
          anchorY="middle"
        >
          {spec.subLabel}
        </Text>
      )}
    </group>
  )
}

function ProgressRing3D({
  percent,
  position,
  reducedMotion,
}: {
  percent: number
  position: [number, number, number]
  reducedMotion: boolean
}) {
  const ringRef = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (!ringRef.current || reducedMotion) return
    ringRef.current.rotation.z = state.clock.elapsedTime * 0.35
  })
  const arc = Math.max(0.15, (Math.min(100, percent) / 100) * Math.PI * 2)

  return (
    <group position={position}>
      <mesh>
        <torusGeometry args={[0.72, 0.05, 16, 48]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh ref={ringRef}>
        <torusGeometry args={[0.72, 0.06, 16, 48, arc]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.2}
          roughness={0.2}
        />
      </mesh>
      <Text
        position={[0, 0, 0.04]}
        fontSize={0.22}
        color="#e2e8f0"
        anchorX="center"
        anchorY="middle"
      >
        {`${Math.round(percent)}%`}
      </Text>
    </group>
  )
}

function CommandCenterScene({
  platform,
  pressedCodes,
  highlightedCodes = new Set(),
  errorCodes = new Set(),
  successCodes = new Set(),
  floatingCommandText,
  progressPercent = 0,
  showMonitor = true,
  terminalLinePreview = 'mac@terminal-quest ~ % ',
  reducedMotion,
}: Extended3DProps & { reducedMotion: boolean }) {
  const rows = useMemo(() => getKeyboardRows(platform), [platform])
  const normalMap = useMemo(() => createProceduralKeyTexture(), [])

  useEffect(() => {
    return () => {
      normalMap.dispose()
    }
  }, [normalMap])

  const unitSize = 0.66
  const gap = 0.06
  const rowWidth = 15 * unitSize
  const totalDepth = rows.length * unitSize

  return (
    <>
      <color attach="background" args={['#040712']} />
      <fog attach="fog" args={['#040712', 12, 26]} />

      <ambientLight intensity={0.48} color="#93c5fd" />
      <directionalLight
        position={[4, 9, 6]}
        intensity={1.55}
        color="#e0f2fe"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-5, 3, 2]} intensity={1.8} color="#0ea5e9" distance={14} />
      <pointLight position={[5, 3, -1]} intensity={1.4} color="#8b5cf6" distance={14} />

      {/* Futuristic Command Desk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.34, 0]} receiveShadow>
        <planeGeometry args={[32, 24]} />
        <meshStandardMaterial color="#050914" roughness={0.65} metalness={0.45} />
      </mesh>
      <gridHelper args={[24, 36, '#0ea5e9', '#0f172a']} position={[0, -0.33, 0]} />

      {/* Mechanical Keyboard Assembly */}
      <group position={[0, 0, 1.05]} rotation={[0.08, 0, 0]}>
        {/* Anodized Aluminum Chassis */}
        <RoundedBox
          args={[rowWidth + 0.56, 0.34, totalDepth + 0.52]}
          radius={0.12}
          smoothness={4}
          position={[0, -0.14, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#0b1224"
            metalness={0.82}
            roughness={0.28}
            normalMap={normalMap}
            normalScale={new THREE.Vector2(0.08, 0.08)}
          />
        </RoundedBox>

        {/* Glowing Underglow Strip */}
        <mesh position={[0, -0.28, totalDepth / 2 + 0.24]}>
          <boxGeometry args={[rowWidth + 0.3, 0.04, 0.05]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.6}
          />
        </mesh>

        {/* Individual Keycaps */}
        {rows.map((row, rIdx) => {
          let xCursor = -rowWidth / 2
          const zPos = -totalDepth / 2 + (rIdx + 0.5) * unitSize

          return row.map((spec) => {
            const keyCenterX = xCursor + (spec.width * unitSize) / 2
            xCursor += spec.width * unitSize

            return (
              <Keycap3D
                key={spec.id}
                spec={spec}
                position={[keyCenterX, 0.14, zPos]}
                unitSize={unitSize}
                gap={gap}
                isPressed={pressedCodes.has(spec.code)}
                isHighlighted={highlightedCodes.has(spec.code)}
                isError={errorCodes.has(spec.code)}
                isSuccess={successCodes.has(spec.code)}
                reducedMotion={reducedMotion}
                normalMap={normalMap}
              />
            )
          })
        })}
      </group>

      {/* Holographic 3D Terminal Monitor */}
      {showMonitor && (
        <group position={[0, 2.35, -2.15]} rotation={[0.06, 0, 0]}>
          <RoundedBox args={[8.2, 2.45, 0.16]} radius={0.1} smoothness={3} castShadow>
            <meshStandardMaterial color="#091124" metalness={0.75} roughness={0.3} />
          </RoundedBox>
          <mesh position={[0, 0, 0.09]}>
            <planeGeometry args={[7.85, 2.1]} />
            <meshStandardMaterial
              color="#030712"
              emissive="#082f49"
              emissiveIntensity={0.45}
              roughness={0.2}
            />
          </mesh>
          <Text
            position={[-3.65, 0.65, 0.12]}
            fontSize={0.18}
            color="#38bdf8"
            anchorX="left"
            anchorY="middle"
          >
            {'TERMINAL QUEST // ZLE CORE v5.9'}
          </Text>
          <Text
            position={[-3.65, 0.05, 0.12]}
            fontSize={0.22}
            color="#e2e8f0"
            anchorX="left"
            anchorY="middle"
            maxWidth={7.3}
          >
            {terminalLinePreview}
          </Text>
          <Text
            position={[-3.65, -0.65, 0.12]}
            fontSize={0.15}
            color="#a78bfa"
            anchorX="left"
            anchorY="middle"
          >
            {'macOS Terminal · Option=Meta · Ctrl+Space=Mark'}
          </Text>

          <ProgressRing3D
            percent={progressPercent}
            position={[4.85, 0.1, 0.2]}
            reducedMotion={reducedMotion}
          />
        </group>
      )}

      {/* Floating 3D Command Text */}
      {floatingCommandText && (
        <Float
          speed={reducedMotion ? 0 : 1.8}
          rotationIntensity={reducedMotion ? 0 : 0.08}
          floatIntensity={reducedMotion ? 0 : 0.35}
        >
          <Text
            position={[0, showMonitor ? 4.05 : 2.1, -1.2]}
            fontSize={0.34}
            color="#22d3ee"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.015}
            outlineColor="#082f49"
          >
            {floatingCommandText}
          </Text>
        </Float>
      )}

      {!reducedMotion && (
        <Sparkles
          count={36}
          scale={[12, 5, 7]}
          size={1.6}
          speed={0.35}
          opacity={0.45}
          color="#38bdf8"
        />
      )}

      <OrbitControls
        enablePan={false}
        minDistance={5.5}
        maxDistance={13}
        minPolarAngle={0.45}
        maxPolarAngle={1.28}
        target={[0, 0.6, 0.2]}
      />
    </>
  )
}

export function Keyboard3DCanvas(props: Extended3DProps) {
  const show3D = useSettingsStore((s) => s.show3D)
  const reducedMotion = useSettingsStore((s) => s.reducedMotion)
  const [webglOk, setWebglOk] = useState(true)

  useEffect(() => {
    setWebglOk(isWebGLAvailable())
  }, [])

  const fallback = (
    <KeyboardFallback2D
      platform={props.platform}
      pressedCodes={props.pressedCodes}
      highlightedCodes={props.highlightedCodes}
      errorCodes={props.errorCodes}
      successCodes={props.successCodes}
    />
  )

  if (!show3D || !webglOk) {
    return fallback
  }

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#040712] ${
          props.heightClass ?? 'h-[310px] md:h-[360px]'
        }`}
      >
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [0, 5.4, 6.9], fov: 44 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <CommandCenterScene {...props} reducedMotion={reducedMotion} />
        </Canvas>
        <div className="pointer-events-none absolute bottom-2.5 left-3 flex items-center gap-2 rounded-full border border-cyan-500/25 bg-slate-950/75 px-3 py-1 text-[11px] text-slate-300 backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
          <span>3D WebGL Command Rig · Drag to orbit · Scroll to zoom</span>
        </div>
      </div>
    </WebGLErrorBoundary>
  )
}
