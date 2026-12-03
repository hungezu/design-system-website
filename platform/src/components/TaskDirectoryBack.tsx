import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { validTaskDirectoryOrigin } from '../services/task-directory-navigation'
import { useAccess } from '../app/access-context'
import { searchOriginForDestination } from '../services/search-return'
export function TaskDirectoryBack({ fallback }: { fallback: string }) {
  const navigate = useNavigate(), { user } = useAccess()
  const location = useLocation(), source = (location.state as Record<string, unknown> | null)?.taskDirectoryOrigin
  const origin = validTaskDirectoryOrigin(source, location) ? source : null
  const searchOrigin = searchOriginForDestination(user.id, location)
  // A history action is a button: only POP triggers the existing result/focus restoration,
  // and the existing unsaved traversal guard remains the single confirmation point.
  if (searchOrigin) return <button type="button" className="back-link text-action" onClick={() => navigate(-1)}><ArrowLeft size={15} aria-hidden="true" />返回搜索结果</button>
  return <Link className="back-link" to={origin?.url ?? fallback} state={origin ? { ...origin.state, taskDirectoryReturn: origin } : location.state}><ArrowLeft size={15} aria-hidden="true" />返回场景方案</Link>
}
