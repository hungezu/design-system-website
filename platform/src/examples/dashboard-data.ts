export const dashboardCategories = [
  { id: 'documents', label: '资料' },
  { id: 'applications', label: '业务应用' },
  { id: 'configuration', label: '配置' },
] as const

export type DashboardCategory = typeof dashboardCategories[number]['id']
export interface DashboardFilter {
  start: string
  end: string
  category: DashboardCategory | 'all'
}

export const dashboardDefaultFilter: DashboardFilter = { start: '2026-11-01', end: '2026-11-07', category: 'all' }
export const dashboardDays = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06', '2026-11-07']
const dailyCounts = [4, 7, 5, 0, 8, 6, 3]

export const dashboardRecords = dashboardDays.flatMap((day, index) =>
  Array.from({ length: dailyCounts[index] }, (_, record) => ({
    id: `event-${index + 1}-${record + 1}`,
    day,
    category: dashboardCategories[(record + index) % dashboardCategories.length].id,
    outcome: (record + index) % 4 === 0 ? 'failed' as const : 'success' as const,
  })),
)

export function aggregateDashboard(filter: DashboardFilter) {
  const rows = dashboardRecords.filter(row =>
    row.day >= filter.start && row.day <= filter.end &&
    (filter.category === 'all' || row.category === filter.category),
  )
  const days = dashboardDays.filter(day => day >= filter.start && day <= filter.end)
  const byDay = new Map(days.map(label => [label, { label, primary: 0, secondary: 0 }]))
  const categories = dashboardCategories.filter(category => filter.category === 'all' || category.id === filter.category)
    .map(category => ({ id: category.id, label: category.label, primary: 0, secondary: 0, total: 0 }))
  const byCategory = new Map(categories.map(category => [category.id, category]))
  let success = 0
  for (const row of rows) {
    const key = row.outcome === 'success' ? 'primary' : 'secondary'
    if (key === 'primary') success++
    const day = byDay.get(row.day); if (day) day[key]++
    const category = byCategory.get(row.category); if (category) { category[key]++; category.total++ }
  }
  return { rows, success, failed: rows.length - success, trend: [...byDay.values()], categories }
}

export type DashboardResult = ReturnType<typeof aggregateDashboard>
export async function loadDashboard(filter: DashboardFilter, fail: boolean) {
  // The first category takes longer so a quick switch can exercise stale responses.
  await new Promise(resolve => setTimeout(resolve, filter.category === 'documents' ? 900 : 250))
  if (fail) throw new Error('本次模拟读取失败，请重试。')
  return aggregateDashboard(filter)
}
