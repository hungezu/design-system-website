import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {inflateRawSync} from 'node:zlib'
import {templateChoices} from '../src/services/template-selection'
import guide from '../src/data/generated/layout-planning-guidance.json'
const hash=(b:string|Buffer)=>createHash('sha256').update(b).digest('hex')
const files=readdirSync('public/downloads').filter(n=>/^project-resource-list-[\d.]+\.json$/.test(n)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}))
const manifest=JSON.parse(readFileSync('public/downloads/'+files.at(-1),'utf8')),zip=readFileSync('public/downloads/'+manifest.archive),source=readFileSync('integrations/workspace-design/project-resource-list/SKILL.md')
assert.deepEqual(JSON.parse(readFileSync('public/downloads/team-skill.json','utf8')),manifest);assert.equal(hash(zip),manifest.sha256);assert.equal(hash(source),manifest.sourceSha256)
const entries:Record<string,string>={};let offset=0
while(zip.readUInt32LE(offset)===0x04034b50){const method=zip.readUInt16LE(offset+8),size=zip.readUInt32LE(offset+18),n=zip.readUInt16LE(offset+26),extra=zip.readUInt16LE(offset+28),name=zip.subarray(offset+30,offset+30+n).toString(),start=offset+30+n+extra,data=zip.subarray(start,start+size);assert.ok([0,8].includes(method));entries[name]=(method===8?inflateRawSync(data):data).toString();offset=start+size}
assert.equal(entries['project-resource-list/SKILL.md'],source.toString());assert.equal(hash(source),manifest.skillSha256)
assert.equal(entries['project-resource-list/PLANNING.md'],guide.markdown)
assert.deepEqual(JSON.parse(entries['project-resource-list/PLANNING-SOURCES.json']),guide.provenance)
assert.deepEqual(JSON.parse(entries['project-resource-list/planning-upstream/SOURCE-LOCK.json']),guide.provenance.upstream)
for(const name of ['LICENSE','NOTICE.md'])assert.equal(entries['project-resource-list/licenses/impeccable/'+name],guide.licenseTexts[name as 'LICENSE'|'NOTICE.md'])
assert.equal(Object.keys(entries).length,6)
for(const scene of templateChoices)assert.ok(source.toString().includes(scene.id),scene.id)
for(const name of ['REMOTE.md','CLIENTS.md']){const text=readFileSync('integrations/workspace-design/'+name,'utf8');assert.ok(text.includes(manifest.version));assert.ok(text.includes('八类'));assert.ok(!text.includes('六类'));assert.ok(text.includes('未部署'))}
if(process.env.SKILL_VERIFY_ORIGIN){for(const file of [manifest.archive,files.at(-1)!,'team-skill.json']){const r=await fetch(new URL('/downloads/'+file,process.env.SKILL_VERIFY_ORIGIN));assert.equal(r.status,200);assert.equal(hash(Buffer.from(await r.arrayBuffer())),hash(readFileSync('public/downloads/'+file)))}}
console.log(JSON.stringify({version:manifest.version,scenes:templateChoices.length,files:Object.keys(entries).length,zipSha256:hash(zip),httpChecked:Boolean(process.env.SKILL_VERIFY_ORIGIN),pass:true}))
