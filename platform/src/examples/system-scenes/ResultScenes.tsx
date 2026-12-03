import {useState} from 'react'
import {DSButton} from '../../design-system/primitives/Button'
import {DSForm,DSRadio} from '../../design-system/primitives/Forms'
import {DSInput,DSTextArea} from '../../design-system/primitives/TextField'
import {DSPageHeader} from '../../design-system/primitives/TaskPresentation'
import {FocusResult} from './shared'

type ResultKind='403'|'404'|'500'|'submit'
export function ResultScenes(){
 const [kind,setKind]=useState<ResultKind>('403'),[resolved,setResolved]=useState(false),[name,setName]=useState(''),[note,setNote]=useState('')
 const change=(next:string)=>{setKind(next as ResultKind);setResolved(false)}
 return <section className="system-scene-stack" aria-label="结果与提交示例">
  <DSRadio label="结果场景" value={kind} onChange={change} appearance="button-outline" options={[{value:'403',label:'403 无权访问'},{value:'404',label:'404 未找到'},{value:'500',label:'500 服务异常'},{value:'submit',label:'提交成功'}]}/>
  {resolved?<FocusResult title={kind==='submit'?'申请已提交':kind==='500'?'重试成功':'已返回可访问的目录'} description={kind==='submit'?`「${name}」已进入本页的合成申请列表。`:'这里展示恢复后的合成内容，没有更改真实权限或服务器状态。'} actions={<DSButton onClick={()=>setResolved(false)}>{kind==='submit'?'重新填写':'重新查看异常'}</DSButton>}/>:kind==='submit'?<>
   <DSPageHeader headingLevel={2} title="提交资料申请"/>
   <DSForm label="合成资料申请" onSubmit={()=>setResolved(true)}>
    <DSInput label="申请名称" value={name} onChange={setName} required maxLength={60}/>
    <DSTextArea label="申请说明" value={note} onChange={setNote} maxLength={300}/>
    <div className="system-scene-actions"><DSButton type="submit" variant="primary">提交申请</DSButton><DSButton onClick={()=>{setName('');setNote('')}}>清空</DSButton></div>
   </DSForm>
  </>:<FocusResult status={kind==='500'?'error':'warning'} title={kind==='403'?'403 · 没有访问权限':kind==='404'?'404 · 内容未找到':'500 · 暂时无法加载'} description={kind==='403'?'当前演示角色只能查看公共资料。':kind==='404'?'这份演示资料已移出目录，可以返回查找其他资料。':'演示请求失败，重试后展示成功状态。'} actions={<DSButton variant="primary" onClick={()=>setResolved(true)}>{kind==='500'?'重试加载':'返回可访问目录'}</DSButton>}/>}
 </section>
}
