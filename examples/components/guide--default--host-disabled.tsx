import {useId} from "react"
import { ProjectTheme, DSGuide } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const id = useId()
  return (
    <ProjectTheme>
      <><p id={id+"-scope"}>项目范围</p><p id={id+"-assets"}>当前资料</p><DSGuide steps={[{"id":"scope","title":"确认范围","content":"先确认项目和版本。"}].map(step=>({...step,targetId:id+"-"+step.id}))}/></>
    </ProjectTheme>
  )
}
