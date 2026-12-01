import { useState } from "react"
import { ProjectTheme, DSCopyButton, type CopyButtonStatus } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [status,setStatus] = useState<CopyButtonStatus>("idle")
  return (
    <ProjectTheme>
      <DSCopyButton text="npm install @design-workspace/example" label="复制安装命令" status={status} onStatusChange={setStatus} />
    </ProjectTheme>
  )
}
