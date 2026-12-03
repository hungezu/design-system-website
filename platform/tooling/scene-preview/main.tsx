import { createElement, lazy, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import type { ComponentType } from 'react'
import './preview.css'

const sources = import.meta.glob<{ default: ComponentType }>('./scenes/*.tsx')
const names: Record<string,string> = {
  list: '资源列表', detail: '资源详情', form: '资料编辑', tree: '分类资源',
  dashboard: '数据看板', 'ai-chat': '对话助手', kanban: '任务看板', calendar: '日历排期',
}
const views = Object.fromEntries(Object.entries(sources).map(([file,load]) => [
  file.slice('./scenes/'.length, -'.tsx'.length), lazy(load),
]))
const current = () => location.hash.slice(1) || 'list'

function Gallery() {
  const [id, setId] = useState(current)
  useEffect(() => {
    const onHashChange = () => setId(current())
    addEventListener('hashchange',onHashChange)
    return () => removeEventListener('hashchange',onHashChange)
  }, [])
  const valid = Object.hasOwn(names,id)
  return <>
    <header className="preview-header">
      <h1>场景示例</h1>
      <nav aria-label="场景">
        {Object.entries(names).map(([key,name]) =>
          <a key={key} href={'#'+key} aria-current={key===id?'page':undefined}>{name}</a>)}
      </nav>
      <a href="../downloads/index.html">下载通用资源</a>
    </header>
    {valid
      ? <Suspense fallback={<p role="status">正在加载{names[id]}…</p>}>
          {createElement(views[id],{ key:id })}
        </Suspense>
      : <p role="status">没有找到这个场景。请从上方选择一个示例。</p>}
  </>
}
createRoot(document.getElementById('root')!).render(<Gallery />)
