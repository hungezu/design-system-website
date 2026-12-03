import {useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {DSPagination,DSTable} from '../runtime'
import {PreviewScope} from '../design-system/theme/PreviewScope'

const rows=[
 {id:'text-primary',name:'文字层级',type:'基础规范'},
 {id:'brand-primary',name:'品牌操作',type:'基础规范'},
 {id:'border-default',name:'边界与分组',type:'基础规范'},
 {id:'spacing-24',name:'页面间距',type:'基础规范'},
 {id:'surface-primary',name:'内容表面',type:'基础规范'},
 {id:'font-body',name:'正文排版',type:'基础规范'},
]
export function FoundationApplicationExample({vars}:{vars:CSSProperties}){
 const location=useLocation(),[page,setPage]=useState(1),root=useRef<HTMLDivElement>(null)
 const [sizes,setSizes]=useState({outside:'—',header:'—',row:'—',line:'—'})
 useLayoutEffect(()=>{
  const element=root.current;if(!element)return
  const measure=()=>{
   const header=element.querySelector<HTMLElement>('.ds-table__head .ds-table__cell,thead th'),row=element.querySelector<HTMLElement>('.ds-table__body .ds-table__row,tbody tr'),cell=row?.querySelector<HTMLElement>('.ds-table__cell,td')
   const headerStyle=header?getComputedStyle(header):undefined,label=header?.querySelector<HTMLElement>('.ds-table__sort-label'),line=cell?getComputedStyle(cell).lineHeight:undefined
   const box=header?.getBoundingClientRect(),text=label?.getBoundingClientRect()
   const top=box&&text&&headerStyle?text.top-box.top-Number.parseFloat(headerStyle.borderBlockStartWidth):NaN,bottom=box&&text&&headerStyle?box.bottom-text.bottom-Number.parseFloat(headerStyle.borderBlockEndWidth):NaN
   const next={outside:getComputedStyle(element).paddingInlineStart,header:Number.isFinite(top)&&Number.isFinite(bottom)&&top>=0&&bottom>=0?`上${Number(top.toFixed(1))}px / 下${Number(bottom.toFixed(1))}px`:'—',row:row?Math.round(row.getBoundingClientRect().height)+'px':'—',line:line==='normal'?'自动':line??'—'}
   setSizes(old=>JSON.stringify(old)===JSON.stringify(next)?old:next)
  }
  measure();const observer=new ResizeObserver(measure);observer.observe(element);return()=>observer.disconnect()
 },[vars,page])
 return <section id="foundation-application" className="foundation-application">
  <div className="resource-section-title"><h2>使用示例</h2></div>
  <div className="foundation-application-layout">
   <dl className="foundation-application-key">
    <div><dt>品牌操作</dt><dd>查阅链接</dd></div><div><dt>当前页</dt><dd>第 {page} 页</dd></div><div><dt>禁用</dt><dd>{page===1?'首页与上一页':'下一页与末页'}</dd></div>
    <div><dt>页面边距</dt><dd>{sizes.outside}</dd></div><div><dt>表头文字上下留白</dt><dd>{sizes.header}</dd></div><div><dt>表格行高</dt><dd>{sizes.row}</dd></div><div><dt>文字行高</dt><dd>{sizes.line}</dd></div>
   </dl>
   <div className="foundation-application-preview"><PreviewScope vars={vars}><div ref={root} className="foundation-application-page">
    <h3>资源示例</h3>
    <DSTable aria-label="设计基础使用示例" rowKey={row=>row.id} data={rows.slice((page-1)*3,page*3)} columns={[
     {key:'name',title:'资料名称'},{key:'type',title:'分类',width:110},
     {key:'actions',title:'操作',width:72,render:row=><Link className="foundation-application-link" to={{pathname:location.pathname,search:location.search,hash:'#token-'+row.id}}>查阅</Link>},
    ]} footer={<DSPagination total={rows.length} page={page} pageSize={3} pageSizeOptions={[3]} onPageChange={setPage}/>}/>
   </div></PreviewScope></div>
  </div>
 </section>
}
