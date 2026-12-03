import { useEffect, useMemo, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { useProject } from '../app/project-context'
import { patternAssets } from '../data/assets/patterns'
import { templateAssets } from '../data/assets/templates'
import { dashboardTemplate } from '../data/assets/dashboard-template'
import type { PatternAsset, PageTemplateAsset } from '../types/design-system'
import { isDraftVersion } from './release-catalog'
import { TASK_GUIDANCE_HEADING } from '../data/task-content'
import { hasApprovedFrozenQueryList, isCapturedQueryList } from './frozen-resource-list'
import { isProjectSceneAvailable } from './scene-approval'
export function useTaskContent() {
  const { projectId } = useParams(), location = useLocation()
  const { project, release, releaseLoading, releaseError, loadReleaseAsset } = useProject()
  const version = new URLSearchParams(location.search).get('version')
  const historical = Boolean(projectId && version && !isDraftVersion(version))
  const episode = useMemo(() => ({ projectId, version, historical, release, loadReleaseAsset }), [projectId, version, historical, release, loadReleaseAsset])
  const [result, setResult] = useState<{ episode: typeof episode; patterns?: PatternAsset[]; templates?: PageTemplateAsset[]; legacyQueryList?: boolean; error?: string } | null>(null)
  const [rulesResult,setRulesResult]=useState<{episode:typeof episode;prose?:string;error?:string;missing?:boolean}|null>(null)
  useEffect(() => {
    if (!historical || release?.version !== version || release.projectId !== project.releaseProjectId) return
    let active = true
    loadReleaseAsset<{ patterns?: PatternAsset[]; templates?: PageTemplateAsset[] }>('patterns.json').then(async assets => {
      if (isCapturedQueryList(assets, project.releaseProjectId, version)) {
        const manifest = await loadReleaseAsset<unknown>('manifest.json')
        if (active) setResult({ episode, patterns: [], templates: [], legacyQueryList: hasApprovedFrozenQueryList(assets, manifest, release) })
        return
      }
      if (!assets || !Array.isArray(assets.patterns)) throw new Error('本版本未提供可读取的任务资料。')
      if (active) setResult({ episode, patterns: assets.patterns, templates: Array.isArray(assets.templates) ? assets.templates : [] })
    }).catch(error => { if (active) setResult({ episode, error: error instanceof Error ? error.message : String(error) }) })
    loadReleaseAsset<string>('ai-rules.md').then(prose=>{if(active)setRulesResult({episode,prose:typeof prose==='string'?prose:undefined,missing:typeof prose!=='string'||!prose.trim()})}).catch(error=>{if(active)setRulesResult({episode,error:error instanceof Error?error.message:String(error)})})
    return () => { active = false }
  }, [episode, historical, release, version, project.releaseProjectId, loadReleaseAsset])
  const current = result?.episode === episode ? result : null
  const rules=rulesResult?.episode===episode?rulesResult:null
  return {
    historical,
    loading: historical && !current && !releaseError && (releaseLoading || release?.version === version),
    error: historical ? current?.error || releaseError || (!releaseLoading && release?.version !== version ? '冻结版本不可用。' : '') : '',
    ready: !historical || Boolean(current?.patterns),
    legacyQueryList: historical && Boolean(current?.legacyQueryList),
    patterns: historical ? current?.patterns ?? [] : patternAssets,
    templates: (historical ? current?.templates ?? [] : templateAssets).filter(item =>
      (item.id !== dashboardTemplate.id || ['1.0.0',dashboardTemplate.templateVersion].includes(item.templateVersion)) &&
      (historical || !projectId || isProjectSceneAvailable(item, project)),
    ),
    hasTaskGuidance: !historical || Boolean(rules?.prose?.includes(TASK_GUIDANCE_HEADING)),
    prose: rules?.prose ?? '',
    rulesLoading:historical&&!rules,
    rulesMissing:historical&&Boolean(rules?.missing),
    rulesError:historical?rules?.error??'':'',
  }
}
