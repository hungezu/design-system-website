import {useState} from 'react'
import {DSButton} from '../runtime'
import {buttonDemoProps,type ButtonDemoOptions} from '../design-system/button-demo-data'
export function ButtonVariantExample({variant,disabled=false,options}:{variant:string;disabled?:boolean;options?:ButtonDemoOptions}){
 const [submitted,setSubmitted]=useState(false),props=buttonDemoProps(variant,disabled,options)
 return <div style={{width:'100%',display:'flex',justifyContent:'center'}}><DSButton {...props} aria-busy={props.loading||undefined} onClick={()=>setSubmitted(true)}>{submitted?'确定 · 操作已触发':'确定'}</DSButton></div>
}
