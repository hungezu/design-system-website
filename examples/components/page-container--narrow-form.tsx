import { useState } from "react"
import { ProjectTheme, DSPageContainer, DSInput, DSSelect, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [name,setName] = useState("资料核验规范")
  const [owner,setOwner] = useState("design")
  const [message,setMessage] = useState("")
  return (
    <ProjectTheme>
      <div style={{boxSizing:"border-box",inlineSize:"100%",minInlineSize:0,padding:"var(--spacing-16,16px)",background:"var(--surface-secondary)"}}><DSPageContainer style={{maxWidth:576,padding:24,background:"var(--surface-primary)"}}><form style={{display:"grid",gap:"var(--spacing-16,16px)",minInlineSize:0}} onSubmit={event=>{event.preventDefault();setMessage(`已保存${name}，负责人：${owner==="design"?"设计组":"开发组"}（本地演示）`)}}><h3 style={{margin:0,fontSize:18,lineHeight:"26px",fontWeight:500}}>编辑资料</h3><DSInput label="资料名称" value={name} onChange={setName}/><DSSelect label="负责人" value={owner} onChange={setOwner} options={[{value:"design",label:"设计组"},{value:"develop",label:"开发组"}]}/><div style={{display:"flex",flexWrap:"wrap",gap:"var(--spacing-8,8px)"}}><DSButton type="submit" variant="primary">保存资料</DSButton><DSButton onClick={()=>{setName("资料核验规范");setOwner("design");setMessage("已取消本次编辑")}}>取消</DSButton></div>{message&&<p role="status">{message}</p>}</form></DSPageContainer></div>
    </ProjectTheme>
  )
}
