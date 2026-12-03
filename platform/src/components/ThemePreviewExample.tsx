import {useRef,useState,useLayoutEffect} from 'react'
import {DSPreviewTrigger,DSColorSwatch,DSButton} from '../runtime'
import {readScopeBrandColor,useScopeBrandColor,THEME_PREVIEW_CONFIG} from '../design-system/theme-preview-portable'
export function ThemePreviewExample({variant='default',disabled=false}:{variant?:string;disabled?:boolean}){
 const theme=useScopeBrandColor({useRef,useState,useLayoutEffect},readScopeBrandColor,THEME_PREVIEW_CONFIG.sample,null),[message,setMessage]=useState('')
 const trigger=theme.brand?THEME_PREVIEW_CONFIG.brandTrigger:THEME_PREVIEW_CONFIG.sampleTrigger,label=theme.brand?THEME_PREVIEW_CONFIG.brandLabel:THEME_PREVIEW_CONFIG.sampleLabel
 return <div ref={theme.host}><DSPreviewTrigger label={trigger} preview={<div><strong>{label}</strong><p>{theme.color}</p><DSColorSwatch color={theme.color}/>{variant==='interactive'&&<DSButton size="sm" variant="secondary" disabled={disabled} onClick={()=>setMessage(`已查看${label}详情`)}>查看详情</DSButton>}{message&&<p role="status">{message}</p>}</div>} delay={variant==='slow'?800:undefined} closeDelay={120} isDisabled={disabled||variant==='disabled'}/></div>
}
