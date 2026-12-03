import {readScopeBrandColor,useScopeBrandColor,THEME_PREVIEW_CONFIG} from '../design-system/theme-preview-portable'
import type {TaskSnippet} from './task-component-code'
/** Helpers are literal JS from the same self-contained functions, with explicit portable TS signatures. */
export function themePreviewExampleSnippet(variant:string,disabled=false):TaskSnippet{
 const config=JSON.stringify(THEME_PREVIEW_CONFIG)
 const helpers='const readScopeBrandColor: (element:HTMLElement|null,fallback:string)=>{brand:boolean;color:string} = '+readScopeBrandColor.toString()+'\n'+
 'const useScopeBrandColor: (hooks:{useRef:typeof useRef;useState:typeof useState;useLayoutEffect:typeof useLayoutEffect},read:typeof readScopeBrandColor,sample:string,initialElement:HTMLDivElement|null)=>{brand:boolean;color:string;host:import("react").RefObject<HTMLDivElement|null>} = '+useScopeBrandColor.toString()+'\n'
 const body='function ScopedThemePreview() {\n  const config = '+config+'\n  const theme = useScopeBrandColor({useRef,useState,useLayoutEffect},readScopeBrandColor,config.sample,null)\n'+(variant==='interactive'?'  const [message,setMessage] = useState("")\n':'')+'  const trigger = theme.brand?config.brandTrigger:config.sampleTrigger\n  const label = theme.brand?config.brandLabel:config.sampleLabel\n  return <div ref={theme.host}><DSPreviewTrigger label={trigger} isDisabled={'+(disabled||variant==='disabled')+'}'+(variant==='slow'?' delay={800}':'')+' closeDelay={120} preview={<div><strong>{label}</strong><p>{theme.color}</p><DSColorSwatch color={theme.color}/>'+(variant==='interactive'?'<DSButton size="sm" variant="secondary" disabled={'+disabled+'} onClick={()=>setMessage(`已查看${label}详情`)}>查看详情</DSButton>{message&&<p role="status">{message}</p>}':'')+'</div>}/></div>\n}\n'
 return {component:'DSPreviewTrigger, DSColorSwatch'+(variant==='interactive'?', DSButton':''),imports:'import {useRef,useState,useLayoutEffect} from "react"\n'+helpers+body,jsx:'<ScopedThemePreview/>'}
}
