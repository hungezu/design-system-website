import { useState } from 'react'
import { DSContextMenu } from './ContextMenu'
import { DSSplitButton } from './SplitButton'

export function NavigationActionExample({ componentId, variant = 'default' }: { componentId: 'context-menu' | 'split-button'; variant?: string }) {
  const [message, setMessage] = useState('尚未执行操作')
  const items = variant === 'empty' ? [] : componentId === 'split-button' ? [
    { id: 'draft', label: '保存草稿' },
    { id: 'copy', label: variant === 'long-label' ? '将当前资料保存为副本并保留项目与版本来源' : '保存副本' },
    { id: 'review', label: '提交审核', disabled: true },
  ] : [
    { id: 'copy', label: variant === 'long-label' ? '复制当前资源的完整信息并保留项目与版本来源' : '复制资源' },
    { id: 'download', label: '下载资料' },
    { id: 'delete', label: '删除资源', disabled: true },
  ]
  const action = (id: string) => setMessage(`${items.find(item => item.id === id)?.label ?? id}完成（本地演示）`)
  return <div className="owned-action-example">
    {componentId === 'context-menu' ? <DSContextMenu label="资源操作" items={items} onAction={action} disabled={variant === 'disabled'}>
      <div className="owned-action-example__target"><strong>项目设计资料</strong><span>右键打开操作，或聚焦后按 Shift+F10。</span></div>
    </DSContextMenu> : <DSSplitButton label="保存资料" menuLabel="其他保存方式" items={items} onPrimaryAction={() => setMessage('已保存资料（本地演示）')} onAction={action} disabled={variant === 'disabled'} loading={variant === 'loading'} variant={variant === 'secondary' ? 'secondary' : 'primary'} />}
    <p role="status" className="owned-action-example__status">{message}</p>
  </div>
}
