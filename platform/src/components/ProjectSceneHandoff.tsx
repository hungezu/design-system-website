import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DSButton, DSDialog } from '../runtime'
import { api } from '../services/workspace-api'
import { templateChoice, templateStateLabel } from '../services/template-selection'
import {
  buildProjectSceneHandoff, sceneHandoffPath, verifyProjectSceneHandoff,
  type ProjectSceneHandoffData, type SceneHandoffSelection,
} from '../services/project-scene-handoff'
import { ComponentCodeBlock } from './ComponentCodeBlock'
import { SceneMaterialActions } from './ScenarioDocument'
import { ProjectDraftConnection } from './ProjectDraftConnection'

export function useProjectSceneHandoff(accountId: string, selection: SceneHandoffSelection | null) {
  const projectId = selection?.projectId
  const releaseProjectId = selection?.releaseProjectId
  const version = selection?.version
  const scene = selection?.scene
  const variant = selection?.variant
  const pageId=selection?.pageId
  const state = selection?.state
  const structure=selection?.structure
  const [attempt, setAttempt] = useState(0)
  const episode = useMemo(() => ({ accountId, projectId, releaseProjectId, version, scene, variant, state,pageId,structure, attempt }),
    [accountId, projectId, releaseProjectId, version, scene, variant, state,pageId,structure, attempt])
  const [result, setResult] = useState<{ episode: typeof episode; data?: ProjectSceneHandoffData; error?: string } | null>(null)

  useEffect(() => {
    if (!projectId || !releaseProjectId || !version || !scene || !variant || !state) return
    const expected = { projectId, releaseProjectId, version, scene, variant, state,...(pageId?{pageId}:{}),...(structure?{structure}:{}) }
    const controller = new AbortController()
    api<ProjectSceneHandoffData>(sceneHandoffPath(expected), { signal: controller.signal })
      .then(data => {
        if (!controller.signal.aborted) setResult({ episode, data: verifyProjectSceneHandoff(data, expected) })
      })
      .catch(error => {
        if (!controller.signal.aborted) setResult({
          episode, error: error instanceof Error ? error.message : '暂时无法读取项目场景。',
        })
      })
    return () => controller.abort()
  }, [episode, projectId, releaseProjectId, version, scene, variant, state])

  const current = selection && result?.episode === episode ? result : null
  const sameBusiness=Boolean(selection&&result?.data&&result.episode.accountId===accountId&&result.episode.projectId===projectId&&result.episode.releaseProjectId===releaseProjectId&&result.episode.version===version&&result.episode.scene===scene&&result.episode.variant===variant&&result.episode.state===state&&result.episode.pageId===pageId)
  return {
    data: current?.data,
    previewData:!current&&sameBusiness?result?.data:undefined,
    error: current?.error,
    loading: Boolean(selection && !current),
    retry: () => setAttempt(value => value + 1),
  }
}

export function ProjectSceneHandoff({ title, selection, state }: {
  title: string
  selection: SceneHandoffSelection
  state: ReturnType<typeof useProjectSceneHandoff>
}) {
  // Context identity excludes content checksums: first loading -> data and
  // same-source refreshes are not a switch to another project's material.
  const context=JSON.stringify([selection.projectId,selection.releaseProjectId,selection.version,selection.scene,selection.variant,selection.pageId??null,selection.state,selection.structure??null])
  const [openContext,setOpenContext]=useState<string|null>(null)
  const trigger=useRef<HTMLSpanElement>(null)
  const previousContext=useRef(context)
  useLayoutEffect(()=>{
    if(previousContext.current===context)return
    previousContext.current=context
    if(openContext===null)return
    setOpenContext(null)
    trigger.current?.querySelector<HTMLButtonElement>('button')?.focus()
  },[context,openContext])
  return <>
    <span ref={trigger}><DSButton type="button" variant="primary" size="sm" onClick={()=>setOpenContext(context)}>取用场景资料</DSButton></span>
    <ProjectSceneMaterialSession key={context} title={title} selection={selection} state={state} open={openContext===context} onOpenChange={next=>setOpenContext(next?context:null)} />
  </>
}

function ProjectSceneMaterialSession({title,selection,state,open,onOpenChange}:{title:string;selection:SceneHandoffSelection;state:ReturnType<typeof useProjectSceneHandoff>;open:boolean;onOpenChange:(open:boolean)=>void}) {
  const [connectionOpen, setConnectionOpen] = useState(false)
  const [connectionBusy, setConnectionBusy] = useState(false)
  const materialFocus=useRef<HTMLDivElement>(null)
  const materialSource=useRef({checksum:state.data?.source.checksum,loading:state.loading,error:state.error})
  const dialogView=useRef({connectionBusy,onOpenChange})
  dialogView.current={connectionBusy,onOpenChange}
  const changeDialogOpen=useCallback((next:boolean)=>{
    const current=dialogView.current
    if(current.connectionBusy)return
    current.onOpenChange(next)
  },[])
  useLayoutEffect(()=>{
    const previous=materialSource.current
    const checksum=state.data?.source.checksum
    const replacing=Boolean(previous.checksum && checksum && previous.checksum!==checksum)
    const unavailable=(!previous.loading&&state.loading)||(!previous.error&&Boolean(state.error))
    materialSource.current={checksum:checksum??previous.checksum,loading:state.loading,error:state.error}
    if(!open||(!replacing&&!unavailable))return
    setConnectionOpen(false);setConnectionBusy(false)
    // The wrapper survives loading/error and checksum-keyed child replacement.
    // Focus it after the old connection unmounts rather than leaving BODY active.
    materialFocus.current?.focus()
    const frame=requestAnimationFrame(()=>{if(document.activeElement===document.body)materialFocus.current?.focus()})
    return()=>cancelAnimationFrame(frame)
  },[open,state.loading,state.error,state.data?.source.checksum])
  const { projectId, version, scene, variant } = selection
  const projectPath = `/projects/${encodeURIComponent(projectId)}`
  const deliveryHref = projectPath + '/releases?version=' + encodeURIComponent(version) + '#release-delivery'
  const layout = templateChoice(scene)?.layouts.find(choice => choice.value === variant)?.label ?? variant
  const handoff = open && state.data ? buildProjectSceneHandoff(state.data) : null
  return <>
    <DSDialog open={open} onOpenChange={changeDialogOpen} loading={connectionBusy} title={connectionOpen?"草稿只读连接":"取用场景资料"} description={connectionOpen?`为本机 Codex 选择「${state.data?.source.project.name}」的只读资料范围。`:title} size="md">
      <div ref={materialFocus} tabIndex={-1}>
      {state.loading ? <p role="status">正在核对所选项目场景…</p>
        : state.error ? <div>
          <p role="alert">{state.error}</p>
          <DSButton type="button" variant="secondary" onClick={state.retry}>重新读取</DSButton>
        </div>
          : state.data && handoff && <div className="scene-material-content" data-connecting={connectionOpen || undefined}>
            <dl className="definition-list">
              <div><dt>项目与版本</dt><dd>{state.data.source.project.name} · {version === 'draft' ? '已保存草稿' : '冻结版 ' + version}</dd></div>
              <div><dt>场景与布局</dt><dd>{title} · {layout}</dd></div>
              <div><dt>演示起点</dt><dd>{templateStateLabel(selection.state, scene)}</dd></div>
            </dl>
            <SceneMaterialActions key={state.data.source.checksum} markdown={handoff.markdown} fileKey={`${projectId}-${version}-${scene}-${variant}-${selection.state}`}>
              {version === 'draft' && <ProjectDraftConnection projectId={projectId} projectName={state.data.source.project.name} ready={!state.loading && !state.error} preferredScope="scene-handoff" inline isOpen={connectionOpen} onConnectionOpenChange={setConnectionOpen} onBusyChange={setConnectionBusy} />}
            </SceneMaterialActions>
            <details><summary>开发接入详情</summary>
              <ComponentCodeBlock code={JSON.stringify(handoff.call, null, 2)} label="MCP 调用参数" contextKey={state.data.source.checksum} />
            </details>
            {version !== 'draft' && <p><Link to={deliveryHref}>核对本版本交付</Link></p>}
          </div>}
      </div>
    </DSDialog>
  </>
}

