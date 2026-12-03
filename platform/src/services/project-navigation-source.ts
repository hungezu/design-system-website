import type { DesignMarkdownReference } from './design-markdown-import'
import type { ProjectLayouts } from './project-layout'
import { verifyProjectReference } from './project-design-reference'
import type { ProjectNavigationSource } from './project-application-shell'

export function projectNavigationSource(_layouts: ProjectLayouts, reference?: DesignMarkdownReference): ProjectNavigationSource | null {
  if (reference) verifyProjectReference(reference)
  // Markdown may describe a prototype. It does not register application routes.
  return null
}
