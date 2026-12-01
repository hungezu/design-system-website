import { useState } from "react"
import {useMemo} from "react"
import { ProjectTheme, DSTable, DSButton, DSBadge, DSPagination } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [sort,setSort] = useState<{key:string;dir:"asc"|"desc"}|null>(null)
  const [selected,setSelected] = useState<string[]>([])
  const [page,setPage] = useState(1)
  const [message,setMessage] = useState("")
  const [statuses,setStatuses] = useState<Record<string,string>>({})
  const rows = useMemo(()=>[{"id":"1","name":"设计规范","type":"规范","owner":"设计团队","status":"使用中"},{"id":"2","name":"组件文档","type":"文档","owner":"前端团队","status":"使用中"},{"id":"3","name":"验收记录","type":"记录","owner":"质量团队","status":"待处理"}].map(row=>({...row,status:statuses[row.id]??row.status})),[statuses])
  const data = sort ? [...rows].sort((a,b)=>(sort.dir==="asc"?1:-1)*a.name.localeCompare(b.name,"zh-CN")) : rows
  const visibleIds = data.slice(page-1,page).map(row=>row.id)
  const update = (status:string) => {setStatuses(previous=>({...previous,...Object.fromEntries(selected.map(id=>[id,status]))}));setMessage("已更新 "+selected.length+" 项")}
  return (
    <ProjectTheme>
      <div style={{minWidth:0,width:"100%"}}>{selected.length>0&&<section role="region" aria-label="表格批量操作" style={{display:"flex",alignItems:"center",flexWrap:"wrap",gap:"var(--spacing-8,8px)",padding:"var(--spacing-8,8px)",marginBottom:"var(--spacing-16,16px)",background:"var(--surface-secondary)"}}><span role="status">已选择 {selected.length} 项{selected.some(id=>!visibleIds.includes(id))&&"（含其他页 "+selected.filter(id=>!visibleIds.includes(id)).length+" 项）"}</span><DSButton size="sm" variant="tertiary" disabled={false} onClick={()=>update("使用中")}>批量启用</DSButton><DSButton size="sm" variant="tertiary" disabled={false} onClick={()=>update("已停用")}>批量停用</DSButton><DSButton size="sm" variant="tertiary" disabled={false} onClick={()=>setSelected([])}>取消选择</DSButton></section>}<DSTable variant="primary" footer={<DSPagination total={rows.length} pageSize={1} pageSizeOptions={[1]} page={page} onPageChange={setPage}/>} columns={[...[{"key":"name","title":"资源名称","width":180},{"key":"type","title":"类型","width":90},{"key":"owner","title":"负责人","width":110}].map(column=>({...column,sortable:column.key==="name"&&false})),{key:"status",title:"状态",width:90,render:row=>row.status==="待处理"?<DSBadge tone="warning">{row.status}</DSBadge>:<span className="ds-table-status">{row.status}</span>},{key:"actions",title:"操作",width:140,ellipsis:false,render:row=><span className="ds-table-actions" onClick={event=>event.stopPropagation()}><DSButton variant="tertiary" size="sm" onClick={()=>setMessage("查看 "+row.name)}>查看</DSButton><DSButton variant="tertiary" size="sm" onClick={()=>setMessage("编辑 "+row.name)}>编辑</DSButton></span>}]} data={data} loading={false} emptyState="暂无资源" sort={sort} onSortChange={setSort} pagination={{page,pageSize:1,onPageChange:setPage}} rowKey={row=>row.id} density="default" selectable={true} selectedRowKeys={selected} onSelectionChange={setSelected}/><p className="ds-table-feedback" role="status" aria-live="polite">{message}</p></div>
    </ProjectTheme>
  )
}
