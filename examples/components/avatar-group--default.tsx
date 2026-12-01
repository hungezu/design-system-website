import { ProjectTheme, DSAvatarGroup } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSAvatarGroup label={"项目成员"} members={[{"id":"林夏","name":"林夏"},{"id":"沈宇","name":"沈宇"},{"id":"周岚","name":"周岚"},{"id":"刘青","name":"刘青"},{"id":"陈露","name":"陈露"}]} max={5}/>
    </ProjectTheme>
  )
}
