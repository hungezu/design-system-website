import { ProjectTheme, DSMention } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSMention label="提及对象" options={[]} defaultValue="@" placeholder="输入 @ 查找团队" />
    </ProjectTheme>
  )
}
