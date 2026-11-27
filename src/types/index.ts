// ============ 通用类型定义 ============

/** 支持的手语语言（第一阶段仅 CSL 有效） */
export type SignLanguage = 'CSL' | 'ASL' | 'BSL' | 'BIM'

export const SIGN_LANGUAGE_LABELS: Record<
  SignLanguage,
  { zh: string; en: string; available: boolean }
> = {
  CSL: { zh: '中国手语 (CSL)', en: 'Chinese Sign Language', available: true },
  ASL: { zh: '美国手语 (ASL)', en: 'American Sign Language', available: false },
  BSL: { zh: '英国手语 (BSL)', en: 'British Sign Language', available: false },
  BIM: { zh: '马来西亚手语 (BIM)', en: 'Bahasa Isyarat Malaysia', available: false },
}

/** 资源验证状态：verified=已验证真实资源；demo_placeholder=演示占位 */
export type VerificationStatus = 'verified' | 'demo_placeholder' | 'pending'

/** 词库分类 */
export type VocabularyCategory =
  | 'basics'
  | 'greetings'
  | 'numbers'
  | 'introduction'
  | 'emotion'
  | 'campus'
  | 'food'
  | 'travel'
  | 'dialogue'

// ---------- 手形（识别演示用） ----------
export type HandshapeId =
  | 'open_palm'
  | 'fist'
  | 'victory'
  | 'thumbs_up'
  | 'point_one'
  | 'iloveyou'
  | 'pinky'
  | 'three_csl'
  | 'four'
  | 'w'
  | 'ok'
  | 'call_me'

// ---------- 数字人动作（演示占位动画的关键帧） ----------

/** 单个手指的弯曲程度 0(伸直)~1(握紧)，顺序：拇指/食指/中指/无名指/小指 */
export type FingerCurls = [number, number, number, number, number]

export interface ArmPose {
  /** 肩关节欧拉角（弧度） */
  shoulder: [number, number, number]
  /** 肘部弯曲角（弧度，0=伸直） */
  elbow: number
  /** 腕部欧拉角（弧度） */
  wrist: [number, number, number]
  /** 五指弯曲 */
  fingers: FingerCurls
}

export interface PoseKeyframe {
  /** 关键帧时间点（秒，相对动作开始） */
  t: number
  right?: ArmPose
  left?: ArmPose
  /** 头部 [俯仰, 偏航]（弧度） */
  head?: [number, number]
}

export interface SignPoseData {
  /** 循环播放时长（秒） */
  duration: number
  keyframes: PoseKeyframe[]
}

// ---------- 词库 ----------

export interface SignVocabulary {
  id: string
  language: SignLanguage
  word: string
  /** 英文释义 */
  meaning: string
  /** 同义说法别名（文字转手语匹配用，如"拜拜"→再见） */
  aliases?: string[]
  category: VocabularyCategory
  /** 1=入门 2=进阶 3=挑战 */
  difficulty: 1 | 2 | 3
  /** 动作要领文字说明（帮助理解演示动作） */
  actionDescription?: string
  /** 真实动画资源（未接入为空） */
  animationUrl?: string
  /** 真实教学视频资源（未接入为空） */
  videoUrl?: string
  /** 数字人演示动作（demo_placeholder 状态下使用） */
  demoPose?: SignPoseData
  /** 演示用近似手形（识别演示模式使用，非真实手语识别） */
  demoHandshape?: HandshapeId
  /** 学习练习用标准要点（演示比对） */
  practiceTips?: {
    handShape?: { fingers: FingerCurls; label: string }
    handHeight?: { min: number; max: number; label: string }
    useBothHands?: { required: boolean; label: string }
  }
  source: string
  verificationStatus: VerificationStatus
}

// ---------- 翻译历史 ----------

export type TranslationMode = 'sign_to_text' | 'text_to_sign'

export interface TranslationRecord {
  id: string
  translationMode: TranslationMode
  sourceLanguage: SignLanguage | 'zh' | 'en'
  targetLanguage: SignLanguage | 'zh' | 'en'
  input: string
  output: string
  /** 置信度 0~1（演示模式结果会注明） */
  confidence?: number
  timestamp: number
}

// ---------- 学习 ----------

export interface LearningLesson {
  id: string
  title: string
  category: VocabularyCategory
  difficulty: 1 | 2 | 3
  vocabularyIds: string[]
  learningObjectives: string[]
  estimatedDuration: number // 分钟
}

export interface LearningProgress {
  lessonId: string
  completed: boolean
  practicedVocabulary: string[]
  attempts: number
  /** 最近一次演示相似度得分 0~100（非真实手语正确率） */
  similarityScore?: number
  lastPracticedAt?: number
}

// ---------- 情景对话 ----------

export interface DialogueTurn {
  role: 'npc' | 'user'
  text: string
  /** 用户回合需要表演的词汇 id */
  expectedVocabularyIds?: string[]
}

export interface Scenario {
  id: string
  title: string
  description: string
  icon: string
  turns: DialogueTurn[]
}

// ---------- 识别 ----------

export type RecognitionState =
  | 'idle'
  | 'waiting'
  | 'hands_detected'
  | 'recognizing'
  | 'recognized'
  | 'uncertain'
  | 'no_hands'

export interface RecognizedItem {
  id: string
  /** 识别到的词汇（演示模式下手形近似匹配） */
  word: string
  vocabularyId?: string
  handshape: HandshapeId
  confidence: number
  timestamp: number
  /** 该动作被接受时的摄像头画面截图（dataURL，演示用） */
  snapshot?: string
  /** 候选词匹配百分比列表（按分数降序，含选中词本身） */
  candidates?: Array<{ word: string; vocabId?: string; score: number; selected?: boolean }>
}

export interface HandData {
  /** 21 个关键点，坐标已归一化到 [0,1]（基于图像坐标） */
  landmarks: Array<{ x: number; y: number; z: number }>
  handedness: 'Left' | 'Right'
}
