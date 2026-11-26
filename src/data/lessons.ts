import type { LearningLesson, VocabularyCategory } from '../types'

/** 学习分类（对应 PT3 的九大学习分类） */
export const LESSON_CATEGORY_ORDER: VocabularyCategory[] = [
  'basics',
  'greetings',
  'numbers',
  'introduction',
  'emotion',
  'campus',
  'food',
  'travel',
  'dialogue',
]

export const LESSONS: LearningLesson[] = [
  {
    id: 'l-basics-1',
    title: '初识手语',
    category: 'basics',
    difficulty: 1,
    vocabularyIds: ['w-sign-language', 'w-hello', 'w-goodbye'],
    learningObjectives: [
      '认识手语的基本概念与双手配合方式',
      '学会用数字人演示观察手部动作',
      '完成 3 个基础词汇的动作模仿',
    ],
    estimatedDuration: 5,
  },
  {
    id: 'l-greetings-1',
    title: '日常问候',
    category: 'greetings',
    difficulty: 1,
    vocabularyIds: ['w-hello', 'w-goodbye', 'w-thank-you', 'w-sorry', 'w-please'],
    learningObjectives: [
      '掌握 4 个最常用的问候词汇',
      '理解手位高低在问候中的变化',
      '能够连续完成"你好—再见—谢谢"组合',
    ],
    estimatedDuration: 8,
  },
  {
    id: 'l-numbers-1',
    title: '数字 1-5',
    category: 'numbers',
    difficulty: 1,
    vocabularyIds: ['w-one', 'w-two', 'w-three', 'w-four', 'w-five'],
    learningObjectives: [
      '掌握数字 1 到 5 的手形变化',
      '理解手指伸出的数量与数字的对应关系',
      '能够随机出示数字并快速反应',
    ],
    estimatedDuration: 8,
  },
  {
    id: 'l-intro-1',
    title: '自我介绍入门',
    category: 'introduction',
    difficulty: 2,
    vocabularyIds: ['w-me', 'w-you', 'w-name', 'w-friend'],
    learningObjectives: [
      '学会表达"我"与"名字"',
      '能够完成"你好，我是…"的简单自我介绍',
      '练习指向性动作的方向感',
    ],
    estimatedDuration: 6,
  },
  {
    id: 'l-emotion-1',
    title: '表达情绪',
    category: 'emotion',
    difficulty: 2,
    vocabularyIds: ['w-happy', 'w-i-love-you'],
    learningObjectives: [
      '理解情绪类词汇的面部表情配合',
      '掌握双手对称动作的协调',
      '能够表达积极情绪词汇',
    ],
    estimatedDuration: 6,
  },
  {
    id: 'l-campus-1',
    title: '校园生活',
    category: 'campus',
    difficulty: 2,
    vocabularyIds: ['w-student', 'w-teacher', 'w-study'],
    learningObjectives: [
      '掌握校园场景中的 3 个核心词汇',
      '练习双手交替动作的节奏感',
      '能够进行简单的校园身份表达',
    ],
    estimatedDuration: 7,
  },
  {
    id: 'l-food-1',
    title: '餐饮基础',
    category: 'food',
    difficulty: 1,
    vocabularyIds: ['w-water', 'w-drink', 'w-eat', 'w-thank-you'],
    learningObjectives: [
      '掌握"水"与"喝"的手形区别',
      '理解靠近面部的手位表达',
      '能够在模拟点单场景中组合使用',
    ],
    estimatedDuration: 6,
  },
  {
    id: 'l-travel-1',
    title: '日常出行',
    category: 'travel',
    difficulty: 2,
    vocabularyIds: ['w-hello', 'w-help', 'w-thank-you', 'w-goodbye'],
    learningObjectives: [
      '学会在出行场景中寻求帮助',
      '练习"帮助"的双手配合动作',
      '完成一次完整的出行对话模拟',
    ],
    estimatedDuration: 7,
  },
  {
    id: 'l-dialogue-1',
    title: '情景对话入门',
    category: 'dialogue',
    difficulty: 3,
    vocabularyIds: ['w-hello', 'w-me', 'w-want', 'w-name', 'w-help'],
    learningObjectives: [
      '综合运用已学词汇进行对话',
      '理解手语对话中的回合交替',
      '完成一次完整情景对话练习',
    ],
    estimatedDuration: 10,
  },
]

export function getLessonById(id: string): LearningLesson | undefined {
  return LESSONS.find((l) => l.id === id)
}

export function getLessonsByCategory(category: VocabularyCategory): LearningLesson[] {
  return LESSONS.filter((l) => l.category === category)
}
