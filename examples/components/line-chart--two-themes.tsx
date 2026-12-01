import { useState } from "react"
import { ProjectTheme, DSLineChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [mode,setMode] = useState<"light"|"dark">("light")
  const surfaces = {"light":{"--surface-canvas":"#F2F3F5","--surface-primary":"#FFFFFF","--surface-secondary":"#F7F8FA","--text-primary":"#1D2129","--text-secondary":"#4E5969","--border-default":"#E5E6EB","--chart-1":"var(--brand-primary)","--chart-2":"oklch(0.6 0.118 184.704)","--chart-3":"oklch(0.398 0.07 227.392)","--chart-4":"oklch(0.828 0.189 84.429)","--chart-5":"oklch(0.769 0.188 70.08)","--chart-axis":"#4E5969","--chart-grid":"#E5E6EB","--chart-text":"#1D2129","--chart-surface":"#FFFFFF","--chart-hover":"#F7F8FA","--chart-focus":"var(--brand-primary)"},"dark":{"--surface-canvas":"#111417","--surface-primary":"#1F2428","--surface-secondary":"#2B3137","--text-primary":"#F5F7FA","--text-secondary":"#C4CAD1","--border-default":"#3A424A","--chart-1":"var(--brand-primary)","--chart-2":"oklch(0.696 0.17 162.48)","--chart-3":"oklch(0.769 0.188 70.08)","--chart-4":"oklch(0.627 0.265 303.9)","--chart-5":"oklch(0.645 0.246 16.439)","--chart-axis":"#C4CAD1","--chart-grid":"#3A424A","--chart-text":"#F5F7FA","--chart-surface":"#1F2428","--chart-hover":"#2B3137","--chart-focus":"var(--brand-primary)"}}
  return (
    <ProjectTheme>
      <><div role="group" aria-label="图表示例主题"><button type="button" aria-pressed={mode==="light"} onClick={()=>setMode("light")}>浅色</button><button type="button" aria-pressed={mode==="dark"} onClick={()=>setMode("dark")}>深色</button></div><DSLineChart interpolation="linear" seriesLineStyles={{"secondary":"dashed"}} style={surfaces[mode] as import("react").CSSProperties} /></>
    </ProjectTheme>
  )
}
