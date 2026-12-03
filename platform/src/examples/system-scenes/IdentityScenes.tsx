import {useState} from 'react'
import {DSButton} from '../../design-system/primitives/Button'
import {DSCheckbox,DSForm,DSRadio} from '../../design-system/primitives/Forms'
import {DSInput} from '../../design-system/primitives/TextField'
import {DSPageHeader} from '../../design-system/primitives/TaskPresentation'
import {FocusResult} from './shared'

type Flow='signin'|'invite'|'recover'|'space'
export function IdentityScenes(){
 const [flow,setFlow]=useState<Flow>('signin'),[done,setDone]=useState(false),[accepted,setAccepted]=useState(false),[space,setSpace]=useState('design'),[error,setError]=useState(false)
 const change=(next:string)=>{setFlow(next as Flow);setDone(false);setError(false)}
 return <section className="system-scene-stack" aria-label="身份与空间流程模板">
  <DSRadio label="流程模板" value={flow} onChange={change} appearance="button-outline" options={[{value:'signin',label:'身份验证'},{value:'invite',label:'接受邀请'},{value:'recover',label:'账户恢复'},{value:'space',label:'空间选择'}]}/>
  {done?<FocusResult title={flow==='recover'?'恢复说明已生成':flow==='invite'?'已接受演示邀请':flow==='space'?'已进入演示空间':'演示身份已验证'} description={flow==='recover'?'仅展示恢复流程，没有发送邮件或生成实际恢复凭据。':flow==='space'?`当前空间：${space==='design'?'设计协作空间':'产品研究空间'}。`:'这是本页的合成身份状态，没有建立实际登录会话。'} actions={<><DSButton variant="primary" onClick={()=>change(flow==='recover'?'signin':'space')}>{flow==='recover'?'返回身份验证':flow==='space'?'返回空间选择':'选择演示空间'}</DSButton>{flow!=='space'&&<DSButton onClick={()=>{setDone(false);setError(false)}}>重开此流程</DSButton>}</>}/>:<>
   <DSPageHeader headingLevel={2} title={flow==='signin'?'验证演示身份':flow==='invite'?'加入设计协作空间':flow==='recover'?'恢复演示账户':'选择工作空间'} description={flow==='invite'?'邀请角色：查看者。接受后只更新本页示例。':undefined}/>
   <DSForm label="合成身份流程" error={error?'演示验证失败，请重试。':undefined} onSubmit={()=>{setError(false);setDone(true)}}>
    {flow!=='space'&&<DSInput label="演示邮箱" value="visitor@design.example" readOnly description="请勿在此输入真实账户或密码。"/>}
    {flow==='invite'&&<DSCheckbox label="以查看者身份接受演示邀请" checked={accepted} onChange={setAccepted} required/>}
    {flow==='space'&&<DSRadio label="可用演示空间" value={space} onChange={setSpace} appearance="card" options={[{value:'design',label:'设计协作空间',description:'查看者 · 合成资料'},{value:'research',label:'产品研究空间',description:'编辑者 · 本页合成示例'}]}/>}
    <div className="system-scene-actions"><DSButton variant="primary" type="submit" disabled={flow==='invite'&&!accepted}>{flow==='recover'?'生成恢复说明':flow==='invite'?'接受演示邀请':flow==='space'?'进入演示空间':'模拟验证身份'}</DSButton>{flow==='signin'&&<DSButton onClick={()=>setError(true)}>模拟验证失败</DSButton>}</div>
   </DSForm>
  </>}
 </section>
}
