import {DSBoxPlotChart,DSBulletChart,DSSparklineChart,DSTreemapChart} from './index'
import {analyticalChartDemoCase} from '../../analytical-chart-demo-data'
export function MetricChartExample({id,demoVariant='default'}:{id:string;demoVariant?:string}){
 const demo=analyticalChartDemoCase(id,demoVariant)
 if(demo?.component==='DSBoxPlotChart')return <DSBoxPlotChart {...demo.props}/>
 if(demo?.component==='DSTreemapChart')return <DSTreemapChart {...demo.props}/>
 if(demo?.component==='DSBulletChart')return <DSBulletChart {...demo.props}/>
 if(demo?.component==='DSSparklineChart')return <DSSparklineChart {...demo.props}/>
 return null
}
