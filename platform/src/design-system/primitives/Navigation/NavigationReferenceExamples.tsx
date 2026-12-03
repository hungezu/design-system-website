import { useState } from 'react'
import { DSPreviewTrigger } from '../Collections'
import { DSButton } from '../Button'
import { DSInput } from '../TextField'
import { DSSelect } from '../Select'
import { DSPageContainer } from '../Content'
import { DSTable } from '../Table'
import { DSCommandPalette } from '../TaskEditing/CommandPalette'
import { DSMenu } from './Menu'
import { DSIcon } from '../../../runtime/vendor/runtime.js'
import './ReferenceExamples.css'

export type NavigationReferenceId = 'preview-trigger' | 'page-container' | 'menu' | 'command-palette'
export function NavigationReferenceExample({ componentId, variant = 'default', disabled = false }: { componentId: NavigationReferenceId; variant?: string; disabled?: boolean }) {
  const [message, setMessage] = useState(''), [name, setName] = useState('资料核验规范'), [owner, setOwner] = useState('design'), [commandOpen, setCommandOpen] = useState(false)
  const isDisabled = disabled || variant === 'disabled'
  const resourceHref = typeof window !== 'undefined' && window.location.hash.startsWith('#/') ? '#/templates/template-detail' : '/templates/template-detail'
  if (componentId === 'preview-trigger') return <div className="owned-reference-example">
    <DSPreviewTrigger label="资料核验规范" href={resourceHref} previewLabel="资料核验规范预览" delay={variant === 'slow' ? 800 : 400} closeDelay={120} disabled={isDisabled} preview={<div className="owned-reference-preview"><strong>资料核验规范</strong><p>项目：合成示例 · 版本 1.0.0</p><p>包含资料命名、校验和归档流程。</p><DSButton size="sm" onClick={() => setMessage('已收藏资料核验规范')}>收藏资料</DSButton></div>} />
    <div className="owned-reference-summary"><strong>资料摘要</strong><p>链接可直接打开资源详情；预览中的收藏操作只影响本地演示。</p></div>
    {message && <p role="status">{message}</p>}
  </div>
  if (componentId === 'page-container') {
    const wide = variant === 'wide-table'
    return <div className="owned-reference-container-stage"><DSPageContainer className="owned-reference-container" style={{ maxWidth: wide ? 1120 : variant === 'compact' ? 448 : 576, padding: variant === 'compact' ? 16 : 24 }}>
      {wide ? <><h3>资料归档清单</h3><DSTable aria-label="资料归档清单" columns={[{ key: 'name', title: '资料名称', width: 260 }, { key: 'type', title: '类型', width: 140 }, { key: 'owner', title: '负责人', width: 140 }, { key: 'status', title: '状态', width: 100 }]} data={[{id:'1',name:'资料核验规范',type:'设计规范',owner:'设计组',status:'已归档'},{id:'2',name:'组件使用约定',type:'开发说明',owner:'开发组',status:'待核对'},{id:'3',name:'项目交付清单',type:'交付资料',owner:'项目组',status:'已归档'}]} rowKey={row=>row.id}/></> : <form className="owned-reference-form" onSubmit={event => { event.preventDefault(); setMessage(`已保存${name}，负责人：${owner === 'design' ? '设计组' : '开发组'}（本地演示）`) }}>
        <h3>编辑资料</h3><DSInput label="资料名称" value={name} onChange={setName} disabled={isDisabled}/><DSSelect label="负责人" value={owner} onChange={setOwner} disabled={isDisabled} options={[{value:'design',label:'设计组'},{value:'develop',label:'开发组'}]}/><div className="owned-reference-actions"><DSButton variant="primary" type="submit" disabled={isDisabled}>保存资料</DSButton><DSButton disabled={isDisabled} onClick={()=>{setName('资料核验规范');setOwner('design');setMessage('已取消本次编辑')}}>取消</DSButton></div>{message && <p role="status">{message}</p>}
      </form>}
    </DSPageContainer></div>
  }
  if (componentId === 'menu') return <div className="owned-reference-example"><DSMenu label="资料操作" disabled={isDisabled} items={[
    {id:'open',label:variant === 'long-label' ? '查看项目资料核验规范的完整版本内容与使用范围' : '查看资料',icon:<DSIcon name="folder" decorative size="sm"/>,shortcut:'Enter',group:'资料'},
    {id:'copy',label:'复制资料链接',shortcut:'Ctrl+C',group:'资料'},
    {id:'export',label:'导出',group:'交付',children:[{id:'md',label:'Markdown资料'},{id:'json',label:'JSON资料'}]},
    {id:'locked',label:'正式发布',disabled:true,group:'交付'},
    {id:'remove',label:'移出当前清单',tone:'danger',group:'清单'},
  ]} onAction={id=>setMessage(({open:'已展开资料摘要',copy:'已选择复制资料链接操作（快捷键由宿主绑定）',md:'已选择Markdown交付',json:'已选择JSON交付',remove:'已从本地演示清单移出资料'} as Record<string,string>)[id] ?? id)}/>{message && <p role="status">{message}</p>}</div>
  return <div className="owned-reference-example"><DSButton disabled={isDisabled} onClick={()=>setCommandOpen(true)}>查找资料命令</DSButton><div className="owned-reference-summary"><strong>{name}</strong><p>使用命令更改本地资料标题或打开资料摘要。</p></div><DSCommandPalette open={commandOpen} onOpenChange={setCommandOpen} items={variant === 'empty' ? [] : [{id:'rename',label:'使用标准资料标题',description:'将当前资料标题设为“项目资料规范”',keywords:['名称','重命名']},{id:'summary',label:'查看资料摘要',description:'在当前演示显示资料概况'},{id:'publish',label:'发布正式版本',description:'当前演示无发布权限',disabled:true}]} onAction={id=>{if(id==='rename')setName('项目资料规范');setMessage(id==='rename'?'已更新资料标题':'已打开资料摘要：包含命名、校验与归档流程')}}/>{message && <p role="status">{message}</p>}</div>
}
