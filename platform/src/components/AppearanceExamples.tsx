import {useState} from 'react'
import {DSAlert,DSBadge,DSMessage,DSTag,type FeedbackAppearance,type LabelTone} from '../design-system/primitives/Feedback'
import {DSCard,DSSurface,type SurfaceAppearance} from '../design-system/primitives/Content'
import {DSNotification} from '../design-system/primitives/LibraryAdditions/Notification'
import {DSButton} from '../design-system/primitives/Button'
const names:Record<LabelTone,string>={neutral:'待分类',info:'处理中',success:'已完成',warning:'待核对',error:'处理失败'}
const long='跨部门年度资源核验与归档：请确认资料所属项目及版本，保留完整说明与处理入口。'
export function AppearanceExample({componentId,variant,disabled=false}:{componentId:string;variant:string;disabled?:boolean}){
 const [removed,setRemoved]=useState(false),[open,setOpen]=useState(true)
 const style=variant.replace('appearance-',''),appearance:FeedbackAppearance=style==='outline'||style==='removable'?'outline':style==='filled'?'filled':'soft'
 const tones:LabelTone[]=style==='semantic'?['neutral','info','success','warning','error']:['info']
 const body=style==='long'?long:'所有结果均来自当前查询，可返回资料目录查看。'
 if(componentId==='message') return <div style={{display:'grid',gap:'var(--spacing-8)',minWidth:0}}>{(style==='semantic'?['info','success','warning','error'] as const:['info'] as const).map(tone=><DSMessage key={tone} tone={tone} appearance={appearance} compact={style==='compact'} title={names[tone]}>{body}</DSMessage>)}</div>
 if(componentId==='tag'||componentId==='badge')return <div style={{display:'flex',flexWrap:'wrap',gap:'var(--spacing-8,8px)',minWidth:0}}>{tones.map(tone=>componentId==='badge'?<DSBadge key={tone} tone={tone} appearance={appearance}>{style==='long'?long:names[tone]}</DSBadge>:!removed?<DSTag key={tone} tone={tone} appearance={appearance} disabled={disabled} label={names[tone]} onRemove={style==='removable'?()=>setRemoved(true):undefined}>{style==='long'?long:names[tone]}</DSTag>:null)}{removed&&<DSButton onClick={()=>setRemoved(false)}>恢复标签</DSButton>}</div>
 if(componentId==='alert')return <div style={{display:'grid',gap:'var(--spacing-12,12px)',minWidth:0}}>{(style==='semantic'?['info','success','warning','error'] as const:['info'] as const).map(tone=><DSAlert key={tone} title={names[tone]} tone={tone} appearance={appearance} compact={style==='compact'}>{body}</DSAlert>)}</div>
 if(componentId==='notification')return <div style={{display:'grid',gap:'var(--spacing-8,8px)',minWidth:0}}><DSButton disabled={disabled} onClick={()=>setOpen(true)}>显示通知</DSButton>{(style==='semantic'?['info','success','warning','error'] as const:['info'] as const).map(tone=><DSNotification key={tone} open={open} onOpenChange={setOpen} title={names[tone]} tone={tone} appearance={appearance} compact={style==='compact'}>{body}</DSNotification>)}</div>
 const surface:SurfaceAppearance=style==='subtle'||style==='raised'||style==='plain'?style:'outline'
 return componentId==='card'?<DSCard title="资源信息" appearance={surface} compact={style==='compact'}><p>{body}</p><DSButton disabled={disabled} onClick={()=>setOpen(value=>!value)}>{open?'查看摘要':'收起摘要'}</DSButton>{!open&&<p>当前资料已准备就绪。</p>}</DSCard>:<DSSurface appearance={surface} compact={style==='compact'}>{body}</DSSurface>
}
