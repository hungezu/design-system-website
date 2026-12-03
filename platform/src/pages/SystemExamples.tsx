import {useState} from 'react'
import {DSButton} from '../design-system/primitives/Button'
import {DSPageHeader} from '../design-system/primitives/TaskPresentation'
import {ResultScenes,IdentityScenes,SettingsScenes,EmptyWorkspaceScene} from '../examples/system-scenes'
import '../examples/system-scenes/SystemScenes.css'

export const SYSTEM_EXAMPLE_FAMILIES=[{id:'results',label:'结果与提交'},{id:'identity',label:'身份与空间'},{id:'settings',label:'偏好与权限'},{id:'empty',label:'空工作区'}] as const
type Family=typeof SYSTEM_EXAMPLE_FAMILIES[number]['id']
/** Anonymous synthetic examples. No API, storage, real authentication or permission mutation. */
export default function SystemExamples(){
 const [family,setFamily]=useState<Family>('results')
 return <div className="page system-examples">
  <DSPageHeader title="系统流程示例" description="合成演示，仅保存在本页。刷新即重置；不会登录真实账户、发送邮件或更改项目权限。"/>
  <nav className="system-examples__families" aria-label="系统流程分类">{SYSTEM_EXAMPLE_FAMILIES.map(item=><DSButton key={item.id} variant={family===item.id?'primary':'tertiary'} aria-pressed={family===item.id} aria-controls={`system-family-${item.id}`} onClick={()=>setFamily(item.id)}>{item.label}</DSButton>)}</nav>
  <div id="system-family-results" className="system-examples__panel" hidden={family!=='results'}><ResultScenes/></div>
  <div id="system-family-identity" className="system-examples__panel" hidden={family!=='identity'}><IdentityScenes/></div>
  <div id="system-family-settings" className="system-examples__panel" hidden={family!=='settings'}><SettingsScenes/></div>
  <div id="system-family-empty" className="system-examples__panel" hidden={family!=='empty'}><EmptyWorkspaceScene/></div>
 </div>
}
