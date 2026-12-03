import { useState } from 'react'
import { DSButton } from '../Button'
import { DSCommandPalette } from './CommandPalette'
import { DSSegmented } from './Segmented'
import { DSRichTextEditor, type RichTextDocument } from './RichTextEditor'

export function TaskEditingExample({ id, variant = 'default', disabled = false }: { id: string; variant?: string; disabled?: boolean }) {
  const [open, setOpen] = useState(false), [action, setAction] = useState(''), [view, setView] = useState('all')
  const [document, setDocument] = useState<RichTextDocument>([{ type: 'paragraph', children: [{ text: '核对本次' }, { text: '组件状态', bold: true }, { text: '与交付范围。' }] }])
  if (id === 'command-palette') return <><DSButton disabled={disabled} onClick={() => setOpen(true)}>打开命令面板</DSButton>
    <DSCommandPalette open={open} onOpenChange={setOpen} items={variant === 'empty' ? [] : [
      { id: 'assets', label: '查找设计资产', description: '在当前示例选择一个任务', keywords: ['search', '搜索'] },
      { id: 'review', label: variant === 'long-text' ? '核对跨多个业务部门共同维护的设计资料与交付来源' : '查看复核任务', description: '显示已选命令的真实结果' },
      { id: 'publish', label: '发布正式版本', disabled: true, description: '演示中不可执行' },
    ]} onAction={setAction} />{action && <p role="status">已执行：{action === 'assets' ? '查找设计资产' : '查看复核任务'}</p>}</>
  if (id === 'segmented') return <><DSSegmented label="结果范围" value={view} onChange={setView} disabled={disabled || variant === 'disabled'} size={variant === 'small' ? 'sm' : 'md'} options={[
    { value: 'all', label: '全部' }, { value: 'mine', label: variant === 'long-text' ? '分配给我并等待进一步复核的任务' : '待我复核' }, { value: 'archived', label: '已归档', disabled: true },
  ]} /><p role="status">{view === 'all' ? '显示全部 12 项' : '显示待我复核的 3 项'}</p></>
  return <div><DSRichTextEditor label="复核说明" value={document} onChange={setDocument} disabled={disabled || variant === 'disabled'} readOnly={variant === 'readonly'} invalid={variant === 'invalid'} errorMessage="请补充完整的复核说明" description="选中文字后加粗或斜体；粘贴保留文字。输出为结构化文档，HTML 不作为输入。" />
    {variant === 'output' && <><h3>只读预览</h3><DSRichTextEditor label="已编辑内容" readOnly value={document} /><details><summary>结构化输出</summary><pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{JSON.stringify(document, null, 2)}</pre></details></>}
  </div>
}
