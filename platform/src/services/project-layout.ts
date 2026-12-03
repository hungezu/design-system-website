import {parsePageBindings,type PageBinding} from './project-page-layout'
import {parseProjectAppearance,type ProjectAppearance} from './project-appearance'
export interface ProjectLayoutVariant {
  id: string
  name: string
  view: 'table' | 'cards'
  filterPlacement: 'fixed' | 'flow'
  paginationPlacement: 'fixed' | 'flow'
  scrollRegion: 'results' | 'table' | 'workspace'
  fixedActionColumn: boolean
}

export interface ProjectLayoutPage {
  id: string
  name: string
  variants: ProjectLayoutVariant[]
  shell?: Partial<ProjectShell>
}

export interface ProjectLayouts {
  appearance?: ProjectAppearance
  shell: ProjectShell
  pages: ProjectLayoutPage[]
  pageBindings?: PageBinding[]
}

export interface ProjectLayoutDraft {
  layouts: ProjectLayouts
  revision: number
}

export const PROJECT_LAYOUT_LIMITS = {
  headerHeight: [32, 128],
  sidebarWidth: [0, 400],
  frameGap: [0, 48],
  pages: 24,
  variants: 12,
} as const

/** List previews require the selected, saved page to carry a table or cards view. */
export function supportsProjectListLayout(layouts: ProjectLayouts, pageId: string) {
  return layouts.pages.some(page => page.id === pageId && page.variants.some(variant => variant.view === 'table' || variant.view === 'cards'))
}

export function resolveSceneShell(layouts: ProjectLayouts, pageId: string): ProjectShell {
  return { ...layouts.shell, ...layouts.pages.find(page => page.id === pageId)?.shell }
}

export const PROJECT_LAYOUT_GUIDANCE = `## 项目外框与本页继承

网站“工作区边距”是已保存 shell.frameGap，按项目→场景→页面解析，负责工作区到业务容器的外部间距。列表业务容器的内部留白另读所选页面/视图的 pageBindings[].overrides.pagePadding，再继承共享场景覆盖、同版 --spacing-16，最后沿既有16px默认；显式0保留，不以工作区边距替代。两层各消费一次，业务panel使用border-box，不在CLI重复扣减。appearance.framePadding对应“外框留白”，是玻璃外框与白色workspace之间的间隔，不替代白色workspace内部的内容边距；不得要求用户重复调整两个开关来补传播缺陷。

规则优先级：固定组件合同与批准清单 → 本版本已批准的项目风格 → 本页明确保存的 pageId / scene / variant 映射和已确认原型结构 → 条件成立时的交互规则 → 参考业务描述。普通 Markdown 只应用已支持的项目样式与布局项，不修改公共组件规则、固定中性色、4.5:1 对比度或分页合同。项目明确批准的局部外框例外仅作用于对应角色，不扩展到控件和全局表面。

有原型先保留其信息结构，再按适用条件复用现有完整场景及内部变体；显式选择须读取对应项目和版本的映射，若显式映射与原型冲突，先报告 selection 冲突与匹配限制，不静默改选或猜测覆盖；未命中须报告并依据项目规范组合，不强塞列表或看板。无原型则按完整任务规划；未支持的业务能力、接口和权限由宿主提供，不把业务名当作可导入组件，也不声称支持任意原型自动识别。

必要状态清单是实施责任，不等于所有布局拥有对应可运行预设。状态须说明触发条件、反馈、恢复和宿主责任；示例的体验设置与故障注入属于演示宿主工具，不复制进业务正文。缺少预设不豁免失败、空态或返回恢复规则。

按字段解析：先读取 projectLayout.layouts.shell，再依次覆盖共享场景 pages[sceneId].shell、具体页面 pages[pageId].shell 中明确存在的字段。缺失字段继续继承上层；外框恢复只删除当前对象shell，内容布局恢复只删除当前pageId+variant的overrides，不把当前默认值复制成永久覆盖。保留其他页面、布局变体和另一层配置。

宿主已有项目导航时，业务演练直接显示业务区，不重复嵌套项目标题、侧栏或场景导航。工作区边距仍消费解析值；完整项目外框仅用于明确需要的独立应用或外框预览。`

export function defaultProjectLayouts(_projectId: string): ProjectLayouts {
  return { shell: { headerHeight: 56, sidebarWidth: 0, frameGap: 16 }, pages: [] }
}

function record(value: unknown, message: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(message)
  return value as Record<string, unknown>
}

function size(value: unknown, bounds: readonly [number, number], label: string) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < bounds[0] || value > bounds[1]) {
    throw new Error(`${label}须为 ${bounds[0]}–${bounds[1]} px 的整数。`)
  }
  return value
}

function identity(value: Record<string, unknown>, seen: Set<string>, label: string) {
  if (typeof value.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.id) || value.id.length > 60 || seen.has(value.id)) {
    throw new Error(`${label}标识格式不正确或重复。`)
  }
  if (typeof value.name !== 'string' || !value.name.trim() || value.name.trim().length > 80) throw new Error(`${label}名称须为 1–80 个字符。`)
  seen.add(value.id)
  return { id: value.id, name: value.name.trim() }
}

export function parseProjectLayouts(value: unknown): ProjectLayouts {
  const input = record(value, '布局配置格式无效。')
  const shell = record(input.shell, '缺少项目默认布局。')
  const limits = PROJECT_LAYOUT_LIMITS
  if (!Array.isArray(input.pages) || input.pages.length > limits.pages) throw new Error(`布局页面数量不能超过 ${limits.pages}。`)

  const pageIds = new Set<string>()
  const pages = input.pages.map(rawPage => {
    const page = record(rawPage, '页面布局格式无效。')
    const pageIdentity = identity(page, pageIds, '页面')
    if (!Array.isArray(page.variants) || (!page.variants.length && !templateChoice(pageIdentity.id) && !(input.pageBindings!==undefined&&parsePageBindings(input.pageBindings).some(b=>b.pageId===pageIdentity.id&&b.layoutId!=='resource-list'))) || page.variants.length > limits.variants) {
      throw new Error(`每个页面须有 1–${limits.variants} 个布局变体。`)
    }

    const variantIds = new Set<string>()
    const variants: ProjectLayoutVariant[] = page.variants.map(rawVariant => {
      const variant = record(rawVariant, '布局变体格式无效。')
      const variantIdentity = identity(variant, variantIds, '变体')
      const { view, filterPlacement, paginationPlacement, scrollRegion, fixedActionColumn } = variant
      if ((view !== 'table' && view !== 'cards') || (filterPlacement !== 'fixed' && filterPlacement !== 'flow') ||
          (paginationPlacement !== 'fixed' && paginationPlacement !== 'flow') ||
          (scrollRegion !== 'results' && scrollRegion !== 'table' && scrollRegion !== 'workspace') || typeof fixedActionColumn !== 'boolean') {
        throw new Error('布局变体的视图、固定区或滚动区无效。')
      }
      if (view === 'cards' && (scrollRegion === 'table' || fixedActionColumn)) throw new Error('卡片视图仅支持结果区或工作区滚动。')
      if (scrollRegion === 'table' && (filterPlacement !== 'fixed' || paginationPlacement !== 'fixed')) {
        throw new Error('表格独立滚动时，筛选和分页须固定在表格外。')
      }
      return { ...variantIdentity, view, filterPlacement, paginationPlacement, scrollRegion, fixedActionColumn }
    })
    let pageShell: Partial<ProjectShell> | undefined
    if (page.shell !== undefined) {
      const overrides = record(page.shell, '页面外框格式无效。')
      if (Object.keys(overrides).some(key => !Object.hasOwn(input.shell as object, key))) throw new Error('页面外框包含未知字段。')
      pageShell = {}
      for (const key of ['headerHeight', 'sidebarWidth', 'frameGap'] as const) {
        if (overrides[key] !== undefined) pageShell[key] = size(overrides[key], limits[key], key)
      }
    }
    return { ...pageIdentity, variants, ...(pageShell ? { shell: pageShell } : {}) }
  })

  const pageBindings=input.pageBindings===undefined?undefined:parsePageBindings(input.pageBindings)
  if(pageBindings?.some(b=>b.layoutId==='resource-list'&&!pages.some(p=>p.id===b.pageId&&p.variants.some(v=>v.id===b.variant))))throw new Error('已映射列表须保留对应页面与布局变体。')
  return {
    ...(pageBindings===undefined?{}:{pageBindings}),
    ...(input.appearance===undefined?{}:{appearance:parseProjectAppearance(input.appearance)}),
    shell: {
      headerHeight: size(shell.headerHeight, limits.headerHeight, '顶部高度'),
      sidebarWidth: size(shell.sidebarWidth, limits.sidebarWidth, '侧栏宽度'),
      frameGap: size(shell.frameGap, limits.frameGap, '框架间距'),
    },
    pages,
  }
}

export function parseProjectLayoutDraft(value: unknown): ProjectLayoutDraft {
  const input = record(value, '布局草稿格式无效。')
  const { revision } = input
  if (typeof revision !== 'number' || !Number.isSafeInteger(revision) || revision < 0 || revision === Number.MAX_SAFE_INTEGER) {
    throw new Error('布局修订号无效，请重新加载。')
  }
  return { layouts: parseProjectLayouts(input.layouts), revision }
}
import { templateChoice } from './template-selection'

export type ProjectShell = { headerHeight: number; sidebarWidth: number; frameGap: number }

