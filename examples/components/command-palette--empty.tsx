import { useState } from "react"
import { ProjectTheme, DSCommandPalette } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [open,setOpen] = useState(false)
  const [selected,setSelected] = useState("")
  return (
    <ProjectTheme>
      <><button type="button" onClick={()=>setOpen(true)}>打开命令面板</button><DSCommandPalette open={open} onOpenChange={setOpen} items={[]} onAction={setSelected} /><output>{selected}</output></>
    </ProjectTheme>
  )
}
