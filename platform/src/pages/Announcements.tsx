import { Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { isStaticDemo } from '../services/environment'
import { quickStartDestination } from '../services/task-start'
import { useTaskScope } from '../services/use-task-scope'
import './ExperienceA1.css'

export function Announcements() {
  const { params, requestedProject, version, visibleProjectIds } = useTaskScope()
  const validSource = requestedProject && visibleProjectIds.includes(requestedProject) ? requestedProject : null
  const returnTo = quickStartDestination(validSource, version, 'start', requestedProject && !validSource ? 'project' : undefined, params.get('q'))
  return <div className="page a1-page" data-a1-page><header className="a1-page-head"><div><p className="a1-eyebrow">使用说明 / 环境与能力</p><h1 tabIndex={-1} data-a1-title>当前环境与能力说明</h1><p>当前环境：{isStaticDemo ? '静态演示 · 只读预览' : '完整工作区 · 本地服务'}。核对日期：2026-10-24。</p></div></header>
    <div className="a1-notice"><Info size={18} aria-hidden="true" /><p>环境能力和项目权限分别判断。未保存的浏览器编辑不等于同步成功，公开历史规范也不等于匹配组件包已就绪。</p></div>
    <section className="a1-doc-section"><h2>完整工作区 · 本地服务</h2><p>已保存项目配置、主题、工作区冻结版本、会话与项目授权由当前服务端管理。公共捆绑历史按其来源读取。</p><p>主题保存只更新草稿，冻结版本不可改写；冻结规范与匹配组件包分别核对。成员的实际权限以当前项目角色和服务器校验为准。</p></section>
    <section className="a1-doc-section"><h2>静态演示 · 只读预览</h2><p>可浏览公开规范、组件和页面样例；不在此保存项目主题、发布版本、生成包或管理真实成员。公开展示的历史规范不等于可生成其精确组件包。</p></section>
    <section className="a1-doc-section"><h2>仍需另行接通的能力</h2><p>远端云部署与云发布服务、正式审批、SSO、邮件投递、外部 AI 或 Figma 调用，不因本地服务存在就代表已经上线。</p><p>邀请和重置链接由管理员手动分享；生成或复制不等于邮件已发送。实际支持范围以当前部署与产品合同为准。</p></section>
    <div className="a1-actions a1-actions--inline"><Link className="primary-action" to={returnTo}>按项目权限查看快速开始</Link><Link className="secondary-action" to={params.get('q') ? `/components?q=${encodeURIComponent(params.get('q')!)}` : '/components'} state={{ a1ReturnTo: returnTo }}>查阅公共组件</Link><Link to="/">返回首页</Link></div>
  </div>
}
