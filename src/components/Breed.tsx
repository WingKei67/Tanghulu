import { useState, useRef } from 'react'
import { Heart, Dna, Plus, RotateCcw, Bookmark, Share2, Check } from 'lucide-react'
import { describe, newSeed, type DNA, encode } from '../engine/dna'
import { breed, pool, rules, type Source } from '../engine/genetics'
import { type Lang, features, keys, traits, toppings, headFruits, personality } from '../engine/catalog'
import { portrait } from '../renderer/portrait'
import { Stage, sound, burst } from './Stage'
import { featureNames, Name } from './Editor'
type Parents = [DNA | null, DNA | null]
export function Breed({
  l,
  parents,
  pick,
  save,
  share,
  muted,
  saved,
  edit,
}: {
  l: Lang
  parents: Parents
  pick: (i: number) => void
  save: (d: DNA) => void
  share: (d: DNA) => void
  muted: boolean
  saved: DNA[]
  edit: (d: DNA) => void
}) {
  const [a, b] = parents
  const [result, setResult] = useState<ReturnType<typeof breed>>(),
    [phase, setPhase] = useState(0),
    [hits, setHits] = useState(0)
  const shell = useRef<HTMLButtonElement>(null)
  function start() {
    if (!a || !b) return
    window.scrollTo(0, 0)
    setHits(0)
    setPhase(1)
    setResult(breed(a, b, newSeed()))
    if (!muted) sound(180, 910, 0.5)
  }
  const child = result?.child
  const labels: Record<Source, string> = {
    A: l ? '亲代 A' : 'Parent A',
    B: l ? '亲代 B' : 'Parent B',
    both: l ? '双方' : 'Both',
    mutation: l ? '变异' : 'Mutation',
  }
  const pct = (p: number) => Math.round(p * 100) + '%'
  const odds = (p: number) =>
    pct((1 - p) * rules.parentA) +
    ' A · ' +
    pct((1 - p) * (1 - rules.parentA)) +
    ' B · ' +
    pct(p) +
    (l ? ' 变异' : ' mutation')
  if (phase === 3 && result && child) {
    const isSaved = saved.some((d) => encode(d) === encode(child))
    return (
      <div className="workspace offspring">
        <div className="play">
          <div className="scene">
            <div className="shadow" />
            <Stage dna={child} muted={muted} celebrate={1} label={describe(child, l).name} />
          </div>
          <Name d={child} l={l} />
        </div>
        <section className="panel result">
          <h2>
            {describe(child, l).nick} · {l ? '第' + child.generation + '代' : 'Gen ' + child.generation}
          </h2>
          <p>
            {personality(child.personality).title[l]} · {l ? '种子' : 'Seed'} {child.seed}
          </p>
          <div className="breakdown">
            {[
              [
                l ? '水果头' : 'Head fruit',
                headFruits[child.headFruit].label[l],
                result.sources.headFruit,
              ],
              ...keys.map((k) => [featureNames[k][l], features[k][child[k]][l], result.sources[k]]),
              ...result.picked.map((s, i) => [
                (l ? '配料 ' : 'Topping ') + (i + 1),
                toppings[s.i].label[l],
                s.source,
              ]),
              ...child.personality.map((v, i) => [
                l ? '性格' : 'Trait',
                traits[i][v][l],
                result.sources[i],
              ]),
            ].map(([k, v, s], i) => (
              <div key={i}>
                <small>{k}</small> {v} <b className={s}>{labels[s as Source]}</b>
              </div>
            ))}
          </div>
          <div className="actionRow">
            <button className="secondary" onClick={() => save(child)}>
              {isSaved ? <Check /> : <Bookmark />}
              {isSaved ? (l ? '已保存' : 'Saved') : l ? '保存' : 'Save'}
            </button>
            <button className="secondary" onClick={() => share(child)}>
              <Share2 />
              {l ? '分享' : 'Share'}
            </button>
          </div>
          <button className="primary" onClick={start}>
            <RotateCcw />
            {l ? '再次合成' : 'Breed again'}
          </button>
          <div className="actionRow sublinks">
            <button onClick={() => setPhase(0)}>{l ? '更换亲代' : 'Change parents'}</button>
            <button onClick={() => edit(child)}>{l ? '编辑宝宝' : 'Edit baby'}</button>
          </div>
        </section>
      </div>
    )
  }
  const pair = !!(a && b)
  const candidates = pair ? pool(a, b) : []
  return (
    <section className="panel breeding">
      <h2>{phase ? (l ? '糖果宝宝' : 'Candy surprise') : l ? '选择亲代' : 'Choose parents'}</h2>
      {phase === 2 ? (
        <div className="hatch">
          <button
            ref={shell}
            aria-label={l ? '敲击糖壳' : 'Crack shell'}
            onClick={() => {
              if (hits >= 4) return
              if (!muted) {
                sound(1250, 180 + hits * 120, 0.09)
                if (hits === 3) sound(1850, 67, 0.25)
              }
              shell.current!.animate(
                [
                  { transform: 'scale(.85,1.1) rotate(-6deg)' },
                  { transform: 'scale(1.1,.88)' },
                  { transform: 'none' },
                ],
                { duration: 290 },
              )
              burst(shell.current!, 110, 125, hits === 3 ? 64 : 12)
              if (hits === 3) setTimeout(() => setPhase(3), 340)
              setHits(hits + 1)
            }}
            className={'egg ' + (hits === 4 ? 'broken' : '')}
          >
            <svg viewBox="0 0 220 250">
              {[
                'M120 0L93 54L122 70L80 128',
                'M220 124L170 109L133 139L80 128L60 106L4 95',
                'M133 139L150 173L119 185L121 250',
                'M80 128L40 176L53 198L24 210',
              ]
                .slice(0, hits)
                .map((d) => (
                  <path key={d} d={d} fill="none" stroke="#fff" strokeWidth="5" />
                ))}
            </svg>
          </button>
          <h3>
            {l ? '轻敲糖壳' : 'Tap to crack the shell'} · {hits} / 4
          </h3>
        </div>
      ) : (
        <>
          <div
            className={'parents ' + (phase ? 'bounce' : '')}
            onAnimationEnd={(e) => {
              if (phase === 1 && e.animationName === 'parentJump') setPhase(2)
            }}
          >
            {parents.map((p, i) => (
              <button key={i} onClick={() => pick(i)} disabled={!!phase}>
                {p ? <img src={portrait(p)} alt="" /> : <Plus />}
                <b>
                  {i ? 'B' : 'A'} · {p ? describe(p, l).nick : l ? '选择亲代' : 'Choose'}
                </b>
              </button>
            ))}
            <Heart fill="#ff89a2" color="#ff6593" />
          </div>
          {!phase && (
            <>
              {pair ? (
                <div className="prob">
                  <h3>{l ? '遗传概率' : 'Inheritance preview'}</h3>
                  <p>
                    {l ? '水果头' : 'Head fruit'} · {headFruits[a.headFruit].label[l]} +{' '}
                    {headFruits[b.headFruit].label[l]} <b>{odds(rules.headMutation)}</b>
                  </p>
                  <p>
                    {l ? '妆容' : 'Makeup'} · {features.makeup[a.makeup][l]} +{' '}
                    {features.makeup[b.makeup][l]} <b>{odds(rules.makeupMutation)}</b>
                  </p>
                  <p>
                    {l ? '眼睛、其他五官及每种性格' : 'Eyes, other features & each trait'}{' '}
                    <b>50% A · 50% B</b>
                  </p>
                  <details>
                    <summary>{l ? '查看可能的五官和性格' : 'Preview individual traits'}</summary>
                    {keys
                      .filter((k) => k !== 'makeup')
                      .map((k) => (
                        <p key={k}>
                          {featureNames[k][l]}{' '}
                          <b>
                            {features[k][a[k]][l]} · {features[k][b[k]][l]}
                          </b>
                        </p>
                      ))}
                    {traits.map((t, i) => (
                      <p key={i}>
                        {l ? '性格' : 'Trait'} {i + 1}
                        <b>
                          {t[a.personality[i]][l]} · {t[b.personality[i]][l]}
                        </b>
                      </p>
                    ))}
                  </details>
                  <p>
                    {l ? '幻彩糖衣变异' : 'Prism shell mutation'} <b>{pct(rules.rare)}</b>
                  </p>
                  {(['both', 'unique'] as const).map((group, i) => {
                    const names = candidates
                      .filter((c) => (c.source === 'both') === !i)
                      .map((c) => toppings[c.i].label[l])
                    return (
                      !!names.length && (
                        <p key={group}>
                          {names.join(' · ')}{' '}
                          <b>
                            {i ? pct(rules.unique) : '100%'} {l ? '每种' : 'each'}
                          </b>
                        </p>
                      )
                    )
                  })}
                  <small>
                    {l
                      ? '最多 10 种配料，共有配料优先。'
                      : '10 toppings max. Shared toppings come first. If space runs out, the rest are drawn at random.'}
                  </small>
                </div>
              ) : (
                <p>
                  {l
                    ? '从收藏中选择两位亲代，也可以导入 DNA。'
                    : 'Pick two candies from your collection or import a partner’s DNA.'}
                </p>
              )}
              <button className="primary" disabled={!pair} onClick={start}>
                <Dna />
                {l ? '合成宝宝' : 'Breed'}
              </button>
            </>
          )}
        </>
      )}
    </section>
  )
}
