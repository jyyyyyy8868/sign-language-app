import type {
  SignVocabulary,
  VocabularyCategory,
  FingerCurls,
  ArmPose,
  PoseKeyframe,
} from '../types'

/** 词库分类显示名称 */
export const CATEGORY_LABELS: Record<VocabularyCategory, { zh: string; en: string }> = {
  basics: { zh: '基础手语', en: 'Basics' },
  greetings: { zh: '日常问候', en: 'Greetings' },
  numbers: { zh: '数字与时间', en: 'Numbers & Time' },
  introduction: { zh: '自我介绍', en: 'Introduction' },
  emotion: { zh: '情绪表达', en: 'Emotions' },
  campus: { zh: '校园生活', en: 'Campus' },
  food: { zh: '餐饮购物', en: 'Food & Shopping' },
  travel: { zh: '日常出行', en: 'Travel' },
  dialogue: { zh: '情景对话', en: 'Dialogue' },
}

// ---------- 常用手形（演示动画使用） ----------
const OPEN: FingerCurls = [0, 0, 0, 0, 0]
const FIST: FingerCurls = [1, 1, 1, 1, 1]
const POINT: FingerCurls = [1, 0, 1, 1, 1]
const TWO: FingerCurls = [1, 0, 0, 1, 1]
const THREE_CSL: FingerCurls = [0, 0, 0, 1, 1]
const FOUR: FingerCurls = [1, 0, 0, 0, 0]
const THUMBS_UP: FingerCurls = [0, 1, 1, 1, 1]
const ILY: FingerCurls = [0, 0, 1, 1, 0]
const W: FingerCurls = [1, 0, 0, 0, 1]
const PINKY: FingerCurls = [1, 1, 1, 1, 0]
const REST: FingerCurls = [0.15, 0.15, 0.15, 0.15, 0.15]

const D = Math.PI / 180

/**
 * 构造手臂姿态（角度制）
 * fwd: 手臂向前抬起角度（0=下垂，90=水平前伸，180=上举）
 * out: 手臂向外张开角度（正=向外，负=向身体中线）
 * elbow: 肘部弯曲角度（0=伸直，140=最大弯曲）
 * wristF: 手腕前屈角度（手掌上下扇动）
 * curls: 五指弯曲程度 [拇指,食指,中指,无名指,小指]
 * wristY: 手腕左右摆动角度（正=向左摆，负=向右摆）
 */
function arm(
  fwd: number,
  out: number,
  elbow: number,
  wristF: number,
  curls: FingerCurls,
  wristY = 0
): ArmPose {
  return {
    shoulder: [-fwd * D, 0, out * D],
    elbow: elbow * D,
    wrist: [-wristF * D, wristY * D, 0],
    fingers: curls,
  }
}

const REST_ARM = arm(5, 8, 5, 0, REST)

function kf(
  t: number,
  right?: ArmPose,
  left?: ArmPose,
  head?: [number, number]
): PoseKeyframe {
  return { t, right, left, head }
}

export const SOURCE_DEMO = 'SignBridge 演示数据（待接入真实资源）'

/**
 * CSL 演示词库（28 个基础词汇）
 *
 * 重要说明：
 * - verificationStatus 均为 demo_placeholder：动作与手形为演示占位数据，
 *   不是经人工验证的真实中国手语资源，接入真实资源后替换。
 * - demoHandshape 仅用于"识别演示模式"的手形近似匹配。
 * - 每个词的动作在手形 / 位置 / 运动方向 / 单双手 / 节奏上互不相同。
 */
export const VOCABULARY: SignVocabulary[] = [
  // ================= 基础 =================
  {
    id: 'w-sign-language',
    language: 'CSL',
    word: '手语',
    meaning: 'sign language',
    category: 'basics',
    difficulty: 1,
    actionDescription: '双手各竖起一根食指，举在胸前，两只手腕交替左右摆动（幅度要大），像两个手指在"对话"。',
    demoPose: {
      duration: 2.0,
      keyframes: [
        kf(0, arm(50, 20, 95, 0, POINT, 30), arm(50, 20, 95, 0, POINT, -30)),
        kf(0.5, arm(50, 20, 95, 0, POINT, -30), arm(50, 20, 95, 0, POINT, 30)),
        kf(1.0, arm(50, 20, 95, 0, POINT, 30), arm(50, 20, 95, 0, POINT, -30)),
        kf(1.5, arm(50, 20, 95, 0, POINT, -30), arm(50, 20, 95, 0, POINT, 30)),
        kf(2.0, arm(50, 20, 95, 0, POINT, 0), arm(50, 20, 95, 0, POINT, 0)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  // ================= 问候 =================
  {
    id: 'w-hello',
    language: 'CSL',
    word: '你好',
    meaning: 'hello',
    category: 'greetings',
    difficulty: 1,
    demoHandshape: 'point_one',
    actionDescription: '右手握拳只伸食指，举在胸前，然后向对方方向大幅平伸出，同时点头。',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(45, 10, 95, 0, POINT)),
        kf(0.7, arm(80, 10, 40, 0, POINT), undefined, [0.18, 0]),
        kf(1.2, arm(80, 10, 40, 0, POINT), undefined, [0.18, 0]),
        kf(1.6, arm(55, 10, 80, 0, POINT), undefined, [0, 0]),
      ],
    },
    practiceTips: {
      handShape: { fingers: POINT, label: '握拳，只伸出食指' },
      handHeight: { min: 0.42, max: 0.8, label: '手保持在胸前高度' },
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-goodbye',
    language: 'CSL',
    word: '再见',
    meaning: 'goodbye',
    category: 'greetings',
    difficulty: 1,
    demoHandshape: 'open_palm',
    actionDescription: '五指张开，手掌举到肩膀以上的高度，左右挥手两三次。',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(95, 20, 15, 0, OPEN, 35)),
        kf(0.4, arm(95, 20, 15, 0, OPEN, -35)),
        kf(0.8, arm(95, 20, 15, 0, OPEN, 35)),
        kf(1.2, arm(95, 20, 15, 0, OPEN, -35)),
        kf(1.6, arm(95, 20, 15, 0, OPEN, 0)),
      ],
    },
    practiceTips: {
      handShape: { fingers: OPEN, label: '五指张开，手掌朝向对方' },
      handHeight: { min: 0.3, max: 0.72, label: '手举到肩膀以上的高度挥动' },
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-thank-you',
    language: 'CSL',
    word: '谢谢',
    meaning: 'thank you',
    category: 'greetings',
    difficulty: 1,
    demoHandshape: 'thumbs_up',
    actionDescription: '右手举在胸前竖起大拇指，拇指向掌心方向大幅弯两下（弯到一半再伸直），像在说"感谢"。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(60, 10, 85, 0, THUMBS_UP)),
        kf(0.45, arm(60, 10, 85, 0, [0.7, 1, 1, 1, 1])),
        kf(0.9, arm(60, 10, 85, 0, THUMBS_UP)),
        kf(1.35, arm(60, 10, 85, 0, [0.7, 1, 1, 1, 1])),
        kf(1.8, arm(60, 10, 85, 0, THUMBS_UP)),
      ],
    },
    practiceTips: {
      handShape: { fingers: THUMBS_UP, label: '竖起大拇指，其余四指握拳' },
      handHeight: { min: 0.42, max: 0.85, label: '手保持在胸前高度' },
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-sorry',
    language: 'CSL',
    word: '对不起',
    meaning: 'sorry',
    category: 'greetings',
    difficulty: 1,
    demoHandshape: 'pinky',
    actionDescription: '只伸出小指、其余手指握拳，小指朝胸口方向大幅弯两下（手肘跟着收放），同时低头。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(40, 5, 110, 0, PINKY), undefined, [0.35, 0]),
        kf(0.45, arm(40, 5, 130, 0, PINKY), undefined, [0.35, 0]),
        kf(0.9, arm(40, 5, 110, 0, PINKY), undefined, [0.35, 0]),
        kf(1.35, arm(40, 5, 130, 0, PINKY), undefined, [0.35, 0]),
        kf(1.8, arm(40, 5, 110, 0, PINKY), undefined, [0.35, 0]),
      ],
    },
    practiceTips: {
      handShape: { fingers: PINKY, label: '伸出小指，其余手指握拳' },
      handHeight: { min: 0.5, max: 0.9, label: '手靠近胸口' },
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-please',
    language: 'CSL',
    word: '请',
    meaning: 'please',
    category: 'greetings',
    difficulty: 2,
    actionDescription: '手掌摊开、掌心朝上，从胸前大幅向对方方向平移推出去（手臂明显前伸），像"请坐"的邀请手势。',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(55, 25, 90, 40, OPEN)),
        kf(0.8, arm(85, 30, 45, 40, OPEN), undefined, [0.1, 0]),
        kf(1.6, arm(70, 30, 60, 40, OPEN), undefined, [0, 0]),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  // ================= 数字 =================
  {
    id: 'w-one',
    language: 'CSL',
    word: '1',
    meaning: 'one',
    category: 'numbers',
    difficulty: 1,
    demoHandshape: 'point_one',
    actionDescription: '握拳，只伸出食指竖直向上，举在胸前保持不动。',
    demoPose: {
      duration: 1.4,
      keyframes: [kf(0, arm(45, 10, 90, 0, POINT)), kf(1.4, arm(45, 10, 90, 0, POINT))],
    },
    practiceTips: {
      handShape: { fingers: POINT, label: '握拳，只伸出食指' },
      handHeight: { min: 0.45, max: 0.85, label: '手举在胸前' },
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-two',
    language: 'CSL',
    word: '2',
    meaning: 'two',
    category: 'numbers',
    difficulty: 1,
    demoHandshape: 'victory',
    actionDescription: '握拳，伸出食指和中指张开成 V 形，举在胸前。',
    demoPose: {
      duration: 1.4,
      keyframes: [kf(0, arm(45, 10, 90, 0, TWO)), kf(1.4, arm(45, 10, 90, 0, TWO))],
    },
    practiceTips: {
      handShape: { fingers: TWO, label: '伸出食指和中指，其余握拳' },
      handHeight: { min: 0.45, max: 0.85, label: '手举在胸前' },
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-three',
    language: 'CSL',
    word: '3',
    meaning: 'three',
    category: 'numbers',
    difficulty: 1,
    demoHandshape: 'three_csl',
    actionDescription: '伸出拇指、食指、中指三根手指，其余两指收拢，举在胸前。',
    demoPose: {
      duration: 1.4,
      keyframes: [kf(0, arm(45, 10, 90, 0, THREE_CSL)), kf(1.4, arm(45, 10, 90, 0, THREE_CSL))],
    },
    practiceTips: {
      handShape: { fingers: THREE_CSL, label: '拇指、食指、中指伸出' },
      handHeight: { min: 0.45, max: 0.85, label: '手举在胸前' },
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-four',
    language: 'CSL',
    word: '4',
    meaning: 'four',
    category: 'numbers',
    difficulty: 1,
    demoHandshape: 'four',
    actionDescription: '四指并拢竖起伸出，拇指收拢贴住掌心，举在胸前。',
    demoPose: {
      duration: 1.4,
      keyframes: [kf(0, arm(45, 10, 90, 0, FOUR)), kf(1.4, arm(45, 10, 90, 0, FOUR))],
    },
    practiceTips: {
      handShape: { fingers: FOUR, label: '四指并拢伸出，拇指收拢' },
      handHeight: { min: 0.45, max: 0.85, label: '手举在胸前' },
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-five',
    language: 'CSL',
    word: '5',
    meaning: 'five',
    category: 'numbers',
    difficulty: 1,
    demoHandshape: 'open_palm',
    actionDescription: '五指完全张开，手掌面向对方，举在胸前展示。',
    demoPose: {
      duration: 1.4,
      keyframes: [kf(0, arm(45, 10, 90, 35, OPEN)), kf(1.4, arm(45, 10, 90, 35, OPEN))],
    },
    practiceTips: {
      handShape: { fingers: OPEN, label: '五指完全张开' },
      handHeight: { min: 0.45, max: 0.85, label: '手举在胸前' },
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  // ================= 情绪 =================
  {
    id: 'w-i-love-you',
    language: 'CSL',
    word: '我爱你',
    meaning: 'I love you',
    category: 'emotion',
    difficulty: 1,
    demoHandshape: 'iloveyou',
    actionDescription: '拇指、食指、小指伸出，中指无名指收拢，手从胸前大幅向前方伸出（手臂明显前伸）。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(55, 15, 80, 0, ILY)),
        kf(0.9, arm(85, 35, 35, 0, ILY)),
        kf(1.8, arm(85, 35, 35, 0, ILY)),
      ],
    },
    practiceTips: {
      handShape: { fingers: ILY, label: '拇指、食指、小指伸出，中指无名指收拢' },
      handHeight: { min: 0.35, max: 0.75, label: '手举在胸前偏上位置' },
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-happy',
    language: 'CSL',
    word: '开心',
    meaning: 'happy',
    category: 'emotion',
    difficulty: 2,
    actionDescription: '双手掌心朝上摊在胸前，双手一起明显向上抬起再放下，重复两次，像捧着开心的事情往上扬。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(55, 15, 95, 30, OPEN), arm(55, 15, 95, 30, OPEN)),
        kf(0.45, arm(80, 20, 65, 30, OPEN), arm(80, 20, 65, 30, OPEN)),
        kf(0.9, arm(55, 15, 95, 30, OPEN), arm(55, 15, 95, 30, OPEN)),
        kf(1.35, arm(80, 20, 65, 30, OPEN), arm(80, 20, 65, 30, OPEN)),
        kf(1.8, arm(55, 15, 95, 30, OPEN), arm(55, 15, 95, 30, OPEN)),
      ],
    },
    practiceTips: {
      handShape: { fingers: OPEN, label: '双手五指张开，掌心朝上' },
      useBothHands: { required: true, label: '双手同时参与' },
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  // ================= 自我介绍 =================
  {
    id: 'w-me',
    language: 'CSL',
    word: '我',
    meaning: 'I / me',
    category: 'introduction',
    difficulty: 1,
    demoHandshape: 'point_one',
    actionDescription: '手臂弯曲，食指从身前明显弯回，指尖指向自己的胸口点一下。',
    demoPose: {
      duration: 1.4,
      keyframes: [
        kf(0, arm(30, 5, 110, 0, POINT)),
        kf(0.7, arm(24, 5, 135, 0, POINT)),
        kf(1.4, arm(24, 5, 135, 0, POINT)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-you',
    language: 'CSL',
    word: '你',
    meaning: 'you',
    category: 'introduction',
    difficulty: 1,
    demoHandshape: 'point_one',
    actionDescription: '食指从胸前明显伸直手臂指向对方（摄像头方向），抬到肩高。',
    demoPose: {
      duration: 1.4,
      keyframes: [
        kf(0, arm(50, 5, 85, 0, POINT)),
        kf(0.7, arm(90, 5, 10, 0, POINT)),
        kf(1.4, arm(90, 5, 10, 0, POINT)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-name',
    language: 'CSL',
    word: '名字',
    meaning: 'name',
    category: 'introduction',
    difficulty: 2,
    actionDescription: '双手各伸一根食指举在胸前，右手食指上下移动，在左手食指上明显敲两下。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(58, 2, 95, 0, POINT), arm(55, 18, 85, 0, POINT)),
        kf(0.45, arm(52, 2, 120, 0, POINT), arm(55, 18, 85, 0, POINT)),
        kf(0.9, arm(58, 2, 95, 0, POINT), arm(55, 18, 85, 0, POINT)),
        kf(1.35, arm(52, 2, 120, 0, POINT), arm(55, 18, 85, 0, POINT)),
        kf(1.8, arm(58, 2, 95, 0, POINT), arm(55, 18, 85, 0, POINT)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-friend',
    language: 'CSL',
    word: '朋友',
    meaning: 'friend',
    category: 'introduction',
    difficulty: 2,
    actionDescription: '双手食指弯成钩状互相勾住，右肘明显收放带动手指晃动两下。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(55, 15, 100, 0, [0.6, 0.5, 1, 1, 1], 20), arm(55, 15, 90, 0, [0.6, 0.5, 1, 1, 1], -20)),
        kf(0.9, arm(55, 15, 118, 0, [0.6, 0.5, 1, 1, 1], -20), arm(55, 15, 90, 0, [0.6, 0.5, 1, 1, 1], 20)),
        kf(1.8, arm(55, 15, 100, 0, [0.6, 0.5, 1, 1, 1], 20), arm(55, 15, 90, 0, [0.6, 0.5, 1, 1, 1], -20)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  // ================= 校园 =================
  {
    id: 'w-student',
    language: 'CSL',
    word: '学生',
    meaning: 'student',
    category: 'campus',
    difficulty: 2,
    actionDescription: '左手摊开掌心朝上托在下方不动，右手伸出食指，明显上下移动在左手掌心上点两下。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(62, 12, 88, 0, POINT), arm(55, 12, 90, 40, OPEN)),
        kf(0.45, arm(52, 12, 118, 0, POINT), arm(55, 12, 90, 40, OPEN)),
        kf(0.9, arm(62, 12, 88, 0, POINT), arm(55, 12, 90, 40, OPEN)),
        kf(1.35, arm(52, 12, 118, 0, POINT), arm(55, 12, 90, 40, OPEN)),
        kf(1.8, arm(62, 12, 88, 0, POINT), arm(55, 12, 90, 40, OPEN)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-teacher',
    language: 'CSL',
    word: '老师',
    meaning: 'teacher',
    category: 'campus',
    difficulty: 2,
    actionDescription: '双手各竖起一根食指举到肩高，像两支粉笔一样一上一下明显交替摆动。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(70, 15, 60, 0, POINT), arm(90, 15, 60, 0, POINT)),
        kf(0.45, arm(90, 15, 60, 0, POINT), arm(70, 15, 60, 0, POINT)),
        kf(0.9, arm(70, 15, 60, 0, POINT), arm(90, 15, 60, 0, POINT)),
        kf(1.35, arm(90, 15, 60, 0, POINT), arm(70, 15, 60, 0, POINT)),
        kf(1.8, arm(70, 15, 60, 0, POINT), arm(70, 15, 60, 0, POINT)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-study',
    language: 'CSL',
    word: '学习',
    meaning: 'study / learn',
    category: 'campus',
    difficulty: 2,
    actionDescription: '双手握拳举在胸前，左右两拳一前一后明显交替向前转，像在反复揉搓书本。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(50, 15, 90, 0, FIST), arm(50, 15, 90, 0, FIST)),
        kf(0.45, arm(75, 15, 70, 0, FIST), arm(50, 15, 90, 0, FIST)),
        kf(0.9, arm(50, 15, 90, 0, FIST), arm(75, 15, 70, 0, FIST)),
        kf(1.35, arm(75, 15, 70, 0, FIST), arm(50, 15, 90, 0, FIST)),
        kf(1.8, arm(50, 15, 90, 0, FIST), arm(50, 15, 90, 0, FIST)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  // ================= 餐饮 =================
  {
    id: 'w-water',
    language: 'CSL',
    word: '水',
    meaning: 'water',
    category: 'food',
    difficulty: 1,
    demoHandshape: 'w',
    actionDescription: '拇指、食指、中指伸出成 W 形（其余收拢），手肘明显收放，把手移到嘴边轻碰两下。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(68, 10, 108, 0, W)),
        kf(0.45, arm(72, 10, 128, 0, W)),
        kf(0.9, arm(68, 10, 108, 0, W)),
        kf(1.35, arm(72, 10, 128, 0, W)),
        kf(1.8, arm(68, 10, 108, 0, W)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-drink',
    language: 'CSL',
    word: '喝',
    meaning: 'drink',
    category: 'food',
    difficulty: 1,
    actionDescription: '手握成杯状（握拳）举到嘴边，手腕明显向上倾斜 40 度，头跟着后仰做喝水动作。',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(70, 10, 115, 0, FIST)),
        kf(0.8, arm(75, 10, 118, 40, FIST), undefined, [-0.2, 0]),
        kf(1.6, arm(70, 10, 115, 0, FIST), undefined, [0, 0]),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-eat',
    language: 'CSL',
    word: '吃',
    meaning: 'eat',
    category: 'food',
    difficulty: 1,
    actionDescription: '五指并拢手掌摊平，手肘明显收放，把手移到嘴边让指尖轻碰嘴唇两下。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(70, 10, 110, 20, OPEN)),
        kf(0.45, arm(72, 10, 128, 20, OPEN)),
        kf(0.9, arm(70, 10, 110, 20, OPEN)),
        kf(1.35, arm(72, 10, 128, 20, OPEN)),
        kf(1.8, arm(70, 10, 110, 20, OPEN)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-buy',
    language: 'CSL',
    word: '买',
    meaning: 'buy',
    category: 'food',
    difficulty: 2,
    actionDescription: '左手摊开掌心朝上放在下方，右手握拳在其上方明显上下移动，做向下抓取的动作两下，像"付钱拿货"。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(62, 15, 70, 0, FIST), arm(55, 15, 90, 35, OPEN)),
        kf(0.45, arm(58, 15, 105, 0, FIST), arm(55, 15, 90, 35, OPEN)),
        kf(0.9, arm(62, 15, 70, 0, FIST), arm(55, 15, 90, 35, OPEN)),
        kf(1.35, arm(58, 15, 105, 0, FIST), arm(55, 15, 90, 35, OPEN)),
        kf(1.8, arm(62, 15, 70, 0, FIST), arm(55, 15, 90, 35, OPEN)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  // ================= 情景对话 =================
  {
    id: 'w-help',
    language: 'CSL',
    word: '帮助',
    meaning: 'help',
    category: 'dialogue',
    difficulty: 2,
    demoHandshape: 'thumbs_up',
    actionDescription: '左手摊开掌心朝上托在下方，右手竖起大拇指放在左手掌上，拇指向掌心大幅弯两下。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(65, 12, 70, 0, THUMBS_UP), arm(55, 15, 90, 35, OPEN)),
        kf(0.45, arm(65, 12, 70, 0, [0.8, 1, 1, 1, 1]), arm(55, 15, 90, 35, OPEN)),
        kf(0.9, arm(65, 12, 70, 0, THUMBS_UP), arm(55, 15, 90, 35, OPEN)),
        kf(1.35, arm(65, 12, 70, 0, [0.8, 1, 1, 1, 1]), arm(55, 15, 90, 35, OPEN)),
        kf(1.8, arm(65, 12, 70, 0, THUMBS_UP), arm(55, 15, 90, 35, OPEN)),
      ],
    },
    practiceTips: {
      handShape: { fingers: THUMBS_UP, label: '一手竖起大拇指，另一只手托住' },
      useBothHands: { required: true, label: '双手配合完成' },
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-want',
    language: 'CSL',
    word: '要',
    meaning: 'want / need',
    category: 'dialogue',
    difficulty: 2,
    actionDescription: '五指张开成爪状大幅向前伸出，然后五指收拢、整条手臂明显拉回胸口，像"把东西拿过来"。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(70, 10, 60, 0, OPEN)),
        kf(0.6, arm(70, 10, 60, 0, [0.35, 0.35, 0.35, 0.35, 0.35])),
        kf(1.2, arm(35, 8, 125, 0, [0.7, 0.7, 0.7, 0.7, 0.7])),
        kf(1.8, arm(35, 8, 125, 0, [0.7, 0.7, 0.7, 0.7, 0.7])),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-how-much',
    language: 'CSL',
    word: '多少',
    meaning: 'how much / how many',
    category: 'dialogue',
    difficulty: 2,
    actionDescription: '双手掌心朝上摊在胸前，像天平一样两手明显一高一低交替摆动，询问数量。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(50, 20, 85, 35, OPEN), arm(75, 20, 85, 35, OPEN)),
        kf(0.45, arm(75, 20, 85, 35, OPEN), arm(50, 20, 85, 35, OPEN)),
        kf(0.9, arm(50, 20, 85, 35, OPEN), arm(75, 20, 85, 35, OPEN)),
        kf(1.35, arm(75, 20, 85, 35, OPEN), arm(50, 20, 85, 35, OPEN)),
        kf(1.8, arm(60, 20, 85, 35, OPEN), arm(60, 20, 85, 35, OPEN)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-what',
    language: 'CSL',
    word: '什么',
    meaning: 'what',
    category: 'dialogue',
    difficulty: 2,
    actionDescription: '右手掌心朝上举到肩高，手掌明显上下摆动两下（手腕前屈 45 度再回弹），同时头微微歪向一边，表达疑问。',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(75, 15, 60, 45, OPEN), undefined, [0, 0.25]),
        kf(0.45, arm(75, 15, 60, 15, OPEN), undefined, [0, -0.25]),
        kf(0.9, arm(75, 15, 60, 45, OPEN), undefined, [0, 0.25]),
        kf(1.35, arm(75, 15, 60, 15, OPEN), undefined, [0, -0.25]),
        kf(1.8, arm(75, 15, 60, 30, OPEN), undefined, [0, 0]),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
]

export const REST_POSE_ARM = REST_ARM

/** 按 id 查找词汇 */
export function getVocabularyById(id: string): SignVocabulary | undefined {
  return VOCABULARY.find((v) => v.id === id)
}

/** 按手形查找候选词汇（识别演示模式） */
export function getVocabularyByHandshape(shape: string): SignVocabulary[] {
  return VOCABULARY.filter((v) => v.demoHandshape === shape)
}

/** 长词优先匹配输入文本中的词汇 */
export function matchVocabularyInText(text: string): {
  matched: Array<{ start: number; end: number; vocab: SignVocabulary }>
  unmatchedSegments: Array<{ start: number; end: number; text: string }>
} {
  const sorted = [...VOCABULARY].sort((a, b) => b.word.length - a.word.length)
  const matched: Array<{ start: number; end: number; vocab: SignVocabulary }> = []
  let i = 0
  const covered = new Array<boolean>(text.length).fill(false)
  while (i < text.length) {
    let found: { len: number; vocab: SignVocabulary } | null = null
    for (const v of sorted) {
      if (v.word && text.startsWith(v.word, i)) {
        found = { len: v.word.length, vocab: v }
        break
      }
    }
    if (found) {
      matched.push({ start: i, end: i + found.len, vocab: found.vocab })
      for (let j = i; j < i + found.len; j++) covered[j] = true
      i += found.len
    } else {
      i += 1
    }
  }
  const unmatchedSegments: Array<{ start: number; end: number; text: string }> = []
  let segStart = -1
  for (let j = 0; j <= text.length; j++) {
    if (j < text.length && !covered[j]) {
      if (segStart < 0) segStart = j
    } else if (segStart >= 0) {
      const seg = text.slice(segStart, j)
      if (seg.trim()) unmatchedSegments.push({ start: segStart, end: j, text: seg })
      segStart = -1
    }
  }
  return { matched, unmatchedSegments }
}
