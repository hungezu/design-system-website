import { useState } from "react"
import { ProjectTheme, DSGroup, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"message":""})
  return (
    <ProjectTheme>
      <div>{<DSGroup label={"资源操作"} role={"region"} isDisabled={false} isInvalid={false}>{<DSButton variant={"secondary"} disabled={false} onClick={() => setModel(current => ({...current,"message":"已预览资源"}))}>{"预览"}</DSButton>}{<DSButton variant={"primary"} disabled={false} onClick={() => setModel(current => ({...current,"message":"资源已保存"}))}>{"保存"}</DSButton>}</DSGroup>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}
