import type {CSSProperties} from 'react'
import {contrastRatio, normalizeHex, readableForeground} from '../../../services/theme-colors'
// shadcn/ui neutral theme palette, https://ui.shadcn.com/docs/theming (MIT).
// The first series and focus follow the brand when it is visible on the chart surface.
const palettes={
 light:['oklch(0.6 0.118 184.704)','oklch(0.398 0.07 227.392)','oklch(0.828 0.189 84.429)','oklch(0.769 0.188 70.08)'],
 dark:['oklch(0.696 0.17 162.48)','oklch(0.769 0.188 70.08)','oklch(0.627 0.265 303.9)','oklch(0.645 0.246 16.439)'],
}
export const chartRoleNames: Record<string,string> = {
 'chart-1':'第一数据系列','chart-2':'第二数据系列','chart-3':'第三数据系列','chart-4':'第四数据系列','chart-5':'第五数据系列',
 'chart-axis':'坐标轴与刻度文字','chart-grid':'绘图区分隔线','chart-text':'图表正文','chart-surface':'图表背景','chart-hover':'数据悬停背景','chart-focus':'图表焦点指示',
}
export function chartThemeVariables(inherited:CSSProperties):CSSProperties {
 const vars=inherited as Record<string,string>
 const surface=normalizeHex(String(vars['--chart-surface']??vars['--surface-primary']??'#FFFFFF'))
 const brand=normalizeHex(String(vars['--brand-primary']??''))
 const brandStroke=surface&&brand&&contrastRatio(brand,surface)<3
  ? readableForeground(surface)
  : 'var(--brand-primary)'
 const dark=surface&&contrastRatio('#FFFFFF',surface)>contrastRatio('#000000',surface)
 const colors=palettes[dark?'dark':'light']
 return {
  '--chart-1':brandStroke,
  ...Object.fromEntries(colors.map((color,index)=>[`--chart-${index+2}`,color])),
  '--chart-axis':'var(--text-secondary)','--chart-grid':'var(--border-default)',
  '--chart-text':'var(--text-primary)','--chart-surface':'var(--surface-primary)',
  '--chart-hover':'var(--surface-secondary)','--chart-focus':brandStroke,
  ...Object.fromEntries(Object.entries(vars).filter(([key])=>key.startsWith('--chart-'))),
 } as CSSProperties
}
