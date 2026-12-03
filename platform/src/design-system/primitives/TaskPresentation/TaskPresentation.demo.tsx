import { useId, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { DSButton } from '../Button'
import { DSPageHeader, DSResult } from './index'
import { resultCopy } from './presentation-copy'

export interface TaskPresentationExampleProps {
  id: string
  variant?: string
  disabled?: boolean
}

function ResultExample({ variant, disabled }: TaskPresentationExampleProps) {
  const [expanded, setExpanded] = useState(false)
  const [withdrawn, setWithdrawn] = useState(false)
  const detailsId = useId()
  const status = variant === 'pending' && withdrawn ? 'info'
    : variant === 'error' || variant === 'pending' || variant === 'warning' || variant === 'info' ? variant : 'success'
  const long = variant === 'long-text'
  const [title, description] = resultCopy[status]
  const hasRecord = variant === 'with-actions' || status === 'error' || long
  const action = hasRecord
    ? <DSButton variant="secondary" disabled={disabled} aria-expanded={expanded} aria-controls={detailsId} onClick={() => setExpanded(!expanded)}>
        {expanded ? '收起记录' : status === 'error' ? '查看失败记录' : '查看归档记录'}
      </DSButton>
    : status === 'pending'
      ? <DSButton variant="secondary" disabled={disabled} onClick={() => setWithdrawn(true)}>撤回申请</DSButton>
      : undefined
  return <div>
    <DSResult status={status} title={long ? '面向多语言项目的组件文案、交互状态与无障碍检查资料已归档' : title}
      description={long ? '本次归档包含简体中文和英文文案、键盘交互说明及项目主题变量映射。后续成员可以在版本记录中逐条查看。' : description}
      actions={action} />
    {hasRecord && <p id={detailsId} hidden={!expanded}>{status === 'error' ? '键盘导航规范 · 缺少负责人' : '已归档：表单规范、导航规范、主题映射。'}</p>}
  </div>
}

function HeaderExample({ variant, disabled }: TaskPresentationExampleProps) {
  const [review, setReview] = useState(false)
  const [list, setList] = useState(false)
  if (list) return <DSPageHeader headingLevel={2} title="规范目录" actions={<DSButton variant="secondary" disabled={disabled} onClick={() => setList(false)}>打开导航规范</DSButton>} />
  const long = variant === 'long-text'
  const title = long ? '跨项目工作台的键盘导航、组件文案及多语言界面设计规范' : '导航规范'
  const showActions = variant === 'with-actions' || variant === 'with-back-actions' || long
  return <DSPageHeader headingLevel={2} title={title}
    description={long ? '适用于资料工作台、项目成员页面和审批列表中的导航操作。' : undefined}
    meta={variant === 'default' ? undefined : <><span>版本 1.2</span><span>{review ? '待复核' : '草稿'}</span></>}
    back={variant === 'with-back' || variant === 'with-back-actions' || long ? <DSButton variant="tertiary" size="sm" disabled={disabled} icon={<ArrowLeft size={14} aria-hidden="true" />} onClick={() => setList(true)}>返回规范目录</DSButton> : undefined}
    actions={showActions ? <DSButton variant="secondary" disabled={disabled} onClick={() => setReview(!review)}>{review ? '撤销复核标记' : '标记为待复核'}</DSButton> : undefined} />
}

export function TaskPresentationExample(props: TaskPresentationExampleProps) {
  if (props.id === 'result') return <ResultExample key={props.variant} {...props}/>
  if (props.id === 'page-header') return <HeaderExample key={props.variant} {...props}/>
  return null
}
