export const WORKFLOW_SUGGESTIONS = [{ id: 'review', title: '检查页面设计', description: '从层级、间距与状态开始。' }, { id: 'summary', title: '总结这份文档', description: '提取重点、风险与下一步。' }]
export const answer = '已完成本地演示检查：先核对任务标题与主要操作，再验证键盘、错误恢复及同版资料来源。'
export const WORKFLOW_INITIAL_MESSAGES = [
  {id:0,role:'user',content:'请检查资源列表的筛选与分页。',status:'ready'},
  {id:1,role:'assistant',content:'可以按这个顺序核验：\n\n1. 提交筛选后再更新结果。\n2. 返回列表时恢复查询和页码。\n3. 对照同版资料检查权限与状态。',status:'ready'},
] as const
