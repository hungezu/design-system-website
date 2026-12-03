import { useEffect, useMemo, useState } from 'react'
import type { ProjectConfig } from '../types/design-system'
import { dashboardTemplate } from '../data/assets/dashboard-template'
import { isStaticDemo } from './environment'
import { isDraftVersion, loadReleaseAsset, loadReleaseCatalog, type ReleaseCatalogEntry } from './release-catalog'
import { api } from './workspace-api'
import { hasApprovedFrozenQueryList } from './frozen-resource-list'
import { unapprovedSceneComponents } from './scene-approval'

type SearchEpisode = { accountId: string; project: ProjectConfig | undefined; version: string; attempt: number; frozen: boolean; searchesScenes: boolean }
type SearchScope = {
  episode: SearchEpisode; componentIds?: string[]; error?: string
  capturedScenes?: ReadonlySet<string>; capturedPatterns?: ReadonlySet<string>; legacyQueryList?: boolean
}

function manifestComponents(manifest: unknown, project: ProjectConfig, version: string): string[] {
  if (!manifest || typeof manifest !== 'object' || !('projectId' in manifest) || manifest.projectId !== project.releaseProjectId || !('releaseVersion' in manifest) || manifest.releaseVersion !== version) throw new Error('冻结组件清单与搜索的项目或版本不一致。')
  if (!('availableComponents' in manifest) || !Array.isArray(manifest.availableComponents) || manifest.availableComponents.some(item => !item || typeof item.id !== 'string' || !item.id)) throw new Error('冻结组件清单格式无效，无法确认可用资源。')
  return manifest.availableComponents.map(item => item.id)
}

/** Search may target a different project from the shell's current ProjectContext. */
export function useSearchProjectComponents(project: ProjectConfig | undefined, version: string, enabled: boolean, accountId: string, searchesScenes = false) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<SearchScope | null>(null)
  const frozen = enabled && !!project && !isDraftVersion(version)
  const episode = useMemo(() => ({ accountId, project, version, attempt, frozen, searchesScenes }), [accountId, project, version, attempt, frozen, searchesScenes])
  useEffect(() => {
    if (!frozen || !project) return
    const controller = new AbortController()
    const load = async () => {
      const entries = isStaticDemo ? await loadReleaseCatalog(controller.signal) : await api<ReleaseCatalogEntry[]>(`/projects/${encodeURIComponent(project.id)}/releases`, { signal: controller.signal })
      if (controller.signal.aborted) return
      const release = entries.find(item => item.projectId === project.releaseProjectId && item.version === version)
      if (!release) throw new Error(`项目冻结版本 v${version} 不可用。`)
      if (release.source === 'server' && release.workspaceProjectId !== project.id) throw new Error('冻结目录与搜索项目不一致。')
      const manifest = await loadReleaseAsset<unknown>(release, 'manifest.json', controller.signal)
      const componentIds = manifestComponents(manifest, project, version)
      const capturedScenes = new Set<string>()
      const capturedPatterns = new Set<string>()
      let legacyQueryList = false
      if (episode.searchesScenes && !controller.signal.aborted) {
        const assets = await loadReleaseAsset<{ templates?: Array<{ id: string; templateVersion?: string; requiredComponents?: string[] }>; patterns?: Array<{ id: string }> }>(release, 'patterns.json', controller.signal).catch(() => undefined)
        legacyQueryList = hasApprovedFrozenQueryList(assets, manifest, release)
        if (legacyQueryList) capturedScenes.add('template-list')
        if (Array.isArray(assets?.patterns)) for (const item of assets.patterns) {
          if (typeof item?.id === 'string') capturedPatterns.add(item.id)
        }
        if (Array.isArray(assets?.templates)) for (const item of assets.templates) {
          if (!item?.id || !Array.isArray(item.requiredComponents) ||
              unapprovedSceneComponents(item.requiredComponents, componentIds).length) continue
          if (item.id !== dashboardTemplate.id || item.templateVersion === dashboardTemplate.templateVersion) capturedScenes.add(item.id)
        }
      }
      if (!controller.signal.aborted) setResult({ episode, componentIds, capturedScenes, capturedPatterns, legacyQueryList })
    }
    load().catch(error => { if (!controller.signal.aborted) setResult({ episode, error: error instanceof Error ? error.message : '项目冻结组件清单读取失败。' }) })
    return () => controller.abort()
  }, [frozen, project, version, episode])
  const current = enabled && result?.episode === episode ? result : null
  return {
    componentIds: enabled && project && !frozen ? project.componentIds : current?.componentIds ?? null,
    capturedScenes: current?.capturedScenes,
    capturedPatterns: current?.capturedPatterns,
    legacyQueryList: current?.legacyQueryList,
    loading: frozen && !current,
    error: current?.error,
    retry: () => setAttempt(value => value + 1),
    episode,
  }
}
