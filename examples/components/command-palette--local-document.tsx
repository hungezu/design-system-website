import { useState } from "react"
import { ProjectTheme, DSCommandPalette, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [name,setName] = useState("资料核验规范")
  const [message,setMessage] = useState("")
  const [commandOpen,setCommandOpen] = useState(false)
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-12,12px)"}}><DSButton onClick={()=>setCommandOpen(true)}>查找资料命令</DSButton><div><strong>{name}</strong><p>使用命令更改本地资料标题或打开资料摘要。</p></div><DSCommandPalette open={commandOpen} onOpenChange={setCommandOpen} items={[{id:"rename",label:"使用标准资料标题",description:"将当前资料标题设为“项目资料规范”",keywords:["名称","重命名"]},{id:"summary",label:"查看资料摘要",description:"在当前演示显示资料概况"},{id:"publish",label:"发布正式版本",description:"当前演示无发布权限",disabled:true}]} onAction={id=>{if(id==="rename")setName("项目资料规范");setMessage(id==="rename"?"已更新资料标题":"已打开资料摘要：包含命名、校验与归档流程")}}/>{message&&<p role="status">{message}</p>}</div>
    </ProjectTheme>
  )
}
