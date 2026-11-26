import type { Scenario } from '../types'

/** 情景对话训练场景（PT3.2） */
export const SCENARIOS: Scenario[] = [
  {
    id: 's-coffee',
    title: '在咖啡店点单',
    description: '模拟在咖啡店用手语点一杯饮品。',
    icon: 'coffee',
    turns: [
      { role: 'npc', text: '你好！欢迎光临，请问需要点什么？' },
      { role: 'user', text: '你好，我要水。', expectedVocabularyIds: ['w-me', 'w-want', 'w-water'] },
      { role: 'npc', text: '好的，一杯水。还有别的需要吗？' },
      { role: 'user', text: '谢谢！', expectedVocabularyIds: ['w-thank-you'] },
      { role: 'npc', text: '不客气，请稍等。' },
    ],
  },
  {
    id: 's-first-meeting',
    title: '第一次见面',
    description: '练习与新朋友打招呼并介绍自己。',
    icon: 'handshake',
    turns: [
      { role: 'npc', text: '你好！很高兴认识你。' },
      { role: 'user', text: '你好，我。', expectedVocabularyIds: ['w-hello', 'w-me'] },
      { role: 'npc', text: '认识你真好！你的名字是什么？' },
      { role: 'user', text: '名字。朋友！', expectedVocabularyIds: ['w-name', 'w-friend'] },
      { role: 'npc', text: '太好了，我们做朋友吧！' },
    ],
  },
  {
    id: 's-school',
    title: '在学校认识新朋友',
    description: '在校园场景中用学会的词汇互相认识。',
    icon: 'graduation',
    turns: [
      { role: 'npc', text: '你好！你是学生吗？' },
      { role: 'user', text: '你好，我是学生。', expectedVocabularyIds: ['w-hello', 'w-me', 'w-student'] },
      { role: 'npc', text: '太好了！我们交个朋友吧。' },
      { role: 'user', text: '朋友！学习。谢谢！', expectedVocabularyIds: ['w-friend', 'w-study', 'w-thank-you'] },
      { role: 'npc', text: '再见，明天见！' },
    ],
  },
  {
    id: 's-direction',
    title: '询问方向',
    description: '练习在迷路时用手语向他人求助。',
    icon: 'map',
    turns: [
      { role: 'npc', text: '你好！看你好像需要帮助？' },
      { role: 'user', text: '你好，我要帮助。', expectedVocabularyIds: ['w-me', 'w-want', 'w-help'] },
      { role: 'npc', text: '没问题！请跟我来，我带你过去。' },
      { role: 'user', text: '谢谢，再见！', expectedVocabularyIds: ['w-thank-you', 'w-goodbye'] },
      { role: 'npc', text: '再见，一路顺利！' },
    ],
  },
  {
    id: 's-shopping',
    title: '购物结账',
    description: '练习在商店购物并完成结账。',
    icon: 'shopping-bag',
    turns: [
      { role: 'npc', text: '你好！这件商品需要结账吗？' },
      { role: 'user', text: '你好，我要买水。', expectedVocabularyIds: ['w-me', 'w-want', 'w-buy', 'w-water'] },
      { role: 'npc', text: '好的。请问一共多少钱？' },
      { role: 'user', text: '多少？5！', expectedVocabularyIds: ['w-how-much', 'w-five'] },
      { role: 'npc', text: '对，5 元。谢谢惠顾，再见！' },
    ],
  },
]

export function getScenarioById(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id)
}
