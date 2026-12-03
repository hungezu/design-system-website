/** Internal documentation only; no public schema or new runnable combinations. */
export type RelationKind = 'declared' | 'optional' | 'follow-up' | 'state'
export interface TaskRelation { patternId: string; templateId: string; kind: RelationKind; reason: string; condition: string }
export const relationLabels: Record<RelationKind, string> = { declared: '已有声明', optional: '可选组合', 'follow-up': '后续任务', state: '状态参考' }
const relation = (pattern: string, template: string, kind: RelationKind, reason: string, condition: string): TaskRelation => ({ patternId: `pattern-${pattern}`, templateId: `template-${template}`, kind, reason, condition })
export const taskRelations: readonly TaskRelation[] = [
  relation('search-filter','tree','declared','在当前分类范围查询资源。','按显式categoryId映射聚合后代，保节点、条件及有效页。'),
  relation('table-management','tree','declared','节点内列表分页与稳定行。','同版表格footer及R2合同。'),
  relation('form-create-edit','tree','declared','本页仅编辑已有资源。','不创建或移动分类；失败保草稿。'),
  relation('detail-page','tree','declared','查看节点内对象。','无效对象不当空；返回来源节点。'),
  relation('search-filter', 'list', 'declared', '查询列表中的业务对象。', '有实际查询任务时使用；保留生效条件。'),
  relation('search-filter', 'detail', 'optional', '在关联资源区域查找对象。', '仅当关联区域确实有检索任务；没有关联列表时省略。'),
  relation('advanced-filter', 'list', 'optional', '处理低频、多条件查询，可从 advanced 布局起步。', '输入用于查询而非编辑对象；应用与取消必须明确。'),
  relation('table-management', 'list', 'declared', '比较和管理多条记录。', '有管理表格时执行该版本 TABLE_LAYOUT 合同。'),
  relation('table-management', 'detail', 'optional', '比较对象的关联记录。', '仅当 related 区域实际包含关联数据表。'),
  relation('bulk-actions', 'list', 'declared', '按任务处理多条记录。', '仅在有权限且存在批量任务时启用；只读不显示选择列。'),
  relation('bulk-actions', 'detail', 'optional', '对关联表执行合法批量操作。', '关联表和批量任务都成立；不表示已有 related × bulk 运行入口。'),
  relation('form-create-edit', 'form', 'declared', '创建或完整编辑业务对象。', '有输入或写入任务；需要对应编辑权限。'),
  relation('form-create-edit', 'list', 'follow-up', '新增或编辑后进入独立表单。', '是另一个任务入口，不要求把整页表单嵌进列表。'),
  relation('form-create-edit', 'detail', 'follow-up', '编辑当前对象。', '有编辑权限时进入表单，并保留对象和返回来源。'),
  relation('delete-confirmation', 'detail', 'declared', '确认删除当前对象及其影响。', '确有删除能力；确认本身不等于已删除。'),
  relation('delete-confirmation', 'list', 'optional', '处理危险行操作或批量删除。', '只有合法删除任务才展示，并说明对象或数量。'),
  relation('drawer-edit', 'list', 'optional', '少字段快速修改，保留来源行。', '复杂任务进入独立表单；不是新增列表 variant。'),
  relation('drawer-edit', 'detail', 'optional', '保留对象上下文进行局部修改。', '适合短编辑任务；不要持续加宽抽屉容纳完整表单。'),
  relation('drawer-edit', 'form', 'optional', '在抽屉中完成短表单。', '少量字段且需要保留来源上下文时使用；复杂编辑使用独立页。'),
  relation('empty-state', 'list', 'state', '区分首次空与筛选无结果。', '无权、未读取或错误不能伪装为空集。'),
  relation('empty-state', 'detail', 'state', '说明关联区域为空或对象失效的恢复。', '对象不存在不能写成首次暂无数据。'),
  relation('loading', 'list', 'state', '表达列表读取等待。', '只覆盖实际等待影响的区域；不虚构百分比。'),
  relation('loading', 'detail', 'state', '表达对象或关联数据等待。', '按实际请求范围选择等待方式。'),
  relation('loading', 'form', 'state', '表达字段读取或提交等待。', '提交等待不照搬表格骨架，防重复提交。'),
  relation('error', 'list', 'state', '保留查询工作并提供读取恢复。', '恢复动作必须可执行；结果未知不推断未写入。'),
  relation('error', 'detail', 'state', '区分对象和关联区域读取失败。', '按具体原因恢复，不把失效对象当空列表。'),
  relation('error', 'form', 'state', '表达校验或提交失败并保留输入。', '网络结果未确认时不声称未写入。'),
  relation('permission-denied', 'list', 'state', '区分列表无权、操作无权与只读。', '由真实权限决定路径，不新增申请 API。'),
  relation('permission-denied', 'detail', 'state', '说明对象或操作权限边界。', '关联不会授予组件或数据权限。'),
  relation('permission-denied', 'form', 'state', '说明写入权限或只读状态。', '不虚构审批、发送或提权能力。'),
  relation('detail-page', 'detail', 'declared', '理解单个对象并执行有上下文的操作。', '存在独立对象详情任务时使用。'),
  relation('detail-page', 'list', 'follow-up', '查看选中的业务对象。', '没有独立详情任务时不强加中转页。'),
]
export function relationsFor(kind: 'pattern' | 'template', id: string) {
  return taskRelations.filter(item => (kind === 'pattern' ? item.patternId : item.templateId) === id)
}
