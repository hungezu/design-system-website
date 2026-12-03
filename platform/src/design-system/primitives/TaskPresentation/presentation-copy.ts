import type { ResultStatus } from './index'
export const resultCopy = {
  success: ['资料已归档', '本次归档包含 3 份规范文档。'],
  error: ['部分资料未归档', '一份文档缺少负责人，可以查看该条记录。'],
  warning: ['有一份资料待补充', '文档已保存，发布前还需填写变更说明。'],
  info: ['已撤回校对申请', '当前版本仍保留为草稿。'],
  pending: ['正在等待校对', '申请已提交，校对完成后可以归档。'],
} satisfies Record<ResultStatus, [string, string]>
