import { presentationSnippet } from './presentation-component-code'
import { buildChartDemoCase, buildChartDemoThemeVariables } from '../data/chart-demo-cases'
import { aiWorkflowSnippet } from './ai-workflow-code'
import { dataCompositionSnippet } from './data-composition-code'
import { settingsExampleCode } from './settings-example-code'
import { navigationReferenceSnippet } from './navigation-reference-code'
import {cascaderDemoOptions,cascaderInitialValue} from '../design-system/cascader-demo-data'
import {analyticalChartExampleSnippet} from './analytical-chart-example-code'
import {scrollExampleSnippet} from './scroll-example-code'
import {tableExampleSnippet} from './table-example-code'
import {fieldVariantSnippet} from './field-variant-example-code'
import {navigationVariantExampleSnippet} from './navigation-variant-example-code'
import {aiVariantExampleSnippet} from './ai-variant-example-code'
import {presentationVariantExampleCode} from './presentation-variant-example-code'
import {basicVariantExampleSnippet} from './basic-variant-example-code'
import {buttonVariantExampleSnippet} from './button-variant-example-code'
import type {ButtonDemoOptions} from '../design-system/button-demo-data'
import {advancedAISnippet} from './advanced-ai-example-code'
import {appearanceVariantSnippet} from './appearance-variant-example-code'
export interface TaskSnippet {component:string;jsx:string;state?:string;imports?:string}
export function taskComponentSnippet(id:string,variant:string,disabled:boolean,tableOptions?:Parameters<typeof tableExampleSnippet>[2],buttonOptions?:ButtonDemoOptions):TaskSnippet|undefined{
 if(id==='button')return buttonVariantExampleSnippet(variant,disabled,buttonOptions)
 const advancedAI=advancedAISnippet(id,variant,disabled);if(advancedAI)return advancedAI
 const appearanceTask=appearanceVariantSnippet(id,variant,disabled);if(appearanceTask)return appearanceTask
 const field=fieldVariantSnippet(id,variant,disabled);if(field)return field
 const plannedNavigation=navigationVariantExampleSnippet(id,variant,disabled);if(plannedNavigation)return plannedNavigation
 const plannedAI=aiVariantExampleSnippet(id,variant,disabled);if(plannedAI)return plannedAI
 const plannedPresentation=presentationVariantExampleCode(id,variant,disabled);if(plannedPresentation)return plannedPresentation
 if(!(id==='typography'&&variant==='roles')){const basic=basicVariantExampleSnippet(id,variant,disabled);if(basic)return basic}
 if(id==='table')return tableExampleSnippet(variant,disabled,tableOptions)
 const scroll=scrollExampleSnippet(id,variant);if(scroll)return scroll
 const analytical=analyticalChartExampleSnippet(id,variant);if(analytical)return analytical
 if(id==='cascader')return {component:'DSCascader',state:'  const [path,setPath] = useState<string[]>('+JSON.stringify(cascaderInitialValue(variant))+')\n',jsx:'<div style={{inlineSize:"100%",maxInlineSize:640}}><DSCascader label='+JSON.stringify(variant==='department'?'部门':'地区')+' options={'+JSON.stringify(cascaderDemoOptions(variant))+'}'+(variant==='controlled'?' value={path}':' defaultValue={'+JSON.stringify(cascaderInitialValue(variant))+'}')+' onChange={setPath}'+(disabled||variant==='disabled'?' disabled':'')+(variant==='readonly'?' readOnly':'')+'/><output aria-live="polite">{path.length?`已选择 ${path.length} 级`:"尚未选择"}</output></div>'}
 const navigation=navigationReferenceSnippet(id,variant,disabled);if(navigation)return navigation
 if(id==='fieldset'||(id==='form'&&variant==='settings-group')||(id==='checkbox-group'&&variant==='permissions'))return settingsExampleCode(id==='checkbox-group',disabled||variant==='disabled')
 if(id==='typography'&&variant==='roles'){
  const text='跨部门年度资源核验与归档：请确认资料所属项目及版本，保留完整说明、负责人和处理入口，便于后续成员追踪来源。'
  return {component:'DSTypography, DSLink',jsx:'<div style={{display:"grid",gap:"var(--spacing-12,12px)",inlineSize:"min(100%,528px)",minInlineSize:0}}><DSTypography as="h3">资料核验报告</DSTypography><DSTypography>本次已核验 128 份资料，3 份等待补充说明。</DSTypography><DSTypography tone="secondary">更新于 2026-11-26 · 内容运营组</DSTypography><DSLink href="https://www.radix-ui.com/themes/docs/components/text" target="_blank" rel="noopener noreferrer">排版使用参考</DSLink><DSTypography ellipsis title='+JSON.stringify(text)+'>'+text+'</DSTypography><details><summary>查看完整原文</summary><DSTypography>'+text+'</DSTypography></details><DSTypography copyText="resource-policy-2026-annual-review">resource-policy-2026-annual-review</DSTypography></div>'}
 }
 const ai=aiWorkflowSnippet(id,variant,disabled); if(ai) return ai
 const dataComposition=dataCompositionSnippet(id,variant,disabled); if(dataComposition) return dataComposition
 if(id==='menubar')return {component:'DSMenubar',state:`  const [title,setTitle] = useState("项目资料草稿")
  const [centered,setCentered] = useState(false)
  const [message,setMessage] = useState("尚未执行命令")
  const action = (id:string) => {
    if(id==="new") setTitle("未命名资料")
    if(id==="restore") {setTitle("项目资料草稿");setCentered(false)}
    if(id==="heading") setTitle("项目资料说明标题")
    if(id==="center") setCentered(true)
    if(id==="start") setCentered(false)
    setMessage(({new:"已新建本地草稿",restore:"已恢复初始草稿",heading:"已插入说明标题",center:"内容已居中",start:"内容已左对齐"} as Record<string,string>)[id]??id)
  }
`,jsx:'<div style={{display:"grid",gap:"var(--spacing-16,16px)",minWidth:0}}><DSMenubar label="资料编辑菜单"'+(disabled||variant==='disabled'?' disabled':'')+' onAction={action} menus={'+JSON.stringify([{id:'file',label:'文件',items:[{id:'new',label:'新建草稿'},{id:'restore',label:'恢复初始草稿'},{id:'publish',label:'正式发布',disabled:true}]},{id:'insert',label:'插入',items:[{id:'heading',label:variant==='long-label'?'插入一段完整中文资料说明标题并保持原始草稿内容':'说明标题'}]},{id:'view',label:'视图',items:[{id:'alignment',label:'文字对齐',children:[{id:'start',label:'左对齐'},{id:'center',label:'居中'}]}]}])+'}/><div style={{textAlign:centered?"center":"start"}}><strong>{title}</strong><p>菜单操作只修改本地演示内容。</p></div><p role="status">{message}</p></div>'}
 if(id==='range-input')return {component:'DSRangeInput',jsx:'<DSRangeInput label="处理量范围" unit="条" defaultValue={'+(variant==='invalid'?'[80,20]':'[10,40]')+'}'+(disabled||variant==='disabled'?' disabled':'')+(variant==='readonly'?' readOnly':'')+'/>'}
 if(id==='date-picker'&&['date-time','date-time-seconds','zoned-date-time'].includes(variant)){
  const zoned=variant==='zoned-date-time',seconds=variant==='date-time-seconds',parse=zoned?'parseZonedDateTime':'parseDateTime'
  return {component:'DSDatePicker',imports:'import { '+parse+', type DateValue } from "@internationalized/date"\n',state:'  const [value,setValue] = useState<DateValue|null>(()=>'+parse+'('+JSON.stringify(zoned?'2026-11-26T14:30+08:00[Asia/Shanghai]':seconds?'2026-11-26T14:30:21':'2026-11-26T14:30')+'))\n',jsx:'<><DSDatePicker label='+JSON.stringify(zoned?'预约时间（上海时区）':'预约日期与时间')+' value={value} onChange={setValue} granularity="'+(seconds?'second':'minute')+'" hourCycle={24}'+(disabled?' isDisabled':'')+' description='+JSON.stringify(zoned?'日期与时间共同保存，并保留 Asia/Shanghai 时区。':`日期与时间共同编辑，精确到${seconds?'秒':'分钟'}。`)+'/><output aria-live="polite">{value?.toString()??"尚未选择"}</output></>'}
 }
 if(id==='aspect-ratio') return {component:'DSAspectRatio, DSSurface'+(variant==='interactive'?', DSButton, DSDialog':''),state:variant==='interactive'?'  const [count,setCount] = useState(0)\n  const [open,setOpen] = useState(false)\n':undefined,jsx:'<DSAspectRatio ratio={'+(variant==='square'?'1':variant==='portrait'?'3/4':'16/9')+'} style={{maxWidth:400}}><DSSurface appearance="subtle" style={{display:"grid",alignContent:"center",justifyItems:"center",gap:"var(--spacing-8,8px)"}}><strong>'+(variant==='square'?'1 ∶ 1':variant==='portrait'?'3 ∶ 4':'16 ∶ 9')+' 预览区域</strong>'+(variant==='interactive'?'<DSButton size="sm"'+(disabled?' disabled':'')+' onClick={()=>setOpen(true)}>查看预览说明</DSButton><DSDialog open={open} onOpenChange={setOpen} title="预览说明"><p>说明通过共享浮层显示，不被比例容器裁切。</p><DSButton onClick={()=>setOpen(false)}>关闭说明</DSButton></DSDialog><DSButton size="sm"'+(disabled?' disabled':'')+' onClick={()=>setCount(value=>value+1)}>刷新预览</DSButton><span role="status">已刷新 {count} 次</span>':'<span>可承载媒体、图表或业务预览</span>')+'</DSSurface></DSAspectRatio>'}
 if((id==='calendar'||id==='range-calendar')&&['today','today-selected'].includes(variant))return {component:id==='calendar'?'DSCalendar':'DSRangeCalendar',imports:'import { today, getLocalTimeZone } from "@internationalized/date"\n',state:'  const date = today(getLocalTimeZone())\n',jsx:'<'+(id==='calendar'?'DSCalendar':'DSRangeCalendar')+' aria-label="'+(id==='calendar'?'今日日历':'今日日期范围')+'" defaultFocusedValue={date}'+(disabled?' isDisabled':'')+(variant==='today-selected'?(id==='calendar'?' defaultValue={date}':' defaultValue={{start:date,end:date.add({days:3})}}'):'')+'/>'}
 if(id==='input'&&variant==='password')return {component:'DSInput, DSButton',state:'  const [visible,setVisible] = useState(false)\n',jsx:'<DSInput label="密码" name="demo-password" type={visible?"text":"password"} autoComplete="new-password"'+(disabled?' disabled':'')+' description="仅用于本地输入演示。" suffix={<DSButton type="button" size="sm" variant="tertiary"'+(disabled?' disabled':'')+' aria-label={visible?"隐藏密码":"显示密码"} aria-pressed={visible} onMouseDown={event=>event.preventDefault()} onClick={()=>setVisible(value=>!value)}>{visible?"隐藏":"显示"}</DSButton>} />'}
 if(id==='multi-select')return {component:'DSMultiSelect',state:'  const [value,setValue] = useState<string[]>('+JSON.stringify(variant==='selected'?['policy','report']:['readonly','long-label'].includes(variant)?['policy']:[])+')\n',jsx:'<><DSMultiSelect label="资料分类" value={value} onChange={setValue} options={'+JSON.stringify(variant==='empty'?[]:[{value:'policy',label:variant==='long-label'?'跨多个业务部门共同维护的政策与规范资料':'政策资料'},{value:'report',label:'研究报告'},{value:'service',label:'业务服务'},{value:'locked',label:'暂不可分配',disabled:true}])+'}'+(disabled||variant==='disabled'?' disabled':'')+(variant==='loading'?' loading':'')+(variant==='readonly'?' readOnly':'')+(variant==='invalid'?' invalid errorMessage="请选择至少一个资料分类"':'')+' description="可搜索并选择多个分类。"/><output aria-live="polite">{value.length?`已选 ${value.length} 项`:"尚未选择"}</output></>'}
 if(id==='copy-button')return {component:'DSCopyButton'+(variant==='controlled'?', type CopyButtonStatus':''),state:variant==='controlled'?'  const [status,setStatus] = useState<CopyButtonStatus>("idle")\n':undefined,jsx:'<DSCopyButton text='+JSON.stringify(variant==='long-text'?'项目资料 / 已冻结版本 1.0.23\n保留中文、换行和原始文本。':'npm install @design-workspace/example')+' label="复制安装命令"'+(disabled||variant==='disabled'?' disabled':'')+(variant==='controlled'?' status={status} onStatusChange={setStatus}':'')+' />'}
 if(id==='visually-hidden')return {component:'DSVisuallyHidden, DSButton',state:'  const [done,setDone] = useState(false)\n',jsx:'<><DSButton onClick={()=>setDone(true)}>查看<DSVisuallyHidden>当前示例的复核结果</DSVisuallyHidden></DSButton><span role="status">{done?"当前示例已复核":""}</span></>'}
 if(id==='context-menu'||id==='split-button'){
  const items=variant==='empty'?[]:id==='split-button'?[{id:'draft',label:variant==='long-label'?'保存当前资料为可继续编辑的项目草稿':'保存草稿'},{id:'duplicate',label:'保存副本'},{id:'submit',label:'提交审核',disabled:true}]:[{id:'copy',label:variant==='long-label'?'复制当前资源的完整信息并保留项目与版本来源':'复制资源'},{id:'download',label:'下载资料'},{id:'delete',label:'删除资源',disabled:true}]
  return {component:id==='context-menu'?'DSContextMenu':'DSSplitButton',state:'  const [message,setMessage] = useState("尚未执行操作")\n',jsx:'<>'+(id==='context-menu'?'<DSContextMenu label="资源操作" items={'+JSON.stringify(items)+'} onAction={setMessage}'+(disabled||variant==='disabled'?' disabled':'')+'><div>项目设计资料（右键或 Shift+F10）</div></DSContextMenu>':'<DSSplitButton label="保存资料" menuLabel="其他保存方式" items={'+JSON.stringify(items)+'} onPrimaryAction={()=>setMessage("已保存资料（本地演示）")} onAction={setMessage}'+(disabled||variant==='disabled'?' disabled':'')+(variant==='loading'?' loading':'')+(variant==='secondary'?' variant="secondary"':'')+'/>')+'<p role="status">{message}</p></>'}
 }
 if(['line-chart','bar-chart','area-chart','pie-chart','radar-chart'].includes(id)){
  const data=buildChartDemoCase(id,variant)!,component=({ 'line-chart':'DSLineChart','bar-chart':'DSBarChart','area-chart':'DSAreaChart','pie-chart':'DSPieChart','radar-chart':'DSRadarChart' } as Record<string,string>)[id]
  const props=[!data.useDefaultData&&'data={'+JSON.stringify(data.data)+'}',data.seriesLabels&&'seriesLabels={'+JSON.stringify(data.seriesLabels)+'}',data.interpolation&&'interpolation="'+data.interpolation+'"',data.seriesLineStyles&&'seriesLineStyles={'+JSON.stringify(data.seriesLineStyles)+'}',data.state!=='ready'&&'state="'+data.state+'"',data.appearance!=='default'&&'variant="'+data.appearance+'"',!data.useDefaultData&&'title='+JSON.stringify(data.title),!data.useDefaultData&&'unit='+JSON.stringify(data.unit)].filter(Boolean).join(' ')
  if(variant==='two-themes')return {component,state:'  const [mode,setMode] = useState<"light"|"dark">("light")\n  const surfaces = '+JSON.stringify({light:buildChartDemoThemeVariables('light'),dark:buildChartDemoThemeVariables('dark')})+'\n',jsx:'<><div role="group" aria-label="图表示例主题"><button type="button" aria-pressed={mode==="light"} onClick={()=>setMode("light")}>浅色</button><button type="button" aria-pressed={mode==="dark"} onClick={()=>setMode("dark")}>深色</button></div><'+component+' '+props+' style={surfaces[mode] as import("react").CSSProperties} /></>'}
  return {component,jsx:'<'+component+' '+props+' />'}
 }
 if(id==='command-palette'){
  const items=variant==='empty'?[]:[{id:'assets',label:'查找设计资产',description:'在当前示例选择一个任务',keywords:['search','搜索']},{id:'review',label:variant==='long-text'?'核对跨多个业务部门共同维护的设计资料与交付来源':'查看复核任务',description:'显示已选命令的真实结果'},{id:'publish',label:'发布正式版本',disabled:true,description:'演示中不可执行'}]
  return {component:'DSCommandPalette',state:'  const [open,setOpen] = useState(false)\n  const [selected,setSelected] = useState("")\n',jsx:'<><button type="button"'+(disabled?' disabled':'')+' onClick={()=>setOpen(true)}>打开命令面板</button><DSCommandPalette open={open} onOpenChange={setOpen} items={'+JSON.stringify(items)+'} onAction={setSelected} /><output>{selected}</output></>'}
 }
 if(id==='segmented')return {component:'DSSegmented',state:'  const [view,setView] = useState("all")\n',jsx:'<><DSSegmented label="结果范围" value={view} onChange={setView}'+(disabled||variant==='disabled'?' disabled':'')+' size="'+(variant==='small'?'sm':'md')+'" options={'+JSON.stringify([{value:'all',label:'全部'},{value:'mine',label:variant==='long-text'?'分配给我并等待进一步复核的任务':'待我复核'},{value:'archived',label:'已归档',disabled:true}])+'} /><output>{view === "all" ? "显示全部 12 项" : "显示待我复核的 3 项"}</output></>'}
 if(id==='rich-text-editor')return {component:'DSRichTextEditor, type RichTextDocument',state:'  const [document,setDocument] = useState<RichTextDocument>([{type:"paragraph",children:[{text:"核对本次"},{text:"组件状态",bold:true},{text:"与交付范围。"}]}])\n',jsx:'<><DSRichTextEditor label="复核说明" value={document} onChange={setDocument}'+(disabled||variant==='disabled'?' disabled':'')+(variant==='readonly'?' readOnly':'')+(variant==='invalid'?' invalid errorMessage="请补充完整的复核说明"':'')+' description="选中文字后加粗或斜体；粘贴保留文字。输出为结构化文档，HTML 不作为输入。" />'+(variant==='output'?'<h3>只读预览</h3><DSRichTextEditor label="已编辑内容" readOnly value={document} /><pre>{JSON.stringify(document,null,2)}</pre>':'')+'</>'}
 return presentationSnippet(id,variant,disabled)
}
