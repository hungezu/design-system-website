import { useState } from "react"
import { ProjectTheme, DSPromptInput } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
const example = {"id":"prompt-input","variant":"attachments","response":"已收到你的问题。\n\n这是本地组件演示的流式回复，不代表实际模型分析。\n\n- 可验证发送、停止和复制\n- 阅读历史消息时保持滚动位置\n- 使用当前项目的字体与颜色变量","messages":[{"id":"initial","role":"assistant","content":"","status":"streaming"}],"autoStream":false,"initialRunning":false,"attachments":true,"errorOnce":false,"initialError":"演示一次失败，重试可恢复。","failure":"模拟发送失败，输入已保留，可再次发送。","stopped":"模拟生成已停止。","submitted":"已提交本地示例：","emptyTitle":"开始一段对话","emptyBody":"选择建议或输入你的问题。","note":"本地交互示例，不会调用模型或上传文件。","interval":50,"chunk":8,"height":300}
const [value, setValue] = useState("")
const [files, setFiles] = useState<File[]>([])
const [running, setRunning] = useState(false)
const [failed, setFailed] = useState(false)
const [result, setResult] = useState("")
const submit = async (text:string) => {
 if (example.errorOnce && !failed) { setFailed(true); throw new Error(example.failure) }
 setResult(example.submitted + (text || "附件"))
}
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-12,12px)",minWidth:0,width:"100%"}}><DSPromptInput value={value} onChange={setValue} disabled={false} status={running?"streaming":"ready"} onStop={()=>{setRunning(false);setResult(example.stopped)}} onSubmit={submit} files={files} onFilesChange={setFiles} error={example.errorOnce&&!failed?example.initialError:undefined} footer="Enter 发送，Shift+Enter 换行"/>{result && <p role="status">{result}</p>}<p>{example.note}</p></div>
    </ProjectTheme>
  )
}
