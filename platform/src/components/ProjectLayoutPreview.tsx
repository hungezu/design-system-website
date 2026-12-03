import { useEffect,useLayoutEffect,useRef,useState, type CSSProperties, type FormEvent } from 'react'
import { DSButton, DSDialog, DSEmpty, DSInput, DSPagination, DSSelect, DSTable } from '../runtime'
import type { ProjectLayouts } from '../services/project-layout'
import '../examples/examples.css'
import './ProjectLayoutPreview.css'

type LayoutVariant = ProjectLayouts['pages'][number]['variants'][number]
type PreviewRow = { id: string; name: string; category: string; date: string }
type ViewState={input:string;query:string;category:string;appliedCategory:string;page:number;scroll?:Partial<Record<'table'|'cards',{top:number;left:number}>>}
const rememberedViews=new Map<string,ViewState>()

const titles = ['行业研究报告', '政策解读', '战略咨询', '趋势分析', '案例研究']
const sampleRows: PreviewRow[] = Array.from({ length: 26 }, (_, index) => ({
  id: `layout-${index + 1}`,
  name: `${titles[index % titles.length]} ${String(index + 1).padStart(2, '0')}`,
  category: index % 2 ? '战略咨询' : '行业研究',
  date: `2026-11-${String(26 - index).padStart(2, '0')}`,
}))
const pageSize = 10
const categoryOptions = [
  { value: 'all', label: '全部类型' },
  { value: '行业研究', label: '行业研究' },
  { value: '战略咨询', label: '战略咨询' },
]

export function ProjectLayoutPreview({ shell, variant, pageName,embedded=false,stateKey }: {
  shell: ProjectLayouts['shell']
  variant: LayoutVariant
  pageName: string
  embedded?:boolean
  stateKey?:string
}) {
  const root=useRef<HTMLElement>(null),saved=stateKey?rememberedViews.get(stateKey):undefined
  const [input, setInput] = useState(saved?.input??'')
  const [query, setQuery] = useState(saved?.query??'')
  const [category, setCategory] = useState(saved?.category??'all')
  const [appliedCategory, setAppliedCategory] = useState(saved?.appliedCategory??'all')
  const [page, setPage] = useState(saved?.page??1)
  useEffect(()=>{if(!stateKey)return;rememberedViews.set(stateKey,{...rememberedViews.get(stateKey),input,query,category,appliedCategory,page});if(rememberedViews.size>64)rememberedViews.delete(rememberedViews.keys().next().value!)},[stateKey,input,query,category,appliedCategory,page])
  useLayoutEffect(()=>{const scroll=stateKey?rememberedViews.get(stateKey)?.scroll?.[variant.view]:undefined;if(!scroll||!root.current)return;const results=root.current.querySelector<HTMLElement>('.project-layout-preview__results');const target=variant.scrollRegion==='table'?[...root.current.querySelectorAll<HTMLElement>('.project-layout-preview__results div')].find(e=>/auto|scroll/.test(getComputedStyle(e).overflow)&&e.scrollHeight>e.clientHeight)??results:results;target?.scrollTo({top:scroll.top,left:scroll.left})},[stateKey,variant.view,variant.scrollRegion])
  const [detail, setDetail] = useState<PreviewRow | null>(null)
  const filtered = sampleRows.filter(row => row.name.includes(query) && (appliedCategory === 'all' || row.category === appliedCategory))
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const style = {
    '--layout-preview-header': `${shell.headerHeight}px`,
    '--layout-preview-sidebar': `${shell.sidebarWidth}px`,
    '--layout-preview-gap': `${shell.frameGap ?? 16}px`,
  } as CSSProperties

  const apply = (event: FormEvent) => {
    event.preventDefault()
    setQuery(input.trim())
    setAppliedCategory(category)
    setPage(1)
  }
  const reset = () => {
    setInput('')
    setQuery('')
    setCategory('all')
    setAppliedCategory('all')
    setPage(1)
  }

  const filters = <form className="project-layout-preview__filters" data-fixed={variant.filterPlacement === 'fixed'} onSubmit={apply}>
    <DSInput label="搜索报告" value={input} onChange={setInput} />
    <DSSelect label="报告类型" value={category} onChange={setCategory} options={categoryOptions} />
    <DSButton type="submit" variant="primary">查询</DSButton>
    <DSButton type="button" variant="secondary" onClick={reset}>重置</DSButton>
  </form>
  const pagination = filtered.length > 0 && <div className="project-layout-preview__pagination" data-fixed={variant.paginationPlacement === 'fixed'}>
    <DSPagination page={page} pageSize={pageSize} total={filtered.length} pageSizeOptions={[pageSize]} onPageChange={setPage} />
  </div>
  const empty = <DSEmpty title="没有匹配的报告" action={<DSButton onClick={reset}>清除筛选</DSButton>} />
  const content = variant.view === 'cards'
    ? rows.length ? <div className="project-layout-preview__cards">{rows.map(row => <article className="project-layout-preview__card" key={row.id}>
      <strong>{row.name}</strong><p>{row.category} · {row.date}</p>
      <DSButton variant="tertiary" tone="brand" onClick={() => setDetail(row)}>查看详情</DSButton>
    </article>)}</div> : empty
    : <DSTable aria-label="示例报告表格" data={rows} rowKey={row => row.id} stickyHeader={variant.scrollRegion === 'table'}
      emptyState={empty} columns={[
        { key: 'name', title: '报告名称', width: 270, align: 'left' },
        { key: 'category', title: '报告类型', width: 200 },
        { key: 'date', title: '更新时间', width: 180 },
        { key: variant.fixedActionColumn ? 'actions' : 'open-report', title: '操作', width: 110, fixed: variant.fixedActionColumn ? 'right' : undefined,
          render: row => <DSButton variant="tertiary" tone="brand" onClick={() => setDetail(row)}>查看详情</DSButton> },
      ]} />

  return <section ref={root} className="project-layout-preview" data-embedded={embedded} aria-label="页面布局预览" style={style} onScrollCapture={event=>{if(!stateKey||!root.current?.contains(event.target as Node))return;const target=event.target as HTMLElement;if(!target.closest('.project-layout-preview__results'))return;const state=rememberedViews.get(stateKey)??{input,query,category,appliedCategory,page};rememberedViews.set(stateKey,{...state,scroll:{...state.scroll,[variant.view]:{top:target.scrollTop,left:target.scrollLeft}}})}}>
    {!embedded&&<div className="project-layout-preview__nav">项目顶栏 <span>示例数据</span></div>}
    <div className="project-layout-preview__frame" data-has-sidebar={!embedded&&shell.sidebarWidth > 0}>
      {!embedded&&shell.sidebarWidth > 0 && <aside className="project-layout-preview__sidebar" aria-label="项目侧栏">项目侧栏</aside>}
      <div className="project-layout-preview__panel" data-scroll-region={variant.scrollRegion}>
        <h3>{pageName}</h3>
        {(variant.scrollRegion !== 'results' || variant.filterPlacement === 'fixed') && filters}
        <div className="project-layout-preview__results" role="region" aria-label="报告结果区" tabIndex={variant.scrollRegion === 'workspace' ? undefined : 0}>
          {variant.scrollRegion === 'results' && variant.filterPlacement === 'flow' && filters}
          {content}
          {variant.scrollRegion === 'results' && variant.paginationPlacement === 'flow' && pagination}
        </div>
        {(variant.scrollRegion !== 'results' || variant.paginationPlacement === 'fixed') && pagination}
      </div>
    </div>
    <DSDialog open={Boolean(detail)} title="报告详情" onOpenChange={open => { if (!open) setDetail(null) }}>
      {detail && <p>{detail.name} · {detail.category} · {detail.date}</p>}
    </DSDialog>
  </section>
}
