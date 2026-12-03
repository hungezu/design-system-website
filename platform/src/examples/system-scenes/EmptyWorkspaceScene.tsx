import {useState} from 'react'
import {DSButton} from '../../design-system/primitives/Button'
import {DSForm} from '../../design-system/primitives/Forms'
import {DSInput} from '../../design-system/primitives/TextField'
import {DSPageHeader,DSResult} from '../../design-system/primitives/TaskPresentation'
import {FocusResult} from './shared'

export function EmptyWorkspaceScene(){
 const [stage,setStage]=useState<'empty'|'create'|'ready'>('empty'),[name,setName]=useState('')
 return <section className="system-scene-stack" aria-label="空工作区引导">
  {stage==='empty'?<DSResult status="info" title="还没有演示项目" description="先创建一个本页项目，或载入一份合成样例。" actions={<><DSButton variant="primary" onClick={()=>setStage('create')}>创建演示项目</DSButton><DSButton onClick={()=>{setName('合成资料工作区');setStage('ready')}}>载入合成样例</DSButton></>}/>:stage==='create'?<>
   <DSPageHeader headingLevel={2} title="创建本页项目"/>
   <DSForm label="合成项目创建" onSubmit={()=>setStage('ready')}><DSInput label="项目名称" value={name} onChange={setName} required maxLength={60}/><div className="system-scene-actions"><DSButton variant="primary" type="submit">创建本页项目</DSButton><DSButton onClick={()=>setStage('empty')}>取消创建</DSButton></div></DSForm>
  </>:<FocusResult title={name} description="已就绪 · 这份合成项目只保留在当前页面，没有写入真实工作区。" actions={<DSButton onClick={()=>{setName('');setStage('empty')}}>返回空工作区</DSButton>}/>}
 </section>
}
