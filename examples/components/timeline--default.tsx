import { ProjectTheme, DSTimeline } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTimeline label={"项目进度"} items={[{"id":"draft","title":"创建草稿","date":"11 月 20 日","dateTime":"2026-11-20","description":"产品团队提交首版方案。"},{"id":"review","title":"设计复核","current":true,"date":"11 月 25 日","dateTime":"2026-11-25","description":"核对组件状态和主题。"}]}/>
    </ProjectTheme>
  )
}
