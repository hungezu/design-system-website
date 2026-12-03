import {useState} from 'react'
import {DSCascader,type DSCascaderProps} from './Additional'
import {cascaderDemoOptions,cascaderInitialValue} from '../../cascader-demo-data'
export {cascaderDemoOptions} from '../../cascader-demo-data'

export function CascaderExample({variant='region',disabled=false}:{variant?:string;disabled?:boolean}) {
 const initial=cascaderInitialValue(variant)
 const [path,setPath]=useState<string[]>(initial)
 const props:DSCascaderProps={label:variant==='department'?'部门':'地区',options:cascaderDemoOptions(variant),disabled:disabled||variant==='disabled',readOnly:variant==='readonly',onChange:setPath}
 return <div style={{inlineSize:'100%',maxInlineSize:640}}><DSCascader {...props} {...(variant==='controlled'?{value:path}:{defaultValue:initial})}/><output aria-live="polite">{path.length?`已选择 ${path.length} 级`:'尚未选择'}</output></div>
}
export function cascaderExampleCode(variant:string,packageName:string):string {
 const selected=['selected','controlled','disabled','readonly','long-label'].includes(variant),initial=selected?['east','sh']:[],label=variant==='department'?'部门':'地区',options=JSON.stringify(cascaderDemoOptions(variant),null,2)
 if(variant==='controlled')return `import { useState } from 'react'\nimport { DSCascader } from '${packageName}'\n\nconst options = ${options}\n\nexport function Example() {\n  const [path,setPath] = useState<string[]>(${JSON.stringify(initial)})\n  return <DSCascader label="${label}" options={options} value={path} onChange={setPath} />\n}`
 return `import { DSCascader } from '${packageName}'\n\nconst options = ${options}\n\n<DSCascader label="${label}" options={options}${selected?` defaultValue={${JSON.stringify(initial)}}`:''}${variant==='disabled'?' disabled':''}${variant==='readonly'?' readOnly':''} />`
}
