export const DATA_COMPOSITION_VARIANTS: Record<string, {id:string;label:string}[]> = {
  'tag-group':[{id:'filter-results',label:'筛选条件与结果'}],
  'file-list':[{id:'upload-tasks',label:'上传任务与重试'}],
  upload:[{id:'queue',label:'文件队列'}], 'drop-zone':[{id:'queue',label:'类型校验与文件队列'}],
  'grid-list':[{id:'members',label:'成员列表'},{id:'resources',label:'资源列表'}],
  descriptions:[{id:'compact',label:'紧凑无分隔'},{id:'vertical',label:'竖向资料'}],
  'scroll-shadow':[{id:'scroll-area',label:'可键盘滚动的记录区'}], meter:[{id:'gauge',label:'容量仪表'}],
  progress:[{id:'import-task',label:'导入任务'}], 'progress-bar':[{id:'import-task',label:'导入任务'}],
  empty:[{id:'first-use',label:'首次使用'},{id:'no-results',label:'筛选无结果'}], swiper:[{id:'media',label:'媒体与内容'}],
  alert:[{id:'banner',label:'页面通知条'}],
  notification:[{id:'with-action',label:'带后续操作'}],
}
