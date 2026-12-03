import type {PageTemplateAsset} from '../../types/design-system'
export const calendarTemplate:PageTemplateAsset={
 id:'template-calendar',name:'日历排期',type:'template',platforms:['web'],status:'review',schemaVersion:'page-template/1',templateVersion:'1.0.0',
 intent:'按月或周查看时间安排并创建、编辑和调整日程。',description:'月周排期与现有表单弹层；改期和时长调整共用受控事件，失败恢复原安排。',semantic:'时间布局与排期交互，不是日期选择器或资源时间线。',patternIds:[],
 requiredComponents:['alert','button','checkbox','drawer','input','select','loading','date-picker','time-picker'],
 slots:[{id:'toolbar',label:'日期导航与月周切换',required:true,accepts:['button','select']},{id:'calendar',label:'时间与日程布局',required:true,accepts:['calendar-engine']},{id:'editor',label:'日程填写与改期',required:true,accepts:['drawer','input','button']}],
 dataContract:[{id:'appointments',type:'ScheduleAppointment[]',required:true,description:'稳定ID、标题、含明确时区语义的开始/结束时间，结束时间晚于开始时间。'}],
 actions:[{id:'create',label:'新建日程',intent:'primary',handler:'空白时间或按钮打开表单'},{id:'reschedule',label:'调整安排',intent:'secondary',handler:'引擎拖动或表单更新同一时间字段，失败revert'}],
 necessaryStates:['空日历','加载中','只读','权限不足','保存中','保存失败'],responsiveRules:['工具栏可换行，月周布局由成熟引擎计算；狭窄容器不得撑宽外层页面。'],
 accessibility:['现有DS表单提供与拖动改期、resize等价的键盘路径。','工具栏、事件选择和编辑保留可见焦点；失败保留输入并恢复原事件。'],
 rules:['使用锁定同代API的FullCalendar standard MIT能力，外围DS控件；不使用Premium资源时间线。','时区必须与实际日期计算一致，不能仅更换显示标签；明确浏览器local、UTC或具备对应插件的命名时区。','事件拖动/resize失败调用引擎revert；表单失败保留输入，禁止重复提交。','本场景局部加载引擎和局部主题，不将重依赖或专用样式扩散给全部场景。','先不含循环规则编辑、后端任务服务或资源调度。'],
 tokens:[],variants:[],states:[],projectOverrides:[],tags:['日历','排期','时间'],example:'站内场景 template-calendar',
}

