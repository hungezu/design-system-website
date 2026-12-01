import type {ComponentType} from 'react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { parseDate } from '@internationalized/date'
import { DSAlert, DSButton, DSCheckbox, DSDateRangePicker, DSEmpty, DSLineChart, DSLoading, DSSelect, DSTable } from "@design-workspace/scene-generation-sample"
import type { WorkflowSnapshot } from "./workflow-snapshot"
import { dashboardCategories, dashboardDefaultFilter, loadDashboard, type DashboardFilter, type DashboardResult } from './dashboard-data'
import './dashboard-workflow.css'

const categoryOptions = [{ value: 'all', label: '全部分类' }, ...dashboardCategories.map(item => ({ value: item.id, label: item.label }))]
const categoryLabel = (id: string) => categoryOptions.find(item => item.value === id)?.label ?? id

export interface DashboardCategoryChartProps {
  data: DashboardResult['categories']; title: string; unit: string; variant: 'horizontal'; presentation: 'embedded'; height: number
  seriesLabels: {primary:string;secondary:string}; showValues: boolean
}
export interface DashboardChartAdapters { Bar?: ComponentType<DashboardCategoryChartProps> }

export function DashboardWorkflow({ variant, structure, onSnapshot, settingsTarget, chartAdapters, showBreakdowns = true }: {
  variant: string
  chartAdapters?: DashboardChartAdapters
  showBreakdowns?: boolean
  structure?: string
  onSnapshot?: (value: WorkflowSnapshot) => void
  settingsTarget?: HTMLElement | null
}) {
  const initialFilter = variant === 'empty' ? { ...dashboardDefaultFilter, end: '2026-11-04', start: '2026-11-04' } : dashboardDefaultFilter
  const [draft, setDraft] = useState<DashboardFilter>(initialFilter)
  const [request, setRequest] = useState({ filter: initialFilter, fail: variant === 'error', retry: false })
  const [failNext, setFailNext] = useState(false)
  const [result, setResult] = useState<{ request: typeof request; value?: DashboardResult; error?: string } | null>(null)
  const [drill, setDrill] = useState('all')
  const [details, setDetails] = useState(false)
  const [filterError, setFilterError] = useState(false)
  const trigger = useRef<HTMLDivElement>(null)
  const detailHeading = useRef<HTMLHeadingElement>(null)
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const retryControl = useRef<HTMLDivElement>(null)
  const returning = useRef(false)

  useEffect(() => {
    let active = true
    loadDashboard(request.filter, request.fail).then(value => {
      if (active) setResult({ request, value })
    }).catch((error: Error) => {
      if (active) setResult({ request, error: error.message })
    })
    return () => { active = false }
  }, [request])
  const current = result?.request === request ? result : null
  const data = current?.value
  const { filter } = request
  const phase = !current ? '正在读取' : current.error ? '读取失败' : data?.rows.length ? '已读取' : '无数据'
  useLayoutEffect(() => {
    if (!request.retry || !current) return
    if (current.error) retryControl.current?.querySelector('button')?.focus()
    else resultHeading.current?.focus()
  }, [current, request.retry])
  useEffect(() => { onSnapshot?.({ location: details ? '处理明细' : '处理总览', phase }) }, [details, onSnapshot, phase])
  useLayoutEffect(() => {
    if (details) detailHeading.current?.focus()
    else if (returning.current) {
      returning.current = false
      trigger.current?.querySelector('button')?.focus()
    }
  }, [details])

  function apply(next: DashboardFilter, consumeFailure = true, retry = false) {
    if (!next.start || !next.end || next.start > next.end) {
      setFilterError(true)
      return
    }
    setFilterError(false)
    setDrill('all')
    setRequest({ filter: next, fail: consumeFailure && failNext, retry })
    if (consumeFailure) setFailNext(false)
  }

  const detailRows = data?.rows.filter(row =>
    drill === 'all' || drill === 'day:' + row.day || drill === 'category:' + row.category,
  ) ?? []
  const detailControls = data?.rows.length ? (<div className="dashboard-controls">
            <DSSelect label="明细范围" value={drill} onChange={setDrill} options={[
              { value: 'all', label: '当前全部结果' },
              ...Array.from(new Set(data.rows.map(row => row.day))).map(day => ({ value: 'day:' + day, label: '按日期 · ' + day })),
              ...dashboardCategories.filter(category => data.rows.some(row => row.category === category.id))
                .map(category => ({ value: 'category:' + category.id, label: '按分类 · ' + category.label })),
            ]} />
            <div ref={trigger}><DSButton variant="secondary" onClick={() => setDetails(true)}>查看明细</DSButton></div>
          </div>) : null
  const CategoryChart = chartAdapters?.Bar
  const scope = `${filter.start} 至 ${filter.end} · ${categoryLabel(filter.category)}`
  const failureControl = <DSCheckbox label="下一次读取失败" checked={failNext} onChange={setFailNext} />

  return <section className="dashboard-workflow" data-structure={structure??'dashboard'} aria-label="资源处理看板">
    {settingsTarget && createPortal(failureControl, settingsTarget)}
    {details ? <>
      <header className="dashboard-detail-heading"><div>
      <DSButton onClick={() => { returning.current = true; setDetails(false) }}>返回总览</DSButton><h3 ref={detailHeading} tabIndex={-1}>处理明细</h3><span>{detailRows.length} 条</span></div></header>
      <p>已应用：{scope} · 明细范围：{drill === 'all' ? '当前全部结果' : drill.startsWith('day:') ? drill.slice(4) : categoryLabel(drill.slice(9))} · {detailRows.length} 条</p>
      <DSTable data={detailRows} rowKey={row => row.id} columns={[
        { key: 'id', title: '事件编号' },
        { key: 'day', title: '处理日期' },
        { key: 'category', title: '分类', render: row => categoryLabel(row.category) },
        { key: 'outcome', title: '结果', render: row => row.outcome === 'success' ? '成功' : '失败' },
      ]} />
    </> : <>
      <div className="dashboard-controls dashboard-filters">
        <DSDateRangePicker label="处理日期" value={draft.start && draft.end ? { start: parseDate(draft.start), end: parseDate(draft.end) } : null}
          onChange={range => setDraft(value => ({ ...value, start: range?.start.toString() ?? '', end: range?.end.toString() ?? '' }))} />
        <DSSelect label="分类" options={categoryOptions} value={draft.category} onChange={category => setDraft(value => ({ ...value, category: category as DashboardFilter['category'] }))} />
        <div className="dashboard-filter-actions"><DSButton variant="primary" onClick={() => apply(draft)}>查询</DSButton>
        <DSButton variant="secondary" onClick={() => { setDraft(dashboardDefaultFilter); apply(dashboardDefaultFilter) }}>重置</DSButton>
        </div>
      </div>
      {filterError && <DSAlert tone="error" title="请选择有效的处理日期">开始日期须早于或等于结束日期。</DSAlert>}
      <p className="dashboard-scope-announcement" role="status">已应用：{scope}</p>
      {settingsTarget === undefined && <details><summary>模拟条件</summary>{failureControl}</details>}
      {showBreakdowns ? <div className="dashboard-results-heading"><h3 ref={resultHeading} tabIndex={-1} className="dashboard-results-title">处理结果</h3>{detailControls}</div> : <h3 ref={resultHeading} tabIndex={-1} className="dashboard-results-title">处理结果</h3>}
      {!current ? <DSLoading label="正在读取资源处理记录" /> : current.error ? <DSAlert tone="error" title="资源处理记录读取失败">
        <p>{current.error}</p>
      </DSAlert> : !data?.rows.length ? <DSEmpty title="该范围内无处理记录" description="调整处理日期或分类后重新应用筛选。" /> : <>
        <div className="dashboard-analysis">
        <dl className="dashboard-metrics">
          <div><dt>处理量（条）</dt><dd>{data.rows.length}</dd></div>
          <div><dt>成功数（条）</dt><dd>{data.success}</dd></div>
          <div><dt>失败数（条）</dt><dd>{data.failed}</dd></div>
        </dl>
        <div className="dashboard-charts" data-breakdowns={showBreakdowns || undefined}><section className="dashboard-trend" aria-label="处理趋势">
          <div className="dashboard-trend-heading"><div><h3>处理趋势</h3><p>按日 · 条</p></div>
          {!showBreakdowns && detailControls}
          </div>
          <DSLineChart title="处理趋势" unit="条" data={data.trend} interpolation="linear" height={structure==='compact'?240:290} presentation="embedded" seriesLabels={{ primary: '成功数', secondary: '失败数' }} seriesLineStyles={{ primary: 'solid', secondary: 'dashed' }} />
        </section>
        {showBreakdowns && <section className="dashboard-categories" aria-label="分类处理结果">
          <header className="dashboard-category-heading"><h3>分类处理结果</h3><p>按分类 · 条</p></header>
          {CategoryChart ? <CategoryChart title="分类处理结果" unit="条" data={data.categories} variant="horizontal" presentation="embedded" showValues
            height={structure === 'compact' ? 220 : 290} seriesLabels={{primary:'成功数',secondary:'失败数'}} /> : <DSTable data={data.categories} rowKey={row => row.id} columns={[
            {key:'label',title:'分类'}, {key:'primary',title:'成功数（条）'}, {key:'secondary',title:'失败数（条）'}, {key:'total',title:'处理量（条）'},
          ]} />}
        </section>}
        </div></div>
      </>}
      <div ref={retryControl}>
        {(current?.error || request.retry && !current) && <DSButton disabled={!current} onClick={() => apply(filter, false, true)}>重试读取</DSButton>}
      </div>
    </>}
  </section>
}
