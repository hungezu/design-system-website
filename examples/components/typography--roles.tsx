import { ProjectTheme, DSTypography, DSLink } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-12,12px)",inlineSize:"min(100%,528px)",minInlineSize:0}}><DSTypography as="h3">资料核验报告</DSTypography><DSTypography>本次已核验 128 份资料，3 份等待补充说明。</DSTypography><DSTypography tone="secondary">更新于 2026-11-26 · 内容运营组</DSTypography><DSLink href="https://www.radix-ui.com/themes/docs/components/text" target="_blank" rel="noopener noreferrer">排版使用参考</DSLink><DSTypography ellipsis title="跨部门年度资源核验与归档：请确认资料所属项目及版本，保留完整说明、负责人和处理入口，便于后续成员追踪来源。">跨部门年度资源核验与归档：请确认资料所属项目及版本，保留完整说明、负责人和处理入口，便于后续成员追踪来源。</DSTypography><details><summary>查看完整原文</summary><DSTypography>跨部门年度资源核验与归档：请确认资料所属项目及版本，保留完整说明、负责人和处理入口，便于后续成员追踪来源。</DSTypography></details><DSTypography copyText="resource-policy-2026-annual-review">resource-policy-2026-annual-review</DSTypography></div>
    </ProjectTheme>
  )
}
