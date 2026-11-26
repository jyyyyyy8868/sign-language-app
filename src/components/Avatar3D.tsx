/**
 * Avatar3D — 3D 数字人展示模块（React Three Fiber）
 *
 * 说明：程序化构建的简洁人物模型，可控制肩/肘/腕/手指关节。
 * 动作由词库中的关键帧演示数据驱动（demo_placeholder 状态，
 * 非真实手语动画资源）。支持 GLB/GLTF 骨骼动画资源的接入预留
 * （见 loadGLBAvatar 预留函数）。
 */
import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { SignPoseData, ArmPose, PoseKeyframe } from '../types'
import { REST_POSE_ARM } from '../data/vocabulary'

// ---------- 骨骼结构 ----------

interface ArmRig {
  /** +1 = 人物左臂（世界 +x），-1 = 人物右臂（世界 -x） */
  side: 1 | -1
  shoulder: THREE.Group
  elbow: THREE.Group
  hand: THREE.Group
  /** 五指（拇指,食指,中指,无名指,小指）× 3 段 */
  fingerSegs: Array<Array<THREE.Group>>
}

interface AvatarRig {
  root: THREE.Group
  head: THREE.Group
  arms: { left: ArmRig; right: ArmRig }
}

const SKIN = new THREE.MeshStandardMaterial({ color: '#F2C6A0', roughness: 0.6 })
const SKIN_DARK = new THREE.MeshStandardMaterial({ color: '#E9B58F', roughness: 0.6 })
const SHIRT = new THREE.MeshStandardMaterial({ color: '#526DFF', roughness: 0.7 })
const PANTS = new THREE.MeshStandardMaterial({ color: '#2E3350', roughness: 0.7 })
const HAIR = new THREE.MeshStandardMaterial({ color: '#2A2E3F', roughness: 0.5 })
const DARK = new THREE.MeshStandardMaterial({ color: '#23263A', roughness: 0.4 })

function createArmRig(side: 1 | -1): ArmRig {
  const shoulder = new THREE.Group()
  shoulder.position.set(side * 0.24, 0.46, 0)

  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.26, 12), SHIRT)
  upper.position.y = -0.13
  shoulder.add(upper)

  const elbow = new THREE.Group()
  elbow.position.y = -0.26
  shoulder.add(elbow)

  const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.24, 12), SKIN)
  fore.position.y = -0.12
  elbow.add(fore)

  const hand = new THREE.Group()
  hand.position.y = -0.24
  elbow.add(hand)

  // 手掌（可见度优先，掌面朝前 +z）
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.115, 0.034), SKIN_DARK)
  palm.position.y = -0.058
  hand.add(palm)

  // 四指（食指~小指）
  const fingerSegs: Array<Array<THREE.Group>> = [[], [], [], [], []]
  const xOffsets = [0.032, 0.011, -0.011, -0.032]
  for (let f = 0; f < 4; f++) {
    let parent: THREE.Group = hand
    const baseY = -0.115
    for (let s = 0; s < 3; s++) {
      const seg = new THREE.Group()
      if (s === 0) seg.position.set(xOffsets[f], baseY, 0)
      else seg.position.y = -0.038
      const bone = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.042, 0.026), SKIN)
      bone.position.y = -0.021
      seg.add(bone)
      parent.add(seg)
      parent = seg
      fingerSegs[f + 1].push(seg)
    }
  }

  // 拇指（位于掌侧，斜向外）
  const thumbRoot = new THREE.Group()
  thumbRoot.position.set(side * 0.052, -0.05, 0.014)
  thumbRoot.rotation.z = side * 0.55
  thumbRoot.rotation.x = -0.25
  hand.add(thumbRoot)
  let parent: THREE.Group = thumbRoot
  for (let s = 0; s < 2; s++) {
    const seg = new THREE.Group()
    if (s > 0) seg.position.y = -0.04
    const bone = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.044, 0.028), SKIN)
    bone.position.y = -0.022
    seg.add(bone)
    parent.add(seg)
    parent = seg
    fingerSegs[0].push(seg)
  }

  return { side, shoulder, elbow, hand, fingerSegs }
}

function createAvatarRig(): AvatarRig {
  const root = new THREE.Group()

  // 躯干
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.3, 8, 16), SHIRT)
  torso.position.y = 0.28
  torso.scale.set(1, 1, 0.72)
  root.add(torso)

  // 下肢（静态）
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.3, 6, 12), PANTS)
    leg.position.set(side * 0.09, -0.22, 0)
    root.add(leg)
  }

  // 头部
  const head = new THREE.Group()
  head.position.y = 0.55
  root.add(head)

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.08, 10), SKIN)
  neck.position.y = 0.02
  head.add(neck)

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 20), SKIN)
  skull.position.y = 0.17
  skull.scale.set(0.92, 1, 0.95)
  head.add(skull)

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.145, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), HAIR)
  hair.position.y = 0.185
  hair.scale.set(0.95, 1.02, 0.97)
  head.add(hair)

  // 面部特征（帮助观察朝向与表情）
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), DARK)
    eye.position.set(side * 0.05, 0.18, 0.125)
    head.add(eye)
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.008, 0.01), HAIR)
    brow.position.set(side * 0.05, 0.225, 0.12)
    head.add(brow)
  }
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.012, 0.01), DARK)
  mouth.position.set(0, 0.105, 0.128)
  head.add(mouth)

  const arms = { left: createArmRig(1), right: createArmRig(-1) }
  root.add(arms.left.shoulder, arms.right.shoulder)

  return { root, head, arms }
}

// ---------- 姿态采样 ----------

function lerpArmPose(a: ArmPose, b: ArmPose, t: number): ArmPose {
  const lerp3 = (p: [number, number, number], q: [number, number, number]) =>
    [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t] as [number, number, number]
  return {
    shoulder: lerp3(a.shoulder, b.shoulder),
    elbow: a.elbow + (b.elbow - a.elbow) * t,
    wrist: lerp3(a.wrist, b.wrist),
    fingers: a.fingers.map((v, i) => v + (b.fingers[i] - v) * t) as ArmPose['fingers'],
  }
}

function samplePose(data: SignPoseData, time: number): { right: ArmPose; left: ArmPose; head: [number, number] } {
  const t = Math.max(0, Math.min(time, data.duration))
  const kfs: PoseKeyframe[] = [...data.keyframes].sort((a, b) => a.t - b.t)
  let a = kfs[0]
  let b = kfs[kfs.length - 1]
  let alpha = 0
  for (let i = 0; i < kfs.length - 1; i++) {
    if (t >= kfs[i].t && t <= kfs[i + 1].t) {
      a = kfs[i]
      b = kfs[i + 1]
      alpha = (t - a.t) / Math.max(0.0001, b.t - a.t)
      break
    }
  }
  if (t <= kfs[0].t) {
    a = b = kfs[0]
    alpha = 0
  }
  const right = lerpArmPose(a.right ?? REST_POSE_ARM, b.right ?? REST_POSE_ARM, alpha)
  const left = lerpArmPose(a.left ?? REST_POSE_ARM, b.left ?? REST_POSE_ARM, alpha)
  const head: [number, number] = a.head || b.head ? [
    (a.head?.[0] ?? 0) + ((b.head?.[0] ?? 0) - (a.head?.[0] ?? 0)) * alpha,
    (a.head?.[1] ?? 0) + ((b.head?.[1] ?? 0) - (a.head?.[1] ?? 0)) * alpha,
  ] : [0, 0]
  return { right, left, head }
}

function applyArm(rig: ArmRig, pose: ArmPose) {
  rig.shoulder.rotation.set(pose.shoulder[0], pose.shoulder[1], rig.side * pose.shoulder[2])
  rig.elbow.rotation.x = -pose.elbow
  rig.hand.rotation.set(pose.wrist[0], pose.wrist[1], rig.side * pose.wrist[2])
  pose.fingers.forEach((curl, f) => {
    const segs = rig.fingerSegs[f]
    if (f === 0) {
      // 拇指
      segs.forEach((seg, i) => {
        seg.rotation.x = -curl * (i === 0 ? 0.5 : 0.4)
      })
      return
    }
    segs.forEach((seg, i) => {
      seg.rotation.x = -curl * (i === 0 ? 1.0 : 0.85)
    })
  })
}

// ---------- 场景组件 ----------

const DEFAULT_VIEW: Record<string, [number, number, number]> = {
  front: [0, 0.25, 2.0],
  left: [-1.4, 0.25, 1.4],
  right: [1.4, 0.25, 1.4],
}

function CameraRig({ view, viewNonce }: { view: string; viewNonce: number }) {
  const camera = useThree((s) => s.camera)
  useEffect(() => {
    const pos = DEFAULT_VIEW[view] ?? DEFAULT_VIEW.front
    camera.position.set(...pos)
    camera.lookAt(0, 0.2, 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, viewNonce, camera])
  return null
}

function AvatarMesh({
  poseData,
  playing,
  speed,
  timeRef,
  onLoop,
}: {
  poseData: SignPoseData | null
  playing: boolean
  speed: number
  timeRef: React.MutableRefObject<number>
  onLoop?: () => void
}) {
  const rig = useMemo(() => createAvatarRig(), [])
  const onLoopRef = useRef(onLoop)
  onLoopRef.current = onLoop
  const playingRef = useRef(playing)
  playingRef.current = playing
  const speedRef = useRef(speed)
  speedRef.current = speed
  const poseDataRef = useRef(poseData)
  poseDataRef.current = poseData

  useEffect(() => {
    return () => {
      rig.root.traverse((obj) => {
        const mesh = obj as THREE.Mesh
        if (mesh.geometry) mesh.geometry.dispose()
      })
    }
  }, [rig])

  useFrame((_, dt) => {
    const data = poseDataRef.current
    if (!data) return
    if (playingRef.current) {
      timeRef.current += Math.min(dt, 0.1) * speedRef.current
      if (timeRef.current >= data.duration) {
        timeRef.current = 0
        onLoopRef.current?.()
      }
    }
    const pose = samplePose(data, timeRef.current)
    applyArm(rig.arms.left, pose.left)
    applyArm(rig.arms.right, pose.right)
    rig.head.rotation.x = pose.head[0]
    rig.head.rotation.y = pose.head[1]
    // 轻微的待机呼吸感
    rig.root.position.y = Math.sin(performance.now() / 900) * 0.006
  })

  return <primitive object={rig.root} />
}

export interface Avatar3DProps {
  poseData: SignPoseData | null
  playing: boolean
  speed?: number
  timeRef: React.MutableRefObject<number>
  onLoop?: () => void
  view?: 'front' | 'left' | 'right'
  viewNonce?: number
  className?: string
}

export default function Avatar3D({
  poseData,
  playing,
  speed = 1,
  timeRef,
  onLoop,
  view = 'front',
  viewNonce = 0,
  className = '',
}: Avatar3DProps) {
  return (
    <div className={`relative aspect-square w-full overflow-hidden rounded-2xl bg-gradient-to-b from-primary-100 to-primary-50 dark:from-[#1c2236] dark:to-[#141824] ${className}`}>
      <Canvas
        camera={{ position: DEFAULT_VIEW.front, fov: 38 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[2, 3, 4]} intensity={1.1} />
        <directionalLight position={[-3, 2, -2]} intensity={0.3} />
        <AvatarMesh poseData={poseData} playing={playing} speed={speed} timeRef={timeRef} onLoop={onLoop} />
        <CameraRig view={view} viewNonce={viewNonce} />
        <OrbitControls
          target={[0, 0.2, 0]}
          enablePan={false}
          minDistance={1.2}
          maxDistance={3.5}
          maxPolarAngle={Math.PI * 0.75}
        />
      </Canvas>
    </div>
  )
}
