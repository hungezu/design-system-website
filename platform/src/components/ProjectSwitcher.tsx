import { projects } from '../data/projects'
import { useAccess } from '../app/access-context'
import { useProject } from '../app/project-context'
import { AppSelect } from './AppSelect'

export function ProjectSwitcher({ onProjectChange, requestedProjectId }: { onProjectChange?: (projectId: string) => void; requestedProjectId?: string }) {
  const { project, setProjectId } = useProject()
  const { visibleProjectIds } = useAccess()
  const selectedId = requestedProjectId ?? project.id
  const selected = projects.find(item => item.id === selectedId && visibleProjectIds.includes(item.id))

  return (
    <label className="project-switcher">
      <span className="project-switcher__label">当前项目</span>
      <span className="project-switcher__value" title={selected?.name ?? selectedId}>
        <span className="project-dot" aria-hidden="true" />
        <AppSelect value={selectedId} onChange={(event) => { if (onProjectChange) onProjectChange(event.target.value); else setProjectId(event.target.value) }} aria-label={`切换当前项目，${selected?.name ?? selectedId}`}>
          {!selected && <option value={selectedId} disabled>项目范围不可用：{selectedId}</option>}
          {projects.filter(item => visibleProjectIds.includes(item.id)).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </AppSelect>
      </span>
    </label>
  )
}
