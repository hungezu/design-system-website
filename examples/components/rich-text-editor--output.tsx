import { useState } from "react"
import { ProjectTheme, DSRichTextEditor, type RichTextDocument } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [document,setDocument] = useState<RichTextDocument>([{type:"paragraph",children:[{text:"核对本次"},{text:"组件状态",bold:true},{text:"与交付范围。"}]}])
  return (
    <ProjectTheme>
      <><DSRichTextEditor label="复核说明" value={document} onChange={setDocument} description="选中文字后加粗或斜体；粘贴保留文字。输出为结构化文档，HTML 不作为输入。" /><h3>只读预览</h3><DSRichTextEditor label="已编辑内容" readOnly value={document} /><pre>{JSON.stringify(document,null,2)}</pre></>
    </ProjectTheme>
  )
}
