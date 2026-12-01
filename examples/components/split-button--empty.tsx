import { useState } from "react"
import { ProjectTheme, DSSplitButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [message,setMessage] = useState("尚未执行操作")
  return (
    <ProjectTheme>
      <><DSSplitButton label="保存资料" menuLabel="其他保存方式" items={[]} onPrimaryAction={()=>setMessage("已保存资料（本地演示）")} onAction={setMessage}/><p role="status">{message}</p></>
    </ProjectTheme>
  )
}
