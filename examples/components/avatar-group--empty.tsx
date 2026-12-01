import { ProjectTheme, DSAvatarGroup } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSAvatarGroup label={"项目成员"} members={[]} max={5}/>
    </ProjectTheme>
  )
}
