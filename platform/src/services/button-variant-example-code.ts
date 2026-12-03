import {buttonDemoProps,type ButtonDemoOptions} from '../design-system/button-demo-data'
export function buttonVariantExampleSnippet(variant:string,disabled=false,options?:ButtonDemoOptions){
 const props=buttonDemoProps(variant,disabled,options)
 const attrs=['variant='+JSON.stringify(props.variant),'semantic='+JSON.stringify(props.semantic),'size='+JSON.stringify(props.size),props.loading?'loading':'',props.disabled?'disabled':'',props.style?'style={{width:"100%"}}':''].filter(Boolean).join(' ')
 return {component:'DSButton',state:'  const [submitted,setSubmitted] = useState(false)\n',jsx:'<div style={{width:"100%",display:"flex",justifyContent:"center"}}><DSButton '+attrs+' aria-busy={'+(props.loading?'true':'undefined')+'} onClick={()=>setSubmitted(true)}>{submitted?"确定 · 操作已触发":"确定"}</DSButton></div>'}
}
