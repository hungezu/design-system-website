import { ProjectTheme, DSPageContainer, DSTable } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{boxSizing:"border-box",inlineSize:"100%",minInlineSize:0,padding:"var(--spacing-16,16px)",background:"var(--surface-secondary)"}}><DSPageContainer style={{maxWidth:1120,padding:24,background:"var(--surface-primary)"}}><h3 style={{margin:"0 0 16px",fontSize:18,lineHeight:"26px",fontWeight:500}}>资料归档清单</h3><DSTable aria-label="资料归档清单" columns={[{"key":"name","title":"资料名称","width":260},{"key":"type","title":"类型","width":140},{"key":"owner","title":"负责人","width":140},{"key":"status","title":"状态","width":100}]} data={[{"id":"1","name":"资料核验规范","type":"设计规范","owner":"设计组","status":"已归档"},{"id":"2","name":"组件使用约定","type":"开发说明","owner":"开发组","status":"待核对"},{"id":"3","name":"项目交付清单","type":"交付资料","owner":"项目组","status":"已归档"}]} rowKey={row=>row.id}/></DSPageContainer></div>
    </ProjectTheme>
  )
}
