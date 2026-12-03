import type {PageTemplateAsset} from '../../types/design-system'
export const kanbanTemplate:PageTemplateAsset={
 id:'template-kanban',name:'流程看板',type:'template',platforms:['web'],status:'review',schemaVersion:'page-template/1',templateVersion:'1.0.0',
 intent:'按阶段观察任务，迁移阶段并调整顺序。',description:'阶段列、任务卡与详情抽屉；支持跨列移动、列内排序及键盘等价操作。',semantic:'流程状态列，不是统计图表仪表盘。',patternIds:[],
 requiredComponents:['alert','button','drawer','empty','select','input'],
 slots:[{id:'filters',label:'任务搜索',required:false,accepts:['input','button']},{id:'columns',label:'阶段与任务',required:true,accepts:['collection']},{id:'detail',label:'任务详情与移动',required:true,accepts:['drawer','select','button']}],
 dataContract:[{id:'tasks',type:'KanbanTask[]',required:true,description:'稳定ID、标题、负责人、说明与阶段；数组顺序为列内顺序，阶段字典和可迁移关系由宿主提供。'}],
 actions:[{id:'move',label:'移动到阶段',intent:'primary',handler:'受控迁移，失败恢复原阶段和顺序'},{id:'detail',label:'查看详情',intent:'navigation',handler:'打开当前任务详情并保留返回焦点'}],
 necessaryStates:['空列','空看板','搜索无结果','只读','权限不足','移动中','迁移失败'],responsiveRules:['仅列区横向滚动，列宽保持可读下限；列头可见，列内纵向滚动。'],
 accessibility:['React Aria负责拖放键盘模式和位置播报，Esc取消不改变数据。','详情提供移动到阶段及上移/下移按钮，无需拖动完成等价任务。','失败恢复原列、原顺序和焦点。'],
 rules:['优先成熟React Aria集合拖放，不自行实现拖放碰撞引擎。','迁移前验证权限与可迁移关系；操作中锁重复移动。确定失败回滚原始快照；原型内模拟保存不等于服务端持久化。','允许阶段名、字段、关系和列宽按项目配置，不取消键盘等价操作及失败恢复。','先无泳道、列编辑器、自动化或后台工作流引擎。'],
 tokens:[],variants:[],states:[],projectOverrides:[],tags:['流程','阶段','协作'],example:'站内场景 template-kanban',
}
