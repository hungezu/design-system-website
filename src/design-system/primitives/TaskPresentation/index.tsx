import { useId, type ReactNode } from 'react'
import { CircleCheck, CircleX, CircleAlert, Info, Clock3 } from 'lucide-react'
import './TaskPresentation.css'

export type ResultStatus = 'success' | 'error' | 'warning' | 'info' | 'pending'
type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

const resultIcons = {
  success: { Icon: CircleCheck, label: '成功' },
  error: { Icon: CircleX, label: '失败' },
  warning: { Icon: CircleAlert, label: '警告' },
  info: { Icon: Info, label: '信息' },
  pending: { Icon: Clock3, label: '待处理' },
} satisfies Record<ResultStatus, { Icon: typeof CircleCheck; label: string }>

export interface DSResultProps {
  status?: ResultStatus
  title: string
  description?: ReactNode
  actions?: ReactNode
  headingLevel?: HeadingLevel
}

export function DSResult({ status = 'success', title, description, actions, headingLevel = 2 }: DSResultProps) {
  const id = useId()
  const Heading = `h${headingLevel}` as const
  const { Icon, label } = resultIcons[status]
  return <section className="owned-task-result" data-status={status} aria-labelledby={id}>
    <Icon className="owned-task-result__icon" size={32} strokeWidth={1.65} role="img" aria-label={label} />
    <Heading id={id} className="owned-task-result__title">{title}</Heading>
    {description != null && <div className="owned-task-result__description">{description}</div>}
    {actions != null && <div className="owned-task-result__actions">{actions}</div>}
  </section>
}

export interface DSPageHeaderProps {
  title: string
  description?: ReactNode
  meta?: ReactNode
  actions?: ReactNode
  back?: ReactNode
  headingLevel?: HeadingLevel
}

export function DSPageHeader({ title, description, meta, actions, back, headingLevel = 1 }: DSPageHeaderProps) {
  const Heading = `h${headingLevel}` as const
  return <header className="owned-page-header">
    {back != null && <div className="owned-page-header__back">{back}</div>}
    <div className="owned-page-header__row">
      <div className="owned-page-header__identity">
        <Heading className="owned-page-header__title">{title}</Heading>
        {description != null && <div className="owned-page-header__description">{description}</div>}
        {meta != null && <div className="owned-page-header__meta">{meta}</div>}
      </div>
      {actions != null && <div className="owned-page-header__actions">{actions}</div>}
    </div>
  </header>
}
