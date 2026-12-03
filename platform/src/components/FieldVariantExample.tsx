import {createElement,useState,type ElementType} from 'react'
import * as DS from '../runtime'
import {fieldVariantDefinition,type FieldExampleNode} from '../services/field-variant-example-code'
/** Preview and copy consume one pure definition; only local submit feedback is stateful. */
export function FieldVariantExample({id,variant='default',disabled=false}:{id:string;variant?:string;disabled?:boolean}){
 const [submitted,setSubmitted]=useState(false),[files,setFiles]=useState(''),[result,setResult]=useState(''),[color,setColor]=useState<string>(),[selection,setSelection]=useState<string[]>(),definition=fieldVariantDefinition(id,variant,disabled)
 if(!definition)return null
 const render=(node:FieldExampleNode,key?:number):React.ReactNode=>{
  if(node===definition&&definition.nativeField)return <DS.DSField label={String(node.props.label)} required={Boolean(node.props.required)} error={typeof node.props.error==='string'?node.props.error:undefined}>{props=>createElement('input',{...props,...definition.children![0].props})}</DS.DSField>
  const component=(node.component.startsWith('DS')?(DS as unknown as Record<string,ElementType>)[node.component]:node.component) as ElementType
  return createElement(component,{...node.props,key,...(node===definition&&definition.submit?{onSubmit:()=>setSubmitted(true)}:{}),...(node===definition&&definition.selectionOutput?{value:selection??definition.props.value,onChange:setSelection}:{}),...(node===definition&&definition.colorOutput?{onChange:(color:{toString:(format:string)=>string})=>setColor(color.toString('hex'))}:{}),...(node===definition&&definition.filesOutput?{onFiles:(files:File[])=>setFiles(files.map(file=>file.name).join('、'))}:{}),...(node===definition&&definition.formFeedback?{success:result,onSubmit:()=>setResult('校验成功')}:{}),...(definition.formFeedback&&node.component==='DSInput'?{onChange:()=>setResult('')}:{})},node.text??node.children?.map((child,index)=>render(child,index)))
 }
 const selected=selection??definition.props.value as string[]|undefined
 return <div className={`runtime-form-example runtime-form-example--${definition.wrapper}`}>{render(definition)}{definition.loadingMessage&&<DS.DSLoading label={definition.loadingMessage}/>} {definition.hint&&<p>{definition.hint}</p>}{definition.selectionOutput&&<output aria-live="polite">{selected?.length?`已选 ${selected.length} 项`:'尚未选择'}</output>}{definition.colorOutput&&<><DS.DSColorSwatch color={color??String(definition.props.defaultValue)}/><output>{color??String(definition.props.defaultValue)}</output></>}{files&&<p role="status">已选择 {files}</p>}{submitted&&<p role="status">已提交结构化输入</p>}</div>
}
