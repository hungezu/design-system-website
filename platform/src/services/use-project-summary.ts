import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProject } from '../app/project-context'
import { isDraftVersion } from './release-catalog'
import { assertReleaseContext } from './release-context'
import { resolveReleaseThemeFromCss } from './theme-resolver'
import type { ResolvedTheme } from '../types/design-system'

export interface ProjectSummary {
  mode?: 'light' | 'dark'
  density?: 'compact' | 'comfortable' | 'spacious'
  fontFamily?: string
  brandPrimary?: string
}
function capturedSummary(value: unknown): ProjectSummary {
  if (!value || typeof value !== 'object' || !('theme' in value) || !value.theme || typeof value.theme !== 'object') throw new Error('所选冻结版本没有可读取的主题配置摘要。')
  const theme = value.theme as Record<string, unknown>
  return {
    mode: theme.mode === 'light' || theme.mode === 'dark' ? theme.mode : undefined,
    density: theme.density === 'compact' || theme.density === 'comfortable' || theme.density === 'spacious' ? theme.density : undefined,
    fontFamily: typeof theme.fontFamily === 'string' && theme.fontFamily.trim() ? theme.fontFamily : undefined,
    brandPrimary: typeof theme.brandPrimary === 'string' && theme.brandPrimary.trim() ? theme.brandPrimary : undefined,
  }
}

/** Draft values come from the provider's saved state; frozen values come only from the selected release. */
export function useProjectSummary() {
  const { project, projectTheme, theme, release, releases, releaseLoading, releaseError, loadReleaseAsset } = useProject()
  const [params] = useSearchParams()
  const version = params.get('version') || 'draft'
  const historical = !isDraftVersion(version)
  const matches = release?.projectId === project.releaseProjectId && release.version === version
  const [attempt, setAttempt] = useState(0)
  const episode = useMemo(() => ({ historical, matches, projectId: project.id, releaseProjectId: project.releaseProjectId, version, loadReleaseAsset, attempt }), [historical, matches, project.id, project.releaseProjectId, version, loadReleaseAsset, attempt])
  const [result, setResult] = useState<{ episode: typeof episode; summary?: ProjectSummary; theme?: ResolvedTheme; error?: string } | null>(null)
  useEffect(() => {
    if (!episode.historical || !episode.matches) return
    let active = true
    Promise.all([
      episode.loadReleaseAsset<string>('tokens.css'),
      episode.loadReleaseAsset<unknown>('manifest.json'),
      episode.loadReleaseAsset<unknown>('region-appearance.json'),
    ]).then(([css, manifest, appearance]) => {
      assertReleaseContext(css, manifest, episode.releaseProjectId, episode.version)
      const summary = capturedSummary(appearance), frozenTheme = { ...resolveReleaseThemeFromCss(css), projectId: episode.projectId }
      if (active) setResult({ episode, summary, theme: frozenTheme })
    }).catch(error => { if (active) setResult({ episode, error: error instanceof Error ? error.message : '冻结主题摘要读取失败。' }) })
    return () => { active = false }
  }, [episode])
  const current = historical && matches && result?.episode === episode ? result : null
  const error = historical ? current?.error ?? releaseError ?? (!releaseLoading && !releases.some(item => item.version === version) ? '所选冻结版本不可用。' : null) : null
  return {
    version, historical,
    summary: historical ? current?.summary ?? null : projectTheme,
    theme: historical ? current?.theme ?? null : theme,
    loading: historical && !current && !error,
    error,
    retry: () => setAttempt(value => value + 1),
  }
}
