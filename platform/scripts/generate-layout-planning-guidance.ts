import{readFileSync,writeFileSync,mkdirSync}from'node:fs'
import{resolve,join}from'node:path'
import{createHash}from'node:crypto'
const root=resolve(import.meta.dirname,'..'),source=join(root,'docs/planning/platform-layout-planning-1.md'),bytes=readFileSync(source),markdown=bytes.toString('utf8')
if(!markdown.includes('platform-layout-planning/1'))throw Error('Planning source version missing')
const provenance=JSON.parse(readFileSync(join(root,'docs/planning/SOURCES.json'),'utf8'))
const licenseTexts=Object.fromEntries(['LICENSE','NOTICE.md'].map(name=>[name,readFileSync(join(root,'docs/planning/licenses',name),'utf8')]))
const sha256=createHash('sha256').update(bytes).digest('hex')
if(provenance.designSource?.sha256!==sha256)throw Error('Planning source digest must match the reviewed source manifest')
const value={id:'platform-layout-planning/1',licenseFiles:['licenses/impeccable/LICENSE','licenses/impeccable/NOTICE.md'],licenseTexts,markdown,provenance,sha256,status:'candidate'}
mkdirSync(join(root,'src/data/generated'),{recursive:true})
writeFileSync(join(root,'src/data/generated/layout-planning-guidance.json'),JSON.stringify(value,null,2)+'\n')
console.log(value.id+' '+value.sha256)
