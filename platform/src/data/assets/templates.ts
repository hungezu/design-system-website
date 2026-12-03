import type { PageTemplateAsset } from '../../types/design-system'
import { aiChatTemplate } from './ai-chat-template'
import {treeTemplate} from './tree-template'
import { dashboardTemplate } from './dashboard-template'
import {kanbanTemplate} from './kanban-template'
import {calendarTemplate} from './calendar-template'
export const templateAssets:PageTemplateAsset[]=[
  {
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable",
    "schemaVersion": "page-template/1",
    "accessibility": [
      "页面使用唯一 h1 表达任务身份。",
      "动态状态通过 status 或 alert 通知。",
      "全部交互支持键盘与可见焦点。"
    ],
    "id": "template-list",
    "name": "列表管理起点",
    "type": "template",
    "templateVersion": "1.0.0",
    "intent": "查询、比较并管理业务对象。",
    "description": "查询生效条件 → 同次结果/分页/稳定行ID → 按权限创建、编辑或查看详情 → 保条件和来源返回。高级筛选/批量仅在任务需要且能力合法时取用。",
    "semantic": "用于高频资源管理，支持复用代码后按业务扩展。",
    "patternIds": [
      "pattern-search-filter",
      "pattern-table-management",
      "pattern-bulk-actions"
    ],
    "requiredComponents": [
      "input",
      "select",
      "button",
      "table",
      "pagination"
    ],
    "slots": [
      {
        "id": "pageHeader",
        "label": "页面标题",
        "required": true,
        "accepts": [
          "heading",
          "description"
        ]
      },
      {
        "id": "filterArea",
        "label": "筛选区",
        "required": true,
        "accepts": [
          "input",
          "select",
          "button"
        ]
      },
      {
        "id": "primaryActions",
        "label": "主操作",
        "required": true,
        "accepts": [
          "button"
        ]
      },
      {
        "id": "resultSummary",
        "label": "结果摘要",
        "required": true,
        "accepts": [
          "text",
          "status"
        ]
      },
      {
        "id": "table",
        "label": "数据表格",
        "required": true,
        "accepts": [
          "table"
        ]
      },
      {
        "id": "pagination",
        "label": "分页",
        "required": false,
        "accepts": [
          "pagination"
        ]
      },
      {
        "id": "feedback",
        "label": "状态反馈",
        "required": true,
        "accepts": [
          "alert",
          "empty",
          "loading"
        ]
      }
    ],
    "dataContract": [
      {
        "id": "rows",
        "type": "Array<Record<string, unknown>>",
        "required": true,
        "description": "当前查询结果。"
      },
      {
        "id": "total",
        "type": "number",
        "required": true,
        "description": "服务端结果总数。"
      },
      {
        "id": "query",
        "type": "Record<string, unknown>",
        "required": true,
        "description": "当前筛选条件。"
      }
    ],
    "actions": [
      {
        "id": "search",
        "label": "查询",
        "intent": "primary",
        "handler": "onSearch"
      },
      {
        "id": "reset",
        "label": "重置",
        "intent": "secondary",
        "handler": "onReset"
      },
      {
        "id": "create",
        "label": "新增",
        "intent": "primary",
        "handler": "onCreate",
        "permission": "create"
      }
    ],
    "necessaryStates": [
      "default",
      "loading",
      "empty",
      "no-results",
      "error",
      "readonly",
      "permission-denied",
      "long-content"
    ],
    "responsiveRules": [
      "筛选区按宽度从三列收敛为一列。",
      "宽表格仅在表格容器内滚动。",
      "窄屏下主操作与分页始终可达。"
    ],
    "rules": [
      "表格外层圆角使用 radius-table（默认 6px），内容区圆角为外层减 2px、最小 0px；独立于控件圆角和普通容器圆角，支持项目覆盖并随版本冻结。",
      "组件预览、业务模板和交付示例复用同一 DSTable、DSCheckbox 与 DSPagination 实现；只调整外围布局，不另写表格、复选框或分页样式覆盖组件外观。",
      "筛选、普通工具栏、批量操作条、表格、分页、反馈依次排列；容器左右边界一致。",
      "通过 DSTable 的 footer 组合分页：表格滚动区与底部分页共享外层容器和圆角，分页在滚动区之外，不随宽表格横向滚动。页码与容量靠右，总条数靠左，不重复显示“当前页 / 总页数”；内部间距使用 spacing-16。旧包没有 footer 属性时才使用外部分页组合。",
      "分页总条数相对分页容器左边缘再内缩 spacing-8；页码、翻页按钮及每页条数触发器统一使用 pagination-control-height，默认 28px，不跟随大号表单控件放大。",
      "标准表格采用浅灰外层、白色内容区；轻量 variant=secondary 用于已有卡片或面板内，避免嵌套灰色容器。高密度数据用紧凑行高，阅读型数据用宽松行高，不通过挤压文字来容纳列。",
      "多级表头使用列的 children 描述层级，分组标题居中并横向合并全部子列；叶子表头跨行补齐剩余层数，正文始终只按叶子列顺序输出。表头与正文共用列宽，使用中性分隔线说明归属。",
      "排序只挂在叶子列，选择框跨完整表头高度。固定列必须连续放在两端；同一分组不得跨固定区和滚动区，应整组固定或把固定列放在分组外。横向滚动时整组关系保持完整，纵向固定时整块多级表头一起停留。",
      "全选复选框放在表头最左列，与每行复选框同列、同中心；框体默认 16px，勾选图形占 12px 视口，半选短横水平垂直居中。",
      "用复选框的无障碍名称“全选当前页”表达范围，不在表格上方常驻说明文字；全选仅作用于当前页可选行，半选表示本页部分选中。不得把本页全选伪装为全部筛选结果。",
      "同一筛选范围翻页保留已选项，并说明其他页数量；筛选改变时清空选择并回到第一页。跨页全选使用独立的“选择全部 N 项”入口。",
      "新增等普通操作在表格上方工具栏左侧，从左到右按重要性、使用频率由高到低排列，危险及低频操作靠后；选中数量、批量操作、取消选择放在独立批量条，选中数量大于零才显示，不混在新增按钮旁。批量条使用中性浅灰 surface-secondary，不使用品牌色背景。",
      "行操作置于最后一列；文字按钮 margin、左右 padding 和左右透明边框宽度为 0，文字起点与“操作”表头对齐，按钮间距由容器 gap 控制；高频操作控制在 1–2 个，低频操作进入更多菜单。不要让操作按钮点击同时改变行选择。",
      "操作列按实际内容宽度收紧，同一列的表头与各行统一宽度，最后一个操作后仅保留 16px；仅表格实际存在横向溢出时，固定操作列才使用 shadow-table-fixed 阴影。内容完全放得下时不显示阴影；窗口或内容变化后重新判断。固定列层级高于滚动内容，背景不透出下层文字。",
      "无批量任务或只读场景不展示选择列；无数据时全选禁用且隐藏分页。加载或执行批量操作时禁用全选、行选择及分页，避免处理范围变化。",
      "批量执行前明确对象和数量，需要确认的操作先确认；部分失败保留失败项选择并逐项说明，成功删除的记录从选择集合移除。",
      "从表格进入编辑表单时，取消与保存放在表单末端右侧，顺序为取消在左、保存在右；确认弹窗同样把安全退出放在确认动作之前。",
      "窄屏只让表格在自己的容器滚动；选择列固定左侧、操作列固定右侧。分页可换行，总数可独立一行，页码与页容量仍靠右，不居中或被截断。",
      "查询生效条件 → 同次结果/分页/稳定行ID → 按权限创建、编辑或查看详情 → 保条件和来源返回。高级筛选/批量仅在任务需要且能力合法时取用。",
      "规则正文引用本任务关联Pattern与同版R01–R13；不把元数据组合建议当作任意可执行预设。",
      "数据、权限、路由、校验与写入由宿主提供；本地演示不证明服务端持久化，取消不等于中止已发出的请求。",
      "布局合同：本站示例主区最大1280、主例单层24px内边距是当前基线，可按净宽调整；外侧留白由壳层负责，避免预览与业务重复缩进。",
      "布局合同：站点预设、版本/主题与资料取用属于辅助区；业务操作、筛选、结果放在独立主例中，不把站点工具混入业务条件。",
      "布局合同：本站示例采用label到控件8px、字段24px、帮助/错误4px的可调间距；必须就地关联错误、长值可读，宽表局部滚动且分页保持在原footer。",
      "布局合同：恢复沿R2稳定来源操作→同位置下一/前一可用操作→稳定标题；成功反馈不抢后续任务焦点。Drawer只正文滚动，底部动作保持固定同轴。",
      "运行演示/basic：即时名称/类型筛选、分页和本地查看/新增/编辑；外部14条任务的显式查询参数另附，不改变当前即时筛选。",
      "运行演示/advanced：在既有高级筛选中编辑待应用类型，取消不生效，应用才更新；不是任意条件生成器。",
      "运行演示/bulk：既有跨页选择、归档确认、取消和部分失败恢复；普通新增与有选择才显示的批量条分开。",
      "运行演示/grouped-header：多级表头、排序、选择和分页的结构示例，不包含资源新增或编辑闭环。",
      "布局合同：当前示例字段目标240px/gap16、净宽496以下换行为本站基线；需同时预算动作实际字宽，项目可依字体/内容调整。必须让真实owned包装同轴，帮助/错误不推移操作基线。",
      "布局合同：沿本站表格合同保留筛选→普通新增工具栏→选中反馈/批量→表格→footer分页→结果反馈，不照搬外部翻页清选择政策。",
      "演示未覆盖：真实服务端查询/权限/持久化、任意筛选器和批量编辑；多级表头仅正常态，长内容仅basic+ready，不新增组合参数。",
      "布局参考：https://cloudscape.design/patterns/resource-management/view/table-view/；采用任务层次推导，不照搬其API、选择政策或数值。",
      "布局合同：对齐、可读、操作可达、局部滚动、状态语义和R2恢复是必须项。以下数值仅为本站当前桌面示例的可调整基线，不是外站通用标准或任何业务页面的硬门槛；按项目字体、内容密度和实际净宽调整，优先同版主题与间距变量。"
    ],
    "tokens": [
      "surface-canvas",
      "surface-primary",
      "spacing-16"
    ],
    "tags": [
      "推荐起点",
      "列表"
    ],
    "example": "DESIGN.md#可编译的最小用法"
  },
  {
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable",
    "schemaVersion": "page-template/1",
    "accessibility": [
      "页面使用唯一 h1 表达任务身份。",
      "动态状态通过 status 或 alert 通知。",
      "全部交互支持键盘与可见焦点。"
    ],
    "id": "template-detail",
    "name": "详情页起点",
    "type": "template",
    "templateVersion": "1.0.0",
    "intent": "理解单个对象并执行有上下文的操作。",
    "description": "明确对象身份与来源 → 分区读取摘要/关联资料 → 合法编辑/删除 → 对象失效退出与原列表返回。关联区域不自动获得批量权限。",
    "semantic": "为对象信息与相关操作提供可调整的起点。",
    "patternIds": [
      "pattern-detail-page",
      "pattern-delete-confirmation"
    ],
    "requiredComponents": [
      "button",
      "dialog",
      "input",
      "select",
      "table",
      "pagination",
      "form",
      "textarea",
      "checkbox",
      "badge",
      "alert",
      "loading",
      "empty",
      "toast"
    ],
    "slots": [
      {
        "id": "objectHeader",
        "label": "对象身份",
        "required": true,
        "accepts": [
          "heading",
          "status",
          "button"
        ]
      },
      {
        "id": "summary",
        "label": "信息概览",
        "required": true,
        "accepts": [
          "description-list"
        ]
      },
      {
        "id": "related",
        "label": "关联信息",
        "required": false,
        "accepts": [
          "table",
          "list"
        ]
      },
      {
        "id": "feedback",
        "label": "状态反馈",
        "required": true,
        "accepts": [
          "alert",
          "empty",
          "loading"
        ]
      }
    ],
    "dataContract": [
      {
        "id": "record",
        "type": "Record<string, unknown>",
        "required": true,
        "description": "当前对象。"
      },
      {
        "id": "relatedRecords",
        "type": "Array<Record<string, unknown>>",
        "required": false,
        "description": "关联数据。"
      }
    ],
    "actions": [
      {
        "id": "edit",
        "label": "编辑",
        "intent": "primary",
        "handler": "onEdit",
        "permission": "edit"
      },
      {
        "id": "delete",
        "label": "删除",
        "intent": "danger",
        "handler": "onDelete",
        "permission": "delete"
      },
      {
        "id": "back",
        "label": "返回",
        "intent": "navigation",
        "handler": "onBack"
      }
    ],
    "necessaryStates": [
      "default",
      "loading",
      "empty",
      "error",
      "readonly",
      "permission-denied",
      "long-content"
    ],
    "responsiveRules": [
      "对象身份与主操作始终在第一屏可达。",
      "窄屏下关联区域转为单列。"
    ],
    "rules": [
      "对象身份和主要操作始终清晰。",
      "删除必须说明对象和影响并进行确认。",
      "明确对象身份与来源 → 分区读取摘要/关联资料 → 合法编辑/删除 → 对象失效退出与原列表返回。关联区域不自动获得批量权限。",
      "规则正文引用本任务关联Pattern与同版R01–R13；不把元数据组合建议当作任意可执行预设。",
      "数据、权限、路由、校验与写入由宿主提供；本地演示不证明服务端持久化，取消不等于中止已发出的请求。",
      "布局合同：本站示例主区最大1280、主例单层24px内边距是当前基线，可按净宽调整；外侧留白由壳层负责，避免预览与业务重复缩进。",
      "布局合同：站点预设、版本/主题与资料取用属于辅助区；业务操作、筛选、结果放在独立主例中，不把站点工具混入业务条件。",
      "布局合同：本站示例采用label到控件8px、字段24px、帮助/错误4px的可调间距；必须就地关联错误、长值可读，宽表局部滚动且分页保持在原footer。",
      "布局合同：恢复沿R2稳定来源操作→同位置下一/前一可用操作→稳定标题；成功反馈不抢后续任务焦点。Drawer只正文滚动，底部动作保持固定同轴。",
      "运行演示/basic：对象身份、摘要、合法编辑/删除与返回；对象失效沿既有恢复路径，不新增后台能力。",
      "运行演示/related：在本地关联对象间切换查看；不是带权限、分页或批量任务的关联表格。",
      "布局合同：身份与合法动作→摘要键值→关联区域。本站当前示例区间32px、label144px/列距16px为可调基线；值列minmax(0,1fr)，长值换行、长说明局部滚动，按实际净宽改label上置。",
      "布局合同：小型详情纵向分区，不为形式增加卡片或Tabs；关联大表只有真实任务需要时才跨主区，不挤成右侧窄卡。",
      "演示未覆盖：复杂关联表、后台关联查询/鉴权/独立失败请求、业务并发与持久化；相关说明不是新增可切换预设。",
      "布局参考：https://cloudscape.design/patterns/resource-management/details/details-page-with-tabs/；仅参考身份/摘要分层，本四字段任务不引入Tabs。",
      "布局合同：对齐、可读、操作可达、局部滚动、状态语义和R2恢复是必须项。以下数值仅为本站当前桌面示例的可调整基线，不是外站通用标准或任何业务页面的硬门槛；按项目字体、内容密度和实际净宽调整，优先同版主题与间距变量。"
    ],
    "tokens": [
      "surface-canvas",
      "text-primary",
      "spacing-24"
    ],
    "tags": [
      "推荐起点",
      "详情"
    ],
    "example": "DESIGN.md#可编译的最小用法"
  },
  {
    "platforms": [
      "web"
    ],
    "variants": [],
    "states": [],
    "projectOverrides": [],
    "status": "stable",
    "schemaVersion": "page-template/1",
    "accessibility": [
      "页面使用唯一 h1 表达任务身份。",
      "动态状态通过 status 或 alert 通知。",
      "全部交互支持键盘与可见焦点。"
    ],
    "id": "template-form",
    "name": "表单页起点",
    "type": "template",
    "templateVersion": "1.0.0",
    "intent": "创建或编辑结构化业务数据。",
    "description": "创建取空初值、编辑按稳定ID重读 → 就地校验 → 提交防重 → 确定失败保输入/未知结果按真实能力核对 → 取消保护和成功返回来源。",
    "semantic": "为结构化输入任务提供可调整的起点。",
    "patternIds": [
      "pattern-form-create-edit"
    ],
    "requiredComponents": [
      "input",
      "select",
      "button",
      "form",
      "textarea",
      "checkbox",
      "dialog",
      "table",
      "pagination",
      "badge",
      "alert",
      "loading",
      "empty",
      "toast"
    ],
    "slots": [
      {
        "id": "pageHeader",
        "label": "页面标题",
        "required": true,
        "accepts": [
          "heading",
          "description"
        ]
      },
      {
        "id": "formSections",
        "label": "字段分组",
        "required": true,
        "accepts": [
          "input",
          "select",
          "field"
        ]
      },
      {
        "id": "formActions",
        "label": "表单操作",
        "required": true,
        "accepts": [
          "button"
        ]
      },
      {
        "id": "feedback",
        "label": "提交反馈",
        "required": true,
        "accepts": [
          "alert",
          "loading"
        ]
      }
    ],
    "dataContract": [
      {
        "id": "value",
        "type": "Record<string, unknown>",
        "required": true,
        "description": "受控表单值。"
      },
      {
        "id": "errors",
        "type": "Record<string, string>",
        "required": false,
        "description": "字段级校验错误。"
      }
    ],
    "actions": [
      {
        "id": "save",
        "label": "保存",
        "intent": "primary",
        "handler": "onSave",
        "permission": "edit"
      },
      {
        "id": "cancel",
        "label": "取消",
        "intent": "secondary",
        "handler": "onCancel"
      }
    ],
    "necessaryStates": [
      "default",
      "dirty",
      "loading",
      "invalid",
      "error",
      "readonly",
      "permission-denied",
      "long-content"
    ],
    "responsiveRules": [
      "字段组在窄屏下转为单列。",
      "主要操作始终在表单末尾可达。"
    ],
    "rules": [
      "长表单按任务语义分组。",
      "离开未保存页面前给予保护。",
      "提交失败后保留输入。",
      "创建取空初值、编辑按稳定ID重读 → 就地校验 → 提交防重 → 确定失败保输入/未知结果按真实能力核对 → 取消保护和成功返回来源。",
      "规则正文引用本任务关联Pattern与同版R01–R13；不把元数据组合建议当作任意可执行预设。",
      "数据、权限、路由、校验与写入由宿主提供；本地演示不证明服务端持久化，取消不等于中止已发出的请求。",
      "布局合同：本站示例主区最大1280、主例单层24px内边距是当前基线，可按净宽调整；外侧留白由壳层负责，避免预览与业务重复缩进。",
      "布局合同：站点预设、版本/主题与资料取用属于辅助区；业务操作、筛选、结果放在独立主例中，不把站点工具混入业务条件。",
      "布局合同：本站示例采用label到控件8px、字段24px、帮助/错误4px的可调间距；必须就地关联错误、长值可读，宽表局部滚动且分页保持在原footer。",
      "布局合同：恢复沿R2稳定来源操作→同位置下一/前一可用操作→稳定标题；成功反馈不抢后续任务焦点。Drawer只正文滚动，底部动作保持固定同轴。",
      "运行演示/basic：单页编辑、校验、取消保护、模拟提交失败及成功恢复；创建沿列表新增或既有独立创建模式，表单起点默认不冒称创建。",
      "运行演示/grouped：基本信息与补充信息的语义分区；既有四字段、一次提交，不是分步向导。",
      "布局合同：本站示例的单列560px、分组800px仅约束编辑字段列，属于可调整基线。示例在字段列净宽584px以上使用两列各至少280px/gap24，长说明跨列、组间32px；项目按实际字体与任务选择列数，保证可读，不能将这些数值硬套整页。",
      "布局合同：取消在左、保存在右，右边线与字段列同轴。距末字段24px/gap12为本站可调基线；普通按钮保自然尺寸，错误/只读/提交中沿真实组件能力。",
      "演示未覆盖：分步向导、字段动态联动、分组独立保存、后台草稿/真实写入事务；长内容不乘到全部预设。",
      "布局参考：https://cloudscape.design/patterns/resource-management/create/single-page-create/；采用单主要字段列与底部操作，不照搬其导航、字段比例或校验按钮政策。",
      "布局合同：对齐、可读、操作可达、局部滚动、状态语义和R2恢复是必须项。以下数值仅为本站当前桌面示例的可调整基线，不是外站通用标准或任何业务页面的硬门槛；按项目字体、内容密度和实际净宽调整，优先同版主题与间距变量。"
    ],
    "tokens": [
      "surface-primary",
      "border-default",
      "spacing-16"
    ],
    "tags": [
      "推荐起点",
      "表单"
    ],
    "example": "DESIGN.md#可编译的最小用法"
  },
  treeTemplate,
  dashboardTemplate,
  aiChatTemplate,
  kanbanTemplate,
  calendarTemplate,
]
