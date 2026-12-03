import { Link, useLocation } from 'react-router-dom'
import { resourceDestination, resourceScope, navigationResourceTypes, resourceNavigationCurrent } from '../services/workbench-navigation'
import './WorkbenchNavigation.css'

/** Render explicitly after the actual resource heading, inside the reading content. */
export function ResourceTypeNavigation() {
  const location = useLocation(), scope = resourceScope(location.pathname)
  if (!scope) return null
  return <nav className="resource-type-navigation" aria-label="资源类型">
    {navigationResourceTypes.map(item => <Link className="app-nav-link" key={item.id} to={resourceDestination(item.id, scope.projectId, location.search)} state={location.state} aria-current={resourceNavigationCurrent(scope.type, item.id) ? 'page' : undefined}>{item.label}</Link>)}
  </nav>
}
