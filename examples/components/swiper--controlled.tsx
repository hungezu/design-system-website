import { useState } from "react"
import { ProjectTheme, DSSwiper } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [slide,setSlide] = useState(1)
  return (
    <ProjectTheme>
      <DSSwiper label="复核流程" slides={[{"id":"outline","label":"页面结构"},{"id":"colors","label":"项目主题"},{"id":"review","label":"交付检查"}].map(item=>({...item,content:<strong>{item.label}</strong>}))} index={slide} onIndexChange={setSlide}/>
    </ProjectTheme>
  )
}
