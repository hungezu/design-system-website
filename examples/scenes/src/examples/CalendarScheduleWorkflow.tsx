import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import FullCalendar,{type CalendarRef} from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import interactionPlugin from '@fullcalendar/react/interaction'
import zhCN from '@fullcalendar/react/locales/zh-cn'
import '@fullcalendar/react/skeleton.css'
import {parseDate,parseTime} from '@internationalized/date'
import {DSAlert,DSButton,DSCheckbox,DSDrawer,DSInput,DSSelect,DSLoading,DSDatePicker,DSTimePicker} from "@design-workspace/scene-generation-sample"
import type {WorkflowSnapshot} from "./workflow-snapshot"
import './calendar-schedule-workflow.css'

export type ScheduleAppointment={id:string;title:string;start:string;end:string}
type Appointment=ScheduleAppointment
type Draft=Appointment
const plugins=[dayGridPlugin,timeGridPlugin,interactionPlugin]
const pad=(n:number)=>String(n).padStart(2,'0')
function datePart(value:string){try{return parseDate(value.split(' ')[0])}catch{return null}}
function timePart(value:string){try{return parseTime(value.split(' ')[1])}catch{return null}}
function localText(date:Date,utc=false){return utc?date.toISOString().slice(0,16).replace('T',' '):`${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`}
/** Wall-clock inputs are interpreted in the browser's real local zone, never a fake fixed offset. */
function parseLocal(text:string,utc=false){const m=/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/.exec(text);if(!m)return null;const date=utc?new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5])):new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5]);return !Number.isNaN(date.valueOf())&&localText(date,utc)===text.replace('T',' ')?date:null}
function initialEvents():Appointment[]{const date=new Date();date.setHours(10,0,0,0);const end=new Date(date.getTime()+3600000);return [{id:'schedule-001',title:'项目讨论',start:date.toISOString(),end:end.toISOString()}]}
export interface CalendarScheduleWorkflowProps {settingsTarget?:HTMLElement|null;variant?:string;onSnapshot?:(value:WorkflowSnapshot)=>void;initialAppointments?:readonly ScheduleAppointment[];onSave?:(appointment:ScheduleAppointment)=>Promise<void>}
export function CalendarScheduleWorkflow({settingsTarget,variant='basic',onSnapshot,initialAppointments,onSave}:CalendarScheduleWorkflowProps){
 const calendar=useRef<CalendarRef>(null),trigger=useRef<HTMLElement|null>(null),errorFocus=useRef<HTMLDivElement>(null)
 const [events,setEvents]=useState<Appointment[]>(()=>initialAppointments?[...initialAppointments]:variant==='empty'?[]:initialEvents())
 const [view,setView]=useState('dayGridMonth'),[title,setTitle]=useState('日历排期'),[draft,setDraft]=useState<Draft|null>(null)
 const [error,setError]=useState(''),[notice,setNotice]=useState(''),[failNext,setFailNext]=useState(variant==='error'),[saving,setSaving]=useState(false)
 const readOnly=variant==='readonly'||variant==='permission'
 const [timeZone,setTimeZone]=useState('local'),[query,setQuery]=useState('')
 const utc=timeZone==='UTC',zone=utc?'UTC':Intl.DateTimeFormat().resolvedOptions().timeZone
 useEffect(()=>{if(error)errorFocus.current?.focus()},[error])
 const draftStart=draft?parseLocal(draft.start,utc):null,draftEnd=draft?parseLocal(draft.end,utc):null
 const overlaps=draftStart&&draftEnd?events.some(event=>event.id!==draft?.id&&new Date(event.start)<draftEnd&&new Date(event.end)>draftStart):false
 const filtered=events.filter(event=>event.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
 useEffect(()=>onSnapshot?.({location:draft?'日历排期 / 编辑':'日历排期',phase:saving?'保存中':error?'失败，可重试':readOnly?'只读':'本地演示'}),[draft,saving,error,readOnly,onSnapshot])
 function edit(event:Appointment,origin?:HTMLElement|null){trigger.current=origin??(document.activeElement as HTMLElement);setError('');setDraft({...event,start:localText(new Date(event.start),utc),end:localText(new Date(event.end),utc)})}
 function create(date=new Date()){if(readOnly)return;const start=new Date(date);if(start.getHours()===0)start.setHours(9);edit({id:'',title:'',start:start.toISOString(),end:new Date(start.getTime()+3600000).toISOString()})}
 function close(){if(saving)return;setDraft(null);setError('');requestAnimationFrame(()=>trigger.current?.isConnected&&trigger.current.focus())}
 async function persist(candidate:Appointment,revert?:()=>void,origin?:HTMLElement|null){
  if(readOnly||saving){revert?.();return}
  setSaving(true);setError('')
  await new Promise(r=>setTimeout(r,200))
  try {if(failNext){setFailNext(false);throw new Error('模拟保存失败')}await onSave?.(candidate)} catch {revert?.();edit(candidate,origin);setError('保存失败，日历已恢复原时间；输入已保留，可以重试。');setSaving(false);return}
  setEvents(rows=>candidate.id?rows.some(row=>row.id===candidate.id)?rows.map(row=>row.id===candidate.id?candidate:row):[...rows,candidate]:[...rows,{...candidate,id:crypto.randomUUID()}])
  setNotice('排期已保存。');setSaving(false);setDraft(null);requestAnimationFrame(()=>origin?.isConnected&&origin.focus())
 }
 function saveForm(){if(!draft)return;const start=parseLocal(draft.start,utc),end=parseLocal(draft.end,utc);if(!draft.title.trim()||!start||!end||end<=start){setError('请填写名称与有效时间（YYYY-MM-DD HH:mm），结束须晚于开始；夏令时跳过的时间不可用。');return}void persist({...draft,title:draft.title.trim(),start:start.toISOString(),end:end.toISOString()},undefined,trigger.current)}
 function changed(info:{event:{id:string;title:string;startStr:string;endStr:string};revert:()=>void;el?:HTMLElement}){const {event}=info;void persist({id:event.id,title:event.title,start:event.startStr,end:event.endStr},info.revert,info.el)}
 if(variant==='loading')return <DSLoading label="正在读取排期"/>
 if(variant==='permission')return <DSAlert tone="warning" title="暂无排期访问权限">请联系项目管理员确认访问权限。</DSAlert>
 return <section className="calendar-schedule-workflow" data-calendar-view={view} aria-label="日历排期">
  <header className="calendar-schedule-toolbar"><h2>日历排期</h2><div className="calendar-schedule-navigation"><DSButton disabled={saving} onClick={()=>calendar.current?.getApi().prev()}>上期</DSButton><DSButton disabled={saving} onClick={()=>calendar.current?.getApi().today()}>今天</DSButton><DSButton disabled={saving} onClick={()=>calendar.current?.getApi().next()}>下期</DSButton></div><strong aria-live="polite">{title}</strong><DSSelect label="日历视图" value={view} options={[{value:'dayGridMonth',label:'月'},{value:'timeGridWeek',label:'周'}]} onChange={value=>{setView(value);calendar.current?.getApi().changeView(value)}}/><DSButton variant="primary" disabled={readOnly||saving} onClick={()=>create()}>新建排期</DSButton></header>
  <div className="calendar-schedule-filter"><DSInput label="搜索排期" value={query} onChange={setQuery}/><DSSelect label="时区" value={timeZone} disabled={saving||draft!==null} options={[{value:'local',label:Intl.DateTimeFormat().resolvedOptions().timeZone},{value:'UTC',label:'UTC'}]} onChange={setTimeZone}/></div>
  {settingsTarget?createPortal(<><p>本地合成数据，不保存至项目。只支持浏览器本地时区与UTC；没有后端、循环规则或资源排期。当前创建有明确起止时间的事项，跨日不等于全天。键盘可通过排期列表打开表单改期。</p><DSCheckbox label="下一次保存失败（一次）" checked={failNext} disabled={readOnly||saving} onChange={setFailNext}/></>,settingsTarget):settingsTarget===undefined?<details className="calendar-schedule-demo"><summary>演练设置</summary><p>本地合成数据，不保存至项目。只支持浏览器本地时区与UTC；没有后端、循环规则或资源排期。当前创建有明确起止时间的事项，跨日不等于全天。键盘可通过排期列表打开表单改期。</p><DSCheckbox label="下一次保存失败（一次）" checked={failNext} disabled={readOnly||saving} onChange={setFailNext}/></details>:null}
  {readOnly&&<DSAlert tone="info" title="只读演示">可以浏览日期和事件，不能创建或改期。</DSAlert>}
  {notice&&<p role="status">{notice}</p>}
  <div className="calendar-schedule-engine"><FullCalendar ref={calendar} plugins={plugins} locale={zhCN} timedText="时段" initialView="dayGridMonth" timeZone={timeZone} headerToolbar={false} eventTimeFormat={{hour:'2-digit',minute:'2-digit',hour12:false}} slotHeaderFormat={{hour:'2-digit',minute:'2-digit',hour12:false}} height="100%" dayMaxEvents={true} dayMaxEventRows={true} expandRows={true} dayRowClass="calendar-schedule-week-row" events={filtered} editable={!readOnly&&!saving} selectable={!readOnly&&!saving} eventDurationEditable={!readOnly&&!saving} eventResizableFromStart={!readOnly&&!saving} eventInteractive={true} datesSet={info=>{const format=new Intl.DateTimeFormat('zh-CN',{timeZone:utc?'UTC':zone,year:'numeric',month:'numeric',day:'numeric'});setTitle(info.view.type==='timeGridWeek'?format.format(info.view.currentStart)+' — '+format.format(new Date(info.view.currentEnd.getTime()-1)):info.view.title)}} dateClick={info=>create(info.date)} select={info=>{if(readOnly)return;edit({id:'',title:'',start:info.startStr,end:info.endStr});calendar.current?.getApi().unselect()}} eventClick={info=>{const event=events.find(e=>e.id===info.event.id);if(event)edit(event,info.el)}} eventDrop={changed} eventResize={changed} eventContent={info=><span className="calendar-schedule-event-summary" title={`${info.timeText} ${info.event.title}`}>{info.timeText} {info.event.title}</span>} dayCellClass={info=>'calendar-schedule-day'+(info.isOther?' calendar-schedule-day--other':'')+(info.isToday?' calendar-schedule-day--today':'')} dayCellTopInnerClass={info=>'calendar-schedule-date'+(info.isToday?' calendar-schedule-date--today':'')} dayHeaderClass="calendar-schedule-day-heading" blockEventClass="calendar-schedule-event" blockEventInnerClass="calendar-schedule-event-inner" listItemEventClass="calendar-schedule-event"/></div>
  <details className="calendar-schedule-agenda"><summary>排期列表与键盘改期</summary><section aria-label="排期列表与键盘改期">{filtered.length===0?<p>暂无排期，使用“新建排期”创建。</p>:<ul className="calendar-schedule-list">{filtered.map(event=><li key={event.id}><div><strong>{event.title}</strong><span>{localText(new Date(event.start),utc)} — {localText(new Date(event.end),utc)}</span></div><DSButton disabled={saving} onClick={e=>edit(event,e.currentTarget)}>{readOnly?'查看':'编辑与改期'}</DSButton></li>)}</ul>}</section></details>
  <DSDrawer open={draft!==null} onOpenChange={open=>{if(!open)close()}} title={readOnly?'查看排期':draft?.id?'编辑排期':'新建排期'} description={`时间按 ${zone} 解释。可在此修改时间和时长，无需拖动。`} loading={saving} footer={<><DSButton disabled={saving} onClick={close}>取消</DSButton>{!readOnly&&<DSButton variant="primary" disabled={saving} loading={saving} onClick={saveForm}>保存排期</DSButton>}</>}>
   {draft&&<div className="calendar-schedule-fields"><DSInput label="排期名称" required maxLength={80} readOnly={readOnly} value={draft.title} onChange={title=>setDraft({...draft,title})}/>{(['start','end'] as const).map(key=><div className="calendar-schedule-date-row" key={key}><DSDatePicker label={key==='start'?'开始日期':'结束日期'} isRequired isReadOnly={readOnly} value={datePart(draft[key])} onChange={value=>setDraft({...draft,[key]:`${value?.toString()??''} ${draft[key].split(' ')[1]??'09:00'}`})}/><DSTimePicker label={key==='start'?'开始时间':'结束时间'} isRequired isReadOnly={readOnly} hourCycle={24} granularity="minute" value={timePart(draft[key])} onChange={value=>setDraft({...draft,[key]:`${draft[key].split(' ')[0]} ${value?.toString().slice(0,5)??''}`})}/></div>)}{overlaps&&<p role="status">此时间与已有排期重叠，当前规则允许保存，请确认安排。</p>}{error&&<div ref={errorFocus} tabIndex={-1}><DSAlert tone="error" title="未保存">{error}</DSAlert></div>}</div>}
  </DSDrawer>
 </section>
}










