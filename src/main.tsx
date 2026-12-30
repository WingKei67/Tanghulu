import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  WandSparkles,
  Hand,
  Dna,
  Volume2,
  VolumeX,
  Globe,
  Bookmark,
  Share2,
  X,
  Copy,
  Download,
  ArrowUp,
  ArrowDown,
  Trash2,
  Check,
  Import,
  Image,
  FileJson,
  Heart,
  ShoppingBag,
  Plus,
} from 'lucide-react'
import {
  describe,
  encode,
  initial,
  generate,
  loadList,
  migrate,
  newSeed,
  parse,
  type DNA,
} from './engine/dna'
import { personality, toppings, type Lang } from './engine/catalog'
import { Stage, sound } from './components/Stage'
import { Editor, Name, Thumb } from './components/Editor'
import { Breed } from './components/Breed'
import { portrait, saveCard } from './renderer/portrait'
import '@fontsource-variable/nunito'
import '@fontsource/baloo-2/latin-800.css'
import '@fontsource/fredoka-one/latin.css'
import '@fontsource/patrick-hand/latin.css'
import './style.css'
function read<T>(key: string, fallback: T, check: (v: any) => T): T {
  try {
    return check(JSON.parse(localStorage.getItem('tang-' + key)!) ?? fallback)
  } catch {
    return fallback
  }
}
function store(key: string, value: unknown) {
  try {
    localStorage.setItem('tang-' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
function openLink() {
  try {
    return location.hash.startsWith('#dna=') ? parse(location.hash) : null
  } catch {
    return false
  }
}
// v2 has its own keys. The v1 saves are read once and never overwritten.
const load = <T,>(key: string, fallback: T, check: (v: any) => T) =>
  read('v2-' + key, read(key, fallback, check), check)
const link = openLink()
type Modal = 'collection' | 'pick' | 'share' | 'stack' | 'import' | 'reset' | 'delete' | null
function App() {
  const [l, lang] = useState<Lang>(() => read('lang', 0, (v) => (v === 1 ? 1 : 0)))
  const [muted, mute] = useState(() => read('mute', false, Boolean))
  const [d, set] = useState<DNA>(() => link || load('current', initial, migrate))
  const [saved, saveList] = useState<DNA[]>(() => load('saved', [], loadList))
  const [history, remember] = useState<DNA[]>([])
  const [mode, setMode] = useState(0),
    [modal, show] = useState<Modal>(null),
    [target, select] = useState(d)
  const [parents, setParents] = useState<[DNA | null, DNA | null]>([null, null]),
    [picking, pick] = useState(-1)
  const [pose, celebrate] = useState(0),
    [notice, say] = useState(''),
    [input, enter] = useState(''),
    [bad, error] = useState(false)
  const timer = useRef(0)
  const alert = (msg: string) => {
    say(msg)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => say(''), 2550)
  }
  const dialog = useRef<HTMLDialogElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    const node = scene.current
    if (mode !== 0 || !node) return
    // Keep the candy visible as the phone tray scrolls into reach.
    const fit = () => {
      const parent = node.parentElement!
      const y = parent.getBoundingClientRect().top
      node.style.setProperty('--fit', String(Math.min(1, Math.max(0.46, 1 + y / node.offsetHeight))))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(node)
    window.addEventListener('scroll', fit, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', fit)
    }
  }, [mode])
  useEffect(() => {
    if (modal) {
      dialog.current?.showModal()
      dialog.current?.scrollTo(0, 0)
    } else dialog.current?.close()
  }, [modal])
  useEffect(() => {
    document.documentElement.lang = l ? 'zh-CN' : 'en'
    store('lang', l)
  }, [l])
  useEffect(() => {
    store('v2-current', d)
  }, [d])
  useEffect(() => {
    const update = () => {
      const result = openLink()
      if (result === false) alert(l ? 'DNA 链接无效' : 'Invalid DNA link')
      else if (result) {
        set(result)
        setMode(0)
        remember([])
      }
    }
    if (link === false) update()
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [l])
  function change(next: DNA) {
    remember((prev) => [...prev.slice(-49), d])
    set(next)
    if (location.hash) window.history.replaceState(null, '', location.pathname + location.search)
  }
  function move(a: number, b: number) {
    const list = [...d.toppings]
    if (!Number.isInteger(a) || a < 0 || a >= list.length || b === a || b < 0 || b >= list.length) return
    list.splice(b, 0, ...list.splice(a, 1))
    change({ ...d, toppings: list })
  }
  function isSaved(dna: DNA) {
    return saved.some((v) => encode(v) === encode(dna))
  }
  function save(dna: DNA) {
    const list = isSaved(dna) ? saved : [dna, ...saved]
    saveList(list)
    alert(
      store('v2-saved', list)
        ? l
          ? '已保存至收藏'
          : 'Saved to collection'
        : l
          ? '仅在本页保存'
          : 'Saved for this session only',
    )
  }
  function choose(dna: DNA) {
    if (picking >= 0) {
      const group: [DNA | null, DNA | null] = [...parents]
      group[picking] = dna
      setParents(group)
      pick(-1)
    } else {
      change(dna)
      setMode(0)
      window.scrollTo(0, 0)
    }
    show(null)
  }
  function share(dna: DNA) {
    select(dna)
    show('share')
  }
  function download(url: string, ext: string) {
    const a = document.createElement('a')
    a.download = describe(target, 0).nick + '-' + describe(target, 0).id + ext
    a.href = url
    a.click()
  }
  function go(i: number) {
    if (i === 2 && mode !== 2) setParents([d, saved.find((v) => encode(v) !== encode(d)) ?? null])
    setMode(i)
    celebrate(0)
  }
  const shareUrl = location.href.split('#')[0] + '#dna=' + encode(target)
  const info = describe(target, l)
  return (
    <>
      <header>
        <div className="logo">
          <svg viewBox="0 0 44 64">
            <path d="M23 13V61" stroke="#fff" strokeWidth="10" />
            <path d="M23 13V61" stroke="#c9763d" strokeWidth="5" />
            {[12, 26, 41].map((y, i) => (
              <g key={i}>
                <circle
                  cx="22"
                  cy={y}
                  r={10 + i}
                  fill={['#ff394e', '#ff6c72', '#ff304d'][i]}
                  stroke="white"
                  strokeWidth="2.2"
                />
                <ellipse
                  fill="#fff"
                  cx="18"
                  cy={y - 4}
                  rx="3"
                  ry="2"
                  transform={'rotate(-38 18 ' + (y - 4) + ')'}
                />
              </g>
            ))}
            <path d="M17 42v1m10-1v1m-7 2q2 3 4 0" strokeWidth="2" stroke="#702734" fill="none" />
          </svg>
          <span>Tanghulu</span>
        </div>
        <nav>
          {[WandSparkles, Hand, Dna].map((Icon, i) => (
            <button key={i} className={i === mode ? 'active' : ''} onClick={() => go(i)}>
              <Icon />
              {(l ? ['制作', '揉捏', '合成'] : ['Create', 'Squish', 'Breed'])[i]}
            </button>
          ))}
        </nav>
        <div className="tools">
          <button
            className="collection"
            aria-label={l ? '收藏' : 'Collection'}
            onClick={() => {
              pick(-1)
              show('collection')
            }}
          >
            <ShoppingBag />
            <span>{l ? '收藏' : 'Collection'}</span>
            <b>{saved.length}</b>
          </button>
          <button
            className="audio"
            aria-label={muted ? 'Unmute' : 'Mute'}
            title={muted ? (l ? '打开声音' : 'Unmute') : l ? '静音' : 'Mute'}
            onClick={() => {
              mute(!muted)
              store('mute', !muted)
              if (muted) sound()
            }}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
          <button aria-label={l ? 'English' : '切换中文'} onClick={() => lang(l ? 0 : 1)}>
            <Globe />
            {l ? '中文' : 'EN'}
          </button>
        </div>
      </header>
      <main>
        {mode === 2 ? (
          <Breed
            {...{ muted, l, parents, saved, share, save }}
            edit={(dna) => {
              change(dna)
              go(0)
            }}
            pick={(i) => {
              pick(i)
              show('pick')
            }}
          />
        ) : (
          <div className={'workspace ' + (mode ? 'solo' : '')}>
            <div className="play">
              <div className={d.toppings.length < 2 ? 'scene compact' : 'scene'} ref={scene}>
                <div className="halo" />
                {['star1', 'star2', 'star3', 'star4', 'star5', 'star6'].map((s) => (
                  <svg key={s} className={'deco ' + s} viewBox="0 0 42 48">
                    <path d="M21 4 Q24 21 38 24 Q24 27 21 44 Q18 27 4 24 Q18 21 21 4Z" strokeWidth="6" />
                  </svg>
                ))}
                <Heart className="deco heart1" />
                <Heart className="deco heart2" />
                <div className="shadow" />
                <Stage dna={d} muted={muted} celebrate={pose} label={describe(d, l).name} />
                <div className="hint">
                  {l ? '捏捏我！' : 'Squish me!'}
                  <svg viewBox="0 0 80 50">
                    <path d="M7 5Q6 43 65 33M53 25L68 33L57 44" />
                  </svg>
                </div>
              </div>
              <div className="caption">
                <Name d={d} l={l} />
                <div className="metadata">
                  <span>
                    <Heart size={15} fill="currentColor" />
                    {personality(d.personality).title[l]}
                  </span>
                  <i /> {l ? '第 ' + d.generation + ' 代' : 'Gen ' + d.generation}
                </div>
              </div>
              {mode === 1 && (
                <div className="actionRow">
                  <button className="secondary" onClick={() => save(d)}>
                    {isSaved(d) ? <Check /> : <Bookmark />}
                    {isSaved(d) ? (l ? '已保存' : 'Saved') : l ? '保存' : 'Save'}
                  </button>
                  <button className="primary" onClick={() => share(d)}>
                    <Share2 />
                    {l ? '分享' : 'Share'}
                  </button>
                </div>
              )}
            </div>
            {mode === 0 && (
              <Editor
                {...{ l, d, move, change }}
                manage={() => show('stack')}
                canUndo={!!history.length}
                undo={() => {
                  if (history.length) {
                    set(history.at(-1)!)
                    remember(history.slice(0, -1))
                  }
                }}
                reset={() => show('reset')}
                randomize={() => {
                  change(generate(newSeed()))
                  if (!muted) sound()
                }}
                finish={() => {
                  setMode(1)
                  celebrate((v) => v + 1)
                }}
              />
            )}
          </div>
        )}
      </main>
      <dialog
        ref={dialog}
        onCancel={() => show(null)}
        onClick={(e) => {
          if (e.target === dialog.current) show(null)
        }}
      >
        <div className="dialogBody">
          <button className="close" aria-label={l ? '关闭' : 'Close'} onClick={() => show(null)}>
            <X />
          </button>
          {(modal === 'collection' || modal === 'pick') && (
            <>
              <h2>
                {modal === 'pick'
                  ? (l ? '选择亲代 ' : 'Choose parent ') + (picking ? 'B' : 'A')
                  : l
                    ? '我的收藏'
                    : 'Collection'}
              </h2>
              <div className="actionRow">
                {modal === 'collection' ? (
                  <button className="secondary" onClick={() => save(d)}>
                    {isSaved(d) ? <Check /> : <Plus />}
                    {isSaved(d) ? (l ? '已收藏' : 'Current saved') : l ? '保存当前' : 'Save current'}
                  </button>
                ) : (
                  <button className="secondary" onClick={() => choose(d)}>
                    {l ? '使用当前' : 'Use current'}
                  </button>
                )}
                <button
                  className="secondary"
                  onClick={() => {
                    enter('')
                    error(false)
                    show('import')
                  }}
                >
                  <Import />
                  {l ? '导入 DNA' : 'Import DNA'}
                </button>
              </div>
              {saved.length === 0 ? (
                <p>
                  {l
                    ? '收藏为空。保存当前糖葫芦或导入 DNA。'
                    : 'Your collection is empty. Save your current candy or import DNA.'}
                </p>
              ) : (
                <div className="library">
                  {saved.map((item) => (
                    <div key={encode(item)}>
                      <button onClick={() => choose(item)}>
                        <img src={portrait(item)} alt="" />
                        {describe(item, l).nick}
                        <small>#{describe(item, l).id}</small>
                      </button>
                      {modal === 'collection' && (
                        <button
                          className="bin"
                          aria-label={l ? '删除' : 'Delete'}
                          onClick={() => {
                            select(item)
                            show('delete')
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
          {modal === 'share' && (
            <>
              <h2>
                {l ? '分享' : 'Share'} {info.nick}
              </h2>
              <p>
                {info.name} · #{info.id}
              </p>
              <input
                aria-label="Share link"
                readOnly
                onFocus={(e) => e.target.select()}
                value={shareUrl}
              />
              <button
                className="primary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(shareUrl)
                    alert(l ? '链接已复制' : 'Link copied!')
                  } catch {
                    dialog.current?.querySelector('input')?.select()
                    alert(l ? '请手动复制' : 'Select and copy the link')
                  }
                }}
              >
                <Copy />
                {l ? '复制链接' : 'Copy share link'}
              </button>
              <button
                className="secondary"
                onClick={async () => download(await saveCard(target, l), '-card.png')}
              >
                <Image />
                {l ? '下载角色卡' : 'Download portrait card'}
              </button>
              <button className="secondary" onClick={() => download(portrait(target, true), '.png')}>
                <Download />
                {l ? '下载透明 PNG' : 'Download transparent PNG'}
              </button>
              <button
                className="secondary"
                onClick={() =>
                  download(
                    'data:application/json;charset=utf-8,' +
                      encodeURIComponent(JSON.stringify(target, null, 2)),
                    '.json',
                  )
                }
              >
                <FileJson />
                {l ? '导出 DNA' : 'Export DNA as JSON'}
              </button>
            </>
          )}
          {modal === 'stack' && (
            <>
              <h2>{l ? '调整顺序' : 'Reorder toppings'}</h2>
              <small>
                {l
                  ? '顺序决定名字，靠前的配料优先占位'
                  : 'Order sets the name. Earlier toppings get first pick of the space.'}
              </small>
              {!d.toppings.length && <p>{l ? '尚未添加配料' : 'No toppings yet'}</p>}
              {d.toppings.map((id, i, a) => (
                <div key={id} className="order">
                  <b>{i + 1}</b>
                  <Thumb id={id} />
                  {toppings[id].label[l]}
                  <span />
                  <button aria-label="Move up" disabled={!i} onClick={() => move(i, i - 1)}>
                    <ArrowUp />
                  </button>
                  <button
                    aria-label="Move down"
                    disabled={i === a.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    <ArrowDown />
                  </button>
                  <button
                    aria-label={'Remove ' + toppings[id].label[l]}
                    onClick={() => change({ ...d, toppings: a.filter((k) => k !== id) })}
                  >
                    <X />
                  </button>
                </div>
              ))}
              <button className="primary" onClick={() => show(null)}>
                {l ? '完成' : 'Done'}
              </button>
            </>
          )}
          {modal === 'import' && (
            <>
              <h2>{l ? '导入 DNA' : 'Import DNA'}</h2>
              <textarea
                value={input}
                onChange={(e) => {
                  enter(e.target.value)
                  error(false)
                }}
                placeholder={l ? '粘贴链接、编码或 JSON' : 'Paste a share link, code or JSON'}
              />
              <input
                aria-label="JSON"
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  if (f) {
                    enter(await f.text())
                    error(false)
                  }
                }}
              />
              {bad && <p role="alert">{l ? 'DNA 格式不正确' : 'Invalid or unsupported DNA'}</p>}
              <button
                className="primary"
                onClick={() => {
                  try {
                    const next = parse(input)
                    save(next)
                    choose(next)
                  } catch {
                    error(true)
                  }
                }}
              >
                {l ? '导入并保存' : 'Import & save'}
              </button>
            </>
          )}
          {(modal === 'reset' || modal === 'delete') && (
            <>
              <h2>
                {modal === 'reset'
                  ? l
                    ? '恢复最初的糖葫芦？'
                    : 'Reset to the starter candy?'
                  : l
                    ? '从收藏中删除？'
                    : 'Remove from collection?'}
              </h2>
              <div className="actionRow">
                <button className="secondary" onClick={() => show(null)}>
                  {l ? '取消' : 'Cancel'}
                </button>
                <button
                  className="primary"
                  onClick={() => {
                    if (modal === 'reset') {
                      change(initial)
                      show(null)
                    } else {
                      const next = saved.filter((v) => v !== target)
                      saveList(next)
                      store('v2-saved', next)
                      show('collection')
                    }
                  }}
                >
                  {modal === 'reset' ? (l ? '重置' : 'Reset') : l ? '删除' : 'Remove'}
                </button>
              </div>
            </>
          )}
          {modal && notice && <div className="toast">{notice}</div>}
        </div>
      </dialog>
      {!modal && notice && <div className="toast">{notice}</div>}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
