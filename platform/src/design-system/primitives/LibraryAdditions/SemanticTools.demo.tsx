import { useState } from 'react'
import { DSFieldset, DSVisuallyHidden } from './SemanticTools'
import { DSInput } from '../TextField'
import { DSCheckbox, DSCheckboxGroup, DSForm } from '../Forms'
import { DSButton } from '../Button'

export function FieldsetDemo({variant='default',disabled=false,permissions=false}: {variant?:string;disabled?:boolean;permissions?:boolean}) {
  const [name,setName]=useState('设计工作区')
  const [notify,setNotify]=useState(true),[access,setAccess]=useState(['view'])
  const [saved,setSaved]=useState({name:'设计工作区',notify:true,access:['view']})
  const [fail,setFail]=useState(false),[message,setMessage]=useState('')
  const blocked=disabled || variant==='disabled'
  const save=()=>{if(fail){setMessage('演示保存失败，设置仍可继续修改。');return}setSaved({name,notify,access:[...access]});setMessage('示例设置已保存。')}
  return <div style={{display:'grid',gap:'var(--spacing-16,16px)',inlineSize:'min(100%,528px)'}}>
    <DSForm label="工作区偏好示例" disabled={blocked} onSubmit={save} error={message.startsWith('演示')?message:undefined} success={message.startsWith('示例')?message:undefined}>
      <DSFieldset legend="工作区偏好" description="只保存到当前本地示例，不更改实际工作区。" disabled={blocked}>
        <DSInput label="工作区名称" required value={name} onChange={next=>{setName(next);setMessage('')}} />
        {permissions?<DSCheckboxGroup label="可用操作" value={access} onChange={next=>{setAccess(next);setMessage('')}} options={[{value:'view',label:'查看资料'},{value:'edit',label:'编辑草稿'},{value:'publish',label:'发布正式版本',disabled:true}]} description="这里只演示本地选值，不授予实际权限。"/>:<DSCheckbox label="接收资料更新通知" checked={notify} onChange={next=>{setNotify(next);setMessage('')}}/>}
      </DSFieldset>
      <div style={{display:'flex',flexWrap:'wrap',gap:'var(--spacing-8,8px)'}}><DSButton type="submit">保存示例设置</DSButton><DSButton type="button" variant="secondary" onClick={()=>{setName(saved.name);setNotify(saved.notify);setAccess([...saved.access]);setMessage('')}}>取消更改</DSButton></div>
    </DSForm>
    <DSCheckbox label="模拟保存失败" checked={fail} disabled={blocked} onChange={setFail}/>
  </div>
}
export function VisuallyHiddenDemo() {
  const [copied,setCopied]=useState(false)
  return <><DSButton onClick={()=>setCopied(true)}>查看<DSVisuallyHidden>当前示例的复核结果</DSVisuallyHidden></DSButton><span role="status">{copied?'当前示例已复核':''}</span></>
}
