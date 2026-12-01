import { useState } from "react"
import { ProjectTheme, DSPageHeader, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [review,setReview] = useState(false)
  return (
    <ProjectTheme>
      <DSPageHeader headingLevel={2} title="导航规范" meta={<><span>版本 1.2</span><span>{review?"待复核":"草稿"}</span></>} actions={<DSButton variant="secondary" onClick={()=>setReview(!review)}>{review?"撤销复核标记":"标记为待复核"}</DSButton>} />
    </ProjectTheme>
  )
}
