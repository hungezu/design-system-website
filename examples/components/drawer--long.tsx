import { useState } from "react"
import { ProjectTheme, DSButton, DSDrawer } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"open":false,"name":"示例资源","type":"design","done":false,"message":""})
  return (
    <ProjectTheme>
      <div>{<DSButton disabled={false} onClick={() => setModel(current => ({...current,"open":true,"done":false}))}>{"查看详情"}</DSButton>}{<DSDrawer open={model.open} onOpenChange={(value) => setModel(current => ({...current,"open":value}))} title={"资源详情"} dismissible={true} closeOnEscape={true} loading={false} description={"查看资源的基础信息。"} footer={<div style={{"display":"flex","gap":"var(--spacing-8)","justifyContent":"flex-end"}}>{<DSButton variant={"secondary"} disabled={false} onClick={() => setModel(current => ({...current,"open":false}))}>{"取消"}</DSButton>}{<DSButton variant={"primary"} disabled={false} onClick={() => setModel(current => ({...current,"open":false,"message":"详情已关闭"}))}>{"完成"}</DSButton>}</div>}>{<div>{<p>{"资源说明 1：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 2：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 3：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 4：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 5：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 6：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 7：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 8：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 9：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 10：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 11：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 12：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 13：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 14：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 15：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 16：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 17：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 18：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 19：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}{<p>{"资源说明 20：此内容用于验证对话框或抽屉在长文案下独立滚动，页头与操作按钮始终可达。"}</p>}</div>}</DSDrawer>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}
