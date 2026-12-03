import { useState } from 'react'
import { DSAspectRatio } from './AspectRatio'
import { DSSurface } from '../Content'
import { DSButton } from '../Button'
import { DSDialog } from '../Overlays'

export function AspectRatioDemo({ variant = 'default', disabled = false }: { variant?: string; disabled?: boolean }) {
  const [count, setCount] = useState(0)
  const [open, setOpen] = useState(false)
  const ratio = variant === 'square' ? 1 : variant === 'portrait' ? 3 / 4 : 16 / 9
  return <DSAspectRatio ratio={ratio} style={{ maxWidth: '400px' }}>
    <DSSurface appearance="subtle" style={{ display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 'var(--spacing-8,8px)' }}>
      <strong>{variant === 'square' ? '1 ∶ 1' : variant === 'portrait' ? '3 ∶ 4' : '16 ∶ 9'} 预览区域</strong>
      {variant === 'interactive' ? <>
        <DSButton size="sm" disabled={disabled} onClick={()=>setOpen(true)}>查看预览说明</DSButton>
        <DSDialog open={open} onOpenChange={setOpen} title="预览说明"><p>说明通过共享浮层显示，不被比例容器裁切。</p><DSButton onClick={()=>setOpen(false)}>关闭说明</DSButton></DSDialog>
        <DSButton size="sm" disabled={disabled} onClick={() => setCount(value => value + 1)}>刷新预览</DSButton>
        <span role="status">已刷新 {count} 次</span>
      </> : <span>可承载媒体、图表或业务预览</span>}
    </DSSurface>
  </DSAspectRatio>
}
