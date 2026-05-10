// 500 句兒童導向短句，由 TEMPLATES (10) × NOUNS (10) × ADJ (5) 程式化生成。
// 每句含至少一種標點（`,.!?'"-`），覆蓋 hard 難度的字符範圍。

const NOUNS: readonly string[] = [
  'cat',
  'dog',
  'fox',
  'bear',
  'bird',
  'fish',
  'star',
  'moon',
  'ship',
  'tree',
]

const ADJ: readonly string[] = ['happy', 'tiny', 'brave', 'sweet', 'shiny']

type Template = (a: string, n: string) => string

const TEMPLATES: readonly Template[] = [
  (a, n) => `the ${a} ${n} runs fast.`,
  (a, n) => `a ${a} ${n}, please!`,
  (a, n) => `is your ${n} ${a}?`,
  (a, n) => `wow, what a ${a} ${n}!`,
  (a, n) => `we made a ${a} ${n} together.`,
  (a, n) => `look - the ${n} is ${a}.`,
  (a, n) => `"hi," said the ${a} ${n}.`,
  (a, n) => `step-by-step, the ${n} grew ${a}.`,
  (a, n) => `count three ${a} ${n}s, ok?`,
  (a, n) => `don't pet the ${a} ${n}!`,
]

function build(): readonly string[] {
  const items: string[] = []
  for (const tpl of TEMPLATES) {
    for (const n of NOUNS) {
      for (const a of ADJ) {
        items.push(tpl(a, n))
      }
    }
  }
  return items
}

export const hardLines: readonly string[] = build()
