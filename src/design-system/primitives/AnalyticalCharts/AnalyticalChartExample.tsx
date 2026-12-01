import {DSScatterChart} from './ScatterChart'
import {DSHeatmapChart} from './HeatmapChart'
import {DSFunnelChart} from './FunnelChart'
import {DSWaterfallChart} from './WaterfallChart'
import {analyticalChartDemoCase} from '../../analytical-chart-demo-data'
export function AnalyticalChartExample({id,variant='default'}:{id:string;variant?:string;disabled?:boolean}){
 const demo=analyticalChartDemoCase(id,variant)
 if(demo?.component==='DSScatterChart')return <DSScatterChart {...demo.props}/>
 if(demo?.component==='DSHeatmapChart')return <DSHeatmapChart {...demo.props}/>
 if(demo?.component==='DSFunnelChart')return <DSFunnelChart {...demo.props}/>
 if(demo?.component==='DSWaterfallChart')return <DSWaterfallChart {...demo.props}/>
 return null
}
