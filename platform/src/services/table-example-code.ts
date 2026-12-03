import type {TaskSnippet} from './task-component-code'
import {tableExampleCase,tableExampleColumns,tableExampleRows} from '../design-system/table-demo-data'
import {people,groupedPersonColumns} from '../data/assets/grouped-table-demo'
const json=JSON.stringify
export function tableExampleSnippet(variant:string,disabled=false,options:{density?:'compact'|'default'|'comfortable';selectable?:boolean}={}):TaskSnippet {
 const c=tableExampleCase(variant,options)
 if(c.grouped){
  const columns=c.fixed?groupedPersonColumns:groupedPersonColumns.map(column=>({...column,fixed:undefined}))
  return {component:'DSTable, DSPagination, DSInput, DSButton',state:`  const people = ${json(people)}
  const [query,setQuery] = useState("")
  const [page,setPage] = useState(1)
  const [pageSize,setPageSize] = useState(10)
  const [selected,setSelected] = useState<string[]>([])
  const [sort,setSort] = useState<{key:string;dir:"asc"|"desc"}|null>(null)
  const data = ${c.groupedState==='empty'?'[] as typeof people':'people.filter(row=>row.name.includes(query.trim()))'}
  const ordered = sort ? [...data].sort((a,b)=>(sort.dir==="asc"?1:-1)*(a.age-b.age)) : data
  const pageIds = new Set(ordered.slice((page-1)*pageSize,page*pageSize).map(row=>row.id))
`,jsx:`<section aria-label="多级表头示例" style={{display:"grid",gap:"var(--spacing-16,16px)",minWidth:0,width:"100%"}}><DSInput label="按姓名筛选" value={query} disabled={${c.groupedState==='loading'}} clearable onChange={value=>{setQuery(value);setPage(1);setSelected([])}}/>{selected.length>0&&<section role="region" aria-label="多级表头批量操作" style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:"var(--spacing-8,8px)"}}><span role="status">已选择 {selected.length} 项（含其他页 {selected.filter(id=>!pageIds.has(id)).length} 项）</span><DSButton size="sm" variant="tertiary" disabled={${c.groupedState==='loading'}} onClick={()=>setSelected([])}>取消选择</DSButton></section>}<DSTable aria-label="人员信息多级表头" columns={${json(columns)}} data={data} rowKey={row=>row.id} stickyHeader={${c.fixed}} selectable={${c.groupedSelectable}} selectedRowKeys={selected} onSelectionChange={setSelected} sort={sort} onSortChange={setSort} loading={${c.groupedState==='loading'}} emptyState={query?"没有匹配的人员，请调整姓名筛选。":"暂无人员信息。"} pagination={{page,pageSize,onPageChange:setPage}} footer={data.length>0&&<DSPagination total={data.length} page={page} pageSize={pageSize} pageSizeOptions={[5,10,20]} disabled={${c.groupedState==='loading'}} onPageChange={setPage} onPageSizeChange={size=>{setPageSize(size);setPage(1)}}/>}/></section>`}
 }
 return {component:'DSTable, DSButton, DSBadge'+(c.paged?', DSPagination':''),imports:'import {useMemo} from "react"\n',state:`  const [sort,setSort] = useState<{key:string;dir:"asc"|"desc"}|null>(null)
  const [selected,setSelected] = useState<string[]>([])
  ${c.paged?'const [page,setPage] = useState(1)':''}
  const [message,setMessage] = useState("")
  const [statuses${c.selectable?',setStatuses':''}] = useState<Record<string,string>>({})
  const rows = useMemo(()=>${json(tableExampleRows)}.map(row=>({...row,status:statuses[row.id]??row.status})),[statuses])
  const data = ${c.empty?'[] as typeof rows':'sort ? [...rows].sort((a,b)=>(sort.dir==="asc"?1:-1)*a.name.localeCompare(b.name,"zh-CN")) : rows'}
  ${c.selectable?'const visibleIds = '+(c.paged?'data.slice(page-1,page)':'data')+'.map(row=>row.id)':''}
  ${c.selectable?'const update = (status:string) => {setStatuses(previous=>({...previous,...Object.fromEntries(selected.map(id=>[id,status]))}));setMessage("已更新 "+selected.length+" 项")}':''}
`,jsx:`<div style={{minWidth:0,width:"100%"}}>${c.selectable?`{selected.length>0&&<section role="region" aria-label="表格批量操作" style={{display:"flex",alignItems:"center",flexWrap:"wrap",gap:"var(--spacing-8,8px)",padding:"var(--spacing-8,8px)",marginBottom:"var(--spacing-16,16px)",background:"var(--surface-secondary)"}}><span role="status">已选择 {selected.length} 项{selected.some(id=>!visibleIds.includes(id))&&"（含其他页 "+selected.filter(id=>!visibleIds.includes(id)).length+" 项）"}</span><DSButton size="sm" variant="tertiary" disabled={${disabled||c.loading}} onClick={()=>update("使用中")}>批量启用</DSButton><DSButton size="sm" variant="tertiary" disabled={${disabled||c.loading}} onClick={()=>update("已停用")}>批量停用</DSButton><DSButton size="sm" variant="tertiary" disabled={${c.loading}} onClick={()=>setSelected([])}>取消选择</DSButton></section>}`:''}<DSTable variant="${c.appearance}"${c.paged?' footer={<DSPagination total={rows.length} pageSize={1} pageSizeOptions={[1]} page={page} onPageChange={setPage}/>}':''} columns={[...${json(tableExampleColumns)}.map(column=>({...column,sortable:column.key==="name"&&${c.sortable}})),{key:"status",title:"状态",width:90,render:row=>row.status==="待处理"?<DSBadge tone="warning">{row.status}</DSBadge>:<span className="ds-table-status">{row.status}</span>},{key:"actions",title:"操作",width:140,ellipsis:false,render:row=><span className="ds-table-actions" onClick={event=>event.stopPropagation()}><DSButton variant="tertiary" size="sm" onClick={()=>setMessage("查看 "+row.name)}>查看</DSButton><DSButton variant="tertiary" size="sm" onClick={()=>setMessage("编辑 "+row.name)}>编辑</DSButton></span>}]} data={data} loading={${c.loading}} emptyState=${json(c.emptyMessage)} sort={sort} onSortChange={setSort}${c.paged?' pagination={{page,pageSize:1,onPageChange:setPage}}':''} rowKey={row=>row.id} density="${c.density}" selectable={${c.selectable}} selectedRowKeys={selected} onSelectionChange={setSelected}/><p className="ds-table-feedback" role="status" aria-live="polite">{message}</p></div>`}
}
