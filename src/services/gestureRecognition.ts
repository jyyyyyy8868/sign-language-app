/**
 * 手形检测与识别引擎（演示模式）
 *
 * 重要说明：本模块基于手部关键点的几何规则做"手形近似检测"，
 * 不是经过训练的完整手语识别模型。识别结果仅在 UI 中以"演示模式"标注。
 */
import type { HandshapeId, FingerCurls } from '../types'
import { VOCABULARY, getVocabularyById } from '../data/vocabulary'
import type { FrameHand } from './handTracking'

export interface HandshapeResult {
  handshape: HandshapeId | null
  /** 五指伸展状态 [拇指,食指,中指,无名指,小指] */
  extensions: boolean[]
  confidence: number
}

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

/** 判断单个手指是否伸展（指尖到手腕距离 > 第二关节到手腕距离的 1.12 倍） */
function fingerExtended(lm: Array<{ x: number; y: number; z: number }>, tip: number, pip: number, wrist = 0) {
  return dist(lm[tip], lm[wrist]) > dist(lm[pip], lm[wrist]) * 1.12
}

/** 基于关键点判断手形 */
export function detectHandshape(hand: FrameHand): HandshapeResult {
  const lm = hand.landmarks
  if (!lm || lm.length < 21) return { handshape: null, extensions: [], confidence: 0 }

  // 拇指：指尖到小指根部的距离明显大于第二关节到小指根部
  const thumbExtended =
    dist(lm[4], lm[17]) > dist(lm[3], lm[17]) * 1.15
  const index = fingerExtended(lm, 8, 6)
  const middle = fingerExtended(lm, 12, 10)
  const ring = fingerExtended(lm, 16, 14)
  const pinky = fingerExtended(lm, 20, 18)
  const ext = [thumbExtended, index, middle, ring, pinky]

  const shape = classify(ext)
  return { handshape: shape, extensions: ext, confidence: shape ? 0.9 : 0 }
}

function classify(e: boolean[]): HandshapeId | null {
  const [t, i, m, r, p] = e
  if (t && i && m && r && p) return 'open_palm'
  if (!t && !i && !m && !r && !p) return 'fist'
  if (!t && i && !m && !r && !p) return 'point_one'
  if (!t && i && m && !r && !p) return 'victory'
  if (t && !i && !m && !r && !p) return 'thumbs_up'
  if (!t && !i && !m && !r && p) return 'pinky'
  if (t && i && m && !r && !p) return 'three_csl'
  if (!t && i && m && r && p) return 'four'
  if (!t && i && m && r && !p) return 'w'
  if (t && i && !m && !r && !p) return 'ok'
  if (t && !i && !m && !r && p) return 'call_me'
  if (!t && i && !m && !r && p) return 'iloveyou'
  return null
}

/** 由练习标准手指弯曲数据推导期望手形 */
export function handshapeFromCurls(curls: FingerCurls): HandshapeId | null {
  const ext = curls.map((c) => c < 0.5)
  return classify(ext as boolean[])
}

// ---------- 时序平滑与稳定检测 ----------

const WINDOW_SIZE = 12 // ~0.4s @30fps
const HOLD_FRAMES = 8 // 需要连续窗口内 8 帧以上同手形
const DEDUPE_INTERVAL = 2500 // 相同结果去重间隔(ms)

export interface RecognitionAccept {
  handshape: HandshapeId
  confidence: number
  word: string
  vocabularyId?: string
}

/** 手形时序识别引擎（演示模式） */
export class RecognitionEngine {
  private window: Array<HandshapeId | null> = []
  private lastAccepted: { shape: HandshapeId; time: number } | null = null

  reset() {
    this.window = []
    this.lastAccepted = null
  }

  /** 查询当前窗口状态（用于识别状态展示） */
  peek(): { top: HandshapeId | null; count: number; distinct: number } {
    if (this.window.length === 0) return { top: null, count: 0, distinct: 0 }
    const counts = new Map<HandshapeId, number>()
    for (const s of this.window) {
      if (s) counts.set(s, (counts.get(s) ?? 0) + 1)
    }
    let top: HandshapeId | null = null
    let topCount = 0
    for (const [s, c] of counts) {
      if (c > topCount) {
        top = s
        topCount = c
      }
    }
    return { top, count: topCount, distinct: counts.size }
  }

  /** 每帧喂入当前检测手形，返回是否接受出一个稳定结果 */
  update(shape: HandshapeId | null, handsCount: number): RecognitionAccept | null {
    this.window.push(shape)
    if (this.window.length > WINDOW_SIZE) this.window.shift()
    if (this.window.length < WINDOW_SIZE) return null

    // 统计窗口内主手形
    const counts = new Map<HandshapeId, number>()
    for (const s of this.window) {
      if (s) counts.set(s, (counts.get(s) ?? 0) + 1)
    }
    let top: HandshapeId | null = null
    let topCount = 0
    for (const [s, c] of counts) {
      if (c > topCount) {
        top = s
        topCount = c
      }
    }
    if (!top || topCount < HOLD_FRAMES) return null

    const stability = topCount / WINDOW_SIZE
    if (stability < 0.7) return null // 多手形交替 → 动作不明确

    // 去重：同一手形 2.5s 内不重复输出
    const now = Date.now()
    if (this.lastAccepted && this.lastAccepted.shape === top && now - this.lastAccepted.time < DEDUPE_INTERVAL) {
      return null
    }

    const candidates = VOCABULARY.filter((v) => v.demoHandshape === top)
    this.lastAccepted = { shape: top, time: now }
    return {
      handshape: top,
      confidence: Math.min(0.95, stability * 0.9 + handsCount * 0.02),
      word: candidates[0]?.word ?? shapeLabel(top),
      vocabularyId: candidates[0]?.id,
    }
  }
}

const SHAPE_LABELS: Record<HandshapeId, { zh: string; en: string }> = {
  open_palm: { zh: '张开手掌', en: 'Open palm' },
  fist: { zh: '握拳', en: 'Fist' },
  victory: { zh: '胜利手形', en: 'Victory' },
  thumbs_up: { zh: '竖拇指', en: 'Thumbs up' },
  point_one: { zh: '伸出食指', en: 'Index up' },
  iloveyou: { zh: 'ILY 手形', en: 'ILY handshape' },
  pinky: { zh: '伸出小指', en: 'Pinky up' },
  three_csl: { zh: '三指手形', en: 'Three fingers' },
  four: { zh: '四指手形', en: 'Four fingers' },
  w: { zh: 'W 手形', en: 'W handshape' },
  ok: { zh: 'OK 手形', en: 'OK' },
  call_me: { zh: '六字手形', en: 'Call me' },
}

export function shapeLabel(shape: HandshapeId): string {
  const lang = localStorage.getItem('sb-lang-hint') === 'en' ? 'en' : 'zh'
  return SHAPE_LABELS[shape]?.[lang] ?? shape
}

/** 手掌中心高度（图像归一化坐标，y 越小越靠上） */
export function handCenterY(hand: FrameHand): number {
  const lm = hand.landmarks
  const ids = [0, 5, 9, 13, 17]
  return ids.reduce((sum, i) => sum + lm[i].y, 0) / ids.length
}

// ---------- 整段连续识别：多特征评分（手形 + 手位高度 + 双手 + 稳定度） ----------

export interface FrameFeatures {
  /** 主手手形 */
  shape: HandshapeId | null
  handsCount: number
  /** 位置最高那只手的中心 y（0~1，越小越靠上） */
  centerY: number
  centerX: number
}

/** 从一帧手部数据提取评分特征 */
export function extractFeatures(hands: FrameHand[]): FrameFeatures | null {
  if (hands.length === 0) return null
  let best = hands[0]
  let bestY = handCenterY(hands[0])
  for (const h of hands.slice(1)) {
    const y = handCenterY(h)
    if (y < bestY) {
      bestY = y
      best = h
    }
  }
  const shape = detectHandshape(best).handshape
  const lm = best.landmarks
  const centerX = lm.reduce((s, p) => s + p.x, 0) / lm.length
  return { shape, handsCount: hands.length, centerY: bestY, centerX }
}

export interface VocabScore {
  vocabId: string
  word: string
  /** 0~100 匹配百分比 */
  score: number
  shapeMatch: boolean
}

/**
 * 对词库全部词汇按当前帧特征评分。
 * 评分维度：手形匹配（基础 48）→ 手位高度（practiceTips.handHeight，+24）→
 * 双手要求（+14/-10）→ 稳定度由引擎在窗口层面补充。
 * 目的：同一手形下的多个词按"手放的高度/是否双手"区分开，而不是永远返回第一个。
 */
export function scoreVocabularies(f: FrameFeatures | null): VocabScore[] {
  const out: VocabScore[] = []
  for (const v of VOCABULARY) {
    const tips = v.practiceTips
    const expected = tips?.handShape
      ? handshapeFromCurls(tips.handShape.fingers)
      : (v.demoHandshape ?? null)
    const shapeMatch = Boolean(f?.shape && expected && expected === f.shape)
    let score: number
    if (!f || !f.shape) {
      score = 0
    } else if (shapeMatch) {
      score = 48
      if (tips?.handHeight) {
        if (f.centerY >= tips.handHeight.min && f.centerY <= tips.handHeight.max) score += 24
      } else {
        score += 12
      }
      const needBoth = tips?.useBothHands?.required === true
      if (needBoth) score += f.handsCount >= 2 ? 14 : -10
      else score += f.handsCount === 1 ? 10 : 4
      score = Math.min(96, Math.max(0, score))
    } else {
      score = 6
    }
    out.push({ vocabId: v.id, word: v.word, score, shapeMatch })
  }
  return out.sort((a, b) => b.score - a.score)
}

const S_WINDOW = 14 // 评分滑动窗口（帧）
const S_ACCEPT_SCORE = 52 // top1 窗口平均分接受阈值
const S_STREAK = 9 // top1 需连续保持的帧数（动作稳定）
const S_DEDUPE = 2800 // 同词去重间隔(ms)

export interface SentenceAccept {
  vocabId: string
  word: string
  handshape: HandshapeId
  /** 0~1，等于 top1 百分比 */
  confidence: number
  /** 候选词百分比列表（降序，含选中词） */
  candidates: Array<{ word: string; vocabId: string; score: number; selected: boolean }>
}

/**
 * 整段连续识别引擎：连续观察，稳定后把该动作追加进句子，
 * 输出该动作的最佳匹配词与全部候选百分比。
 */
export class SentenceRecognitionEngine {
  private scores: Array<Record<string, number>> = []
  private streak = 0
  private lastTopId: string | null = null
  private lastAccepted: { id: string; time: number } | null = null

  reset() {
    this.scores = []
    this.streak = 0
    this.lastTopId = null
    this.lastAccepted = null
  }

  update(f: FrameFeatures | null): SentenceAccept | null {
    // 空手帧清空窗口——动作之间自然断开
    if (!f || !f.shape) {
      this.scores = []
      this.streak = 0
      this.lastTopId = null
      return null
    }
    const map: Record<string, number> = {}
    for (const s of scoreVocabularies(f)) map[s.vocabId] = s.score
    this.scores.push(map)
    if (this.scores.length > S_WINDOW) this.scores.shift()
    if (this.scores.length < S_WINDOW) return null

    // 窗口平均分排序
    const avg = new Map<string, number>()
    for (const m of this.scores) {
      for (const [id, sc] of Object.entries(m)) {
        avg.set(id, (avg.get(id) ?? 0) + sc / this.scores.length)
      }
    }
    const ranked = [...avg.entries()].sort((a, b) => b[1] - a[1])
    const [topId, topScore] = ranked[0]

    if (topId === this.lastTopId) this.streak++
    else {
      this.streak = 1
      this.lastTopId = topId
    }

    if (this.streak < S_STREAK || topScore < S_ACCEPT_SCORE) return null

    const now = Date.now()
    if (this.lastAccepted?.id === topId && now - this.lastAccepted.time < S_DEDUPE) return null

    this.lastAccepted = { id: topId, time: now }
    this.streak = 0
    this.lastTopId = null

    const vocab = getVocabularyById(topId)
    if (!vocab) return null
    const candidates = ranked
      .slice(0, 6)
      .map(([id, sc]) => {
        const v = getVocabularyById(id)
        return {
          word: v?.word ?? id,
          vocabId: id,
          score: Math.round(sc),
          selected: id === topId,
        }
      })
      .filter((c) => c.score > 0)

    return {
      vocabId: vocab.id,
      word: vocab.word,
      handshape: vocab.demoHandshape ?? f.shape,
      confidence: Math.min(0.96, topScore / 100),
      candidates,
    }
  }
}
