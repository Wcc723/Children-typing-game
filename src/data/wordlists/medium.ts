// 500 個字母 + 數字組合題目，由 BASES (50) × SUFFIXES (10) 程式化生成。
// 每組合保證唯一；runtime 載入時計算一次後凍結。

const BASES: readonly string[] = [
  'fox',
  'cat',
  'sun',
  'moon',
  'star',
  'fish',
  'bird',
  'tree',
  'leaf',
  'rock',
  'lake',
  'wave',
  'cloud',
  'storm',
  'dream',
  'ghost',
  'robot',
  'panda',
  'tiger',
  'shark',
  'eagle',
  'horse',
  'mango',
  'apple',
  'grape',
  'lemon',
  'pizza',
  'candy',
  'cake',
  'donut',
  'ninja',
  'pirate',
  'wizard',
  'knight',
  'dragon',
  'planet',
  'comet',
  'rocket',
  'racer',
  'jumper',
  'flame',
  'bolt',
  'spark',
  'gem',
  'coin',
  'medal',
  'trophy',
  'crown',
  'shield',
  'arrow',
]

const SUFFIXES: readonly string[] = ['1', '2', '3', '5', '7', '9', '12', '24', '42', '88']

function build(): readonly string[] {
  const items: string[] = []
  for (const base of BASES) {
    for (const suffix of SUFFIXES) {
      items.push(`${base}${suffix}`)
    }
  }
  return items
}

export const mediumWords: readonly string[] = build()
