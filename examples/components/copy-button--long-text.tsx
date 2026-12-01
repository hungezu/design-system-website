import { ProjectTheme, DSCopyButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSCopyButton text="项目资料 / 已冻结版本 1.0.23\n保留中文、换行和原始文本。" label="复制安装命令" />
    </ProjectTheme>
  )
}
