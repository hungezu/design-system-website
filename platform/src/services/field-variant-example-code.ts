import {parseDate,parseTime,parseZonedDateTime} from '@internationalized/date'
import {DEMO_COLORS,DEMO_HUE_COLORS,DEMO_BRAND_SWATCHES,DEMO_STATUS_SWATCHES} from '../data/demo-colors'
export type FieldSnippet={component:string;jsx:string;state?:string;imports?:string}
export interface FieldExampleNode {component:string;props:Record<string,unknown>;expressions?:Record<string,string>;text?:string;children?:FieldExampleNode[]}
export interface FieldVariantDefinition extends FieldExampleNode {submit?:boolean;selectionOutput?:boolean;colorOutput?:boolean;filesOutput?:boolean;formFeedback?:boolean;nativeField?:boolean;hint?:string;loadingMessage?:string;wrapper:'compact'|'default'|'wide';imports?:string}
export const FIELD_VARIANT_CASES:Record<string,string[]>={
 'toggle-button':['default','selected','disabled'], 'toggle-button-group':['default','single','multiple','disabled'],
 'token-field':['default','multiline','readonly','disabled'], 'search-field':['default','filled','readonly','disabled','invalid'],
 'number-field':['default','disabled','invalid','readonly','min','max'],slider:['default','range','disabled'],
 'input-group':['default','url','amount'],'input-otp':['default','six','four','disabled'],
 'date-picker':['default','disabled','selected','readonly','invalid','bounded','unavailable'],
 'date-range-picker':['default','disabled','selected','readonly','invalid','bounded','unavailable'],
 'date-field':['default','disabled','selected','readonly','invalid','bounded'],
 'time-field':['default','disabled','selected','readonly','invalid','bounded'],
 'time-picker':['default','disabled','selected','readonly','invalid','bounded','hours','seconds','twelve-hour','zoned'],
 calendar:['default','disabled','selected','bounded','unavailable'], 'range-calendar':['default','empty','disabled','selected','bounded','unavailable'],
 'button-group':['default','mixed','disabled'],switch:['default','checked','disabled','loading','checked-disabled'],
 'color-area':['blue','green','red','disabled'],'color-field':['blue','green','red','disabled'],'color-picker':['blue','green','red','disabled'],
 'color-slider':['blue','green','red','disabled'],'color-swatch':['blue','green','red'],'color-swatch-picker':['brand','status','disabled'],'color-wheel':['default','green','disabled'],
 form:['default','error','disabled','loading'],field:['default','required','error','disabled'],upload:['single','multiple','error','disabled','loading','size-limit'],'drop-zone':['default','compact','disabled'],
 'multi-select':['default','selected','empty','disabled','readonly','loading','invalid','long-label'],
}
export const supportsFieldVariant=(id:string,variant:string)=>FIELD_VARIANT_CASES[id]?.includes(variant)??false
export function fieldVariantDefinition(id:string,variant='default',disabled=false):FieldVariantDefinition|undefined{
 if(!supportsFieldVariant(id,variant))return
 const off=disabled||variant==='disabled'||variant==='checked-disabled',readonly=variant==='readonly',invalid=variant==='invalid'
 const make=(component:string,props:Record<string,unknown>,wrapper:FieldVariantDefinition['wrapper']='default'):FieldVariantDefinition=>({component,props,wrapper})
 if(id==='multi-select')return {...make('DSMultiSelect',{label:'资料分类',value:variant==='selected'?['policy','report']:readonly||variant==='long-label'?['policy']:[],options:variant==='empty'?[]:[{value:'policy',label:variant==='long-label'?'需要跨部门协作审核的政策资料与标准实施说明（包含较长中文名称）':'政策资料'},{value:'report',label:'研究报告'},{value:'service',label:'业务服务'},{value:'locked',label:'暂不可分配',disabled:true}],disabled:off,loading:variant==='loading',readOnly:readonly,invalid,...(invalid?{errorMessage:'请选择至少一个资料分类'}:{}),description:'可搜索并选择多个分类。'}),selectionOutput:true}
 if(id==='switch')return {...make('DSSwitch',{label:'显示详细信息',defaultChecked:variant==='checked'||variant==='checked-disabled',loading:variant==='loading',disabled:off}),...(variant==='loading'?{loadingMessage:'正在读取开关状态'}:{})}
 if(id==='button-group')return {...make('DSButtonGroup',{label:'操作'}),children:[{component:'DSButton',props:{variant:'primary',disabled:off},text:'保存'},{component:'DSButton',props:{variant:'secondary',disabled:off},text:'取消'},...(variant==='mixed'?[{component:'DSButton',props:{variant:'tertiary',disabled:off},text:'预览'}]:[])]}
 if(id.startsWith('color-')){
  const color=variant==='green'?DEMO_COLORS.positive:variant==='red'?DEMO_COLORS.critical:DEMO_COLORS.brand,hue=variant==='green'?DEMO_HUE_COLORS.positive:variant==='red'?DEMO_HUE_COLORS.critical:DEMO_HUE_COLORS.brand
  if(id==='color-area')return make('DSColorArea',{'aria-label':'颜色区域',defaultValue:color,colorSpace:'hsb',xChannel:'saturation',yChannel:'brightness',isDisabled:off})
  if(id==='color-field')return make('DSColorField',{label:'颜色值',defaultValue:color,isDisabled:off})
  if(id==='color-picker')return make('DSColorPicker',{label:'选择颜色',defaultValue:color,isDisabled:off})
  if(id==='color-slider')return make('DSColorSlider',{label:'色相',channel:'hue',defaultValue:hue,isDisabled:off})
  if(id==='color-swatch')return make('DSColorSwatch',{color})
  if(id==='color-swatch-picker')return make('DSColorSwatchPicker',{'aria-label':'选择颜色',colors:[...(variant==='status'?DEMO_STATUS_SWATCHES:DEMO_BRAND_SWATCHES)],isDisabled:off})
  return {...make('DSColorWheel',{label:'色相',defaultValue:hue,size:168,trackWidth:22,isDisabled:off}),colorOutput:true}
 }
 if(id==='field')return {...make('DSField',{label:'名称',required:variant==='required'||variant==='error',...(variant==='error'?{error:'请输入名称'}:{})}),nativeField:true,children:[{component:'input',props:{disabled:off,placeholder:'请输入名称',required:variant==='required'||variant==='error'}}]}
 if(id==='form')return {...make('DSForm',{label:'示例表单',loading:variant==='loading',disabled:off,...(variant==='error'?{error:'保存失败，请检查字段后重试'}:{})}),formFeedback:true,...(variant==='loading'?{loadingMessage:'正在提交表单'}:{}),children:[{component:'DSInput',props:{label:'名称',name:'name',required:true}},{component:'DSButton',props:{type:'submit'},text:'验证表单'}]}
 if(id==='upload')return {...make('DSUpload',{label:'文件',loading:variant==='loading',multiple:variant==='multiple',disabled:off,...(variant==='error'?{error:'文件格式不支持，请重新选择'}:{}),...(variant==='size-limit'?{maxBytes:1024}:{})}),filesOutput:true,...(variant==='size-limit'?{hint:'每个文件不超过 1 KB；校验失败后可重新选择。'}:{})}
 if(id==='drop-zone')return {...make('DSDropZone',{label:variant==='compact'?'拖入单个文件':'上传文件',disabled:off},variant==='compact'?'compact':'default'),filesOutput:true}
 if(id==='toggle-button')return {...make('DSToggleButton',{defaultSelected:variant==='selected',isDisabled:off} ),text:'切换强调'}
 if(id==='toggle-button-group')return {...make('DSToggleButtonGroup',{'aria-label':'对齐方式',selectionMode:variant==='multiple'?'multiple':'single',isDisabled:off}),children:[{component:'DSToggleButton',props:{id:'a'},text:'左对齐'},{component:'DSToggleButton',props:{id:'b'},text:'居中'}]}
 if(id==='input-otp')return make('DSInputOTP',{label:'验证码',length:variant==='four'?4:6,disabled:off})
 if(id==='input-group'){const amount=variant==='amount';return {...make('DSInputGroup',{label:amount?'金额':'链接'},'wide'),children:[{component:'span',props:{},text:amount?'¥':'https://'},{component:'input',props:{'aria-label':amount?'金额':'域名',placeholder:amount?'0.00':'example.com',disabled:off}}]}}
 if(id==='token-field')return {...make('DSTokenField',{label:'协作成员',defaultTokens:[{id:'design',label:'设计'},{id:'develop',label:'开发'}],defaultText:variant==='multiline'?'请继续\n补充验收条件':'',allowsNewlines:variant==='multiline',isDisabled:off,isReadOnly:readonly},'wide'),submit:true}
 if(id==='search-field')return make('DSSearchField',{label:'搜索资源',...(variant==='filled'||readonly?{defaultValue:'按钮'}:{}),isDisabled:off,isReadOnly:readonly,isInvalid:invalid,...(invalid?{errorMessage:'请检查搜索条件'}:{})})
 if(id==='number-field')return make('DSNumberField',{label:'数量',defaultValue:variant==='min'?0:variant==='max'?10:2,minValue:0,maxValue:10,isDisabled:off,isReadOnly:readonly,isInvalid:invalid,...(invalid?{errorMessage:'数量无效'}:{})},'compact')
 if(id==='slider')return make('DSSlider',{label:variant==='range'?'价格范围':'密度',defaultValue:variant==='range'?[25,75]:40,isDisabled:off})
 const isTime=id.startsWith('time-'),range=id.includes('range'),calendar=id.includes('calendar')
 const component=({'date-picker':'DSDatePicker','date-range-picker':'DSDateRangePicker','date-field':'DSDateField','time-field':'DSTimeField','time-picker':'DSTimePicker',calendar:'DSCalendar','range-calendar':'DSRangeCalendar'} as Record<string,string>)[id]
 const result=make(component,{...(calendar?{'aria-label':range?'日期范围':'日历'}:{label:isTime?'时间':range?'日期范围':'日期'}),isDisabled:off,...(!calendar?{isReadOnly:readonly,isInvalid:invalid}:{})})
 const expressions:Record<string,string>={},props=result.props
 const add=(name:string,value:unknown,expression:string)=>{props[name]=value;expressions[name]=expression}
 if(isTime){
  if(variant==='selected'||readonly)add('defaultValue',parseTime('14:30'),'parseTime("14:30")')
  if(variant==='bounded'){add('minValue',parseTime('09:00'),'parseTime("09:00")');add('maxValue',parseTime('18:00'),'parseTime("18:00")')}
  if(id==='time-picker'){
   props.granularity=variant==='hours'?'hour':variant==='seconds'?'second':'minute';props.hourCycle=variant==='twelve-hour'?12:24
   props.description='可分段输入；面板以 24 小时制选择，确定后提交，取消保留原值。'
   if(variant==='seconds')add('defaultValue',parseTime('14:30:21'),'parseTime("14:30:21")')
   if(variant==='zoned')add('defaultValue',parseZonedDateTime('2026-10-29T14:30:00+08:00[Asia/Shanghai]'),'parseZonedDateTime("2026-10-29T14:30:00+08:00[Asia/Shanghai]")')
   if(invalid)props.errorMessage='请选择有效时间'
  }
 }else{
  const picked=parseDate('2026-09-19')
  if(variant==='selected'||readonly||variant==='bounded'||id==='range-calendar'&&variant==='default')add('defaultValue',range?{start:picked,end:picked.add({days:3})}:picked,range?'{start:parseDate("2026-09-19"),end:parseDate("2026-09-22")}':'parseDate("2026-09-19")')
  if(calendar)add('defaultFocusedValue',picked,'parseDate("2026-09-19")')
  if(variant==='bounded'){add('minValue',parseDate('2026-09-01'),'parseDate("2026-09-01")');add('maxValue',parseDate('2026-09-30'),'parseDate("2026-09-30")')}
  if(variant==='unavailable')add('isDateUnavailable',(date:{day:number})=>date.day===20,'(date) => date.day === 20')
  if(id==='date-picker'&&invalid)props.errorMessage='请选择有效日期'
 }
 result.expressions=expressions
 const names=[...new Set(Object.values(expressions).flatMap(s=>['parseDate','parseTime','parseZonedDateTime'].filter(name=>s.includes(name))))]
 if(names.length)result.imports=`import { ${names.join(', ')} } from '@internationalized/date'`
 return result
}
const attributes=(node:FieldExampleNode)=>Object.entries(node.props).map(([key,value])=>node.expressions?.[key]?`${key}={${node.expressions[key]}}`:value===true?key:`${key}={${JSON.stringify(value)}}`).join(' ')
const nodeCode=(node:FieldExampleNode):string=>`<${node.component}${Object.keys(node.props).length?' '+attributes(node):''}${node.children||node.text!==undefined?`>${node.text??node.children?.map(nodeCode).join('')??''}</${node.component}>`:' />'}`
export function fieldVariantSnippet(id:string,variant='default',disabled=false):FieldSnippet|undefined{
 const definition=fieldVariantDefinition(id,variant,disabled);if(!definition)return
 const component=[...new Set([definition.component,...(definition.children??[]).filter(n=>n.component.startsWith('DS')).map(n=>n.component)])].join(', ')
 if(definition.submit){const node={...definition,props:{...definition.props,onSubmit:undefined},expressions:{onSubmit:'() => setSubmitted(true)'}};return {component,state:'const [submitted, setSubmitted] = useState(false)',jsx:`<>${nodeCode(node)}{submitted && <p role="status">已提交结构化输入</p>}</>`}}
 if(definition.nativeField){const input=definition.children![0];return {component,jsx:`<DSField ${attributes(definition)}>{props => <input {...props} ${attributes(input)} />}</DSField>`}}
 if(definition.selectionOutput)return {component,state:`const [value, setValue] = useState<string[]>(${JSON.stringify(definition.props.value)})`,jsx:`<>${nodeCode({...definition,props:{...definition.props,onChange:undefined},expressions:{value:'value',onChange:'setValue'}})}<output aria-live="polite">{value.length?\`已选 \${value.length} 项\`:"尚未选择"}</output></>`}
 if(definition.colorOutput)return {component:component+', DSColorSwatch',state:`const [color, setColor] = useState(${JSON.stringify(definition.props.defaultValue)})`,jsx:`<>${nodeCode({...definition,props:{...definition.props,onChange:undefined},expressions:{onChange:'color => setColor(color.toString("hex"))'}})}<DSColorSwatch color={color} /><output>{color}</output></>`}
 if(definition.filesOutput)return {component,state:'const [files, setFiles] = useState("")',jsx:`<>${nodeCode({...definition,props:{...definition.props,onFiles:undefined},expressions:{onFiles:'files => setFiles(files.map(file => file.name).join("、"))'}})}${definition.hint?`<p>${definition.hint}</p>`:''}{files && <p role="status">已选择 {files}</p>}</>`}
 if(definition.formFeedback){const node={...definition,props:{...definition.props,success:undefined,onSubmit:undefined},expressions:{success:'result',onSubmit:'() => setResult("校验成功")'},children:definition.children!.map((child,index)=>index===0?{...child,props:{...child.props,onChange:undefined},expressions:{onChange:'() => setResult("")'}}:child)};return {component:component+(definition.loadingMessage?', DSLoading':''),state:'const [result, setResult] = useState("")',jsx:`<>${nodeCode(node)}${definition.loadingMessage?`<DSLoading label=${JSON.stringify(definition.loadingMessage)} />`:''}</>`}}
 if(definition.loadingMessage)return {component:component+', DSLoading',jsx:`<>${nodeCode(definition)}<DSLoading label=${JSON.stringify(definition.loadingMessage)} /></>`}
 return {component,jsx:nodeCode(definition),imports:definition.imports?definition.imports+'\n':undefined}
}

