import {analyticalChartDemoCase} from '../design-system/analytical-chart-demo-data'
import type {TaskSnippet} from './task-component-code'
/** JavaScript literal serializer; JSON would silently turn NaN/Infinity into null. */
export function chartExampleLiteral(value:unknown):string{
 if(value===undefined)return 'undefined'
 if(typeof value==='number')return Number.isNaN(value)?'Number.NaN':value===Infinity?'Number.POSITIVE_INFINITY':value===-Infinity?'Number.NEGATIVE_INFINITY':Object.is(value,-0)?'-0':String(value)
 if(Array.isArray(value))return '['+value.map(chartExampleLiteral).join(',')+']'
 if(value!==null&&typeof value==='object')return '{'+Object.entries(value).filter(([,item])=>item!==undefined).map(([key,item])=>JSON.stringify(key)+':'+chartExampleLiteral(item)).join(',')+'}'
 return JSON.stringify(value)
}
export function analyticalChartExampleSnippet(id:string,variant:string):TaskSnippet|undefined{
 const demo=analyticalChartDemoCase(id,variant)
 if(!demo)return
 const attrs=Object.entries(demo.props).filter(([,value])=>value!==undefined).map(([key,value])=>key+'={'+chartExampleLiteral(value)+'}')
 return {component:demo.component,jsx:'<'+demo.component+'\n        '+attrs.join('\n        ')+'\n      />'}
}
