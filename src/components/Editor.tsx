import { useState, useRef, useEffect } from 'react'
import {
  Check,
  Dices,
  GripVertical,
  Layers,
  RotateCcw,
  Sparkles,
  Undo2,
  X,
  ChevronRight,
} from 'lucide-react'
import {
  toppings,
  pickerOrder,
  maxToppings,
  keys,
  headFruits,
  traits,
  features,
  personality,
  type Feature,
  type Lang,
  type Label,
} from '../engine/catalog'
import { describe, type DNA } from '../engine/dna'
import { icon } from '../renderer/food'
import { canvas } from '../renderer/paint'
import { face } from '../renderer/fruit'

export const featureNames: Record<Feature, Label> = {
  eyes: ['Eyes', '眼睛'],
  eyebrows: ['Brows', '眉毛'],
  mouth: ['Mouth', '嘴巴'],
  blush: ['Blush', '腮红'],
  makeup: ['Makeup', '妆容'],
  expression: ['Expression', '表情'],
  shell: ['Shell', '糖衣'],
}
function sample(d: DNA) {
  const c = canvas(244, 132)
  c.translate(-28, -83)
  face(c, d, 'idle')
  return c.canvas.toDataURL()
}
export function Thumb({ id }: { id: number }) {
  return <img className="thumb" draggable="false" src={icon(id)} alt="" />
}
export function Editor({
  d,
  l,
  change,
  undo,
  reset,
  randomize,
  finish,
  manage,
  move,
  canUndo,
}: {
  d: DNA
  l: Lang
  change: (arg: DNA) => void
  undo: () => void
  reset: () => void
  randomize: () => void
  finish: () => void
  manage: () => void
  move: (a: number, b: number) => void
  canUndo: boolean
}) {
  const [tab, setTab] = useState(0),
    [feature, setFeature] = useState<Feature | 'headFruit'>('headFruit')
  const a = d.toppings,
    full = a.length >= maxToppings
  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' })
  }, [a.length])
  const pick = (list: string[]) => list[tab]
  return (
    <section className="panel editor">
      <div className="tabs">
        {(l ? ['配料', '脸', '性格'] : ['Toppings', 'Face', 'Personality']).map((name, i) => (
          <button
            key={i}
            className={tab === i ? 'on' : ''}
            onClick={() => setTab(i)}
            aria-pressed={tab === i}
          >
            <span className={'tabArt art' + (i + 1)}>
              {i === 0 ? (
                <>
                  <Thumb id={18} />
                  <Thumb id={12} />
                </>
              ) : i === 1 ? (
                <>
                  <i />
                  <i />
                </>
              ) : (
                <svg viewBox="0 0 40 40">
                  <defs>
                    <linearGradient id="heart" x2="0" y2="1">
                      <stop stopColor="#ff99be" />
                      <stop offset="1" stopColor="#ec437e" />
                    </linearGradient>
                  </defs>
                  <path
                    fill="url(#heart)"
                    stroke="#ee4e80"
                    strokeWidth="1.5"
                    d="M20 36C-14 15 10 -4 20 10C31 -4 54 15 20 36"
                  />
                  <path
                    d="M9 15Q10 11 14 11"
                    stroke="white"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </span>
            {name}
          </button>
        ))}
      </div>
      <div className="editBody">
        <div className="sectionTitle">
          <h2>
            {pick(
              l
                ? ['选择配料', '设计脸部', '选择性格']
                : ['Pick your toppings', 'Customize face', 'Personality'],
            )}
          </h2>
          {tab === 0 && (
            <span className={'counter ' + (full ? 'full' : '')} role="status">
              <Layers size={16} />
              {a.length}/{maxToppings}
            </span>
          )}
        </div>
        {tab === 0 ? (
          <div className="grid" role="group" aria-label={l ? '配料' : 'Toppings'}>
            {pickerOrder.map((id) => {
              const selected = a.includes(id)
              return (
                <button
                  key={id}
                  role="checkbox"
                  aria-checked={selected}
                  className={'tile ' + (selected ? 'selected' : '')}
                  // Selected tiles always stay enabled, so a full character can be edited.
                  disabled={full && !selected}
                  onClick={() =>
                    change({ ...d, toppings: selected ? a.filter((i) => i !== id) : [...a, id] })
                  }
                >
                  <Thumb id={id} />
                  <span>{toppings[id].label[l]}</span>
                  <b className="check">{selected && <Check size={13} strokeWidth={4} />}</b>
                </button>
              )
            })}
          </div>
        ) : tab === 1 ? (
          <div className="features">
            <div className="chips">
              {(['headFruit', ...keys] as const).map((k) => (
                <button key={k} className={k === feature ? 'active' : ''} onClick={() => setFeature(k)}>
                  {k === 'headFruit' ? (l ? '水果头' : 'Head fruit') : featureNames[k][l]}
                </button>
              ))}
            </div>
            <div className="samples">
              {feature === 'headFruit'
                ? headFruits.map((f, i) => (
                    <button
                      key={i}
                      aria-pressed={i === d.headFruit}
                      className={'tile ' + (i === d.headFruit ? 'selected' : '')}
                      onClick={() => change({ ...d, headFruit: i })}
                    >
                      <Thumb id={f.topping} />
                      {f.label[l]}
                    </button>
                  ))
                : features[feature].map((name, i) =>
                    feature === 'shell' && i === 3 && d.shell !== 3 ? null : (
                      <button
                        key={i}
                        className={'tile ' + (i === d[feature] ? 'selected' : '')}
                        onClick={() => change({ ...d, [feature]: i })}
                      >
                        {feature !== 'shell' && <img alt="" src={sample({ ...d, [feature]: i })} />}
                        {name[l]}
                      </button>
                    ),
                  )}
            </div>
          </div>
        ) : (
          <div className="traits">
            <h3>✦ {personality(d.personality).title[l]} ✦</h3>
            {traits.map((pair, i) => (
              <div key={i}>
                {pair.map((name, j) => (
                  <button
                    key={j}
                    className={d.personality[i] === j ? 'active' : ''}
                    onClick={() => {
                      const p = d.personality.slice() as DNA['personality']
                      p[i] = j
                      change({ ...d, personality: p })
                    }}
                  >
                    {name[l]}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="stack">
        <div className="sectionTitle">
          <button onClick={manage} className="stackTitle">
            {l ? '我的配料' : 'Your toppings'}
            <ChevronRight size={19} />
          </button>
          <div className="smallActions">
            <button title={l ? '撤销' : 'Undo'} onClick={undo} disabled={!canUndo}>
              <Undo2 size={18} />
              {l ? '撤销' : 'Undo'}
            </button>
            <button title={l ? '重置' : 'Reset'} onClick={reset}>
              <RotateCcw size={16} />
              {l ? '重置' : 'Reset'}
            </button>
          </div>
        </div>
        <div className="stackList" ref={listRef}>
          {a.length === 0 ? (
            <span>{l ? '从上方选择配料' : 'Tap a topping to plant it'}</span>
          ) : (
            a.map((id, i) => (
              <div
                className="slot"
                key={id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData('text/plain', String(i))}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  move(Number(e.dataTransfer.getData('text/plain')), i)
                }}
              >
                <button
                  className="grip"
                  aria-label={(l ? '调整顺序 ' : 'Reorder ') + toppings[id].label[l]}
                  onClick={manage}
                >
                  <GripVertical size={14} />
                  <Thumb id={id} />
                </button>
                <button
                  className="remove"
                  onClick={() => change({ ...d, toppings: a.filter((k) => k !== id) })}
                  aria-label={(l ? '移除 ' : 'Remove ') + toppings[id].label[l]}
                >
                  <X size={14} strokeWidth={3} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
      <div className="actionRow">
        <button className="secondary" onClick={randomize}>
          <Dices />
          {l ? '随机生成' : 'Randomize'}
        </button>
        <button className="primary" onClick={finish}>
          <Sparkles />
          {l ? '完成' : 'Finish'}
        </button>
      </div>
    </section>
  )
}
export function Name({ d, l }: { d: DNA; l: Lang }) {
  const { name, parts } = describe(d, l)
  return (
    <h1 className={'longName ' + (name.length > (l ? 20 : 60) ? 'long' : '')} key={name}>
      {l ? name : parts.map((part) => part.replaceAll(' ', '\u00a0')).join(' ')}
    </h1>
  )
}
