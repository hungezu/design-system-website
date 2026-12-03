# 合成系统流程

页面入口：`src/pages/SystemExamples.tsx`，建议中央路由 `/templates/system-examples`。

`index.ts` 导出四个无需 props 的 React 组件：

- `ResultScenes`：403/404返回可访问目录、500重试、必填申请→提交成功→重新填写。
- `IdentityScenes`：合成身份成功/失败、接受邀请、生成恢复说明、选择工作空间。
- `SettingsScenes`：偏好与权限矩阵的本页草稿/保存快照/取消。
- `EmptyWorkspaceScene`：空态→创建/取消或载入样例→返回空态。

这些文件是可复用的场景源，复用已有 Button、Forms、TextField、TaskPresentation、Table 的公开接口；`SystemScenes.css` 提供场景布局。复制时保留 `shared.tsx` 的结果焦点处理及同目录样式，按实际项目安装的同版组件包调整导入入口。没有自行额外定义组件配色或修改公共组件大小。

`SystemExamples` 会同时挂载四族并用 `hidden` 切换，切换分类不丢本页草稿。刷新/离开页面后状态重置。没有请求接口、localStorage、邀请令牌、实际认证、邮件发送或权限变更。身份示例采用只读 `.example` 合成邮箱，不采集密码。**这里只验收模板状态和交互，不能据此宣称真实认证/权限服务已实现。**

`SystemScenes.test.tsx` 覆盖主要操作。两宽真实浏览器脚本在 `artifacts/platform-feedback-20261126/operations/system-browser.mjs`，临时随机回环宿主会在结束后关闭。
