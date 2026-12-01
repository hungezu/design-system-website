import { lazy, Suspense, useState, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import './examples.css'

const entries = import.meta.glob<{ default: ComponentType }>('./{components,scenes}/*.tsx')
const sceneNames: Record<string, string> = {
  list: '资源列表', detail: '资源详情', form: '资源编辑', tree: '分类资源',
  dashboard: '数据看板', 'ai-chat': '对话助手', kanban: '任务看板', calendar: '日历排期',
}

const examples = Object.entries(entries).map(([path, load]) => {
  const id = path.slice(2, -4)
  const [kind, file] = id.split('/')
  const [component, ...variant] = file.split('--')
  return {
    id,
    group: kind === 'scenes' ? '场景' : component,
    label: kind === 'scenes' ? sceneNames[file] : variant.join(' / '),
    view: lazy(load),
  }
})
const groups = ['场景', ...new Set(examples.filter(item => item.group !== '场景').map(item => item.group).sort())]
const query = new URLSearchParams(window.location.search).get('example') ?? 'scenes/list'
const current = examples.find(item => item.id === query)

function App() {
  const [group, setGroup] = useState(current?.group ?? '场景')
  const [selection, setSelection] = useState(current?.id ?? 'scenes/list')
  const choices = examples.filter(item => item.group === group)
  const View = current?.view

  return (
    <>
      <form method="get" className="example-picker" aria-label="选择示例">
        <div>
          <label htmlFor="example-group">场景或组件</label>
          <select id="example-group" value={group} onChange={event => {
            const next = event.target.value
            setGroup(next)
            setSelection(examples.find(item => item.group === next)!.id)
          }}>
            {groups.map(label => <option key={label}>{label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="example-entry">示例</label>
          <select id="example-entry" name="example" value={selection} onChange={event => setSelection(event.target.value)}>
            {choices.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
        <button type="submit">打开示例</button>
      </form>
      <section aria-label="示例预览" className={current?.group === '场景' ? undefined : 'component-preview'}>
        {View
          ? <Suspense fallback={<p role="status">正在载入示例…</p>}><View /></Suspense>
          : <p role="status">找不到这个示例。请从上面重新选择。</p>}
      </section>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
