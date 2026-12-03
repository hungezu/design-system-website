import { dashboardTemplate } from '../data/assets/dashboard-template'
import type {PatternAsset,PageTemplateAsset} from '../types/design-system'
import { recoveryRulesMarkdown, SCENARIO_RULE_CLASSES, scenarioRecoveryRules } from './scenario-recovery-rules'
export { SCENARIO_RULE_CLASSES } from './scenario-recovery-rules'
const layoutRule=(s:string)=>/^(布局合同：|运行演示\/|演示未覆盖：|布局参考：)/.test(s)
const structure=(t:PageTemplateAsset)=>`\n##### 页面结构与动作合同（本版捕获）\n\n槽位按信息职责组合，不强制统一卡片外框；仅采用任务需要的动作，处理器由宿主实现。\n\n${(t.slots??[]).map(s=>`- ${s.label} (${s.id})：${s.required?'必需':'按需'}；可用能力 ${s.accepts.join('、')}`).join('\n')}\n\n${(t.actions??[]).map(a=>`- 动作 ${a.label} (${a.id})：${a.intent}；宿主处理器 ${a.handler}${a.permission?`；权限 ${a.permission}`:''}`).join('\n')}\n\n布局适用条件读取本版布局规则和所选项目映射；不从当前目录回填历史版本。\n\n`
const h=(s:string)=>s.replace(/[\r\n]+/g,' ').replace(/#/g,'')
/** Human-readable prose only; no new snapshot fields or rule identifiers. */
export function scenarioContentMarkdown(patterns:readonly PatternAsset[],templates:readonly PageTemplateAsset[],version:string,includeRecoveryRules=true){
 return `## 场景流程、实现责任与研究来源\n\n来源版本：${h(version)}。下列步骤及状态是实现规则清单，不是当前演示全部可执行的预设；业务接口、权限、数据与恢复由宿主提供。研究参考不证明本站或外站后端已实测通过。\n\n`+patterns.map(p=>`### ${h(p.name)} · ${p.id}\n\n${p.description}\n\n#### 主流程、取消与结果恢复\n\n${p.steps.map((s,i)=>`${i+1}. **${h(s.title)}**：${s.description}`).join('\n')}\n\n#### 实现此场景应考虑的状态\n\n${p.necessaryStates.map(s=>'- '+s).join('\n')}\n\n#### 适用规则与可调整范围\n\n${p.rules.map(s=>'- '+s).join('\n')}\n\n#### 宿主责任、说明与来源\n\n${p.notes.map(s=>'- '+s.replace(/https:\/\/[^\s；]+/g,url=>`[官方参考](${url})`)).join('\n')}\n`).join('\n')+'\n### 公开页面结构起点\n\n'+templates.filter(t=>t.id!==dashboardTemplate.id || t.templateVersion===dashboardTemplate.templateVersion).map(t=>`#### ${h(t.name)} · ${t.id}\n\n${t.description}\n\n${structure(t)}${t.patternIds.length?`关联既有模式：${t.patternIds.join('、')}。\n\n`:''}${t.rules.filter(r=>!layoutRule(r)).map(r=>'- '+r).join('\n')}\n\n必要状态（文档，不新增预设）：${t.necessaryStates.join('、')}。\n${t.rules.some(layoutRule)?'\n##### 布局与覆盖（本版捕获）\n\n'+t.rules.filter(layoutRule).map(r=>'- '+r).join('\n')+'\n':''}`).join('\n')
 + (includeRecoveryRules ? templates.filter(t=>t.id!==dashboardTemplate.id || t.templateVersion===dashboardTemplate.templateVersion).map(({id}) => {
   const rules = scenarioRecoveryRules(id)
   return rules ? `\n${SCENARIO_RULE_CLASSES} · ${id}\n\n${recoveryRulesMarkdown(rules)}\n` : ''
 }).join('\n') : '')
}
