export type Lang = 0 | 1
export type Label = readonly [string, string]
export const fruits = [
  ['Strawberry', '草莓'],
  ['Grape', '葡萄'],
  ['Peach', '蜜桃'],
  ['Orange', '橙子'],
  ['Blueberry', '蓝莓'],
  ['Hawthorn', '山楂'],
  ['Kiwi', '猕猴桃'],
  ['Mango', '芒果'],
] as const
// Dimensions in design units. Overlap is measured from the lower edge.
function food(
  art: string,
  en: string,
  zh: string,
  w: number,
  h: number,
  overlap: number,
  material: keyof typeof materials,
) {
  return { art, label: [en, zh] as Label, w, h, overlap, material }
}
// natural frequency, damping ratio, compliance, lateral spread
export const materials = {
  fruit: [16, 0.39, 0.78, 0.48],
  jelly: [14, 0.24, 1.08, 0.52],
  cream: [13, 0.52, 1.12, 0.7],
  mochi: [10, 0.37, 1.24, 0.56],
  paste: [14, 0.46, 0.94, 0.58],
  crisp: [26, 0.55, 0.32, 0.29],
  rice: [15, 0.51, 0.85, 0.48],
}
export const toppings = [
  food('mochi', 'Mochi', '麻薯', 251, 100, 29, 'mochi'),
  food('taro', 'Taro Paste', '芋泥', 223, 109, 28, 'paste'),
  food('strawberry', 'Strawberry', '草莓', 131, 122, 35, 'fruit'),
  food('matcha', 'Matcha Cream', '抹茶奶油', 222, 129, 29, 'cream'),
  food('sago', 'Mango Pomelo Sago', '杨枝甘露', 228, 104, 24, 'jelly'),
  food('pistachio', 'Pistachio', '开心果', 197, 97, 25, 'crisp'),
  food('chocolate', 'Chocolate', '巧克力', 234, 80, 22, 'crisp'),
  food('blueberry', 'Blueberry', '蓝莓', 201, 106, 26, 'fruit'),
  food('cream', 'Whipped Cream', '鲜奶油', 210, 142, 30, 'cream'),
  food('milk', 'Milk Skin', '奶皮子', 225, 85, 23, 'mochi'),
  food('butter', 'Butter Crisps', '黄油薄脆', 240, 82, 23, 'crisp'),
  food('rice', 'Glutinous Rice', '糯米', 213, 95, 23, 'rice'),
]
export const features = {
  eyes: [
    ['Shiny', '闪亮'],
    ['Happy', '开心'],
    ['Sleepy', '困困'],
    ['Heart', '爱心'],
    ['Wink', '眨眼'],
  ],
  eyebrows: [
    ['Soft', '柔和'],
    ['Bold', '浓眉'],
    ['Worried', '委屈'],
    ['None', '无'],
  ],
  mouth: [
    ['Smile', '笑脸'],
    ['Kitty', '猫咪'],
    ['Oh!', '惊讶'],
    ['Grin', '咧嘴'],
    ['Pout', '嘟嘴'],
  ],
  blush: [
    ['Rosy', '红晕'],
    ['Peach', '蜜桃'],
    ['Lilac', '淡紫'],
    ['None', '无'],
  ],
  makeup: [
    ['Natural', '自然'],
    ['Freckles', '雀斑'],
    ['Stars', '星星'],
    ['Hearts', '爱心'],
  ],
  expression: [
    ['Cheery', '欢喜'],
    ['Shy', '害羞'],
    ['Silly', '调皮'],
    ['Dreamy', '梦幻'],
  ],
  shell: [
    ['Sugar', '糖衣'],
    ['Honey', '蜂蜜'],
    ['Frost', '霜糖'],
    ['Prism', '幻彩'],
  ],
} as const
export type Feature = keyof typeof features
export const keys = Object.keys(features) as Feature[]
export const traits = [
  [
    ['Sweet', '甜'],
    ['Sour', '酸'],
  ],
  [
    ['Crispy', '脆'],
    ['Soft', '软'],
  ],
  [
    ['Rich', '浓'],
    ['Light', '淡'],
  ],
  [
    ['Exotic', '新奇'],
    ['Classic', '经典'],
  ],
] as const
const adjectives = [
  ['Candied', '糖心'],
  ['Tangy', '酸甜'],
  ['Velvet', '丝绒'],
  ['Zesty', '活力'],
]
const nouns = [
  ['Dreamer', '造梦家'],
  ['Explorer', '探险家'],
  ['Charmer', '甜心'],
  ['Sprite', '小精灵'],
]
export function personality([a, b, c, d]: number[]) {
  const adj = adjectives[a + 2 * b],
    noun = nouns[c + 2 * d]
  return {
    title: [adj[0] + ' ' + noun[0], adj[1] + noun[1]],
    tempo: a ? 3.3 : 2.45,
    spring: b ? 0.88 : 1.13,
    squeeze: a ? 'shock' : 'joy',
    sway: c ? 1.4 : 0.75,
    pose: d ? 1 : -1,
    blink: a ? 3.3 : 4.5,
  }
}
