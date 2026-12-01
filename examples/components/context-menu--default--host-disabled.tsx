import { useState } from "react"
import { ProjectTheme, DSContextMenu } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [message,setMessage] = useState("尚未执行操作")
  return (
    <ProjectTheme>
      <><DSContextMenu label="资源操作" items={[{"id":"copy","label":"复制资源"},{"id":"download","label":"下载资料"},{"id":"delete","label":"删除资源","disabled":true}]} onAction={setMessage} disabled><div>项目设计资料（右键或 Shift+F10）</div></DSContextMenu><p role="status">{message}</p></>
    </ProjectTheme>
  )
}
