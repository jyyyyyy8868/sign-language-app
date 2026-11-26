/**
 * MediaPipe Hand Landmarker 封装
 * 模型与 WASM 从官方 CDN 加载，需要网络；加载失败时给出明确错误状态。
 */
import { FilesetResolver, HandLandmarker, type HandLandmarkerResult } from '@mediapipe/tasks-vision'

const WASM_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
const HAND_MODEL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

let handLandmarkerPromise: Promise<HandLandmarker> | null = null

export async function getHandLandmarker(): Promise<HandLandmarker> {
  if (!handLandmarkerPromise) {
    handLandmarkerPromise = (async () => {
      const fileset = await FilesetResolver.forVisionTasks(WASM_BASE)
      return HandLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: HAND_MODEL, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      })
    })().catch((err) => {
      handLandmarkerPromise = null
      throw err
    })
  }
  return handLandmarkerPromise
}

export type { HandLandmarkerResult }

/** MediaPipe 手部 21 关键点连接关系（用于骨骼绘制） */
export const HAND_CONNECTIONS: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
]

/** 手部关键点数据（归一化图像坐标） */
export interface FrameHand {
  landmarks: Array<{ x: number; y: number; z: number }>
  handedness: 'Left' | 'Right'
}

export function extractHands(result: HandLandmarkerResult): FrameHand[] {
  if (!result?.landmarks?.length) return []
  return result.landmarks.map((lm, i) => ({
    landmarks: lm.map((p) => ({ x: p.x, y: p.y, z: p.z })),
    handedness: (result.handedness?.[i]?.[0]?.categoryName as 'Left' | 'Right') ?? 'Right',
  }))
}
