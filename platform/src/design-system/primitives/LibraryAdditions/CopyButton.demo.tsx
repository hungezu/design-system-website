import { useState } from 'react'
import { DSCopyButton, type CopyButtonStatus } from './CopyButton'

export function CopyButtonDemo({ variant = 'default', disabled = false }: { variant?: string; disabled?: boolean }) {
  const [status, setStatus] = useState<CopyButtonStatus>('idle')
  const text = variant === 'long-text' ? '项目资料 / 已冻结版本 1.0.23\n保留中文、换行和原始文本。' : 'npm install @design-workspace/example'
  return <div className="owned-copy-demo">
    <pre style={{ maxWidth: '100%', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{text}</pre>
    <DSCopyButton text={text} label="复制安装命令" disabled={disabled || variant === 'disabled'}
      status={variant === 'controlled' ? status : undefined} onStatusChange={variant === 'controlled' ? setStatus : undefined} />
  </div>
}
