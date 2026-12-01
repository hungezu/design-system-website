import { ProjectTheme, DSMention } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSMention label="提及对象" options={[{"id":"design","label":"设计团队"},{"id":"product","label":"产品团队"},{"id":"archive","label":"归档账号","disabled":true}]} defaultValue="@" placeholder="输入 @ 查找团队" loadError="候选加载失败" />
    </ProjectTheme>
  )
}
