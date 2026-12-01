import { useState } from "react"
import { ProjectTheme, DSColorWheel, DSColorSwatch } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
const [color, setColor] = useState("hsl(216, 100%, 54%)")
  return (
    <ProjectTheme>
      <><DSColorWheel label={"色相"} defaultValue={"hsl(216, 100%, 54%)"} size={168} trackWidth={22} isDisabled={false} onChange={color => setColor(color.toString("hex"))} /><DSColorSwatch color={color} /><output>{color}</output></>
    </ProjectTheme>
  )
}
