/**
 * PT3.1 AI 动作纠错（演示比对）
 *
 * 重要说明：本模块将用户摄像头关键点与词库中的"演示标准要点"进行近似比对，
 * 相似度分数不代表真实手语表达正确率。接入真实手语标准数据后替换本实现。
 */
import type { SignVocabulary } from '../types'
import { detectHandshape, handshapeFromCurls, handCenterY } from './gestureRecognition'
import type { FrameHand } from './handTracking'

export interface PracticeFeedback {
  /** 各项检查是否通过 */
  checks: {
    handShape: boolean | null
    handHeight: boolean | null
    bothHands: boolean | null
  }
  /** 针对性反馈文案（中文） */
  messages: string[]
  /** 本帧综合得分 0~100 */
  frameScore: number
}

export interface PracticeWindowResult {
  /** 滑动窗口平均得分 0~100 */
  score: number
  messages: string[]
  stable: boolean
}

const WINDOW_SIZE = 15

export function evaluateFrame(vocab: SignVocabulary, hands: FrameHand[]): PracticeFeedback {
  const tips = vocab.practiceTips
  const messages: string[] = []
  let handShape: boolean | null = null
  let handHeight: boolean | null = null
  let bothHands: boolean | null = null

  if (!tips || hands.length === 0) {
    return { checks: { handShape: null, handHeight: null, bothHands: null }, messages: [], frameScore: 0 }
  }

  // 1) 手形检查（有标准手形数据时）
  const expectedShape = tips.handShape
    ? handshapeFromCurls(tips.handShape.fingers)
    : vocab.demoHandshape ?? null
  if (expectedShape) {
    const detected = hands.map((h) => detectHandshape(h).handshape)
    handShape = detected.includes(expectedShape)
    if (!handShape) {
      messages.push('请检查手指弯曲程度，调整手形后重试。')
    }
  }

  // 2) 手位高度检查（帧归一化坐标，y 越小越靠上）
  if (tips.handHeight && hands.length > 0) {
    const ys = hands.map(handCenterY)
    const bestY = Math.min(...ys) // 用最高的那只手判断
    handHeight = bestY >= tips.handHeight.min && bestY <= tips.handHeight.max
    if (bestY < tips.handHeight.min) {
      messages.push('请将手放低一些，保持在提示区域内。')
    } else if (bestY > tips.handHeight.max) {
      messages.push('请将手抬高一些。')
    }
  }

  // 3) 双手检查
  if (tips.useBothHands?.required) {
    bothHands = hands.length >= 2
    if (!bothHands) messages.push('这个动作需要双手配合，请把另一只手也放入画面。')
  }

  const parts = [handShape, handHeight, bothHands].filter((v): v is boolean => v !== null)
  const frameScore = parts.length
    ? Math.round((parts.filter(Boolean).length / parts.length) * 100)
    : 0

  return { checks: { handShape, handHeight, bothHands }, messages, frameScore }
}

/** 滑动窗口评估器：只有动作稳定保持一段时间后才给出评分 */
export class PracticeEvaluator {
  private scores: number[] = []

  reset() {
    this.scores = []
  }

  push(feedback: PracticeFeedback): PracticeWindowResult {
    this.scores.push(feedback.frameScore)
    if (this.scores.length > WINDOW_SIZE) this.scores.shift()
    const avg = Math.round(this.scores.reduce((a, b) => a + b, 0) / this.scores.length)
    const stable = this.scores.length >= WINDOW_SIZE
    return {
      score: avg,
      messages: feedback.messages,
      stable,
    }
  }
}
