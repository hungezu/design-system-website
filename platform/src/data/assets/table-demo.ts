export interface TableDemoRow {
  id: string
  name: string
  category: string
  owner: string
  updatedAt: string
  status: '正常' | '待审核' | '已停用'
}

export const tableDemoRows: TableDemoRow[] = [
  {id:'DEMO-01',name:'交互参考',category:'数据资源',owner:'设计组',updatedAt:'2026-01-05',status:'正常'},
  {id:'DEMO-02',name:'组件清单',category:'业务应用',owner:'开发组',updatedAt:'2026-01-04',status:'待审核'},
  {id:'DEMO-03',name:'布局示例',category:'配置项',owner:'设计组',updatedAt:'2026-01-03',status:'正常'},
  {id:'DEMO-04',name:'旧版指引',category:'配置项',owner:'文档组',updatedAt:'2026-01-02',status:'已停用'},
  {id:'DEMO-05',name:'只读预览',category:'权限',owner:'开发组',updatedAt:'2026-01-01',status:'正常'},
]
