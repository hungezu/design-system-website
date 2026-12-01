import {useCallback,useEffect,useRef,useState,type ReactNode} from 'react'
import {FocusScope} from 'react-aria/FocusScope'
import {DSIconAction} from '../IconAction'
import type {FeedbackTone,FeedbackAppearance} from '../Feedback'
import {DSIcon} from '../../../runtime/vendor/runtime.js'
import {useMotionPresence} from '../Feedback/useMotionPresence'
import './Notification.css'
import '../Feedback/Appearance.css'
export interface DSNotificationProps {
  title:string; children?:ReactNode; tone?:FeedbackTone; open?:boolean; defaultOpen?:boolean
  onOpenChange?:(open:boolean)=>void; duration?:number; closable?:boolean; action?:ReactNode
  appearance?:FeedbackAppearance; compact?:boolean
}
/** In-flow notification card. A caller-owned region can stack cards without a global portal or theme mutation. */
export function DSNotification({title,children,tone='info',open,defaultOpen=true,onOpenChange,duration=0,closable=true,action,appearance,compact}:DSNotificationProps){
  const [local,setLocal]=useState(defaultOpen),[hovered,setHovered]=useState(false),[focused,setFocused]=useState(false)
  const visible=open??local, callback=useRef(onOpenChange),remaining=useRef(duration)
  const {present,exiting,ref}=useMotionPresence(visible)
  useEffect(()=>{callback.current=onOpenChange},[onOpenChange])
  const close=useCallback(()=>{if(!visible)return;if(open===undefined)setLocal(false);callback.current?.(false)},[open,visible])
  useEffect(()=>{remaining.current=duration},[visible,duration])
  useEffect(()=>{if(!visible){setHovered(false);setFocused(false)}},[visible])
  useEffect(()=>{
    if(!visible||hovered||focused||duration<=0||!Number.isFinite(duration))return
    const start=Date.now(),timer=setTimeout(close,remaining.current)
    return()=>{clearTimeout(timer);remaining.current=Math.max(0,remaining.current-(Date.now()-start))}
  },[visible,hovered,focused,duration,close])
  return <section aria-label="通知" className="owned-notification-region">
    {present&&<FocusScope restoreFocus><div ref={ref} data-exiting={exiting||undefined} className="owned-notification owned-feedback-appearance" data-tone={tone} data-appearance={appearance} data-compact={compact||undefined} onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false)}}>
      <DSIcon name={tone==='success'?'success':tone==='warning'?'warning':tone==='error'?'error':'info'} weight="filled" decorative size="sm"/>
      <div className="owned-notification__content"><div role={tone==='error'?'alert':'status'} aria-atomic="true"><strong>{title}</strong>{children&&<div className="owned-notification__description">{children}</div>}</div>{action&&<div className="owned-notification__action">{action}</div>}</div>
      {closable&&<DSIconAction semantic="close" compact aria-label={`关闭${title}`} onPress={close}/>}
    </div></FocusScope>}
  </section>
}
