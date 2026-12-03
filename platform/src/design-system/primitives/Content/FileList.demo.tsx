import { useState } from 'react'
import { DSFileList, type DSFileListItem } from './index'
import { DSButton } from '../Button'
/** Explicit local task simulator; no upload request or real project data. */
export function FileListUploadDemo({ disabled = false }: { disabled?: boolean }) {
  const [files, setFiles] = useState<DSFileListItem[]>([
    { id: 'rules', name: '资料核验规则.pdf', size: 8192, status: 'uploading', progress: 32 },
    { id: 'tokens', name: '项目设计变量.json', size: 1024, status: 'error', error: '连接中断，请重试。' },
  ])
  return <div style={{ display: 'grid', gap: 'var(--spacing-12,12px)', minWidth: 0 }}>
    <DSFileList files={files} disabled={disabled} onRemove={id => setFiles(current => current.filter(file => file.id !== id))}
      onRetry={id => setFiles(current => current.map(file => file.id === id ? { ...file, status: 'uploading', progress: 0, error: undefined } : file))} />
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-8,8px)' }}>
      <DSButton size="sm" disabled={disabled || !files.some(file => file.status === 'uploading')} onClick={() => setFiles(current => current.map(file => {
        if (file.status !== 'uploading') return file
        const progress = Math.min(100, (file.progress ?? 0) + 34)
        return { ...file, progress, status: progress === 100 ? 'success' : 'uploading' }
      }))}>推进演示上传</DSButton>
      <DSButton size="sm" disabled={disabled || !files.some(file => file.status === 'uploading')} onClick={() => setFiles(current => current.map(file => file.status === 'uploading' ? { ...file, status: 'error', error: '演示连接中断，可重试。' } : file))}>模拟上传失败</DSButton>
    </div>
    <small>本地合成任务；真实进度与重试由使用方上传服务提供。</small>
  </div>
}
