import type {CSSProperties,ReactNode} from 'react'
import {LayoutGrid,ClipboardList,Bell,ChevronDown} from 'lucide-react'
import type {CapturedProjectShell} from '../services/project-application-shell'
import type {ProjectShell} from '../services/project-layout'
import './project-application-shell.css'

export interface ProjectNavigationItem {label:string;href?:string;current?:boolean;unavailableReason?:string}
export function ProjectShellHeader({title,items=[],prototypeTools=false}:{title:string;items?:ProjectNavigationItem[];prototypeTools?:boolean}) {
 return <div className="project-shell-header"><strong>{title}</strong>{items.length>0&&<nav aria-label="项目门户">{items.map(item=>item.href?<a key={item.label} href={item.href} aria-current={item.current?'page':undefined}>{item.label}</a>:<span key={item.label} aria-current={item.current?'page':undefined} aria-disabled={!item.current||undefined} title={item.unavailableReason}>{item.label}</span>)}</nav>}{prototypeTools&&<div className="project-shell-header__tools" aria-label="项目工具与匿名账号">{[[LayoutGrid,'工作台'],[ClipboardList,'待办中心'],[Bell,'消息中心']].map(([Icon,label])=>{const Glyph=Icon as typeof Bell;return <span key={String(label)} aria-disabled="true" aria-label={String(label)} title={`${label}：项目未提供此入口的路由或服务`}><Glyph size={16} aria-hidden="true"/><span>{String(label)}</span></span>})}<span aria-label="匿名访客账号" title="匿名预览，未连接项目账号服务"><span className="project-shell-header__avatar" aria-hidden="true">访</span><span>访客</span><ChevronDown size={12} aria-hidden="true"/></span></div>}</div>
}
export function ProjectShellNavigation({groups}:{groups:Array<{label:string;items:ProjectNavigationItem[]}>}) {
 return <nav aria-label="项目业务导航">{groups.map(group=><details key={group.label} open><summary>{group.label}</summary>{group.items.map(item=>item.href?<a key={item.label} href={item.href} aria-current={item.current?'page':undefined} data-navigation-level="child">{item.label}</a>:<span className="project-shell-navigation__unavailable" key={item.label} aria-disabled="true" title={item.unavailableReason}>{item.label}</span>)}</details>)}</nav>
}

/** Internal project composition. Content and navigation retain the selected runtime theme. */
export function ProjectApplicationShell({config,mode='embedded',landmark=true,geometry,header,sidebar,children}:{config?:CapturedProjectShell;mode?:'standalone'|'embedded';landmark?:boolean;geometry?:ProjectShell;header?:ReactNode;sidebar?:ReactNode;children:ReactNode}) {
 const Workspace=mode==='standalone'&&landmark?'main':'div'
 if(!config)return mode==='standalone'?<Workspace className="project-application-shell project-application-shell--unconfigured" data-mode="standalone">{children}</Workspace>:<>{children}</>

 const a=config.appearance,g=geometry??config.geometry
 const style={'--scene-content-inset':g.frameGap+'px','--project-shell-canvas':a.canvas,'--project-shell-frame':a.frameBackground,'--project-shell-border':a.frameBorder,'--project-shell-radius':`${a.frameRadius}px`,'--project-shell-padding':`${a.framePadding}px`,'--project-shell-workspace':a.workspaceBackground,'--project-shell-workspace-radius':`${a.workspaceRadius}px`,'--project-shell-top':`${a.topGap}px`,'--project-shell-gap':`${g.frameGap}px`,'--project-shell-header':`${g.headerHeight}px`,'--project-shell-sidebar':`${g.sidebarWidth}px`} as CSSProperties
 return <div className="project-application-shell" data-mode={mode} data-project={config.projectId} data-version={config.version} style={style}>
  {mode==='standalone'&&header&&<header className="project-application-shell__header">{header}</header>}
  <div className="project-application-shell__row">
   {mode==='standalone'&&sidebar&&g.sidebarWidth>0&&<aside className="project-application-shell__sidebar">{sidebar}</aside>}
   <div className="project-application-shell__frame"><Workspace className="project-application-shell__workspace">{children}</Workspace></div>
  </div>
 </div>
}
