import assert from 'node:assert/strict'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { createHash } from 'node:crypto'

const version='0.5.2'
const out=resolve(process.argv[2]??`artifacts/workspace-design-remote/team-skill-${version}`)
const downloads=resolve('public/downloads')
const localSkill=await readFile(new URL('./project-resource-list/SKILL.md',import.meta.url),'utf8')
const portableSkill=localSkill
assert.ok(!/127\.0\.0\.1|localhost|[A-Z]:\\/i.test(portableSkill),'Generic Skill must not contain project or machine-specific material')
for(const required of ['list_authorized_design_sources','layoutArtifact','Offline project material','same-version executable component package','template-list','template-detail','template-form','template-tree','template-dashboard','template-ai-chat','template-kanban','template-calendar','resolvedPageLayout'])assert.ok(portableSkill.includes(required),required)
const skill=join(out,'project-resource-list')
await mkdir(skill,{recursive:true})
await writeFile(join(skill,'SKILL.md'),portableSkill)
// Package existing captured guidance and its licensing; no project data/runtime.
const guide=JSON.parse(await readFile('src/data/generated/layout-planning-guidance.json','utf8'))
const contents={'SKILL.md':portableSkill,'PLANNING.md':guide.markdown,'PLANNING-SOURCES.json':JSON.stringify(guide.provenance,null,2),'planning-upstream/SOURCE-LOCK.json':JSON.stringify(guide.provenance.upstream,null,2),'licenses/impeccable/LICENSE':guide.licenseTexts.LICENSE,'licenses/impeccable/NOTICE.md':guide.licenseTexts['NOTICE.md']}
// Pin each reviewed public member, including planning sources and notices.
const publicFiles=JSON.parse(await readFile(new URL('./project-resource-list/public-files.json',import.meta.url),'utf8'))
const memberHashes=Object.fromEntries(Object.entries(contents).map(([file,content])=>[file,createHash('sha256').update(content).digest('hex')]))
assert.deepEqual(memberHashes,publicFiles,'Public Skill inputs changed; review every changed member before updating public-files.json')
const locals=[],centrals=[];let offset=0
for(const [path,content] of Object.entries(contents)){
 assert.equal(typeof content,'string',path)
 const name=Buffer.from('project-resource-list/'+path),data=Buffer.from(content)
 let crc=0xffffffff;for(const byte of data){crc^=byte;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}crc=(crc^0xffffffff)>>>0
 const local=Buffer.alloc(30);local.writeUInt32LE(0x04034b50);local.writeUInt16LE(20,4);local.writeUInt16LE(0x800,6);local.writeUInt32LE(crc,14);local.writeUInt32LE(data.length,18);local.writeUInt32LE(data.length,22);local.writeUInt16LE(name.length,26)
 const central=Buffer.alloc(46);central.writeUInt32LE(0x02014b50);central.writeUInt16LE(20,4);central.writeUInt16LE(20,6);central.writeUInt16LE(0x800,8);central.writeUInt32LE(crc,16);central.writeUInt32LE(data.length,20);central.writeUInt32LE(data.length,24);central.writeUInt16LE(name.length,28);central.writeUInt32LE(offset,42)
 locals.push(local,name,data);centrals.push(central,name);offset+=local.length+name.length+data.length
}
const central=Buffer.concat(centrals),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(Object.keys(contents).length,8);end.writeUInt16LE(Object.keys(contents).length,10);end.writeUInt32LE(central.length,12);end.writeUInt32LE(offset,16)
const zip=Buffer.concat([...locals,central,end]),hash=value=>createHash('sha256').update(value).digest('hex')
await mkdir(downloads,{recursive:true})
const archive=`project-resource-list-${version}.zip`
await writeFile(join(downloads,archive),zip)
await writeFile(join(downloads,`project-resource-list-${version}.json`),JSON.stringify({name:'project-resource-list',version,archive,sha256:hash(zip),skillSha256:hash(portableSkill),sourceSha256:hash(localSkill),summary:['项目/版本显式选择；保存方案优先，再八类共享布局源码闭包，无匹配才组合','离线项目资料独立于通用Skill；runtime来源和冻结同版组件包要求明确','当前stdio到站点API与尚未部署的HTTP网关严格区分'],checks:{portableSkillMatchesSource:true,requiredGuidancePresent:true,noProjectSpecificContent:true}},null,2)+'\n')
await writeFile(join(downloads,'team-skill.json'),await readFile(join(downloads,`project-resource-list-${version}.json`)))
console.log(JSON.stringify({skill,archive:join(downloads,archive),sha256:hash(zip)}))

