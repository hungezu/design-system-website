import { assertReleaseContext } from './release-context'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProject } from '../app/project-context'
import { releasePreviewVariables } from './project-theme'
import { resolveReleaseThemeFromCss } from './theme-resolver'

type FrozenComponents = {projectId?:string;releaseVersion?:string;availableComponents?:Array<{id:string;props?:Array<{name:string}>}>}
type CompositionStatus = 'loading'|'supported'|'unsupported'|'unconfirmed'|'error'
const compositionReasons:Record<CompositionStatus,string>={
 loading:'正在读取此版本的表格能力信息…', supported:'',
 unsupported:'此冻结版本未提供多级表头所需的表格组合能力。',
 unconfirmed:'此版本的组件资料不足，尚不能确认本模板预览所需的表格能力。',
 error:'此版本的表格能力资料读取失败，请重试。',
}

/** Never show a previous version or the current draft while a Frozen request settles. */
export function useFrozenTheme(enabled: boolean) {
  const { project, release, releaseError, releaseLoading, releases, loadReleaseAsset } = useProject()
  const [params] = useSearchParams()
  const version = params.get('version')
  const key = `${project.id}/${version}`
  const [attempt, setAttempt] = useState(0)
  const matches = release?.version === version && release?.projectId === project.releaseProjectId
  const episode = useMemo(() => ({ enabled, matches, key, loadReleaseAsset, projectId: project.releaseProjectId, version, attempt }), [enabled, matches, key, loadReleaseAsset, project.releaseProjectId, version, attempt])
  const [result, setResult] = useState<{ episode: typeof episode; css?: string; componentIds?: string[]; composition?: CompositionStatus; error?: string } | null>(null)
  const retry = useCallback(() => setAttempt(value => value + 1), [])
  useEffect(() => {
    if (!episode.enabled || !episode.matches) return
    let active = true
    Promise.all([episode.loadReleaseAsset<string>('tokens.css'),episode.loadReleaseAsset<FrozenComponents>('manifest.json')]).then(async ([css,manifest]) => {
      if (!active) return
      assertReleaseContext(css,manifest,episode.projectId,episode.version!)
      const componentIds=Array.isArray(manifest.availableComponents)?manifest.availableComponents.map(item=>item.id):[]
      const base={episode,css,componentIds}
      // Approval belongs to the manifest; captured props belong to components.json.
      if(!componentIds.includes('table')){setResult({...base,composition:'unsupported'});return}
      setResult({...base,composition:'loading'})
      try{
        const components=await episode.loadReleaseAsset<FrozenComponents>('components.json')
        if(!active)return
        if(components?.projectId!==episode.projectId||components.releaseVersion!==episode.version)throw new Error('冻结组件资料与当前项目或版本不一致。')
        const table=Array.isArray(components.availableComponents)?components.availableComponents.find(item=>item.id==='table'):undefined
        const props=table?.props
        const composition:CompositionStatus=!Array.isArray(props)||!props.length||props.some(prop=>!prop||typeof prop.name!=='string')?'unconfirmed':props.some(prop=>prop.name==='footer')?'supported':'unsupported'
        setResult({...base,composition})
      }catch{
        if(active)setResult({...base,composition:'error'})
      }
    }).catch(error => {
      if (active) setResult({ episode, error: error instanceof Error ? error.message : String(error) })
    })
    return () => { active = false }
  }, [episode])
  const current = enabled && matches && result?.episode === episode ? result : null
  const css = current?.css
  const error = enabled ? current?.error ?? releaseError ?? (!releaseLoading && !releases.some(item => item.version === version) ? '冻结版本不可用' : null) : null
  return {
    css,
    ...(current?.composition==='supported' ? { supportsTableComposition:true } : {}),
    tableCompositionReason: compositionReasons[current?.composition??'loading'],
    tableCompositionError: current?.composition==='error',
    componentIds:current?.componentIds??null,
    style: css !== undefined ? releasePreviewVariables(css) : null,
    theme: css !== undefined ? resolveReleaseThemeFromCss(css, project) : null,
    error,
    loading: enabled && css === undefined && !error,
    retry,
  }
}
