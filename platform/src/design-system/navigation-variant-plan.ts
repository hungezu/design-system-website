export type NavigationValue=unknown
export interface NavigationNode {kind:'node';tag:string;props:Record<string,NavigationValue>;children:NavigationValue[]}
export interface NavigationPlan {initial:Record<string,unknown>;initialTypes?:Record<string,string>;view:NavigationNode;notes?:string[]}
export const NAVIGATION_VARIANT_IDS=['tree-select','transfer','list-box','tree','navigation-tree','breadcrumb','disclosure','disclosure-group','accordion','link','toolbar','dialog','drawer','popover','tooltip','separator','divider','group','virtualizer','tabs','grid','space','stack','resizable-panel','menu','preview-trigger','page-container','dropdown','popconfirm','modal','alert-dialog'] as const
const n=(tag:string,props:Record<string,NavigationValue>={},...children:NavigationValue[]):NavigationNode=>({kind:'node',tag,props,children})
const state=(key:string)=>({kind:'state',key})
const action=(patch:Record<string,unknown>={},argumentKey?:string)=>({kind:'action',patch,argumentKey})
const when=(key:string,yes:NavigationValue,no:NavigationValue=null)=>({kind:'when',key,yes,no})
const not=(key:string)=>({kind:'not',key})
const resources=[{id:'design',label:'设计'},{id:'develop',label:'开发'},{id:'review',label:'审核',disabled:true}]
const navItems=[{id:'foundations',label:'基础规范',href:'#foundations',children:[{id:'color',label:'颜色',href:'#color'},{id:'typography',label:'字体',href:'#typography'}]},{id:'components',label:'组件',href:'#components',children:[{id:'inputs',label:'输入类',href:'#inputs'},{id:'collections',label:'集合类',href:'#collections'}]}]
type PlanNavItem={id:string;label:string;href?:string;disabled?:boolean;children?:PlanNavItem[]}
const disableNav=(items:PlanNavItem[]):PlanNavItem[]=>items.map(item=>({...item,disabled:true,children:item.children?disableNav(item.children):undefined}))
/** Local declarative task tree. Both React preview and public JSX generator consume this exact plan. */
export function navigationVariantPlan(id:string,variant='default',disabled=false):NavigationPlan|undefined{
 if(!(NAVIGATION_VARIANT_IDS as readonly string[]).includes(id))return
 const is=(value:string)=>variant===value,blocked=disabled||is('disabled')
 const initial:Record<string,unknown>={}
 const result=(view:NavigationNode,notes?:string[]):NavigationPlan=>({initial,view,notes})
 const status=n('p',{role:'status'},state('message'))
 if(id==='menu'&&variant!=='resource-actions'){
  initial.selected='overview'
  const labels:Record<string,string>={overview:'项目概览',components:'组件资源',templates:'页面模板',members:'成员管理',settings:'项目设置',audit:'审核记录'}
  const descriptions={overview:'查看项目资源与最近更新。',components:'统一查阅按钮、表单、表格等基础组件。',templates:'取用已组合的业务页面与完整流程。',members:'查看团队成员与项目访问范围。',settings:'管理项目的基本信息与主题配置。',audit:'查看发布前的设计检查记录。'}
  const item=(key:string,icon:string,extra:Record<string,unknown>={})=>({id:key,label:labels[key],icon:n('DSIcon',{name:icon,size:'sm',decorative:true}),...extra})
  const flat=[item('overview','home'),item('components','menu'),item('members','users'),item('settings','settings')]
  const horizontal=is('horizontal')||is('horizontal-filled'),hierarchical=['inline','accordion','collapsed','horizontal'].includes(variant)
  const items=is('action')?[{id:'copy',label:'复制链接'},{id:'export',label:'导出资源'},{id:'archive',label:'归档资源',disabled:true}]:hierarchical?[flat[0],{id:'resources',label:'资源管理',icon:n('DSIcon',{name:'menu',size:'sm',decorative:true}),children:[item('components','menu'),item('templates','file')]},{id:'project',label:'项目管理',icon:n('DSIcon',{name:'settings',size:'sm',decorative:true}),children:[item('members','users'),item('settings','settings'),item('audit','lock',{disabled:true})]}]:is('grouped')?flat.map((entry,index)=>({...entry,group:index<2?'工作空间':'项目管理'})):is('disabled-item')?[...flat,item('audit','lock',{disabled:true})]:flat
  const menu=n('DSMenu',{label:is('action')?'资源操作':'项目导航示例',mode:is('action')?'action':horizontal?'horizontal':'vertical',appearance:is('horizontal-filled')?'filled':undefined,items,value:state('selected'),onAction:action({},'selected'),disabled:blocked,defaultOpenKeys:is('inline')||is('accordion')?['resources']:[],accordion:is('accordion'),collapsible:is('collapsed'),defaultCollapsed:is('collapsed')})
  const lookup=(values:Record<string,string>,fallback:string)=>({kind:'lookup',key:'selected',values,fallback})
  return result(n('div',{style:{display:'grid',gridTemplateColumns:horizontal?'minmax(0,1fr)':'minmax(180px,240px) minmax(0,1fr)',gap:'var(--spacing-16)',minWidth:0}},menu,is('action')?n('p',{role:'status'},lookup({copy:'已触发复制链接示例',export:'已触发导出资源示例'},'')):n('section',{'aria-label':'导航内容','aria-live':'polite'},n('h3',{},lookup(labels,labels.overview)),n('p',{},lookup(descriptions,descriptions.overview)))))
 }
 if(id==='dropdown'){
  initial.message=''
  return result(n('div',{},n('DSDropdown',{label:'资料操作',items:[{id:'draft',label:'草稿'},{id:'published',label:'已发布',disabled:is('disabled-item')}],onAction:action({},'message')}),status),['DSDropdown has no public global disabled prop; disabled-item affects only published.'])
 }
 if(id==='popconfirm'){
  initial.message=''
  return result(n('div',{},n('DSPopconfirm',{label:is('danger')?'删除资源':'确认操作',tone:is('danger')?'danger':'default',description:is('danger')?'删除后无法恢复，是否继续？':'是否应用当前设置？',onConfirm:action({message:is('danger')?'资源已删除':'操作已确认'})}),status),['DSPopconfirm does not expose a public disabled prop; no fake prop is added.'])
 }
 if(id==='modal'||id==='alert-dialog'){
  initial.open=false;initial.message=''
  const danger=is('danger'),info=id==='modal'&&is('info'),title=danger?'确认删除资源':info?'版本说明':'确认提交'
  const footer=n('div',{style:{display:'flex',gap:'var(--spacing-8)',justifyContent:'flex-end'}},n('DSButton',{variant:'secondary',onClick:action({open:false})},'取消'),n('DSButton',{variant:'primary',semantic:danger?'danger':'default',onClick:action({open:false,message:danger?'资源已删除':info?'已关闭说明':'操作已确认'})},danger?'删除':info?'知道了':'确认'))
  return result(n('div',{},n('DSButton',{disabled:blocked,semantic:danger?'danger':'default',onClick:action({open:true})},danger?'删除资源':info?'查看说明':'确认操作'),n(id==='modal'?'DSModal':'DSAlertDialog',{open:state('open'),onOpenChange:action({},'open'),title,description:danger?'此操作不可撤销，请确认后继续。':info?'查看当前组件的使用范围与限制。':'提交后将应用当前设置。',footer},danger?n('div',{},n('DSIcon',{name:'warning',weight:'filled',size:'sm',decorative:true}),'删除后相关引用将无法继续使用。'):n('dl',{},n('dt',{},'适用范围'),n('dd',{},'当前示例'),n('dt',{},'操作结果'),n('dd',{},info?'仅关闭说明，不修改数据':'保存当前设置'))),status))
 }
 if(id==='page-container'&&!['narrow-form','wide-table'].includes(variant))return result(n('div',{style:{background:'var(--surface-subtle)',padding:'var(--spacing-8)'}},n('DSPageContainer',{style:is('compact')?{padding:12,maxWidth:520}:undefined},n('h4',{},is('compact')?'紧凑容器':'标准容器'),n('p',{},'内容区域。周围的中性底色用于辨认容器内边距；实际宽度受当前示例区域限制。'))))
 if(id==='preview-trigger'&&variant!=='resource-preview'){
  initial.message=''
  const preview=n('div',{},n('strong',{},'当前项目强调色'),n('div',{'aria-label':'当前主题色样',style:{background:'var(--brand-primary)',width:48,height:32,borderRadius:'var(--radius-control)'}}),...(is('interactive')?[n('DSButton',{size:'sm',variant:'secondary',disabled:blocked,onClick:action({message:'已查看当前主题色详情'})},'查看详情')]:[]),status)
  return result(n('DSPreviewTrigger',{label:'预览品牌色',preview,delay:is('slow')?800:undefined,closeDelay:120,isDisabled:blocked}))
 }
 if(id==='tree-select'){
  initial.selection=is('selected')?['policy']:[]
  return result(n('div',{style:{inlineSize:'100%',maxInlineSize:360}},n('DSTreeSelect',{label:'资源分类',items:is('empty')?[]:[{id:'data',label:'数据资源',children:[{id:'policy',label:'政策资料'},{id:'reports',label:'年度报告'},{id:'archived',label:'归档资料',disabled:true}]},{id:'apps',label:'业务应用'}],value:state('selection'),onChange:action({},'selection'),multiple:is('multiple'),disabled:blocked,invalid:is('invalid'),errorMessage:'请选择资源分类',defaultExpandedKeys:['data']})))
 }
 if(id==='transfer'){
  initial.selection=is('empty')?[]:['reports']
  return result(n('DSTransfer',{label:'选择资源',items:is('empty')?[]:[{id:'policy',label:'政策资料'},{id:'reports',label:'年度报告'},{id:'directory',label:'专家名录'},{id:'locked',label:'受限资料',disabled:true}],targetKeys:state('selection'),onChange:action({},'selection'),disabled:blocked,titles:['可选资源','已选资源']}))
 }
 if(id==='list-box')return result(n('DSListBox',{label:'资源',items:disabled?resources.map(item=>({...item,disabled:true})):resources,selectionMode:is('multiple')?'multiple':'single'}))
 if(id==='tree')return result(n('DSTree',{label:'资源树',selectionMode:is('multiple')?'multiple':'single',items:[{id:'a',label:'设计规范',children:[{id:'a1',label:'颜色'},{id:'a2',label:'字体'}]}]}),['DSTree has no public disabled prop; this plan preserves that API rather than faking disabled.'])
 if(id==='navigation-tree'){
  initial.route=is('deep')?'#tokens':is('current')?'#components':'#color'
  initial.navigated=false
  const items=is('deep')?[{id:'foundations',label:'基础规范',href:'#foundations',children:[{id:'visual',label:'视觉基础',href:'#visual',children:[{id:'tokens',label:'Token',href:'#tokens'}]}]},{id:'components',label:'组件',href:'#components'}]:navItems.map(item=>is('disabled')&&item.id==='components'?{...item,disabled:true}:item)
  return result(n('div',{},n('DSNavigationTree',{label:'规范导航',items:disabled?disableNav(items):items,selectedRoute:state('route'),onNavigate:disabled?undefined:action({navigated:true},'route')}),when('navigated',n('p',{role:'status'},state('route')))))
 }
 if(id==='breadcrumb')return result(n('DSBreadcrumb',{items:is('deep')?[{id:'a',label:'项目',href:'/projects'},{id:'b',label:'设计规范',href:'/assets'},{id:'c',label:'组件',href:'/components'},{id:'d',label:'当前示例'}]:[{id:'a',label:'组件',href:'/components'},{id:'b',label:'当前示例'}]}))
 if(id==='disclosure')return result(n('DSDisclosure',{title:'展开说明',disabled:blocked},'这是说明内容。'))
 if(id==='disclosure-group'||id==='accordion')return result(n(id==='accordion'?'DSAccordion':'DSDisclosureGroup',{allowsMultipleExpanded:is('multiple'),items:[{id:'a',title:'使用说明',content:'可使用键盘展开和收起。',disabled:blocked},{id:'b',title:'设计规则',content:'遵循项目变量绑定。',disabled:blocked}]}))
 if(id==='link')return result(n('DSLink',{href:is('external')?'https://react-spectrum.adobe.com/react-aria/':'/quick-start',target:is('external')?'_blank':undefined,isDisabled:blocked},is('external')?'快速开始（外部）':'快速开始'))
 if(id==='toolbar')return result(n('DSToolbar',{'aria-label':is('align')?'对齐':'格式'},...(is('align')?['左对齐','居中','右对齐']:['强调','下划线']).map(label=>n('DSToggleButton',{isDisabled:blocked},label))))
 if(id==='dialog'||id==='drawer'){
  initial.open=false;initial.name='示例资源';initial.type='design';initial.done=false;initial.message=''
  const form=is('form')||is('nested'),loading=is('loading'),busy=loading?not('done'):false
  const footer=n('div',{style:{display:'flex',gap:'var(--spacing-8)',justifyContent:'flex-end'}},n('DSButton',{variant:'secondary',disabled:busy,onClick:action({open:false})},'取消'),n('DSButton',{variant:'primary',disabled:busy,onClick:action({open:false,message:form?'资源已保存':'详情已关闭'})},form?'保存':'完成'))
  const normal=is('long')?n('div',{},...Array.from({length:20},(_,index)=>n('p',{},'资源说明 '+(index+1)+'：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。'))):is('protected')?n('p',{},'外部点击和 Escape 不关闭此浮层；可通过关闭图标或底部操作离开。'):form?n('div',{style:{display:'grid',gap:'var(--spacing-12)'}},n('DSInput',{label:'资源名称',value:state('name'),onChange:action({},'name')}),...(is('nested')?[n('DSSelect',{label:'资源类型',value:state('type'),onChange:action({},'type'),options:resources.map(item=>({value:item.id,label:item.label,disabled:item.disabled}))})]:[])):n('dl',{},n('dt',{},'资源名称'),n('dd',{},'示例资源'),n('dt',{},'资源类型'),n('dd',{},'组件规范'),n('dt',{},'更新时间'),n('dd',{},'今天'))
  const body=loading?when('done',normal,n('div',{},n('DSLoading',{label:'正在读取资源'}),n('DSButton',{variant:'secondary',onClick:action({done:true})},'结束加载演示'))):normal
  return result(n('div',{},n('DSButton',{disabled:blocked,onClick:action({open:true,done:false})},form?'编辑资源':'查看详情'),n(id==='dialog'?'DSDialog':'DSDrawer',{open:state('open'),onOpenChange:action({},'open'),title:form?'编辑资源':'资源详情',dismissible:!is('protected'),closeOnEscape:!is('protected'),loading:busy,description:form?'修改资源名称后保存。':'查看资源的基础信息。',footer},body),status))
 }
 if(id==='popover')return result(n('DSPopover',{label:'展开详情'},is('detailed')?'这里包含资源来源、更新时间和使用建议。':'这是详情内容。'))
 if(id==='tooltip'){
  const placements:Record<string,string>={top:'top',bottom:'bottom',left:'left',right:'right','top-start':'top start','top-end':'top end','bottom-start':'bottom start','bottom-end':'bottom end'},labels:Record<string,string>={top:'上方',bottom:'下方',left:'左侧',right:'右侧','top-start':'左上','top-end':'右上','bottom-start':'左下','bottom-end':'右下'}
  return result(n('DSTooltip',{label:(labels[variant]??'上方')+'提示内容',placement:placements[variant]??'top',offset:8,shouldFlip:false},'悬停或聚焦'))
 }
 if(id==='separator'||id==='divider'){const vertical=is('vertical');return result(n('div',{style:{display:'flex',flexDirection:vertical?'row':'column',alignItems:vertical?'stretch':undefined,gap:'var(--spacing-12)',minHeight:vertical?96:undefined}},n('span',{},vertical?'左侧内容':'上方内容'),n(id==='divider'?'DSDivider':'DSSeparator',{orientation:vertical?'vertical':'horizontal'}),n('span',{},vertical?'右侧内容':'下方内容')))}
 if(id==='group'){initial.message='';return result(n('div',{},n('DSGroup',{label:'资源操作',role:is('region')?'region':'group',isDisabled:blocked,isInvalid:is('error')},n('DSButton',{variant:'secondary',disabled:blocked,onClick:action({message:'已预览资源'})},'预览'),n('DSButton',{variant:'primary',disabled:blocked,onClick:action({message:'资源已保存'})},'保存')),status))}
 if(id==='virtualizer'){
  const items=is('empty')?[]:Array.from({length:is('large')?1000:120},(_,index)=>({id:'resource-'+(index+1),label:'资源 '+String(index+1).padStart(is('large')?4:3,'0'),description:index%3===0?'设计规范':index%3===1?'组件文档':'验收记录',disabled:blocked}))
  const renderItem=is('variable')?{kind:'render-item',view:n('span',{}, {kind:'argument',path:'label'},n('small',{}, {kind:'argument',path:'description'}))}:undefined
  return result(n('DSVirtualizer',{label:'大型资源列表',items,rowSize:40,estimatedRowSize:is('variable')?48:undefined,shouldObserveItemSize:is('variable'),height:200,selectionMode:'single',renderItem}))
 }
 if(id==='tabs'){
  const filled=is('filled')||is('vertical-filled')||is('full-width'),labels=is('overflow')?['基本信息','成员权限','主题配置','组件资源','页面模板','发布记录','审核记录','使用统计']:['基本信息','成员权限','通知设置']
  return result(n('DSTabs',{label:'项目设置示例',disabled:blocked,orientation:variant.startsWith('vertical')?'vertical':'horizontal',appearance:filled?'filled':'underline',fullWidth:is('full-width'),items:labels.map((label,index)=>({id:String(index),label,disabled:is('disabled-item')&&index===1,icon:is('with-icons')?n('DSIcon',{name:['settings','users','notification'][index],size:'sm',decorative:true}):undefined,badge:is('with-icons')&&index===1?8:undefined,content:n('section',{'aria-label':label},n('h3',{},label),n('p',{},index===0?'配置项目名称、说明与所属团队。':index===1?'查看团队成员与项目访问范围。':'查看与管理'+label+'。'))}))}))
 }
 if(id==='grid')return result(n('DSGrid',{columns:is('three')?3:2},...['设计','开发',...(is('three')?['测试']:[])].map(label=>n('DSCard',{},label))))
 if(id==='space'||id==='stack')return result(n(id==='space'?'DSSpace':'DSStack',{direction:id==='space'||is('horizontal')?'row':'column',gap:id==='space'?(is('loose')?'32px':'8px'):undefined,align:'flex-start'},n('DSBadge',{},'设计'),n('DSBadge',{},'开发')))
 if(id==='resizable-panel')return result(n('DSResizablePanel',{min:is('wide')?320:180,max:is('wide')?720:480},'调整宽度查看内容'))
}
