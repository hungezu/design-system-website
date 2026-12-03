import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import type { DraftResourceList } from '../../server/draft-resource-list'
import { PreviewScope } from '../design-system/theme/PreviewScope'
import { DSButton } from '../runtime'
import { prepareDraftListHandoff } from '../services/draft-list-handoff'
import { ProjectLayoutEditor, useCanEditProjectLayout } from '../pages/ProjectLayoutEditor'
import { ApiError, api } from '../services/workspace-api'
import { ComponentCodeBlock } from './ComponentCodeBlock'
import { ProjectLayoutPreview } from './ProjectLayoutPreview'
import { SceneMaterialActions } from './ScenarioDocument'

interface ProjectDraftListSceneProps {
  projectId: string
  page: string | null
  layoutVariant: string | null
  scenarioHref: string
}

export function ProjectDraftListScene({ projectId, page, layoutVariant, scenarioHref }: ProjectDraftListSceneProps) {
  const [read, setRead] = useState(0)
  const [layoutEditorOpen, setLayoutEditorOpen] = useState(false)
  const [result, setResult] = useState<
    { status: 'loading' } |
    { status: 'ready'; contract: DraftResourceList; handoff: ReturnType<typeof prepareDraftListHandoff> } |
    { status: 'error'; message: string; retryable: boolean }
  >({ status: 'loading' })
  const projectPath = '/projects/' + encodeURIComponent(projectId)
  const layoutHref = projectPath + '/foundations/theme?version=draft#project-shell'
  const mappedPage = result.status === 'ready' && page === result.handoff.layout.page.id
  const canEditLayout = useCanEditProjectLayout(projectId, 'draft')
  const invalidSelection = !page || layoutVariant === ''
  const readError = invalidSelection
    ? { message: '页面链接缺少有效的页面或布局变体。', retryable: false }
    : result.status === 'error' ? result : null

  useEffect(() => {
    if (!page || invalidSelection) return
    const controller = new AbortController()
    const query = new URLSearchParams({ page })
    if (layoutVariant !== null) query.set('variant', layoutVariant)

    async function load() {
      try {
        const contract = await api<DraftResourceList>(projectPath + '/draft-resource-list?' + query, { signal: controller.signal })
        const handoff = prepareDraftListHandoff(contract)
        if (contract.source.kind !== 'workspace-saved-draft' || contract.source.version !== 'draft' ||
            contract.source.project.id !== projectId || contract.scene.id !== 'template-list' ||
            handoff.layout.page.id !== page ||
            (layoutVariant !== null && handoff.layout.variant.id !== layoutVariant)) {
          throw new Error('读取的列表资料与请求的项目或布局不一致。')
        }
        if (!controller.signal.aborted) setResult({ status: 'ready', contract, handoff })
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            status: 'error',
            message: error instanceof Error ? error.message : '暂时无法读取已保存的布局。',
            retryable: !(error instanceof ApiError) || (error.status !== 400 && error.status !== 404),
          })
        }
      }
    }
    void load()
    return () => controller.abort()
  }, [page, invalidSelection, layoutVariant, projectId, projectPath, read])

  return <div className="page a3-page template-detail-page">
    <header className="a3-page-header a3-project-list-header">
      <div>
        <h1>{result.status === 'ready' ? result.handoff.layout.page.name : '项目列表'}</h1>
        <p>项目列表 · 已保存草稿</p>
      </div>
      {!readError && <div className="a3-document-actions">
        <Link to={layoutHref}>项目外框</Link>
        <Link to={scenarioHref}>浏览列表场景</Link>
        {result.status === 'ready' && mappedPage && canEditLayout && <DSButton variant="secondary" size="sm"
          aria-expanded={layoutEditorOpen} aria-controls="project-page-layout-fields" onClick={() => setLayoutEditorOpen(open => !open)}>
          为此页面调整
        </DSButton>}
      </div>}
    </header>
    {readError ? <div className="a3-read-state">
          <p role="alert">{readError.message}</p>
          <div className="a3-document-actions">
            <Link to={scenarioHref}>返回项目列表场景</Link>
            <Link to={layoutHref}>重新选择页面</Link>
            {readError.retryable && <DSButton variant="secondary" onClick={() => {
              setResult({ status: 'loading' })
              setRead(value => value + 1)
            }}>重新读取</DSButton>}
          </div>
        </div> : result.status === 'loading' ? <p role="status">正在读取项目列表资料…</p> : result.status === 'ready' && <>
          <section aria-label="项目列表预览">
            <PreviewScope vars={result.handoff.tokens as CSSProperties}>
              <ProjectLayoutPreview stateKey={projectId+'/draft/'+result.handoff.layout.page.id} shell={result.handoff.layout.shell} variant={result.handoff.layout.variant} pageName={result.handoff.layout.page.name}/>
            </PreviewScope>
          </section>
          {mappedPage && <ProjectLayoutEditor pageId={page} variantId={result.handoff.layout.variant.id}
            pageEditorOpen={layoutEditorOpen} onSaved={() => setRead(value => value + 1)} />}
          <details className="developer-details a3-list-notes">
            <summary>取用场景资料</summary>
            <p>{result.contract.source.project.name} · 已保存草稿 · {result.handoff.layout.page.name} / {result.handoff.layout.variant.name}</p>
            <SceneMaterialActions markdown={result.handoff.markdown} fileKey={`${projectId}-draft-${page}-${result.handoff.layout.variant.id}`} />
            <ComponentCodeBlock label="MCP 调用参数" code={JSON.stringify(result.handoff.call, null, 2)} contextKey={result.contract.source.checksum}
              disclosure={{ summary: '开发接入详情', copyLabel: '复制调用参数' }}>
              <p>主题修订 {result.contract.source.themeRevision} · 布局修订 {result.contract.source.layoutRevision}</p>
            </ComponentCodeBlock>
          </details>
        </>}
  </div>
}
