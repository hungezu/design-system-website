import { useState } from 'react'
import { DSAvatar, DSDescriptions, DSFileList, DSScrollShadow, type DSFileListItem } from '../Content'
import { DSGridList } from '../Collections'
import { DSTagGroup, DSDropZone } from '../Collections/Additional'
import { DSUpload } from '../Upload'
import { DSButton } from '../Button'
import { DSMeter, DSProgressBar, DSSlider } from '../AdvancedFields'
import { DSAlert, DSEmpty } from '../Feedback'
import { DSSwiper } from './OptionalPatterns'
import { FileListUploadDemo } from '../Content/FileList.demo'
import { DSNotification } from './Notification'

import {resourceInfo,members,resources,slides} from '../../data-composition-data'
export { DATA_COMPOSITION_VARIANTS } from '../../data-composition-variants'

function TagFilterResults({disabled}:{disabled:boolean}) {
 const [filtered,setFiltered]=useState(true)
 const shown=filtered?resources.filter(item=>item.id==='policy'):resources
 return <div style={{display:'grid',gap:'var(--spacing-12,12px)',minWidth:0}}><div style={{display:'flex',flexWrap:'wrap',gap:'var(--spacing-8,8px)'}}><DSButton size="sm" disabled={disabled||filtered} onClick={()=>setFiltered(true)}>仅政策资料</DSButton><DSButton size="sm" disabled={disabled||!filtered} onClick={()=>setFiltered(false)}>清除筛选</DSButton></div><DSTagGroup label="已选筛选条件" items={filtered?[{id:'policy',label:'类型：政策资料'}]:[]} onRemove={disabled?undefined:()=>setFiltered(false)}/><p role="status" style={{margin:0}}>匹配 {shown.length} 条资料</p><DSGridList label="筛选结果" items={shown} disabled={disabled}/></div>
}
function UploadQueue({drop,disabled}:{drop:boolean;disabled:boolean}) {
 const [files,setFiles]=useState<DSFileListItem[]>([]),[error,setError]=useState('')
 const add=(selected:File[])=>{const invalid=selected.find(file=>file.size>1048576||!(/\.(txt|json)$/i.test(file.name)));if(invalid){setError('文件 '+invalid.name+' 仅支持1 MB以内的TXT或JSON。');return}setError('');setFiles(current=>[...current,...selected.map((file,index)=>({id:String(current.length+index)+'-'+file.name,name:file.name,size:file.size,status:'pending' as const}))])}
 const update=()=>setFiles(current=>current.map(file=>file.status==='pending'?{...file,status:'uploading',progress:0}:file.status==='uploading'?{...file,progress:100,status:'success'}:file))
 return <div style={{display:'grid',gap:'var(--spacing-12,12px)',minWidth:0}}>
  {drop?<DSDropZone label="导入资料" description="支持TXT/JSON，单文件不超过1 MB；选择后进入本地待处理队列。" accept=".txt,.json" maxBytes={1048576} disabled={disabled} onFiles={add}/>:<><DSUpload label="资料文件" accept=".txt,.json" multiple maxBytes={1048576} disabled={disabled} onFiles={add}/><small>TXT/JSON，单文件不超过1 MB；文件尚未上传。</small></>}
  {error&&<p role="alert">{error}</p>}
  <DSFileList files={files} disabled={disabled} onRemove={id=>setFiles(current=>current.filter(file=>file.id!==id))} onRetry={id=>setFiles(current=>current.map(file=>file.id===id?{...file,status:'pending',error:undefined,progress:undefined}:file))}/>
  <div style={{display:'flex',flexWrap:'wrap',gap:'var(--spacing-8,8px)'}}><DSButton size="sm" disabled={disabled||!files.some(file=>file.status==='pending'||file.status==='uploading')} onClick={update}>推进本地处理</DSButton><DSButton size="sm" disabled={disabled||!files.some(file=>file.status==='uploading')} onClick={()=>setFiles(current=>current.map(file=>file.status==='uploading'?{...file,status:'error',error:'演示处理中断，可重试。'}:file))}>模拟处理失败</DSButton></div>
 </div>
}
function GridRows({variant,disabled}:{variant:string;disabled:boolean}) {
 const [message,setMessage]=useState('')
 const items=(variant==='members'?members:resources).map(item=>({...item,leading:variant==='members'?<DSAvatar name={item.label}/>:<span aria-hidden="true">文档</span>,action:<DSButton size="sm" variant="tertiary" disabled={disabled} onClick={()=>setMessage('已查看 '+item.label)}>查看</DSButton>}))
 return <><DSGridList label={variant==='members'?'项目成员':'项目资料'} items={items} disabled={disabled}/><p role="status">{message}</p></>
}
function MeterGauge({disabled}:{disabled:boolean}) {const [value,setValue]=useState(72);return <div style={{display:'grid',gap:'var(--spacing-16,16px)',width:'min(100%,360px)'}}><DSMeter appearance="circle" label="资料空间使用量" minValue={0} maxValue={100} value={value} valueLabel={`${value} / 100 GB`}/><DSSlider label="调整演示容量" minValue={0} maxValue={100} value={value} onChange={next=>setValue(Array.isArray(next)?next[0]:next)} isDisabled={disabled}/></div>}
function ImportTask({disabled}:{disabled:boolean}) {const [value,setValue]=useState(0);return <div style={{display:'grid',gap:'var(--spacing-12,12px)',width:'min(100%,360px)'}}><DSProgressBar label="导入核验记录" value={value} maxValue={5} valueLabel={`${value} / 5 份`}/><DSButton size="sm" disabled={disabled||value===5} onClick={()=>setValue(current=>Math.min(5,current+1))}>{value===0?'开始本地导入':value===5?'导入完成':'处理下一份'}</DSButton><p role="status">{value===5?'5份合成资料已完成核验。':'等待处理剩余资料。'}</p></div>}
function EmptyTask({variant,disabled}:{variant:string;disabled:boolean}) {const [done,setDone]=useState(false);return done?<DSGridList label="示例资料" items={resources}/>:<DSEmpty title={variant==='first-use'?'还没有资料':'没有匹配的资料'} description={variant==='first-use'?'创建第一份资料开始整理。':'清除当前筛选查看全部资料。'} action={<DSButton disabled={disabled} onClick={()=>setDone(true)}>{variant==='first-use'?'创建示例资料':'清除筛选'}</DSButton>}/>}
function MediaSlides(){return <DSSwiper label="设计工作步骤" slides={slides.map((slide,index)=>({...slide,content:<figure style={{margin:0}}><svg viewBox="0 0 480 240" role="img" aria-label={slide.label} style={{display:'block',width:'100%',background:'var(--surface-secondary)',color:'var(--text-primary)'}}><rect x="32" y="24" width="416" height="192" rx="8" fill="var(--surface-primary)" stroke="var(--border-default)"/><rect x="48" y="40" width="96" height="160" rx="4" fill="var(--surface-subtle)"/><path d={`M168 76H${360-index*30}M168 108H${360-index*20}M168 140H${360-index*10}`} stroke="currentColor" strokeWidth="8"/><circle cx={index*24+352} cy="176" r="12" fill="var(--brand-primary)"/></svg><figcaption>{slide.label} · 合成设计资料预览</figcaption></figure>}))}/>}
function NotificationAction({disabled}:{disabled:boolean}) {const [open,setOpen]=useState(true),[expanded,setExpanded]=useState(false);return <div style={{display:'grid',gap:'var(--spacing-12,12px)'}}><DSButton disabled={disabled} onClick={()=>{setExpanded(false);setOpen(true)}}>显示通知</DSButton><DSNotification title="资料已准备就绪" tone="success" duration={0} open={open} onOpenChange={setOpen} action={<DSButton size="sm" variant="tertiary" disabled={disabled} onClick={()=>setExpanded(value=>!value)}>{expanded?'收起准备清单':'查看准备清单'}</DSButton>}>已准备同版设计资料。{expanded&&<ul aria-label="已准备资料"><li>主题变量.json</li><li>组件使用说明.md</li><li>场景调用示例.tsx</li></ul>}</DSNotification></div>}

export function DataCompositionExample({componentId,variant='default',disabled=false}:{componentId:string;variant?:string;disabled?:boolean}) {
 if(componentId==='tag-group'&&variant==='filter-results')return <TagFilterResults disabled={disabled}/>
 if(componentId==='file-list'&&variant==='upload-tasks')return <FileListUploadDemo disabled={disabled}/>
 if((componentId==='upload'||componentId==='drop-zone')&&variant==='queue')return <UploadQueue drop={componentId==='drop-zone'} disabled={disabled}/>
 if(componentId==='grid-list'&&['members','resources'].includes(variant))return <GridRows variant={variant} disabled={disabled}/>
 if(componentId==='descriptions'&&['compact','vertical'].includes(variant))return <DSDescriptions label="资料信息" items={resourceInfo} compact={variant==='compact'} bordered={variant!=='compact'} layout={variant==='vertical'?'vertical':'horizontal'}/>
 if(componentId==='meter'&&variant==='gauge')return <MeterGauge disabled={disabled}/>
 if(['progress','progress-bar'].includes(componentId)&&variant==='import-task')return <ImportTask disabled={disabled}/>
 if(componentId==='empty'&&['first-use','no-results'].includes(variant))return <EmptyTask variant={variant} disabled={disabled}/>
 if(componentId==='swiper'&&variant==='media')return <MediaSlides/>
 if(componentId==='scroll-shadow'&&variant==='scroll-area')return <DSScrollShadow role="region" aria-label="资料变更记录" style={{height:160,maxHeight:160}}><DSDescriptions label="最近变更" items={Array.from({length:8},(_,index)=>({label:`第${index+1}次复核`,value:'已核对组件状态、资料来源与版本记录。'}))}/></DSScrollShadow>
 if(componentId==='alert'&&variant==='banner')return <DSAlert title="资料已更新" tone="info" appearance="outline">请刷新本地预览以使用当前版本；已有编辑内容仍然保留。</DSAlert>
 if(componentId==='notification'&&variant==='with-action')return <NotificationAction disabled={disabled}/>
 return null
}

export {dataCompositionSnippet} from '../../../services/data-composition-code'
