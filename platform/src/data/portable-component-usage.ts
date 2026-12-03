import { DISPLAY_USAGE, DISPLAY_SETUP } from './display-usage'
import { CONTROL_USAGE } from './control-usage'
import { libraryAddition } from './library-additions'

export interface PortableCall { exampleJsx: string; setup?: string }
export interface CapturedComponentUsage extends PortableCall { tokens: string[]; purpose: string; rule: string; motion: string }

const usage: Record<string, string> = {
  "slider": "<DSSlider label=\"预览缩放\" minValue={50} maxValue={150} defaultValue={100} />",
  "drop-zone": "<><DSDropZone label=\"添加附件\" onFiles={files => setFileNames(files.map(file=>file.name))} /><output>{fileNames.join(\"、\")}</output></>",
  "token-field": "<DSTokenField label=\"标签\" />",
  "button": "<><DSButton variant=\"primary\" onClick={()=>setSubmitted(true)}>提交</DSButton><output>{submitted && \"已提交\"}</output></>",
  "checkbox": "<DSCheckbox label=\"接收更新通知\" />",
  "radio": "<DSRadio label=\"资料范围\" options={[{value:\"draft\",label:\"草稿\"},{value:\"published\",label:\"已发布\"}]} />",
  "switch": "<DSSwitch label=\"接收版本提醒\" />",
  "form": "<DSForm onSubmit={event=>{event.preventDefault();setSubmitted(true)}}><label>项目名称<input name=\"project\" required /></label><button type=\"submit\">提交</button><output>{submitted && \"已提交\"}</output></DSForm>",
  "field": "<DSField label=\"项目名称\">{fieldProps=><input {...fieldProps} name=\"project\" />}</DSField>",
  "cascader": "<DSCascader label=\"资源分类\" options={[{value:\"team\",label:\"研发部\",children:[{value:\"design\",label:\"设计组\"}]}]} />",
  "pagination": "<DSPagination page={page} total={42} pageSize={size} onPageChange={setPage} onPageSizeChange={next=>{setSize(next);setPage(1)}} />",
  "tree": "<DSTree label=\"资源分类\" items={[{id:\"workspace\",label:\"工作区\",children:[{id:\"docs\",label:\"规范文档\"}]}]} />",
  "grid-list": "<DSGridList label=\"资源状态\" selectionMode=\"single\" items={[{id:\"draft\",label:\"草稿\"},{id:\"published\",label:\"已发布\"}]} />",
  "tabs": "<DSTabs label=\"项目资料\" items={[{id:\"records\",label:\"记录\",content:\"发布记录\"},{id:\"guide\",label:\"说明\",content:\"使用说明\"}]} />",
  "breadcrumb": "<DSBreadcrumb items={[{id:\"projects\",label:\"项目\",href:\"#projects\"},{id:\"details\",label:\"资料详情\"}]} />",
  "menu": "<><DSMenu label=\"资料操作\" items={[{id:\"draft\",label:\"草稿\"},{id:\"published\",label:\"已发布\"}]} onAction={key=>setMessage(String(key))} /><output>{message}</output></>",
  "dropdown": "<><DSDropdown label=\"资料操作\" items={[{id:\"draft\",label:\"草稿\"},{id:\"published\",label:\"已发布\"}]} onAction={setMessage} /><output>{message}</output></>",
  "steps": "<DSSteps items={[\"填写\",\"确认\",\"完成\"]} current={1} />",
  "navigation-tree": "<DSNavigationTree label=\"文档目录\" items={[{id:\"design\",label:\"设计规范\",children:[{id:\"fields\",label:\"表单字段\",href:\"#fields\"}]}]} />",
  "dialog": "<><button type=\"button\" onClick={()=>setOpen(true)}>查看说明</button><DSDialog title=\"项目说明\" open={open} onOpenChange={setOpen}><p>查看当前版本的变更记录。</p></DSDialog></>",
  "drawer": "<><button type=\"button\" onClick={()=>setOpen(true)}>打开资源详情</button><DSDrawer title=\"资源详情\" open={open} onOpenChange={setOpen}><p>查看项目资源的当前记录。</p></DSDrawer></>",
  "toast": "<><button type=\"button\" onClick={()=>setOpen(true)}>保存</button><DSToast message=\"已保存\" open={open} onOpenChange={setOpen} /></>",
  "tooltip": "<DSTooltip label=\"查看本版本的接入说明\">接入说明</DSTooltip>",
  "popover": "<DSPopover label=\"查看变更范围\">本次调整组件间距与文字层级。</DSPopover>",
  "popconfirm": "<><DSPopconfirm label=\"归档资料\" description=\"归档后从当前列表移除。\" onConfirm={()=>setMessage(\"资料已归档\")} /><output>{message}</output></>",
  "preview-trigger": "<DSPreviewTrigger label=\"预览说明\" preview={<p>本版本的资料摘要。</p>} />",
  "upload": "<><DSUpload label=\"上传资料\" onFiles={files=>setFileNames(files.map(file=>file.name))} /><output>{fileNames.join(\"、\")}</output></>",
  "image-preview": "<DSImagePreview alt=\"资料封面示意\" src=\"data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2072%2048%27%3E%3Crect%20width=%2772%27%20height=%2748%27%20fill=%27%23666%27/%3E%3C/svg%3E\" />",
  "group": "<DSGroup label=\"查询范围\"><label><input type=\"checkbox\" /> 包含草稿</label></DSGroup>",
  "virtualizer": "<DSVirtualizer label=\"资源目录\" items={[{id:\"draft\",label:\"草稿\"},{id:\"published\",label:\"已发布\"}]} />",
  "accordion": "<DSAccordion label=\"版本说明\" items={[{id:\"summary\",title:\"组件资料\",content:\"当前项目的版本说明。\"}]} />",
  "alert-dialog": "<><button type=\"button\" onClick={()=>setOpen(true)}>确认归档</button><DSAlertDialog title=\"归档资料？\" open={open} onOpenChange={setOpen}><button type=\"button\" onClick={()=>setOpen(false)}>返回资料</button></DSAlertDialog></>",
  "button-group": "<><DSButtonGroup label=\"预览页\"><button type=\"button\" onClick={()=>setPage(1)}>上页</button><button type=\"button\" onClick={()=>setPage(2)}>下页</button></DSButtonGroup><output>第 {page} 页</output></>",
  "close-button": "<>{open ? <><p>项目说明</p><DSCloseButton label=\"关闭说明\" onPress={()=>setOpen(false)} /></> : <button type=\"button\" onClick={()=>setOpen(true)}>重新打开说明</button>}</>",
  "disclosure": "<DSDisclosure title=\"版本说明\">当前资料使用项目发布版本。</DSDisclosure>",
  "disclosure-group": "<DSDisclosureGroup items={[{id:\"summary\",title:\"组件资料\",content:\"当前项目的版本说明。\"}]} />",
  "checkbox-group": "<DSCheckboxGroup label=\"包含的资料状态\" options={[{value:\"draft\",label:\"草稿\"},{value:\"published\",label:\"已发布\"}]} />",
  "input-group": "<DSInputGroup label=\"项目网址\"><span>https://</span><input aria-label=\"项目域名\" placeholder=\"example.org\" /></DSInputGroup>",
  "input-otp": "<DSInputOTP label=\"六位验证码\" length={6} />",
  "link": "<><DSLink href=\"#resource\">查看资源说明</DSLink><p id=\"resource\">资源说明</p></>",
  "list-box": "<DSListBox label=\"选择资料状态\" items={[{id:\"draft\",label:\"草稿\"},{id:\"published\",label:\"已发布\"}]} />",
  "modal": "<><button type=\"button\" onClick={()=>setOpen(true)}>查看提示</button><DSModal title=\"提示\" open={open} onOpenChange={setOpen}><p>请核对项目版本。</p></DSModal></>",
  "number-field": "<DSNumberField label=\"每页记录数\" minValue={1} maxValue={100} defaultValue={20} />",
  "search-field": "<DSSearchField label=\"搜索资料\" />",
  "tag-group": "<DSTagGroup label=\"资料状态\" items={[{id:\"draft\",label:\"草稿\"},{id:\"published\",label:\"已发布\"}]} />",
  "toggle-button": "<DSToggleButton>关注此项目</DSToggleButton>",
  "toggle-button-group": "<DSToggleButtonGroup aria-label=\"显示范围\">{[\"全部\",\"已发布\"].map((name,i)=><button type=\"button\" key={name} aria-pressed={range===i} onClick={()=>setRange(i)}>{name}</button>)}</DSToggleButtonGroup>",
  "toolbar": "<><DSToolbar aria-label=\"资料翻页\"><button type=\"button\" onClick={()=>setPage(1)}>上页</button><button type=\"button\" onClick={()=>setPage(2)}>下页</button></DSToolbar><output>第 {page} 页</output></>",
}
const setup: Record<string, string> = {
  'menubar': 'const [action,setAction] = React.useState("")',
  'split-button': 'const [action,setAction] = React.useState("")',
  'context-menu': 'const [action,setAction] = React.useState("")',
  'visually-hidden': 'const [action,setAction] = React.useState("")',
  'command-palette': 'const [open,setOpen] = React.useState(true)\nconst [selected,setSelected] = React.useState(\"\")',
  segmented: 'const [scope,setScope] = React.useState(\"all\")',
  "dialog": "const [open,setOpen] = React.useState(false)",
  "drawer": "const [open,setOpen] = React.useState(false)",
  "toast": "const [open,setOpen] = React.useState(false)",
  "alert-dialog": "const [open,setOpen] = React.useState(false)",
  "modal": "const [open,setOpen] = React.useState(false)",
  "close-button": "const [open,setOpen] = React.useState(true)",
  "drop-zone": "const [fileNames,setFileNames] = React.useState<string[]>([])",
  "upload": "const [fileNames,setFileNames] = React.useState<string[]>([])",
  "button": "const [submitted,setSubmitted] = React.useState(false)",
  "form": "const [submitted,setSubmitted] = React.useState(false)",
  "button-group": "const [page,setPage] = React.useState(1)",
  "toolbar": "const [page,setPage] = React.useState(1)",
  "menu": "const [message,setMessage] = React.useState(\"\")",
  "dropdown": "const [message,setMessage] = React.useState(\"\")",
  "popconfirm": "const [message,setMessage] = React.useState(\"\")",
  "pagination": "const [page,setPage] = React.useState(1)\n  const [size,setSize] = React.useState(10)",
  "toggle-button-group": "const [range,setRange] = React.useState(0)",
}

/** Each call requires only its approved public export, React and native elements. */
export function portableComponentUsage(id: string): PortableCall | undefined {
  const exampleJsx = CONTROL_USAGE[id] ?? libraryAddition(id)?.exampleJsx ?? DISPLAY_USAGE[id] ?? usage[id]
  if (!exampleJsx) return undefined
  const initialization = DISPLAY_SETUP[id] ?? setup[id]
  return {exampleJsx, ...(initialization ? {setup: initialization} : {})}
}
