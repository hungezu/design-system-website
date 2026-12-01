import { useState, useRef, useEffect, useLayoutEffect, useCallback, useImperativeHandle, type ComponentPropsWithRef, type ReactNode, type HTMLAttributes, type CSSProperties } from 'react'
import { DSIcon } from '../../../runtime/vendor/runtime.js'
import { DSIconAction } from '../IconAction'
import { DSButton } from '../Button'
import './Content.css'
export type SurfaceAppearance='outline'|'subtle'|'raised'|'plain'
export interface DSCardProps extends HTMLAttributes<HTMLElement> { title?:string;appearance?:SurfaceAppearance;compact?:boolean }
export function DSCard({title,children,className='',appearance,compact,...props}:DSCardProps) { return <section {...props} data-appearance={appearance} data-compact={compact||undefined} className={`owned-card ${className}`}>{title && <h3 className="owned-card__title">{title}</h3>}{children}</section> }
export interface DSStackProps extends HTMLAttributes<HTMLDivElement> { gap?:string; direction?:'row'|'column'; align?:CSSProperties['alignItems'] }
export function DSStack({gap='var(--bds-space-lg, 16px)',direction='column',align,style,className='',...props}:DSStackProps) { return <div {...props} className={`owned-stack ${className}`} style={{display:'flex',flexDirection:direction,gap,alignItems:align,...style}} /> }
export function DSSpace(props:DSStackProps) { return <DSStack direction="row" {...props} /> }
export interface DSGridProps extends HTMLAttributes<HTMLDivElement> { columns?:number; gap?:string }
export function DSGrid({columns=2,gap='var(--bds-space-lg, 16px)',style,className='',...props}:DSGridProps) { return <div {...props} className={`owned-grid ${className}`} style={{display:'grid',gridTemplateColumns:`repeat(${Math.max(1,columns)}, minmax(0,1fr))`,gap,...style}} /> }
export function DSPageContainer({style,className='',...props}:HTMLAttributes<HTMLDivElement>) { return <div {...props} className={`owned-page-container ${className}`} style={{maxWidth:'var(--ds-page-max-width, 1200px)',marginInline:'auto',padding:'var(--bds-space-xl, 24px)',...style}} /> }
export interface DSSurfaceProps extends HTMLAttributes<HTMLDivElement>{appearance?:SurfaceAppearance;compact?:boolean}
export function DSSurface({className='',appearance,compact,...props}:DSSurfaceProps) { return <div {...props} data-appearance={appearance} data-compact={compact||undefined} className={`owned-surface ${className}`} /> }
export function DSKbd(props:HTMLAttributes<HTMLElement>) { return <kbd {...props} className="owned-kbd" /> }
export interface DSAvatarProps { src?:string; name:string; size?:number }
export function DSAvatar({src,name,size=32}:DSAvatarProps) {
 return <span className="owned-avatar" role="img" aria-label={name.trim()||'用户头像'} style={{width:size,height:size}}><AvatarContent key={src??''} src={src} name={name}/></span>
}
function AvatarContent({src,name}:Pick<DSAvatarProps,'src'|'name'>) {
 const [failed,setFailed]=useState(false)
 return src&&!failed?<img src={src} alt="" onError={()=>setFailed(true)}/>:<>{Array.from(name.trim())[0]??<DSIcon name="user" size="sm" decorative/>}</>
}
export interface DSDescriptionsProps { label:string; items:{label:string; value:ReactNode}[]; layout?:'horizontal'|'vertical'; compact?:boolean; bordered?:boolean }
export function DSDescriptions({label,items,layout='horizontal',compact=false,bordered=true}:DSDescriptionsProps) { return <dl aria-label={label} className="owned-descriptions" data-layout={layout} data-compact={compact||undefined} data-bordered={bordered}>{items.map(item=><div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl> }
export interface DSFileListItem {
  id:string; name:string; size?:number
  /** Status and progress are supplied by the host's upload task, never inferred from elapsed time. */
  status?:'pending'|'uploading'|'success'|'error'
  progress?:number
  error?:string
}
export interface DSFileListProps { files:DSFileListItem[]; onRemove?:(id:string)=>void; onRetry?:(id:string)=>void; disabled?:boolean; label?:string }
export function DSFileList({files,onRemove,onRetry,disabled,label='文件列表'}:DSFileListProps) {
  const root=useRef<HTMLUListElement>(null)
  const pendingAction=useRef<{kind:'remove'|'retry';id:string;index:number;focused:Element|null}|null>(null)
  useLayoutEffect(()=>{
    const pending=pendingAction.current,node=root.current
    if(!pending||!node)return
    const currentIndex=files.findIndex(file=>file.id===pending.id)
    if(pending.kind==='remove'&&currentIndex>=0)return
    if(pending.kind==='retry'&&currentIndex>=0&&files[currentIndex].status==='error')return
    pendingAction.current=null
    const active=node.ownerDocument.activeElement
    // A host may deliberately place focus after its own update. Respect it.
    if(active!==node.ownerDocument.body&&active!==pending.focused)return
    const rows=[...node.querySelectorAll<HTMLLIElement>(':scope > li')]
    if(pending.kind==='retry'&&currentIndex>=0){
      const row=rows[currentIndex]
      // Retry must not arm a destructive action for the next Enter/Space press.
      ;(row??node).focus();return
    }
    const nearby=[...rows.slice(pending.index),...rows.slice(0,pending.index).reverse()]
    const control=nearby.map(row=>row.querySelector<HTMLElement>('button:not(:disabled):not([aria-disabled="true"]),a[href]')).find(Boolean)
    ;(control??node).focus()
  },[files])
  const act=(kind:'remove'|'retry',id:string,index:number)=>{
    const node=root.current,active=node?.ownerDocument.activeElement??null
    if(node?.children[index]?.contains(active))pendingAction.current={kind,id,index,focused:active}
    if(kind==='remove')onRemove?.(id);else onRetry?.(id)
  }
  return <ul className="owned-files" ref={root} aria-label={label} tabIndex={-1}>{files.map((file,index)=>{
    const progress=typeof file.progress==='number'&&Number.isFinite(file.progress)?Math.min(100,Math.max(0,file.progress)):undefined
    return <li key={file.id} data-status={file.status} tabIndex={-1} aria-label={file.name}>
      <DSIcon className="owned-files__icon" name="file-text" size="sm" decorative />
      <span className="owned-files__content"><strong>{file.name}</strong>
        {file.size !== undefined && <small>{file.size < 1024 ? `${file.size} B` : `${(file.size/1024).toFixed(1)} KB`}</small>}
        {file.status&&<span className="owned-files__state" aria-live="polite">
          {file.status==='pending'?'等待上传':file.status==='uploading'?`上传中${progress===undefined?'':` · ${progress}%`}`:file.status==='success'?'上传完成':file.error||'上传失败'}
        </span>}
        {file.status==='uploading'&&<progress className="owned-files__progress" max={100} value={progress} aria-label={`${file.name}上传进度`}/>}
      </span>
      {(onRemove||file.status==='error'&&onRetry)&&<span className="owned-files__actions">
        {file.status==='error'&&onRetry&&<DSButton size="sm" variant="tertiary" disabled={disabled} aria-label={`重试上传 ${file.name}`} onClick={()=>act('retry',file.id,index)}>重试</DSButton>}
        {onRemove&&<DSIconAction semantic="remove-item" iconWeight="filled" compact isDisabled={disabled} onPress={()=>act('remove',file.id,index)} aria-label={`移除${file.name}`} />}
      </span>}
    </li>
  })}</ul>
}
export function DSSkeleton({label='加载中',...props}:HTMLAttributes<HTMLDivElement>&{label?:string}) { return <div {...props} className="owned-skeleton" role="status" aria-label={label} /> }
export function DSScrollShadow({style,className='',onScroll,ref,...props}:ComponentPropsWithRef<'div'>) {
 const element=useRef<HTMLDivElement>(null),[edges,setEdges]=useState({top:false,bottom:false})
 useImperativeHandle(ref,()=>element.current!,[])
 const update=useCallback(()=>{
  const node=element.current;if(!node)return
  const max=node.scrollHeight-node.clientHeight,overflow=max>1
  const top=overflow&&node.scrollTop>1,bottom=overflow&&node.scrollTop<max-1
  setEdges(previous=>previous.top===top&&previous.bottom===bottom?previous:{top,bottom})
 },[])
 useEffect(()=>{
  const node=element.current;if(!node)return
  let frame=0
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update)}
  const resize=typeof ResizeObserver==='undefined'?undefined:new ResizeObserver(schedule)
  const observe=()=>{resize?.disconnect();resize?.observe(node);for(const child of node.children)resize?.observe(child);schedule()}
  const mutation=new MutationObserver(observe)
  mutation.observe(node,{subtree:true,childList:true,characterData:true})
  observe();window.addEventListener('resize',schedule)
  return()=>{cancelAnimationFrame(frame);resize?.disconnect();mutation.disconnect();window.removeEventListener('resize',schedule)}
 },[update])
 return <div {...props} ref={element} tabIndex={props.tabIndex??0} onScroll={event=>{update();onScroll?.(event)}} data-scroll-shadow-top={edges.top||undefined} data-scroll-shadow-bottom={edges.bottom||undefined} className={`owned-scroll-shadow ${className}`} style={{overflow:'auto',maxHeight:'var(--ds-scroll-height, 200px)',...style}} />
}
