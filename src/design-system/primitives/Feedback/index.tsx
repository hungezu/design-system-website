import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ProgressBar } from 'react-aria-components'
import { FocusScope } from 'react-aria/FocusScope'
import { DSIcon } from '../../../runtime/vendor/runtime.js'
import { DSDialog } from '../Overlays'
import { DSIconAction } from '../IconAction'
import { useMotionPresence } from './useMotionPresence'
import './Feedback.css'
import './Appearance.css'
export type FeedbackTone='info'|'success'|'warning'|'error'
export type FeedbackAppearance='soft'|'outline'|'filled'
export type LabelTone='neutral'|FeedbackTone
export type FeedbackSize='sm'|'md'|'lg'
export interface DSLoadingProps {label?:string;size?:FeedbackSize}
export function DSLoading({label='加载中',size='md'}:DSLoadingProps){return <ProgressBar isIndeterminate aria-label={label} className={`owned-loading owned-loading--${size}`}><span aria-hidden="true" className="owned-loading__ring"/>{label}</ProgressBar>}
export const DSSpinner=DSLoading
export interface DSEmptyProps{title?:string;description?:string;action?:ReactNode}
export function DSEmpty({title='暂无数据',description,action}:DSEmptyProps){return <div className="owned-empty"><strong>{title}</strong>{description&&<p>{description}</p>}{action}</div>}
export interface DSAlertProps{title:string;children?:ReactNode;tone?:FeedbackTone;onClose?:()=>void;appearance?:FeedbackAppearance;compact?:boolean}
function FeedbackIcon({tone}:{tone:FeedbackTone}) {
 const name=tone==='success'?'success':tone==='warning'?'warning':tone==='error'?'error':'info'
 return <DSIcon className="owned-feedback-icon" name={name} weight="filled" size="sm" decorative />
}
export function DSAlert({title,children,tone='info',onClose,appearance,compact}:DSAlertProps){return <div role={tone==='error'?'alert':'status'} className="owned-alert owned-feedback-appearance" data-tone={tone} data-appearance={appearance} data-compact={compact||undefined}><FeedbackIcon tone={tone}/><div className="owned-alert__content"><strong>{title}</strong>{children&&<div>{children}</div>}</div>{onClose&&<DSIconAction className="owned-alert__close" semantic="close" compact onPress={onClose} aria-label={`关闭${title}`} />}</div>}
export interface DSTagProps{children:ReactNode;onRemove?:()=>void;disabled?:boolean;label?:string;tone?:LabelTone;appearance?:FeedbackAppearance}
export function DSTag({children,onRemove,disabled,label,tone='neutral',appearance}:DSTagProps){return <span className="owned-tag owned-feedback-appearance" data-tone={tone} data-appearance={appearance??(tone!=='neutral'?'soft':undefined)} data-disabled={disabled||undefined}>{children}{onRemove&&<DSIconAction semantic="remove-item" compact aria-label={`移除${label??'标签'}`} onPress={onRemove} isDisabled={disabled} />}</span>}
export interface DSBadgeProps{children:ReactNode;tone?:LabelTone;appearance?:FeedbackAppearance}
export function DSBadge({children,tone='info',appearance}:DSBadgeProps){return <span className="owned-badge owned-feedback-appearance" data-tone={tone} data-appearance={appearance??(tone==='neutral'?'soft':undefined)}>{children}</span>}
export interface DSToastProps{open:boolean;onOpenChange:(open:boolean)=>void;message:string;tone?:FeedbackTone;duration?:number;modal?:boolean}
export function DSToast(props:DSToastProps){
 if(props.modal)return <DSDialog open={props.open} onOpenChange={props.onOpenChange} title="通知">{props.message}</DSDialog>
 return <ToastPresence key={props.message+'/'+(props.duration??5000)} {...props}/>
}
function ToastPresence(props:DSToastProps){
 const {present,exiting,ref}=useMotionPresence(props.open)
 return present?<VisibleToast {...props} exiting={exiting} motionRef={ref}/>:null
}
/** Each visible notification owns its timer and independent hover/focus pause flags. */
function VisibleToast({open,onOpenChange,message,tone='info',duration=5000,exiting,motionRef}:DSToastProps&{exiting:boolean;motionRef:React.RefObject<HTMLDivElement|null>}){
 const [hovered,setHovered]=useState(false)
 const [focused,setFocused]=useState(false)
 const remaining=useRef(duration),callback=useRef(onOpenChange)
 useEffect(()=>{callback.current=onOpenChange},[onOpenChange])
 useEffect(()=>{if(open){remaining.current=duration;setHovered(false);setFocused(false)}},[open,duration])
 const paused=hovered||focused
 useEffect(()=>{
  if(!open||paused||duration<=0||!Number.isFinite(duration))return
  const started=Date.now()
  const timer=setTimeout(()=>callback.current(false),remaining.current)
  return()=>{clearTimeout(timer);remaining.current=Math.max(0,remaining.current-(Date.now()-started))}
 },[open,paused,duration])
 return <FocusScope restoreFocus><div ref={motionRef} className="owned-toast" data-tone={tone} data-exiting={exiting||undefined} onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false)}}><FeedbackIcon tone={tone}/><span role={tone==='error'?'alert':'status'}>{message}</span><DSIconAction semantic="close" compact aria-label="关闭通知" onPress={()=>{if(open)callback.current(false)}} /></div></FocusScope>
}
export function DSMessage({title,children,tone='info',appearance,compact,onClose}:DSAlertProps) {
  return <div role={tone==='error'?'alert':'status'} className="owned-message owned-feedback-appearance" data-tone={tone} data-appearance={appearance} data-compact={compact||undefined}>
    <FeedbackIcon tone={tone}/><strong>{title}</strong>{children&&<span>{children}</span>}
    {onClose&&<DSIconAction semantic="close" compact onPress={onClose} aria-label={`关闭${title}`}/>}
  </div>
}
export function DSProgressCircle({label,value=0}:{label:string;value?:number}){const percentage=Math.max(0,Math.min(100,value));return <ProgressBar aria-label={label} value={percentage} className="owned-circle"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="var(--bds-border,var(--border-default))" strokeWidth="4"/><circle cx="20" cy="20" r="16" fill="none" stroke="var(--bds-brand,var(--brand-primary))" strokeWidth="4" pathLength="100" strokeDasharray={`${percentage} 100`} transform="rotate(-90 20 20)"/></svg><span>{percentage}%</span></ProgressBar>}
