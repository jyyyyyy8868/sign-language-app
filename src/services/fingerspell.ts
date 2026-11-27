/**
 * 手指字母拼写（Fingerspelling）服务
 *
 * 真实手语中对没有专用手势的词，标准做法是按拼音用手指字母逐个拼出。
 * 本模块将任意词转成拼音字母序列，生成数字人可播放的手指字母演示动作。
 *
 * 重要说明：26 个字母姿态为程序化演示数据（近似中国手指字母），
 * 不是经人工验证的真实手指字母资源，接入真实资源后替换。
 */
import { pinyin } from 'pinyin-pro'
import { arm, kf, SOURCE_DEMO } from '../data/vocabulary'
import type { SignVocabulary, ArmPose, PoseKeyframe } from '../types'

/** 拼写上限：防止未匹配的长句导致播放时间过长 */
const MAX_LETTERS = 14

const LETTER_STEP = 0.55 // 每个字母停留秒数

/** 26 个字母的手指姿态（角度制，见 arm() 参数说明） */
const LETTER_POSES: Record<string, ArmPose> = {
  A: arm(60, 12, 95, 0, [1, 1, 1, 1, 1]),
  B: arm(60, 12, 95, 0, [0.5, 0, 0, 0, 0]),
  C: arm(60, 12, 95, 35, [0.35, 0.35, 0.35, 0.35, 0.35]),
  D: arm(60, 12, 95, 0, [0.15, 0, 0.4, 1, 1]),
  E: arm(60, 12, 95, 30, [0.75, 0.75, 0.75, 0.75, 0.75]),
  F: arm(60, 12, 95, 0, [0.15, 0.15, 0, 0, 0]),
  G: arm(55, 12, 100, 0, [1, 0, 1, 1, 1], 45),
  H: arm(55, 12, 100, 0, [1, 0, 0, 1, 1], 45),
  I: arm(60, 12, 95, 0, [1, 1, 1, 1, 0]),
  K: arm(65, 12, 90, 0, [0, 0, 0, 1, 1], 20),
  L: arm(60, 12, 95, 0, [0, 0, 1, 1, 1]),
  M: arm(60, 12, 95, 0, [0.85, 0.45, 0.45, 1, 1]),
  N: arm(60, 12, 95, 0, [0.85, 0.45, 1, 1, 1]),
  O: arm(60, 12, 95, 20, [0.3, 0.3, 0.3, 0.3, 0.3]),
  P: arm(65, 12, 90, 55, [0, 0, 0, 1, 1], 20),
  Q: arm(55, 12, 100, 55, [1, 0, 1, 1, 1], 45),
  R: arm(60, 12, 95, 0, [1, 0, 0.15, 1, 1]),
  S: arm(60, 12, 95, 15, [1, 1, 1, 1, 1]),
  T: arm(60, 12, 95, 0, [0.3, 1, 1, 1, 1]),
  U: arm(60, 12, 95, 0, [1, 0, 0, 1, 1]),
  V: arm(60, 12, 95, 0, [1, 0, 0, 1, 1], 25),
  W: arm(60, 12, 95, 0, [1, 0, 0, 0, 1]),
  X: arm(60, 12, 95, 0, [1, 0.55, 1, 1, 1]),
  Y: arm(60, 12, 95, 0, [0, 1, 1, 1, 0]),
}

/** 把任意文本转成拼音字母序列（英文字母直接保留），超出上限截断 */
export function spellLetters(text: string): string[] {
  const py = pinyin(text, { toneType: 'none', type: 'array' })
  const out: string[] = []
  for (const seg of py) {
    for (const ch of seg) {
      const up = ch.toUpperCase()
      if (up >= 'A' && up <= 'Z') out.push(up)
      if (out.length >= MAX_LETTERS) return out
    }
  }
  return out
}

/** 构造单个字母的关键帧（J 和 Z 需要手腕运动轨迹，用多帧表现） */
function letterKeyframes(letter: string, t: number): { frames: PoseKeyframe[]; dur: number } {
  if (letter === 'J') {
    // 小指伸出画一个 J 形轨迹
    return {
      frames: [kf(t, arm(60, 12, 95, 0, [1, 1, 1, 1, 0], 35)), kf(t + 0.3, arm(60, 12, 95, 0, [1, 1, 1, 1, 0], -15)), kf(t + 0.55, arm(60, 12, 95, 0, [1, 1, 1, 1, 0], 0))],
      dur: 0.55,
    }
  }
  if (letter === 'Z') {
    // 食指画出 Z 形轨迹
    return {
      frames: [kf(t, arm(60, 12, 95, 0, [1, 0, 1, 1, 1], 30)), kf(t + 0.2, arm(60, 12, 95, 0, [1, 0, 1, 1, 1], -30)), kf(t + 0.4, arm(60, 12, 95, 25, [1, 0, 1, 1, 1], 0)), kf(t + 0.55, arm(60, 12, 95, 25, [1, 0, 1, 1, 1], 30))],
      dur: 0.55,
    }
  }
  const pose = LETTER_POSES[letter]
  if (!pose) return { frames: [], dur: 0 }
  return { frames: [kf(t, pose)], dur: LETTER_STEP }
}

const FS_ID_PREFIX = 'fs-'

export function isFingerspellVocab(v: SignVocabulary): boolean {
  return v.id.startsWith(FS_ID_PREFIX)
}

/**
 * 为未收录词构造"手指字母拼写"演示词汇：
 * demoPose 为逐字母的关键帧序列，actionDescription 说明拼写内容。
 * 无法拼出字母（如纯标点/数字）时返回 null。
 */
export function buildFingerspellVocab(word: string): SignVocabulary | null {
  const letters = spellLetters(word)
  if (letters.length === 0) return null

  const frames: PoseKeyframe[] = []
  let t = 0
  for (const L of letters) {
    const { frames: lf, dur } = letterKeyframes(L, t)
    frames.push(...lf)
    t += Math.max(dur, LETTER_STEP)
  }
  const duration = t + 0.25

  return {
    id: `${FS_ID_PREFIX}${word}-${letters.join('')}`,
    language: 'CSL',
    word,
    meaning: `fingerspelling: ${letters.join('')}`,
    category: 'basics',
    difficulty: 2,
    actionDescription: `「${word}」暂无专用手势演示，数字人用手指字母按拼音逐个拼出：${letters.join(' - ')}${
      spellLetters(word).length >= MAX_LETTERS ? '…（过长已截断）' : ''
    }`,
    demoPose: { duration, keyframes: frames },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  }
}
