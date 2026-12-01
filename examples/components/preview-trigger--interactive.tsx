import {useRef,useState,useLayoutEffect} from "react"
const readScopeBrandColor: (element:HTMLElement|null,fallback:string)=>{brand:boolean;color:string} = function readScopeBrandColor(element,fallback){if(!element||typeof window==="undefined")return{brand:false,color:fallback};let scope=element.parentElement;while(scope&&!scope.style.getPropertyValue("--brand-primary").trim())scope=scope.parentElement;if(!scope)return{brand:false,color:fallback};const resolved=getComputedStyle(element).getPropertyValue("--brand-primary").trim()||scope.style.getPropertyValue("--brand-primary").trim();if(!resolved||resolved.includes("var(")||!/^(#[\da-f]{3,8}$|rgba?\(|hsla?\()/i.test(resolved))return{brand:false,color:fallback};const probe=element.ownerDocument.createElement("span");probe.style.color=resolved;return probe.style.color?{brand:true,color:resolved}:{brand:false,color:fallback}}
const useScopeBrandColor: (hooks:{useRef:typeof useRef;useState:typeof useState;useLayoutEffect:typeof useLayoutEffect},read:typeof readScopeBrandColor,sample:string,initialElement:HTMLDivElement|null)=>{brand:boolean;color:string;host:import("react").RefObject<HTMLDivElement|null>} = function useScopeBrandColor(hooks,read,sample,initialElement){const host=hooks.useRef(initialElement),[value,setValue]=hooks.useState({brand:false,color:sample});hooks.useLayoutEffect(()=>{const[update]=[()=>{const next=read(host.current,sample);setValue(previous=>previous.brand===next.brand&&previous.color===next.color?previous:next)}];update();const observer=typeof MutationObserver==="undefined"?void 0:new MutationObserver(update);let ancestor=host.current?.parentElement;while(ancestor){observer?.observe(ancestor,{attributes:true,attributeFilter:["style","class"]});ancestor=ancestor.parentElement}window.addEventListener("resize",update);return()=>{observer?.disconnect();window.removeEventListener("resize",update)}},[read,sample]);return{...value,host}}
function ScopedThemePreview() {
  const config = {"sample":"#165DFF","brandLabel":"品牌主色","sampleLabel":"示例色","brandTrigger":"预览品牌色","sampleTrigger":"预览示例色"}
  const theme = useScopeBrandColor({useRef,useState,useLayoutEffect},readScopeBrandColor,config.sample,null)
  const [message,setMessage] = useState("")
  const trigger = theme.brand?config.brandTrigger:config.sampleTrigger
  const label = theme.brand?config.brandLabel:config.sampleLabel
  return <div ref={theme.host}><DSPreviewTrigger label={trigger} isDisabled={false} closeDelay={120} preview={<div><strong>{label}</strong><p>{theme.color}</p><DSColorSwatch color={theme.color}/><DSButton size="sm" variant="secondary" disabled={false} onClick={()=>setMessage(`已查看${label}详情`)}>查看详情</DSButton>{message&&<p role="status">{message}</p>}</div>}/></div>
}
import { ProjectTheme, DSPreviewTrigger, DSColorSwatch, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <ScopedThemePreview/>
    </ProjectTheme>
  )
}
