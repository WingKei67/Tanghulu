export type Lang = 0 | 1
export type Label = readonly [string, string]
// The head is one glazed fruit, picked separately from the toppings. The index is stored in DNA.
export const headFruits = [
  { label: ['Strawberry', '草莓'], nick: ['Berry', '莓莓'], topping: 2 },
  { label: ['Grape', '葡萄'], nick: ['Boba', '波波'], topping: 12 },
  { label: ['Peach', '蜜桃'], nick: ['Momo', '桃桃'], topping: 13 },
  { label: ['Orange', '橙子'], nick: ['Sunny', '橙橙'], topping: 14 },
  { label: ['Blueberry', '蓝莓'], nick: ['Blue', '蓝蓝'], topping: 7 },
  { label: ['Hawthorn', '山楂'], nick: ['Haw', '山山'], topping: 15 },
  { label: ['Kiwi', '猕猴桃'], nick: ['Kiki', '奇奇'], topping: 16 },
  { label: ['Mango', '芒果'], nick: ['Mimi', '芒芒'], topping: 17 },
] as const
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
// How a topping grows out of the head. The layout engine reads this.
export type Role = 'hero' | 'cluster' | 'flow' | 'accent'
function food(
  id: number,
  art: string,
  en: string,
  zh: string,
  role: Role,
  material: keyof typeof materials,
  // Size of one piece in design units, and how many pieces the topping has.
  w: number,
  h: number,
  pieces: number,
) {
  return { id, art, label: [en, zh] as Label, role, material, w, h, pieces }
}
// The array index is the ID stored in DNA. Never reuse, reorder or remove an entry. Only append.
export const toppings = [
  food(0, 'mochi', 'Mochi', '麻薯', 'cluster', 'mochi', 66, 54, 3),
  food(1, 'taro', 'Taro Paste', '芋泥', 'flow', 'paste', 0, 0, 0),
  food(2, 'strawberry', 'Strawberry', '草莓', 'cluster', 'fruit', 60, 64, 3),
  food(3, 'matcha', 'Matcha Cream', '抹茶奶油', 'flow', 'cream', 0, 0, 0),
  food(4, 'sago', 'Mango Pomelo Sago', '杨枝甘露', 'flow', 'jelly', 0, 0, 0),
  food(5, 'pistachio', 'Pistachio', '开心果', 'accent', 'crisp', 36, 30, 4),
  food(6, 'chocolate', 'Chocolate', '巧克力', 'flow', 'cream', 0, 0, 0),
  food(7, 'blueberry', 'Blueberry', '蓝莓', 'cluster', 'fruit', 43, 42, 4),
  food(8, 'cream', 'Whipped Cream', '鲜奶油', 'flow', 'cream', 0, 0, 0),
  food(9, 'milk', 'Milk Skin', '奶皮子', 'accent', 'mochi', 104, 62, 2),
  food(10, 'butter', 'Butter Crisps', '黄油薄脆', 'accent', 'crisp', 60, 50, 3),
  food(11, 'rice', 'Glutinous Rice', '糯米', 'cluster', 'rice', 60, 50, 3),
  food(12, 'grape', 'Grape', '葡萄', 'cluster', 'jelly', 45, 45, 6),
  food(13, 'peach', 'Peach', '蜜桃', 'hero', 'fruit', 118, 112, 1),
  food(14, 'orange', 'Orange', '橙子', 'hero', 'fruit', 112, 110, 1),
  food(15, 'hawthorn', 'Hawthorn', '山楂', 'cluster', 'fruit', 50, 49, 3),
  food(16, 'kiwi', 'Kiwi', '猕猴桃', 'hero', 'fruit', 108, 104, 1),
  food(17, 'mango', 'Mango', '芒果', 'hero', 'fruit', 128, 104, 1),
  food(18, 'apple', 'Apple', '苹果', 'hero', 'fruit', 116, 118, 1),
  food(19, 'banana', 'Banana', '香蕉', 'hero', 'fruit', 148, 104, 1),
]
export const maxToppings = 10
// Picker order: fruit first, then desserts.
export const pickerOrder = [18, 19, 17, 13, 14, 16, 2, 12, 7, 15, 4, 1, 3, 8, 6, 0, 11, 9, 5, 10]
// Every name ends with this, no matter how little the character resembles one.
export const nameSuffix: Label = ['Tanghulu', '冰糖葫芦']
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
