import { ProjectShellHeader } from '../examples/ProjectApplicationShell'
import type { CapturedProjectShell } from '../services/project-application-shell'

export function projectPreviewNavigation(config: CapturedProjectShell | undefined, title: string, _pageId?: string) {
  return config ? { header: <ProjectShellHeader title={title} /> } : {}
}
