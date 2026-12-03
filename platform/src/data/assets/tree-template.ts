import type {PageTemplateAsset} from '../../types/design-system'
import seed from '../tree-resource-seed.json'
interface SeedNode {id:string;label:string;children?:SeedNode[]}
const parents=(nodes:readonly SeedNode[],parentId:string|null=null):Array<{id:string;label:string;parentId:string|null}>=>nodes.flatMap(node=>[{id:node.id,label:node.label,parentId},...parents(node.children??[],node.id)])
const data={nodes:parents(seed.nodes),resources:seed.resources}
export const treeTaskRules=[
 '必须：稳定nodeId/资源id与真实分类映射。选中和展开独立；本任务单选且disallowEmptySelection，不因方向键聚焦自动切业务分类。无效节点明确报失效，不当全部。',
 '布局合同：业务净宽B≥760时树240+间隔24+主区minmax(0,1fr)；不足时分类面板由用户展开，同一受控树不重建。编辑复用字段列布局所有权：max560且受主区净宽限制、字段包装100%、label间8/字段间24/帮助错误4，动作同字段右轴；数值为本任务可调桌面基线，不覆盖DS外观。表格宽内容局部滚动，分页留在同一表格footer。',
 '运行演示/basic：两层分类与14条资源，根14/资料5/政策2/研究3/应用4/配置5/待整理0；切分类清节点内查询并回第一页，详情/编辑返回保原节点、展开、已生效查询、页及R2触发。',
 '模拟操作：仅本地内存。query(nodeId,keyword,page,5)聚合当前有效节点后代叶资源，名称trim包含匹配且英文大小写不敏感，createdAt降序/id升序；超界页收敛。read(nodeId,id)返回记录副本或record-missing，不按index定位。',
 '保存责任：save(nodeId,id,expectedBase,patch)仅写name/type/owner/description；先核存在、权限与所改字段基准，再校验和写入。name必填≤60，type仅数据资源/业务应用/配置项，owner≤30，description≤120；这些是任务参数。冲突不覆盖，明确重新读取基准保留草稿后由用户核对。分类/id/createdAt本批只读。',
 '失败与迟到：常规请求300ms；read-fail-next下一个query/read于300ms确定失败并消费一次；save-fail-next在300ms写入前确定失败，保草稿可重试。late中policy1000ms/research100ms，宿主用会话序号丢弃晚响应，不称后端协议。树失败只显示树恢复，不伪空集。readonly可读不能保存，denied拒读且不展示缓存受限内容。',
 '失效条件：invalidate-policy移除政策节点，两资源不可达且不自动迁移，资料变3/根12；旧policy query/read/save报node-missing。invalidate-record仅移除res-006，根13/应用3，已打开草稿保存报record-missing。两失效情形互斥，失效后先显式重置再换情形；重置恢复节点/14条种子。',
 '工作保护：dirty切节点、取消、重置先确认，取消保树选中/URL/输入/当前状态。保存中锁重复提交及上下文切换；失败保输入。返回焦点按稳定ID原触发→原位置下一/前一→稳定标题，不按数组index套草稿。外部离开沿原未保存保护。刷新重置；没有服务器保存、未知结果核对、移动分类、创建删除、拖树或附件。',
 '公开受控用法（同版包和实际项目准入先核）：\n\n```tsx\nimport {DSTree} from "@local/design-system"\n<DSTree label="资源分类" items={nodes} selectionMode="single"\n  disallowEmptySelection selectedKeys={new Set([nodeId])}\n  expandedKeys={expandedKeys} onExpandedChange={setExpandedKeys}\n  onSelectionChange={requestSelectionAfterDirtyGuard}/>\n```\nselectedKeys/defaultSelectedKeys/expandedKeys/defaultExpandedKeys/onExpandedChange/disallowEmptySelection均从安装RAC Tree对应属性派生；不传时旧用法不变，不自动批准任意项目。方向键按原树模型聚焦/展开，Enter或Space选择，不能清成无选择后还冒充旧节点数据。',
 '完整合成数据（父节点记录显式给parentId；资源只映射叶节点）：\n\n```json\n'+JSON.stringify(data,null,2)+'\n```',
]
export const treeTemplate:PageTemplateAsset={
 id:'template-tree',name:'树形主从管理',type:'template',description:'选择资源分类，执行节点内查询分页，查看或编辑资源并保上下文返回。',semantic:'用于层级分类资源管理；分类树选择数据范围，页面主导航仍由网站壳负责。',platforms:['web'],status:'review',schemaVersion:'page-template/1',templateVersion:'1.0.0',intent:'保持分类上下文完成浏览、查询与资源编辑闭环。',patternIds:['pattern-search-filter','pattern-table-management','pattern-form-create-edit','pattern-detail-page'],requiredComponents:['tree','input','select','button','table','pagination','form','dialog','alert','loading','empty','textarea'],slots:[{id:'categories',label:'资源分类',required:true,accepts:['tree']},{id:'content',label:'当前分类内容',required:true,accepts:['table','form','descriptions','feedback']}],dataContract:[{id:'nodeId',type:'string',required:true,description:'稳定分类ID；不存在时明确显示失效。'},{id:'records',type:'TreeResource[]',required:true,description:'同版规则中公开14条稳定ID与categoryId映射，宿主聚合后代。'}],actions:[{id:'query',label:'节点内查询',intent:'primary',handler:'本地query'},{id:'edit',label:'编辑资源',intent:'secondary',handler:'本地read→save'},{id:'return',label:'返回节点列表',intent:'navigation',handler:'恢复捕获上下文与R2'}],necessaryStates:['树读取失败','节点加载/空/无结果','读取失败/重试','只读/无权','编辑dirty/校验/提交/失败','迟到响应丢弃','节点/对象失效','冲突与显式核对'],responsiveRules:['B≥760树240+24+主区；不足由用户展开分类面板，主区占净宽。'],accessibility:['使用公开DSTree原生键盘模型。','只选择一个有效分类，展开和选择独立。','业务读取不从树夺焦点，关闭/返回按R2。'],rules:treeTaskRules,tokens:['surface-primary','text-primary','border-default','spacing-16'],variants:[],states:[],projectOverrides:[],tags:['树形主从','分栏','分类','第4类页面起点'],example:'TemplateExample templateId="template-tree" variant="basic"',
}
