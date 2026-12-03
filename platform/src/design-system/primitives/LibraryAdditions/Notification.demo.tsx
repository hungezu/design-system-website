import {useState} from 'react'
import {DSButton} from '../Button'
import {DSNotification} from './Notification'
export function NotificationDemo({variant='default',disabled=false}:{variant?:string;disabled?:boolean}){
  const [open,setOpen]=useState(true)
  const tone=variant==='success'||variant==='warning'||variant==='error'?variant:'info'
  const persistent=variant==='persistent'
  return <div style={{display:'grid',justifyItems:'start',gap:'var(--spacing-8,8px)'}}><DSButton disabled={disabled} onClick={()=>setOpen(true)}>显示通知</DSButton><DSNotification open={open} onOpenChange={setOpen} duration={persistent?0:6000} title={tone==='success'?'资料已准备就绪':tone==='error'?'暂时无法获取资料':tone==='warning'?'请核对资料版本':'资料更新通知'} tone={tone}>{persistent?'此通知会保留，直到你将其关闭。':'通知将自动关闭，悬停或聚焦可暂停。'}可随时返回资料目录查看。</DSNotification></div>
}
