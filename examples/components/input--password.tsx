import { useState } from "react"
import { ProjectTheme, DSInput, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [visible,setVisible] = useState(false)
  return (
    <ProjectTheme>
      <DSInput label="密码" name="demo-password" type={visible?"text":"password"} autoComplete="new-password" description="仅用于本地输入演示。" suffix={<DSButton type="button" size="sm" variant="tertiary" aria-label={visible?"隐藏密码":"显示密码"} aria-pressed={visible} onMouseDown={event=>event.preventDefault()} onClick={()=>setVisible(value=>!value)}>{visible?"隐藏":"显示"}</DSButton>} />
    </ProjectTheme>
  )
}
