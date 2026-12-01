import { useState } from "react"
import { ProjectTheme, DSSplitButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [message,setMessage] = useState("尚未执行操作")
  return (
    <ProjectTheme>
      <><DSSplitButton label="保存资料" menuLabel="其他保存方式" items={[{"id":"draft","label":"保存草稿"},{"id":"duplicate","label":"保存副本"},{"id":"submit","label":"提交审核","disabled":true}]} onPrimaryAction={()=>setMessage("已保存资料（本地演示）")} onAction={setMessage} variant="secondary"/><p role="status">{message}</p></>
    </ProjectTheme>
  )
}
