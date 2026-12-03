import {useEffect,useRef,type CSSProperties,type ReactNode} from 'react'
import {DSButton,DSInput} from '../runtime'
import './project-page-layouts.css'

export type ProjectPageLayoutId = 'wide-reading'|'narrow-form'|'document-split'|'three-pane-reading'|'central-answer'|'document-reader'
export interface ProjectPageSlots {
 header?: ReactNode; toolbar?: ReactNode; body?: ReactNode; filters?: ReactNode; results?: ReactNode;
 reader?: ReactNode; conversation?: ReactNode; document?: ReactNode; composer?: ReactNode; outline?: ReactNode;
}
export interface ProjectPageLayoutProps {
 layoutId: string; title?: string; slots?: ProjectPageSlots;
 /** Geometry is supplied only by the selected page mapping, never by project name. */
 viewKey?: string; contentMaxWidth?: number; readerWidth?: number; splitGap?: number;
}
function HostSlot({name,children,rows=8}:{name:string;children?:ReactNode;rows?:number}) {
 return <>{children??<div className="project-page-layout__host-slot" aria-label={name}><strong>{name}</strong><div className="project-page-layout__placeholder" aria-hidden="true">{Array.from({length:rows},(_,i)=><span key={i}/>)}</div></div>}</>
}
function ComposerSlot({children}:{children?:ReactNode}) {
 return <>{children??<div className="project-page-layout__composer"><DSInput label="消息" className="project-page-layout__message" value="" onChange={()=>{}} readOnly placeholder="输入消息"/><DSButton variant="primary" disabled>发送</DSButton></div>}</>
}
export function ProjectPageLayout({layoutId,title='项目页面布局',slots={},contentMaxWidth,readerWidth=280,splitGap=24,viewKey}:ProjectPageLayoutProps) {
 const root=useRef<HTMLElement>(null)
 useEffect(()=>{root.current?.querySelectorAll('.project-page-layout__scroll').forEach(node=>{node.scrollTop=0})},[viewKey])
 if(!['wide-reading','narrow-form','document-split','three-pane-reading','central-answer','document-reader'].includes(layoutId))return <p role="alert">页面结构未捕获，请选择已提供的布局。</p>
 const vars={'--page-content-max':`${contentMaxWidth??(layoutId==='narrow-form'?800:1120)}px`,'--page-reader-width':`${readerWidth}px`,'--page-split-gap':`${splitGap}px`} as CSSProperties
 const header=slots.header??<header className="project-page-layout__heading"><h2>{title}</h2></header>
 return <><section ref={root} className="project-page-layout" data-layout={layoutId} data-business="host-provided" style={vars} aria-label={title}>
  {header}
  {layoutId==='document-reader'?<section className="project-page-layout__answer"><div className="project-page-layout__fixed"><HostSlot name="阅读工具栏">{slots.toolbar??<p>阅读工具栏</p>}</HostSlot></div><div className="project-page-layout__scroll"><HostSlot name="文档阅读">{slots.document??slots.body}</HostSlot></div></section>:layoutId==='document-split'?<div className="project-page-layout__split">
   <section className="project-page-layout__pane" aria-label="会话区"><div className="project-page-layout__scroll"><HostSlot name="会话内容" rows={24}>{slots.conversation}</HostSlot></div><div className="project-page-layout__fixed"><ComposerSlot>{slots.composer}</ComposerSlot></div></section>
   <section className="project-page-layout__pane" aria-label="文档区"><div className="project-page-layout__fixed"><HostSlot name="文档工具栏">{slots.toolbar??<p>文档工具栏</p>}</HostSlot></div><div className="project-page-layout__document-body"><aside className="project-page-layout__scroll project-page-layout__outline" aria-label="文档目录">{slots.outline??<nav aria-label="正文目录"><strong>目录</strong><ol><li>内容概览</li><li>分析内容</li><li>结论与依据</li></ol></nav>}</aside><div className="project-page-layout__scroll" aria-label="文档正文"><HostSlot name="文档正文" rows={28}>{slots.document}</HostSlot></div></div></section>
  </div>:layoutId==='three-pane-reading'?<div className="project-page-layout__three-pane">
   <aside className="project-page-layout__scroll" aria-label="筛选区"><HostSlot name="筛选条件">{slots.filters}</HostSlot></aside>
   <section className="project-page-layout__scroll" aria-label="结果区"><HostSlot name="结果内容">{slots.results}</HostSlot></section>
   <aside className="project-page-layout__scroll" aria-label="阅读辅助区"><HostSlot name="阅读辅助">{slots.reader}</HostSlot></aside>
  </div>:layoutId==='central-answer'?<section className="project-page-layout__answer">
   {slots.toolbar&&<div className="project-page-layout__fixed">{slots.toolbar}</div>}
   <div className="project-page-layout__scroll"><HostSlot name="中央回答">{slots.conversation??slots.body}</HostSlot></div>
   <div className="project-page-layout__fixed"><ComposerSlot>{slots.composer}</ComposerSlot></div>
  </section>:<div className="project-page-layout__reading project-page-layout__scroll"><div className="project-page-layout__content">
   {slots.toolbar&&<div className="project-page-layout__sticky">{slots.toolbar}</div>}<HostSlot name={layoutId==='narrow-form'?'填写内容':'阅读内容'}>{slots.body}</HostSlot>
  </div></div>}
 </section><details className="project-page-layout-notes"><summary>布局接入说明</summary><p>本例为可运行的布局骨架，业务由宿主插槽提供。输入和发送在宿主接入前不可用，未接入编辑器、PDF 阅读引擎或模型服务。通过 viewKey 表达视图切换，可将内容滚动重置到顶部；业务记录返回恢复由宿主控制。</p></details></>
}
