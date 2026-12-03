import { TABLE_LAYOUT_RULES } from '../patterns/table-layout'
import type { PatternAsset } from '../../types/design-system'
const content:PatternAsset[]=[
  {
    "id": "pattern-search-filter",
    "name": "搜索与筛选",
    "description": "使用关键词和高价值条件逐步缩小复杂数据范围。",
    "components": [
      "Input",
      "Select",
      "Tag",
      "Button"
    ],
    "steps": [
      {
        "title": "编辑查询条件",
        "description": "有查看权限且结果范围明确时，输入关键词/选择条件，显示编辑值。"
      },
      {
        "title": "提交生效条件",
        "description": "按当前任务约定提交查询，记录生效条件，回第一页；有选择集合时沿R02处理，不能拿新条件操作旧选择。"
      },
      {
        "title": "读取并展示结果",
        "description": "显示结果数、页码与生效条件；正常/无结果/读取失败分别反馈。"
      },
      {
        "title": "清除或重试",
        "description": "无结果允许清除；失败保条件显式重试，取消编辑不偷偷应用。"
      }
    ],
    "necessaryStates": [
      "初读",
      "编辑条件",
      "生效中",
      "正常",
      "首次空",
      "无结果",
      "读取失败/重试"
    ],
    "usage": [
      "数据列表",
      "资源库"
    ],
    "notes": [
      "数据检索与权限由宿主；仅本地演示不证明服务端筛选。返回保条件/页/触发R2。",
      "返回合同R2：稳定来源ID触发器 → 原位置下一/前一可用操作 → 稳定标题。成功消息可访问宣布，不强夺焦点；页码超界仅收敛最后有效页，不清查询。",
      "以下必要状态是实现规则清单，不是新增演示预设；未提供真实宿主能力时明确缺口，不虚构后端API。",
      "研究参考 S2：https://www.patternfly.org/patterns/filters/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。"
    ],
    "rules": [
      "必须：真实结果/范围/键盘",
      "条件：查询执行R03及表格R02",
      "可调整：高频字段、显式查询或合法即时模式，任务中选定后保持一致。"
    ],
    "tokens": [
      "control-height-md",
      "spacing-16"
    ],
    "tags": [
      "查询",
      "列表"
    ],
    "type": "pattern",
    "semantic": "通过多个组件组合完成搜索与筛选任务。",
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable"
  },
  {
    "id": "pattern-advanced-filter",
    "name": "高级筛选",
    "description": "将低频组合条件收纳到可恢复的筛选面板。",
    "components": [
      "Drawer",
      "Select",
      "DatePicker",
      "Tag"
    ],
    "steps": [
      {
        "title": "打开待应用面板",
        "description": "有低频多条件需求时打开面板，复制生效条件为待应用值。"
      },
      {
        "title": "编辑并校验条件",
        "description": "编辑/校验条件，列表仍对应旧生效值。"
      },
      {
        "title": "取消或应用",
        "description": "取消关闭丢本次待应用变更并回触发器；应用通过后提交一次查询，展示当前生效条件。"
      },
      {
        "title": "处理失败与失效",
        "description": "查询失败保条件与错误；过期选项明确失效，可修正，不静默删除条件。"
      }
    ],
    "necessaryStates": [
      "未应用",
      "编辑中",
      "校验错",
      "取消",
      "应用中",
      "已应用",
      "条件失效",
      "查询错"
    ],
    "usage": [
      "复杂查询",
      "报表"
    ],
    "notes": [
      "宿主提供选项/校验/查询；关闭语义沿已有guard与R2，不把表单dirty原样等同筛选。",
      "返回合同R2：稳定来源ID触发器 → 原位置下一/前一可用操作 → 稳定标题。成功消息可访问宣布，不强夺焦点；页码超界仅收敛最后有效页，不清查询。",
      "以下必要状态是实现规则清单，不是新增演示预设；未提供真实宿主能力时明确缺口，不虚构后端API。",
      "研究参考 S2：https://www.patternfly.org/patterns/filters/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。"
    ],
    "rules": [
      "必须：条件与结果一致",
      "条件：使用高级筛选执行R04",
      "可调整：哪些字段常驻/折叠，不强制日期字段或固定个数。"
    ],
    "tokens": [
      "surface-card",
      "shadow-overlay"
    ],
    "tags": [
      "查询",
      "复杂条件"
    ],
    "type": "pattern",
    "semantic": "通过多个组件组合完成高级筛选任务。",
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable"
  },
  {
    "id": "pattern-table-management",
    "name": "表格管理",
    "description": "组合筛选、操作栏、表格、状态和分页完成数据管理。",
    "components": [
      "Input",
      "Select",
      "Table",
      "Pagination"
    ],
    "steps": [
      {
        "title": "读取对象范围",
        "description": "读列表并说明对象范围。"
      },
      {
        "title": "浏览排序与分页",
        "description": "浏览/排序/分页，稳定ID绑定行；页码和总数以同一次有效结果为准。"
      },
      {
        "title": "执行对象操作",
        "description": "行操作只处理该对象，选择区只在有批量任务且有权限时显示。"
      },
      {
        "title": "刷新与恢复来源",
        "description": "刷新后保合法条件/页，超界收敛；宽表局部滚动，不移动分页或丢行身份。"
      }
    ],
    "necessaryStates": [
      "初读",
      "正常",
      "排序/翻页中",
      "空/无结果",
      "读取失败",
      "只读",
      "选择"
    ],
    "usage": [
      "管理列表",
      "审批列表"
    ],
    "notes": [
      "宿主负责数据页/排序/总数与回调；fixed/align不等于分组表头，保持已修差异。R2恢复。",
      "返回合同R2：稳定来源ID触发器 → 原位置下一/前一可用操作 → 稳定标题。成功消息可访问宣布，不强夺焦点；页码超界仅收敛最后有效页，不清查询。",
      "以下必要状态是实现规则清单，不是新增演示预设；未提供真实宿主能力时明确缺口，不虚构后端API。",
      "研究参考 S1：https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines；本站场景为本地合同推导，不是外站原话或本站功能通过证明。",
      "研究参考 S3：https://www.patternfly.org/patterns/bulk-selection/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。"
    ],
    "rules": [
      "必须：数据/动作不串对象",
      "条件：直接复用TABLE_LAYOUT_RULES，不复制另一版分页/选择/固定列规则",
      "可调整：列内容与排序等宿主配置。"
    ],
    "tokens": [
      "surface-card",
      "border-default",
      "spacing-16"
    ],
    "tags": [
      "表格",
      "管理"
    ],
    "type": "pattern",
    "semantic": "通过多个组件组合完成表格管理任务。",
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable"
  },
  {
    "id": "pattern-bulk-actions",
    "name": "批量操作",
    "description": "选择多行后显示临时操作条并反馈影响范围。",
    "components": [
      "Table",
      "Checkbox",
      "Button",
      "Dialog"
    ],
    "steps": [
      {
        "title": "明确选择范围",
        "description": "有权限且实际存在批量任务才选择；明确本页、跨页数量和全部结果。"
      },
      {
        "title": "确认适用操作",
        "description": "显示适用操作，确认对象/数量/后果；取消确认不执行，保原选择。"
      },
      {
        "title": "锁定提交范围",
        "description": "提交中锁定重复执行与影响范围。"
      },
      {
        "title": "核对逐项结果",
        "description": "反馈成功/失败逐项结果；成功从选择移出，仅保失败项，修正后只重试失败项。"
      }
    ],
    "necessaryStates": [
      "未选",
      "本页部分/全选",
      "跨页选",
      "确认",
      "处理中",
      "取消",
      "全部成功",
      "部分失败/重试",
      "权限变化"
    ],
    "usage": [
      "批量启停",
      "批量分配"
    ],
    "notes": [
      "非执行锁定阶段可取消选择；处理中不得通过改选择变更已提交范围。宿主提供批量结果/逐项原因；不支持跨页全部时不画假入口。R2回批量发起点或合理后继。",
      "返回合同R2：稳定来源ID触发器 → 原位置下一/前一可用操作 → 稳定标题。成功消息可访问宣布，不强夺焦点；页码超界仅收敛最后有效页，不清查询。",
      "以下必要状态是实现规则清单，不是新增演示预设；未提供真实宿主能力时明确缺口，不虚构后端API。",
      "研究参考 S3：https://www.patternfly.org/patterns/bulk-selection/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。"
    ],
    "rules": [
      "必须：真实范围与结果",
      "条件： R02、危险任务另R06",
      "可调整：操作类型依任务，不能为演示强塞删除。"
    ],
    "tokens": [
      "surface-secondary",
      "status-warning"
    ],
    "tags": [
      "表格",
      "操作"
    ],
    "type": "pattern",
    "semantic": "通过多个组件组合完成批量操作任务。",
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable"
  },
  {
    "id": "pattern-form-create-edit",
    "name": "创建 / 编辑表单",
    "description": "按任务语义分组字段，并保护未保存内容。",
    "components": [
      "Input",
      "Select",
      "DatePicker",
      "Button"
    ],
    "steps": [
      {
        "title": "读取创建或编辑初值",
        "description": "创建取空初值，编辑凭稳定ID读取对象；明确权限与目标身份。"
      },
      {
        "title": "输入并定位错误",
        "description": "按业务分组输入，说明必填/格式；就地校验，可定位错误。"
      },
      {
        "title": "提交并保护输入",
        "description": "提交中防重；确定失败保输入，未知结果按真实可用核对能力处理。"
      },
      {
        "title": "返回或取消",
        "description": "成功按任务返回；取消或离开dirty按原保护，不能自动提交。"
      }
    ],
    "necessaryStates": [
      "创建初始",
      "编辑读取",
      "读取失败/对象失效",
      "dirty",
      "invalid",
      "提交中",
      "确定失败",
      "未知结果边界",
      "成功",
      "只读/无权"
    ],
    "usage": [
      "对象创建",
      "配置编辑"
    ],
    "notes": [
      "按任务复杂度选择独立页，字段数不作为门禁。查询后创建编辑验证任务：名称/类型必填，名称≤60、负责人≤30、短说明≤120；类型为数据资源/业务应用/配置项。稳定ID和createdAt由mock宿主生成，创建时间降序、稳定ID兜底。14条合成数据、每页5条，仅本任务参数，不推广全站。宿主负责读写/业务校验/权限。R2与可访问成功消息。",
      "返回合同R2：稳定来源ID触发器 → 原位置下一/前一可用操作 → 稳定标题。成功消息可访问宣布，不强夺焦点；页码超界仅收敛最后有效页，不清查询。",
      "以下必要状态是实现规则清单，不是新增演示预设；未提供真实宿主能力时明确缺口，不虚构后端API。",
      "研究参考 S4：https://www.patternfly.org/components/forms/form/design-guidelines/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。",
      "研究参考 S5：https://ant.design/docs/spec/data-entry/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。"
    ],
    "rules": [
      "必须：身份/输入/结果",
      "条件： R05/R09，采用Drawer再R07",
      "可调整：分组/顺序/承载。"
    ],
    "tokens": [
      "control-height-md",
      "spacing-16"
    ],
    "tags": [
      "表单"
    ],
    "type": "pattern",
    "semantic": "通过多个组件组合完成创建 / 编辑表单任务。",
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable"
  },
  {
    "id": "pattern-delete-confirmation",
    "name": "删除确认",
    "description": "从触发、风险确认、处理中到结果反馈的完整危险操作流程。",
    "components": [
      "Table",
      "Dialog",
      "Button",
      "Toast"
    ],
    "steps": [
      {
        "title": "识别删除目标",
        "description": "有删除权限且目标可识别时发起。"
      },
      {
        "title": "确认影响与安全退出",
        "description": "确认框说明对象、数量、影响及可否恢复；保安全取消。"
      },
      {
        "title": "提交真实删除",
        "description": "确认才调用宿主动作，pending防重；取消不写入。"
      },
      {
        "title": "处理结果并刷新来源",
        "description": "成功更新对象/列表和选择集合，失败保对象/原因/合法重试；未知结果不重复提交；被删对象详情退出失效上下文。"
      }
    ],
    "necessaryStates": [
      "确认",
      "取消",
      "执行中",
      "成功",
      "失败",
      "权限/依赖变化",
      "未知边界"
    ],
    "usage": [
      "删除账号",
      "删除记录",
      "删除配置"
    ],
    "notes": [
      "不把归档等同删除，宿主负责实际删除与授权。R2优先下一/前一行操作，最后稳定标题，不把toast当焦点目标。",
      "返回合同R2：稳定来源ID触发器 → 原位置下一/前一可用操作 → 稳定标题。成功消息可访问宣布，不强夺焦点；页码超界仅收敛最后有效页，不清查询。",
      "以下必要状态是实现规则清单，不是新增演示预设；未提供真实宿主能力时明确缺口，不虚构后端API。",
      "研究参考 S6：https://ant.design/components/modal/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。"
    ],
    "rules": [
      "必须：不可逆任务明确确认、真实结果",
      "条件： R06与R2，批量另R02",
      "可调整：低风险任务确认形式按已定风险，不照搬键入名称。"
    ],
    "tokens": [
      "status-error-strong",
      "shadow-dialog"
    ],
    "tags": [
      "危险",
      "确认",
      "流程"
    ],
    "type": "pattern",
    "semantic": "通过多个组件组合完成删除确认任务。",
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable"
  },
  {
    "id": "pattern-drawer-edit",
    "name": "Drawer 编辑",
    "description": "保留列表上下文，在侧边工作区完成中等复杂编辑。",
    "components": [
      "Drawer",
      "Input",
      "Select",
      "Button"
    ],
    "steps": [
      {
        "title": "打开来源对象",
        "description": "从稳定来源对象操作打开，呈现对象身份和当前值。"
      },
      {
        "title": "编辑并校验",
        "description": "编辑少量字段并校验。"
      },
      {
        "title": "保护未保存变更",
        "description": "取消/关闭dirty给保护；确认丢弃才关闭，继续编辑保值。"
      },
      {
        "title": "保存并返回来源",
        "description": "保存中防重；失败留在抽屉保值，成功刷新来源再按R2恢复焦点。"
      }
    ],
    "necessaryStates": [
      "打开读取",
      "正常",
      "dirty关闭",
      "invalid",
      "saving",
      "失败/重试",
      "成功",
      "对象失效/只读"
    ],
    "usage": [
      "列表快速编辑",
      "关联信息查看"
    ],
    "notes": [
      "正文滚动/footer保持既有修复，Escape沿真实关闭合同；不支持请求取消不声称关闭撤销写入。宿主负责读写及来源刷新。",
      "返回合同R2：稳定来源ID触发器 → 原位置下一/前一可用操作 → 稳定标题。成功消息可访问宣布，不强夺焦点；页码超界仅收敛最后有效页，不清查询。",
      "以下必要状态是实现规则清单，不是新增演示预设；未提供真实宿主能力时明确缺口，不虚构后端API。",
      "研究参考 S4：https://www.patternfly.org/components/forms/form/design-guidelines/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。",
      "研究参考 S6：https://ant.design/components/modal/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。"
    ],
    "rules": [
      "必须：对象身份/工作保护",
      "条件： R07/R05",
      "可调整：复杂任务用独立表单，不强制某字段数。"
    ],
    "tokens": [
      "surface-card",
      "shadow-overlay"
    ],
    "tags": [
      "编辑",
      "上下文"
    ],
    "type": "pattern",
    "semantic": "通过多个组件组合完成Drawer 编辑任务。",
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable"
  },
  {
    "id": "pattern-empty-state",
    "name": "空状态",
    "description": "区分首次为空、筛选无结果和暂无权限等原因。",
    "components": [
      "Empty",
      "Button",
      "Illustration"
    ],
    "steps": [
      {
        "title": "判断真实空结果",
        "description": "读取成功后判断首次无数据或条件无结果。"
      },
      {
        "title": "提供对应恢复动作",
        "description": "首次空可给合法创建入口；无结果给清除/调整条件。"
      },
      {
        "title": "区分权限和错误",
        "description": "无权不提供假创建，读取失败不能显示空。"
      },
      {
        "title": "恢复后重新读取",
        "description": "恢复动作后重新读并显示真实结果。"
      }
    ],
    "necessaryStates": [
      "首次空",
      "无结果",
      "恢复中",
      "恢复失败",
      "只读无可写入口"
    ],
    "usage": [
      "列表",
      "搜索结果"
    ],
    "notes": [
      "宿主确认空结果；对象missing属于详情恢复，不等同暂无数据。动作后沿R2/真实输入焦点，不自动聚焦装饰图。",
      "返回合同R2：稳定来源ID触发器 → 原位置下一/前一可用操作 → 稳定标题。成功消息可访问宣布，不强夺焦点；页码超界仅收敛最后有效页，不清查询。",
      "以下必要状态是实现规则清单，不是新增演示预设；未提供真实宿主能力时明确缺口，不虚构后端API。",
      "研究参考 S1：https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines；本站场景为本地合同推导，不是外站原话或本站功能通过证明。",
      "研究参考 S2：https://www.patternfly.org/patterns/filters/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。",
      "既有“权限”演示分支仅说明受限状态，不表示无权属于空数据；权限拒绝应按独立权限场景处理。"
    ],
    "rules": [
      "必须：空/错/无权语义分离",
      "条件： R08/R03",
      "可调整：插图/说明形式，不新增导入能力。"
    ],
    "tokens": [
      "text-primary",
      "text-secondary"
    ],
    "tags": [
      "状态"
    ],
    "type": "pattern",
    "semantic": "通过多个组件组合完成空状态任务。",
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable"
  },
  {
    "id": "pattern-loading",
    "name": "Loading",
    "description": "在等待期间保持结构稳定并阻止重复操作。",
    "components": [
      "Skeleton",
      "Spinner",
      "Button"
    ],
    "steps": [
      {
        "title": "在影响区显示等待",
        "description": "实际请求/动作开始后，在影响区显示等待。"
      },
      {
        "title": "防止重复操作",
        "description": "锁定重复动作，保未受影响内容可用。"
      },
      {
        "title": "采用有效结果",
        "description": "有效结果到达后切成功/空/错，旧请求不能覆盖新任务结果。"
      },
      {
        "title": "按真实能力中止或恢复",
        "description": "只有真实支持中止时显示取消；失败交错误恢复。"
      }
    ],
    "necessaryStates": [
      "初读/刷新/提交等待",
      "完成/失败",
      "合法中止（条件支持）"
    ],
    "usage": [
      "表格加载",
      "提交操作"
    ],
    "notes": [
      "请求/进度来自宿主；mock延迟显式标识，不拿定时结束证明网络成功。异步更新可访问宣布不抢焦点。",
      "返回合同R2：稳定来源ID触发器 → 原位置下一/前一可用操作 → 稳定标题。成功消息可访问宣布，不强夺焦点；页码超界仅收敛最后有效页，不清查询。",
      "以下必要状态是实现规则清单，不是新增演示预设；未提供真实宿主能力时明确缺口，不虚构后端API。",
      "研究参考 S1：https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines；本站场景为本地合同推导，不是外站原话或本站功能通过证明。",
      "研究参考 S4：https://www.patternfly.org/components/forms/form/design-guidelines/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。"
    ],
    "rules": [
      "必须：不虚构进度/完成",
      "条件： R10",
      "可调整：骨架或轻等待按影响区选择。"
    ],
    "tokens": [
      "surface-subtle",
      "brand-primary"
    ],
    "tags": [
      "状态"
    ],
    "type": "pattern",
    "semantic": "通过多个组件组合完成Loading任务。",
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable"
  },
  {
    "id": "pattern-error",
    "name": "错误状态",
    "description": "说明失败原因，保留用户工作并提供恢复动作。",
    "components": [
      "Alert",
      "Button",
      "Toast"
    ],
    "steps": [
      {
        "title": "识别失败类别",
        "description": "识别读取/字段/确定提交失败/结果未知。"
      },
      {
        "title": "说明影响与恢复",
        "description": "说明影响对象和可执行恢复，字段错误关联具体字段。"
      },
      {
        "title": "保留工作再恢复",
        "description": "重试明确作用范围，保条件/输入；不得把未确认结果当未写入。"
      },
      {
        "title": "回到原任务",
        "description": "恢复成功刷新原任务，不偷偷换版本/范围。"
      }
    ],
    "necessaryStates": [
      "读取失败/重试",
      "校验错误",
      "确定写失败",
      "未知结果",
      "有恢复/无可恢复能力"
    ],
    "usage": [
      "请求失败",
      "提交失败"
    ],
    "notes": [
      "宿主提供可判定错误/核对能力；日志细节不替代用户恢复说明，不造幂等服务。失败后焦点定位现有可用错误字段/操作，成功不抢焦点，返回R2。",
      "返回合同R2：稳定来源ID触发器 → 原位置下一/前一可用操作 → 稳定标题。成功消息可访问宣布，不强夺焦点；页码超界仅收敛最后有效页，不清查询。",
      "以下必要状态是实现规则清单，不是新增演示预设；未提供真实宿主能力时明确缺口，不虚构后端API。",
      "研究参考 S4：https://www.patternfly.org/components/forms/form/design-guidelines/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。",
      "研究参考 S6：https://ant.design/components/modal/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。"
    ],
    "rules": [
      "必须：结果真实性/工作保护",
      "条件： R09",
      "可调整：概览与字段呈现顺序服从任务。"
    ],
    "tokens": [
      "status-error",
      "text-primary"
    ],
    "tags": [
      "状态",
      "恢复"
    ],
    "type": "pattern",
    "semantic": "通过多个组件组合完成错误状态任务。",
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable"
  },
  {
    "id": "pattern-permission-denied",
    "name": "权限不足",
    "description": "解释当前能力边界并提供合理的申请或返回路径。",
    "components": [
      "Result",
      "Button",
      "Permission Tag"
    ],
    "steps": [
      {
        "title": "识别真实权限",
        "description": "依真实权限区分未登录、页面拒绝、有查看无写权限。"
      },
      {
        "title": "保留合法阅读范围",
        "description": "保合法阅读范围；写入口按合同隐藏/禁用并说明原因。"
      },
      {
        "title": "处理权限变化",
        "description": "权限变化时拒绝写入，保可安全保留输入与来源。"
      },
      {
        "title": "提供已有合法路径",
        "description": "提供真实已有登录/返回/管理员联系入口，无能力不画申请审批按钮。"
      }
    ],
    "necessaryStates": [
      "未登录",
      "页面无权",
      "只读",
      "提交拒绝",
      "权限变化/合法恢复"
    ],
    "usage": [
      "受限页面",
      "敏感操作"
    ],
    "notes": [
      "外站公开资料没有证明本站鉴权；此项主要来自现有产品合同，mock开关明确不是真鉴权。R2返回合法来源，避免把焦点送进已禁用控件。",
      "返回合同R2：稳定来源ID触发器 → 原位置下一/前一可用操作 → 稳定标题。成功消息可访问宣布，不强夺焦点；页码超界仅收敛最后有效页，不清查询。",
      "以下必要状态是实现规则清单，不是新增演示预设；未提供真实宿主能力时明确缺口，不虚构后端API。",
      "研究参考 S4：https://www.patternfly.org/components/forms/form/design-guidelines/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。",
      "研究参考 S6：https://ant.design/components/modal/；本站场景为本地合同推导，不是外站原话或本站功能通过证明。"
    ],
    "rules": [
      "必须：服务端授权不能由按钮代替",
      "条件： R12",
      "可调整：解释位置，不能把只读画成无数据。"
    ],
    "tokens": [
      "status-warning",
      "text-secondary"
    ],
    "tags": [
      "权限"
    ],
    "type": "pattern",
    "semantic": "通过多个组件组合完成权限不足任务。",
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable"
  },
  {
    "id": "pattern-detail-page",
    "name": "详情页",
    "description": "组织单个对象的身份、状态、信息与关联操作。",
    "components": [
      "Description List",
      "Tabs",
      "Button",
      "Drawer"
    ],
    "steps": [
      {
        "title": "保留来源并打开对象",
        "description": "从列表打开稳定对象，保来源上下文。"
      },
      {
        "title": "读取摘要与关联区",
        "description": "读取身份/摘要/关联区域，各自反馈加载或失败。"
      },
      {
        "title": "执行合法操作",
        "description": "仅展示合法编辑/删除等动作；关联表任务按需引用，不强加批量。"
      },
      {
        "title": "返回或退出失效对象",
        "description": "返回原列表；对象失效解释原因并提供合法返回，不拿空列表占位冒充对象存在。"
      }
    ],
    "necessaryStates": [
      "loading",
      "ready",
      "关联空/错",
      "对象失效",
      "只读",
      "无权"
    ],
    "usage": [
      "用户详情",
      "资源详情"
    ],
    "notes": [
      "宿主负责对象与关联数据及权限；详情不是所有创建后的强制中转。",
      "返回合同R2：稳定来源ID触发器 → 原位置下一/前一可用操作 → 稳定标题。成功消息可访问宣布，不强夺焦点；页码超界仅收敛最后有效页，不清查询。",
      "以下必要状态是实现规则清单，不是新增演示预设；未提供真实宿主能力时明确缺口，不虚构后端API。",
      "研究参考 S1：https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines；本站场景为本地合同推导，不是外站原话或本站功能通过证明。"
    ],
    "rules": [
      "必须：对象/权限/来源",
      "条件：关联表R02、编辑R05、删除R06",
      "可调整：分区/关联资料顺序。"
    ],
    "tokens": [
      "surface-card",
      "spacing-16"
    ],
    "tags": [
      "页面"
    ],
    "type": "pattern",
    "semantic": "通过多个组件组合完成详情页任务。",
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable"
  }
]
// The table selection/layout contract remains the unique shared source.
for(const item of content)if(['pattern-form-create-edit','pattern-drawer-edit'].includes(item.id))item.notes.push('补充研究 S8：Cloudscape 创建与页面编辑流程说明 https://cloudscape.design/patterns/resource-management/create/single-page-create/；https://cloudscape.design/patterns/resource-management/edit/page-edit/；仅用于复核承载与未保存保护，本站筛选、分页与焦点遵循本站合同，不照搬固定返回详情。')
export const patternAssets:PatternAsset[]=content.map(item=>['pattern-table-management','pattern-bulk-actions'].includes(item.id)?{...item,rules:[...TABLE_LAYOUT_RULES,...item.rules]}:item)
