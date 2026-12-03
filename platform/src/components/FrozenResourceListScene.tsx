import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { PreviewScope } from '../design-system/theme/PreviewScope'
import { DSButton, DSDialog, DSInput, DSPagination, DSSelect, DSTable } from '../runtime'
import { frozenResourceListHandoff, readFrozenResourceList, type FrozenResourceList } from '../services/frozen-resource-list'
import { releasePreviewVariables } from '../services/project-theme'
import type { ProjectContextValue } from '../app/project-context'
import type { ReleaseCatalogEntry } from '../services/release-catalog'
import { ScenarioDownloadButton } from './ScenarioDocument'
import { TaskDirectoryBack } from './TaskDirectoryBack'
import { ComponentCodeBlock } from './ComponentCodeBlock'
import './FrozenResourceListScene.css'

const records = [
  { id: 'policy', name: '政策数据库', type: '数据资源', owner: '内容运营' },
  { id: 'expert', name: '专家信息库', type: '业务应用', owner: '研究中心' },
  { id: 'topic', name: '专题配置', type: '配置项', owner: '内容运营' },
  { id: 'archive', name: '历史映射', type: '配置项', owner: '系统管理员' },
]
const types = ['全部类型', ...new Set(records.map(row => row.type))].map(value => ({ value, label: value }))
const initial = { name: '', type: '全部类型' }
const pageSize = 3

function FrozenListPreview({ contract }: { contract: FrozenResourceList }) {
  const [input, setInput] = useState(initial)
  const [applied, setApplied] = useState(initial)
  const [page, setPage] = useState(1)
  const [detail, setDetail] = useState<(typeof records)[number] | null>(null)
  const [collapsed, setCollapsed] = useState(false)
  const detailTrigger = useRef<HTMLElement | null>(null)
  const rows = records.filter(row => row.name.includes(applied.name) && (applied.type === initial.type || row.type === applied.type))
  const { layout, filter, results, responsive } = contract.scene
  const style = {
    '--query-list-width': layout.pageContentMaxWidth + 'px',
    '--query-list-gap': layout.sectionGap + 'px',
    '--query-list-padding': layout.contentPadding + 'px',
    '--query-list-padding-inline': layout.pagePaddingX + 'px',
    '--query-list-padding-block': layout.pagePaddingY + 'px',
    '--query-filter-columns': filter.columns,
    '--query-filter-columns-tablet': responsive.tablet.filterColumns,
    '--query-filter-row-gap': filter.rowGap + 'px',
    '--query-filter-column-gap': filter.columnGap + 'px',
    '--query-filter-padding': filter.padding + 'px',
    '--query-field-min': filter.fieldMinWidth + 'px',
    '--query-field-max': filter.fieldMaxWidth + 'px',
    '--query-action-alignment': filter.actionAlignment,
    '--query-table-gap': results.tableGap + 'px',
    '--query-pagination-gap': results.paginationGap + 'px',
    '--query-table-width': results.minTableWidth + 'px',
    '--query-results-padding': results.padding + 'px',
  } as CSSProperties
  function apply(event: FormEvent) {
    event.preventDefault()
    setApplied({ ...input, name: input.name.trim() })
    setPage(1)
  }
  function reset() {
    setInput(initial)
    setApplied(initial)
    setPage(1)
  }
  function closeDetail() {
    setDetail(null)
    requestAnimationFrame(() => detailTrigger.current?.focus())
  }

  return <PreviewScope vars={releasePreviewVariables(contract.theme!.css) as CSSProperties}>
    <div className="frozen-query-list-frame" style={style}>
    <style>{`@media (max-width: ${Number(responsive.breakpoints.tablet)}px) {
      .frozen-query-list__fields { --query-filter-columns: var(--query-filter-columns-tablet); }
    }`}</style>
    <section aria-label="冻结资源列表示例" className="frozen-query-list" data-mode={layout.contentContainerMode}>
      {filter.collapsible && <DSButton variant="tertiary" aria-expanded={!collapsed} aria-controls="frozen-list-filters"
        onClick={() => setCollapsed(value => !value)}>{collapsed ? '展开筛选' : '收起筛选'}</DSButton>}
      <form id="frozen-list-filters" className="frozen-query-list__filters" aria-label="资源筛选"
        data-background={filter.backgroundRole} data-placement={filter.actionPlacement} onSubmit={apply} hidden={collapsed}>
        <div className="frozen-query-list__fields">
          <DSInput label="资源名称" value={input.name} onChange={name => setInput(previous => ({ ...previous, name }))} />
          <DSSelect label="资源类型" value={input.type} options={types} onChange={type => setInput(previous => ({ ...previous, type }))} />
        </div>
        <div className="frozen-query-list__actions">
          <DSButton type="submit" variant="primary">查询</DSButton>
          <DSButton type="button" onClick={reset}>清除筛选</DSButton>
        </div>
      </form>
      <div className="frozen-query-list__results" data-background={results.backgroundRole} data-pagination={results.paginationAlignment}>
        <p role="status">已应用：{applied.name || '全部名称'} · {applied.type} · 共 {rows.length} 条</p>
        <DSTable aria-label="资源列表" rowKey={row => row.id} data={rows.slice((page - 1) * pageSize, page * pageSize)}
          columns={[
            { key: 'name', title: '资源名称' },
            { key: 'type', title: '类型' },
            { key: 'owner', title: '负责人' },
            { key: 'actions', title: '操作', render: row => <DSButton variant="tertiary" aria-label={'查看 ' + row.name}
              onClick={event => { detailTrigger.current = event.currentTarget; setDetail(row) }}>查看详情</DSButton> },
          ]}
          emptyState={<p>没有匹配资源</p>}
          footer={rows.length > 0 && <DSPagination page={page} pageSize={pageSize} total={rows.length} pageSizeOptions={[pageSize]} onPageChange={setPage} />}
        />
      </div>
      <DSDialog title={detail?.name ?? '资源详情'} open={detail !== null} onOpenChange={open => { if (!open) closeDetail() }}
        footer={<DSButton onClick={closeDetail}>返回列表</DSButton>}>
        {detail && <dl><dt>资源编号</dt><dd>{detail.id}</dd><dt>类型</dt><dd>{detail.type}</dd><dt>负责人</dt><dd>{detail.owner}</dd></dl>}
      </DSDialog>
    </section>
    </div>
  </PreviewScope>
}

interface FrozenResourceListSceneProps {
  project: ProjectContextValue['project']
  release: ReleaseCatalogEntry
  load: ProjectContextValue['loadReleaseAsset']
  directoryHref: string
  capturedHref: string
  unsupportedSelection: boolean
}

export function FrozenResourceListScene({ project, release, load, directoryHref, capturedHref, unsupportedSelection }: FrozenResourceListSceneProps) {
  const [read, setRead] = useState(0)
  const [result, setResult] = useState<{ contract: FrozenResourceList } | { error: string } | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  useEffect(() => {
    if (unsupportedSelection) return
    let current = true
    readFrozenResourceList(project, release, load, new Set(['rules', 'components', 'tokens'])).then(contract => {
      if (current) setResult({ contract })
    }).catch(error => {
      if (current) setResult({ error: error instanceof Error ? error.message : '冻结列表读取失败。' })
    })
    return () => { current = false }
  }, [project, release, load, read, unsupportedSelection])
  const contract = result && 'contract' in result ? result.contract : null
  const handoff = contract && frozenResourceListHandoff(contract)
  return <div className="page a3-page template-detail-page">
    <TaskDirectoryBack fallback={directoryHref}/>
    <header className="a3-page-header">
      <div><h1 tabIndex={-1} ref={heading}>资源列表</h1><p>{project.name} · 冻结版 {release.version} · 本地演示数据</p></div>
      <Link to={`/projects/${project.id}/releases?version=${encodeURIComponent(release.version)}`}>查看本版本交付</Link>
    </header>
    {unsupportedSelection ? <div className="a3-read-state"><p role="alert">此冻结版本只收录原始 Query List 布局。</p>
      <Link to={capturedHref}>查看本版捕获布局</Link></div>
      : !result ? <p role="status">正在读取本版本查询列表…</p>
        : 'error' in result ? <div className="a3-read-state"><p role="alert">{result.error}</p>
          <DSButton onClick={() => { setResult(null); setRead(value => value + 1) }}>重新读取此版本</DSButton></div>
          : contract?.theme && handoff && <>
            <FrozenListPreview contract={contract}/>
            <details className="developer-details a3-list-notes">
              <summary>准备 AI 资料</summary>
              <p>{project.name} · 冻结版 {release.version} · Query List {contract.scene.version}</p>
              <p>预览使用站点组件呈现冻结资料。匹配组件包的状态见本版本交付。</p>
              <ComponentCodeBlock label="MCP 调用参数" code={JSON.stringify(handoff.call, null, 2)} contextKey={contract.scene.checksum}
                disclosure={{ summary: '查看 MCP 调用参数', copyLabel: '复制调用参数', action:
                  <ScenarioDownloadButton markdown={handoff.markdown} fileKey={`${project.id}-${release.version}-query-list`}/> }}>
                <p>{contract.source.releaseId}</p>
              </ComponentCodeBlock>
            </details>
          </>}
  </div>
}
