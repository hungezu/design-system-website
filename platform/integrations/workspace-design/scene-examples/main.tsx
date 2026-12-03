import { useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { ProjectTheme, PROJECT_RELEASE, RUNTIME_BUILD_ID } from '@matched-project'
import '@matched-project-css'
import plans from '@scene-plans'
import appearance from '@appearance'
import capturedLayouts from '@captured-layouts'
import './sample.css'
import './sample-composition.css'

type Plan = (typeof plans)[number]
const anchor = (id: string) => '#' + id.replace(/^template-/, '')

function Scene({plan}:{plan:Plan}) { const Layout=capturedLayouts[plan.scene.id];if(!Layout)throw Error('Captured layout missing');const selected=plan as Plan&{resolvedPageLayout?:unknown;scene:{structure?:string}};return <Layout themeVariables={plan.tokens} resolvedPageLayout={selected.resolvedPageLayout} layoutOverrides={{structure:selected.scene.structure,...(plan.scene.id==='template-list'?{}:{pagePadding:plan.resolvedShell.frameGap})}}/> }

function selectedPlan(): Plan {
  return plans.find((plan: Plan) => anchor(plan.scene.id) === location.hash) ?? plans[0]
}

function App() {
  const [plan, select] = useState(selectedPlan)
  window.onhashchange = () => select(selectedPlan())
  const { source, scene, tokens } = plan
  if (source.project.id !== PROJECT_RELEASE.projectId || source.version !== PROJECT_RELEASE.releaseVersion ||
      source.runtimeBuildId !== RUNTIME_BUILD_ID || source.releaseChecksum !== PROJECT_RELEASE.snapshotChecksum) {
    throw new Error('Scene and installed project package identities differ')
  }
  const { shell } = appearance
  const style = {
    ...tokens,
    '--sample-frame-bg': shell.frameBackground,
    '--sample-frame-border': shell.frameBorder,
    '--sample-frame-border-width': `${shell.frameBorderWidth}px`,
    '--sample-frame-radius': `${shell.frameRadius}px`,
    '--sample-frame-padding': `${shell.framePadding}px`,
    '--sample-workspace-radius': `${shell.workspaceRadius}px`,
    '--sample-header-height': `${plan.resolvedShell.headerHeight}px`,
    '--sample-sidebar-width': `${plan.resolvedShell.sidebarWidth}px`,
    '--sample-gutter': `${plan.resolvedShell.frameGap}px`,
    '--sample-top-gap': `${shell.topGap}px`,
  } as CSSProperties
  return <ProjectTheme>
    <div className="sample" style={style}>
      <header className="sample-header">
        <strong>八类纯合成场景生成核对</strong>
        <span>{source.project.name} · v{source.version} · DESIGN.md {appearance.designVersion} · 本地模拟数据</span>
      </header>
      <div className="sample-body">
        <nav aria-label="生成场景">
          {plans.map((item: Plan) => <a key={item.scene.id} href={anchor(item.scene.id)}
            aria-current={item.scene.id === scene.id ? 'page' : undefined}>{item.scene.name}</a>)}
        </nav>
        <div className="sample-frame">
          <div className="sample-page-bar">
            <h1 className="sample-page-heading"><span>场景样例 / </span>{scene.name}</h1>
            <details key={scene.id} className="sample-audit">
              <summary>本场景生成依据</summary>
              <dl>
                <dt>视觉来源</dt><dd>{appearance.source.title} DESIGN.md {appearance.designVersion}</dd>
                <dt>视觉规范校验值</dt><dd><code>{appearance.source.sha256}</code></dd>
                <dt>业务来源</dt><dd>{source.project.name} · 冻结版 {source.version}</dd>
                <dt>布局 / 演示起点</dt><dd>{scene.variant} / {scene.state}</dd>
                <dt>MCP 资料校验值</dt><dd><code>{source.checksum}</code></dd>
                <dt>运行时</dt><dd><code>{RUNTIME_BUILD_ID}</code></dd>
                <dt>参考稿修订</dt><dd>{plan.projectReference?.revision}</dd>
                <dt>解析后外框</dt><dd>{JSON.stringify(plan.resolvedShell)}</dd>
                <dt>样本批准组件</dt><dd>{plan.approvedImports.join('、')}</dd>
              </dl>
            </details>
          </div>
          <main className="sample-business-host" key={source.checksum} data-project={source.project.id} data-version={source.version} data-scene={scene.id}
            data-layout={scene.variant} data-state={scene.state} data-checksum={source.checksum} data-runtime={RUNTIME_BUILD_ID}>
            <Scene plan={plan} />
          </main>
        </div>
      </div>
    </div>
  </ProjectTheme>
}

createRoot(document.getElementById('root')!).render(<App />)
