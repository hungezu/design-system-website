import {useState} from 'react'
import {DSButton} from '../../design-system/primitives/Button'
import {DSCheckbox,DSForm,DSRadio,DSSwitch} from '../../design-system/primitives/Forms'
import {DSPageHeader} from '../../design-system/primitives/TaskPresentation'
import {StaticTable} from '../../design-system/primitives/Table'

const initial={notifications:true,density:'comfortable',permissions:{read:true,edit:false,export:false}}
export function SettingsScenes(){
 const [saved,setSaved]=useState(initial),[draft,setDraft]=useState(initial),[message,setMessage]=useState('')
 const dirty=JSON.stringify(saved)!==JSON.stringify(draft)
 return <section className="system-scene-stack" aria-label="偏好与权限本地示例">
  <DSPageHeader headingLevel={2} title="偏好与权限" meta={dirty?'有未保存的本页更改':'使用本页已保存状态'}/>
  <DSForm label="合成偏好与权限" success={message} onSubmit={()=>{setSaved(draft);setMessage('偏好与权限已保存在本页。')}}>
   <DSSwitch label="接收演示通知" checked={draft.notifications} onChange={notifications=>{setDraft({...draft,notifications});setMessage('')}}/>
   <DSRadio label="列表密度偏好" appearance="button-outline" value={draft.density} onChange={density=>{setDraft({...draft,density});setMessage('')}} options={[{value:'comfortable',label:'宽松'},{value:'compact',label:'紧凑'}]}/>
   <StaticTable label="本地权限矩阵"><caption>合成角色能力配置</caption><thead><tr><th scope="col">能力</th><th scope="col">本地允许状态</th></tr></thead><tbody>{(['read','edit','export'] as const).map(key=><tr key={key}><th scope="row">{key==='read'?'查看资料':key==='edit'?'编辑资料':'导出资料'}</th><td><DSCheckbox label={`${key==='read'?'查看':key==='edit'?'编辑':'导出'}权限`} checked={draft.permissions[key]} onChange={checked=>{setDraft({...draft,permissions:{...draft.permissions,[key]:checked}});setMessage('')}}/></td></tr>)}</tbody></StaticTable>
   <div className="system-scene-actions"><DSButton type="submit" variant="primary" disabled={!dirty}>保存本页设置</DSButton><DSButton disabled={!dirty} onClick={()=>{setDraft(saved);setMessage('已取消，恢复本页已保存状态。')}}>取消更改</DSButton></div>
  </DSForm>
 </section>
}
