import { useState } from "react"
import { ProjectTheme, DSResult, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [expanded,setExpanded] = useState(false)
  return (
    <ProjectTheme>
      <><DSResult status="success" title="面向多语言项目的组件文案、交互状态与无障碍检查资料已归档" description="本次归档包含简体中文和英文文案、键盘交互说明及项目主题变量映射。后续成员可以在版本记录中逐条查看。" actions={<DSButton variant="secondary" aria-expanded={expanded} aria-controls="archive-record" onClick={()=>setExpanded(!expanded)}>{expanded?"收起记录":"查看归档记录"}</DSButton>} /><p id="archive-record" hidden={!expanded}>已归档：表单规范、导航规范、主题映射。</p></>
    </ProjectTheme>
  )
}
