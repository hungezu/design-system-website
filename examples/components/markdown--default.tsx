import { ProjectTheme, DSMarkdown } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSMarkdown streaming={false} content={"## 设计检查建议\n\n先确认 **信息层级**，再核对间距和状态。\n\n- 保留统一的组件语义\n- 检查键盘操作与错误恢复\n\n使用 `spacing-16` 组织相关内容。\n\n```tsx\n<DSButton variant=\"primary\">保存</DSButton>\n```"}></DSMarkdown>
    </ProjectTheme>
  )
}
