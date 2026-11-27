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
export function arm(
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

export function kf(
  t: number,
  right?: ArmPose,
  left?: ArmPose,
  head?: [number, number]
): PoseKeyframe {
  return { t, right, left, head }
}

export const SOURCE_DEMO = 'SignBridge 演示数据（待接入真实资源）'

/**
 * CSL 演示词库（52 个常用词汇）
 *
 * 重要说明：
 * - verificationStatus 均为 demo_placeholder：动作与手形为演示占位数据，
 *   不是经人工验证的真实中国手语资源，接入真实资源后替换。
 * - demoHandshape 仅用于"识别演示模式"的手形近似匹配。
 * - 每个词的动作在手形 / 位置 / 运动方向 / 单双手 / 节奏上互不相同。
 * - aliases 为口语同义说法，文字转手语时会一并匹配。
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
    aliases: ['您好', '哈喽'],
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
    aliases: ['拜拜'],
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
    aliases: ['多谢', '感谢'],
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
    aliases: ['抱歉'],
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
    aliases: ['爱你'],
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
    aliases: ['高兴', '快乐'],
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
    aliases: ['您'],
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
    aliases: ['姓名', '叫'],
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
    aliases: ['喝水'],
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
    aliases: ['吃饭'],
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
    aliases: ['购买'],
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
    aliases: ['帮', '帮忙'],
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
    aliases: ['想', '需要'],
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
    meaning: 'how much',
    aliases: ['几块', '几点', '几元'],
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
  // ================= 扩充词汇（问候 / 人称 / 疑问 / 时间 / 生活 / 动作 / 形容） =================
  {
    id: 'w-good-morning',
    language: 'CSL',
    word: '早上好',
    meaning: 'good morning',
    category: 'greetings',
    difficulty: 1,
    actionDescription: '竖起食指的手从胸口低位向上大幅抬起（像太阳升起来），同时点头。',
    demoHandshape: 'point_one',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(30, 10, 60, 0, POINT)),
        kf(0.8, arm(85, 10, 45, 0, POINT), undefined, [0.15, 0]),
        kf(1.3, arm(85, 10, 45, 0, POINT), undefined, [0.15, 0]),
        kf(1.8, arm(70, 10, 55, 0, POINT), undefined, [0, 0]),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-good-evening',
    language: 'CSL',
    word: '晚上好',
    meaning: 'good evening',
    category: 'greetings',
    difficulty: 1,
    actionDescription: '竖起拇指的手从高处慢慢降到胸前（像太阳落山），同时低头。',
    demoHandshape: 'thumbs_up',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(95, 10, 40, 0, THUMBS_UP)),
        kf(0.8, arm(55, 10, 80, 0, THUMBS_UP), undefined, [0.3, 0]),
        kf(1.3, arm(55, 10, 80, 0, THUMBS_UP), undefined, [0.3, 0]),
        kf(1.8, arm(55, 10, 80, 0, THUMBS_UP), undefined, [0, 0]),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-not-at-all',
    language: 'CSL',
    word: '不客气',
    meaning: 'you are welcome',
    category: 'greetings',
    difficulty: 1,
    actionDescription: '双手掌心朝上举在胸前，同时向两侧大幅摊开。',
    demoHandshape: 'open_palm',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(55, 15, 90, 0, OPEN), arm(55, 15, 90, 0, OPEN)),
        kf(0.8, arm(70, 35, 70, 0, OPEN), arm(70, 35, 70, 0, OPEN)),
        kf(1.6, arm(70, 35, 70, 0, OPEN), arm(70, 35, 70, 0, OPEN)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-he',
    language: 'CSL',
    word: '他',
    meaning: 'he / she',
    category: 'introduction',
    difficulty: 1,
    actionDescription: '伸出食指，从胸前指向身体侧面远处。',
    demoHandshape: 'point_one',
    demoPose: {
      duration: 1.4,
      keyframes: [
        kf(0, arm(65, 10, 100, 0, POINT)),
        kf(0.7, arm(60, 45, 55, 0, POINT)),
        kf(1.4, arm(60, 45, 55, 0, POINT)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-who',
    language: 'CSL',
    word: '谁',
    meaning: 'who',
    category: 'dialogue',
    difficulty: 2,
    actionDescription: '伸出食指、掌心朝上举在胸前，指尖左右大幅摆动两下。',
    demoHandshape: 'point_one',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(70, 15, 90, 0, POINT, 30)),
        kf(0.45, arm(70, 15, 90, 0, POINT, -30)),
        kf(0.9, arm(70, 15, 90, 0, POINT, 30)),
        kf(1.35, arm(70, 15, 90, 0, POINT, -30)),
        kf(1.8, arm(70, 15, 90, 0, POINT, 0)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-where',
    language: 'CSL',
    word: '哪里',
    meaning: 'where',
    category: 'dialogue',
    difficulty: 2,
    actionDescription: '伸出食指，从身体左边指到右边，来回大幅横扫。',
    demoHandshape: 'point_one',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(70, -20, 80, 0, POINT)),
        kf(0.45, arm(70, 20, 80, 0, POINT)),
        kf(0.9, arm(70, -20, 80, 0, POINT)),
        kf(1.35, arm(70, 20, 80, 0, POINT)),
        kf(1.8, arm(70, 0, 80, 0, POINT)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-how',
    language: 'CSL',
    word: '怎么样',
    meaning: 'how',
    category: 'dialogue',
    difficulty: 2,
    actionDescription: '双手同时竖起大拇指举在胸前，两手腕交替上下扇动。',
    demoHandshape: 'thumbs_up',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(70, 18, 90, 0, THUMBS_UP), arm(50, 18, 90, 0, THUMBS_UP)),
        kf(0.45, arm(50, 18, 90, 0, THUMBS_UP), arm(70, 18, 90, 0, THUMBS_UP)),
        kf(0.9, arm(70, 18, 90, 0, THUMBS_UP), arm(50, 18, 90, 0, THUMBS_UP)),
        kf(1.35, arm(50, 18, 90, 0, THUMBS_UP), arm(70, 18, 90, 0, THUMBS_UP)),
        kf(1.8, arm(60, 18, 90, 0, THUMBS_UP), arm(60, 18, 90, 0, THUMBS_UP)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-today',
    language: 'CSL',
    word: '今天',
    meaning: 'today',
    category: 'numbers',
    difficulty: 1,
    actionDescription: '伸出食指指向下方地面，点两下。',
    demoHandshape: 'point_one',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(35, 10, 55, 0, POINT)),
        kf(0.4, arm(42, 10, 62, 0, POINT)),
        kf(0.8, arm(35, 10, 55, 0, POINT)),
        kf(1.2, arm(42, 10, 62, 0, POINT)),
        kf(1.6, arm(35, 10, 55, 0, POINT)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-tomorrow',
    language: 'CSL',
    word: '明天',
    meaning: 'tomorrow',
    category: 'numbers',
    difficulty: 1,
    actionDescription: '食指先指太阳穴，再向斜前方远处划出一格（指"第二天"）。',
    demoHandshape: 'point_one',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(75, 10, 130, 0, POINT)),
        kf(0.8, arm(60, 30, 65, 0, POINT)),
        kf(1.6, arm(60, 30, 65, 0, POINT)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-now',
    language: 'CSL',
    word: '现在',
    meaning: 'now',
    category: 'numbers',
    difficulty: 1,
    actionDescription: '双手掌心朝上举在胸前，同时向正前方推出。',
    demoHandshape: 'open_palm',
    demoPose: {
      duration: 1.5,
      keyframes: [
        kf(0, arm(50, 18, 100, 0, OPEN), arm(50, 18, 100, 0, OPEN)),
        kf(0.7, arm(80, 18, 55, 0, OPEN), arm(80, 18, 55, 0, OPEN)),
        kf(1.5, arm(80, 18, 55, 0, OPEN), arm(80, 18, 55, 0, OPEN)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-home',
    language: 'CSL',
    word: '家',
    meaning: 'home',
    category: 'travel',
    difficulty: 1,
    actionDescription: '双手举起，指尖相对搭成屋顶的形状（三角形）。',
    demoHandshape: 'open_palm',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(55, 24, 110, 0, OPEN), arm(55, 24, 110, 0, OPEN)),
        kf(0.8, arm(55, 5, 118, 0, OPEN), arm(55, 5, 118, 0, OPEN)),
        kf(1.6, arm(55, 5, 118, 0, OPEN), arm(55, 5, 118, 0, OPEN)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-hospital',
    language: 'CSL',
    word: '医院',
    meaning: 'hospital',
    category: 'travel',
    difficulty: 2,
    actionDescription: '双手各伸出食指，在胸前交叉成一个"十"字。',
    demoHandshape: 'point_one',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(60, 18, 95, 0, POINT), arm(60, 18, 95, 0, POINT)),
        kf(0.8, arm(60, -4, 100, 0, POINT), arm(60, -4, 100, 0, POINT)),
        kf(1.6, arm(60, -4, 100, 0, POINT), arm(60, -4, 100, 0, POINT)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-money',
    language: 'CSL',
    word: '钱',
    meaning: 'money',
    category: 'food',
    difficulty: 1,
    actionDescription: '拇指和食指捏合，指尖上下捻搓两下（像数钱）。',
    demoHandshape: 'ok',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(60, 15, 100, 0, [0, 0, 1, 1, 1])),
        kf(0.4, arm(60, 15, 100, 28, [0, 0, 1, 1, 1])),
        kf(0.8, arm(60, 15, 100, 0, [0, 0, 1, 1, 1])),
        kf(1.2, arm(60, 15, 100, 28, [0, 0, 1, 1, 1])),
        kf(1.6, arm(60, 15, 100, 0, [0, 0, 1, 1, 1])),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-phone',
    language: 'CSL',
    word: '电话',
    meaning: 'phone',
    category: 'travel',
    difficulty: 1,
    actionDescription: '拇指和小指伸出、其余收拢（六字手形），举到耳边像拿电话。',
    demoHandshape: 'call_me',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(70, 15, 110, 0, [0, 1, 1, 1, 0])),
        kf(0.7, arm(85, 12, 135, 0, [0, 1, 1, 1, 0]), undefined, [0.12, 0]),
        kf(1.6, arm(85, 12, 135, 0, [0, 1, 1, 1, 0]), undefined, [0.12, 0]),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-car',
    language: 'CSL',
    word: '车',
    meaning: 'car',
    category: 'travel',
    difficulty: 2,
    actionDescription: '双手握拳像握方向盘，前后交替转动两下。',
    demoHandshape: 'fist',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(75, 18, 110, 0, FIST), arm(70, 18, 110, 0, FIST)),
        kf(0.45, arm(70, 18, 110, 0, FIST), arm(75, 18, 110, 0, FIST)),
        kf(0.9, arm(75, 18, 110, 0, FIST), arm(70, 18, 110, 0, FIST)),
        kf(1.35, arm(70, 18, 110, 0, FIST), arm(75, 18, 110, 0, FIST)),
        kf(1.8, arm(72, 18, 110, 0, FIST), arm(72, 18, 110, 0, FIST)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-go',
    language: 'CSL',
    word: '去',
    meaning: 'go',
    category: 'travel',
    difficulty: 1,
    actionDescription: '伸出食指，从胸前向斜前方远处大幅伸出。',
    demoHandshape: 'point_one',
    demoPose: {
      duration: 1.5,
      keyframes: [
        kf(0, arm(65, 10, 100, 0, POINT)),
        kf(0.7, arm(60, 30, 40, 0, POINT)),
        kf(1.5, arm(60, 30, 40, 0, POINT)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-come',
    language: 'CSL',
    word: '来',
    meaning: 'come',
    category: 'travel',
    difficulty: 1,
    actionDescription: '伸出食指从远处收回，指向自己胸口。',
    demoHandshape: 'point_one',
    demoPose: {
      duration: 1.5,
      keyframes: [
        kf(0, arm(60, 30, 40, 0, POINT)),
        kf(0.7, arm(70, 10, 110, 0, POINT)),
        kf(1.5, arm(70, 10, 110, 0, POINT)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-look',
    language: 'CSL',
    word: '看',
    meaning: 'look / see',
    category: 'basics',
    difficulty: 1,
    actionDescription: '竖起食指和中指（V 手形）先指自己的眼睛，再向前方指出。',
    demoHandshape: 'victory',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(85, 12, 135, 0, TWO)),
        kf(0.8, arm(70, 12, 70, 0, TWO)),
        kf(1.6, arm(70, 12, 70, 0, TWO)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-listen',
    language: 'CSL',
    word: '听',
    meaning: 'listen',
    category: 'basics',
    difficulty: 1,
    actionDescription: '伸出食指指向自己的耳朵，头微微侧倾。',
    demoHandshape: 'point_one',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(75, 12, 130, 0, POINT), undefined, [0, -0.18]),
        kf(0.8, arm(78, 12, 135, 0, POINT), undefined, [0, -0.18]),
        kf(1.6, arm(78, 12, 135, 0, POINT), undefined, [0, 0]),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-speak',
    language: 'CSL',
    word: '说',
    meaning: 'speak / say',
    category: 'basics',
    difficulty: 1,
    actionDescription: '食指竖在嘴前，指尖上下翻转两下（像话从嘴里出来）。',
    demoHandshape: 'point_one',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(85, 12, 125, 0, POINT)),
        kf(0.4, arm(85, 12, 125, 40, POINT)),
        kf(0.8, arm(85, 12, 125, 0, POINT)),
        kf(1.2, arm(85, 12, 125, 40, POINT)),
        kf(1.6, arm(85, 12, 125, 0, POINT)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-sleep',
    language: 'CSL',
    word: '睡觉',
    meaning: 'sleep',
    category: 'emotion',
    difficulty: 1,
    actionDescription: '双手合拢贴在脸的一侧，同时歪头闭上眼睛（像枕着头睡觉）。',
    demoHandshape: 'open_palm',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(85, 12, 125, 0, OPEN), arm(85, 8, 128, 0, OPEN), [0, 0]),
        kf(0.8, arm(88, 4, 132, 0, OPEN), arm(88, 2, 134, 0, OPEN), [0.35, 0]),
        kf(1.8, arm(88, 4, 132, 0, OPEN), arm(88, 2, 134, 0, OPEN), [0.35, 0]),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-rice',
    language: 'CSL',
    word: '米饭',
    meaning: 'cooked rice / meal',
    category: 'food',
    difficulty: 2,
    actionDescription: '左手托成碗状，右手食指在碗口上方扒两下（像扒饭）。',
    demoHandshape: 'point_one',
    demoPose: {
      duration: 1.8,
      keyframes: [
        kf(0, arm(60, 12, 105, 0, POINT), arm(52, 18, 112, 0, OPEN)),
        kf(0.45, arm(66, 12, 118, 0, POINT), arm(52, 18, 112, 0, OPEN)),
        kf(0.9, arm(60, 12, 105, 0, POINT), arm(52, 18, 112, 0, OPEN)),
        kf(1.35, arm(66, 12, 118, 0, POINT), arm(52, 18, 112, 0, OPEN)),
        kf(1.8, arm(60, 12, 105, 0, POINT), arm(52, 18, 112, 0, OPEN)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-good',
    language: 'CSL',
    word: '好',
    meaning: 'good',
    aliases: ['很好', '不错', '行了', '好的'],
    category: 'basics',
    difficulty: 1,
    actionDescription: '竖起大拇指从胸前向上举起。',
    demoHandshape: 'thumbs_up',
    demoPose: {
      duration: 1.5,
      keyframes: [
        kf(0, arm(55, 12, 90, 0, THUMBS_UP)),
        kf(0.7, arm(78, 12, 65, 0, THUMBS_UP)),
        kf(1.5, arm(78, 12, 65, 0, THUMBS_UP)),
      ],
    },
    source: SOURCE_DEMO,
    verificationStatus: 'demo_placeholder',
  },
  {
    id: 'w-no',
    language: 'CSL',
    word: '不',
    meaning: 'no / not',
    aliases: ['不是', '不行', '不要'],
    category: 'basics',
    difficulty: 1,
    actionDescription: '食指竖在面前，左右大幅摆动两下（表示否定）。',
    demoHandshape: 'point_one',
    demoPose: {
      duration: 1.6,
      keyframes: [
        kf(0, arm(75, 10, 95, 0, POINT, 35)),
        kf(0.4, arm(75, 10, 95, 0, POINT, -35)),
        kf(0.8, arm(75, 10, 95, 0, POINT, 35)),
        kf(1.2, arm(75, 10, 95, 0, POINT, -35)),
        kf(1.6, arm(75, 10, 95, 0, POINT, 0)),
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

/** 长词优先匹配输入文本中的词汇（含同义别名） */
export function matchVocabularyInText(text: string): {
  matched: Array<{ start: number; end: number; vocab: SignVocabulary }>
  unmatchedSegments: Array<{ start: number; end: number; text: string }>
} {
  // 构造词条列表：本词 + 别名，长词条优先
  const terms: Array<{ term: string; vocab: SignVocabulary }> = []
  for (const v of VOCABULARY) {
    if (v.word) terms.push({ term: v.word, vocab: v })
    for (const a of v.aliases ?? []) terms.push({ term: a, vocab: v })
  }
  terms.sort((a, b) => b.term.length - a.term.length)
  const matched: Array<{ start: number; end: number; vocab: SignVocabulary }> = []
  let i = 0
  const covered = new Array<boolean>(text.length).fill(false)
  while (i < text.length) {
    let found: { len: number; vocab: SignVocabulary } | null = null
    for (const entry of terms) {
      if (entry.term && text.startsWith(entry.term, i)) {
        found = { len: entry.term.length, vocab: entry.vocab }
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
