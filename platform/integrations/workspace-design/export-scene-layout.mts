import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync,existsSync,cpSync} from 'node:fs'
import {resolve,join,dirname,sep} from 'node:path'
import {createHash} from 'node:crypto'
import {canonicalJson} from '../../src/services/release-snapshot'
const [input,out,matchingRuntime,mode='embedded']=process.argv.slice(2)
assert.ok(['embedded','standalone'].includes(mode),'Fourth argument must be embedded or standalone; legacy three-argument calls remain embedded')
const hostTag=mode==='standalone'?'div':'main'
assert.ok(input&&out&&matchingRuntime,'Provide a captured contract, a new output folder and its matching runtime package directory')
const lock=JSON.parse(readFileSync(resolve('package-lock.json'),'utf8'))
const contract=JSON.parse(readFileSync(resolve(input),'utf8')),artifact=contract.layoutArtifact
const workspaceGap=contract.resolvedPageLayout?.shell.frameGap??contract.projectLayout?.layouts?.shell.frameGap??16
// Public captured shell roles: row top + bottom gap + frame padding + its two 1px borders.
// The bootstrap renders no shell header/sidebar, so no unrendered header is subtracted.
const frameInsets=contract.projectShell?Number(contract.projectShell.appearance.topGap??0)+Number(contract.resolvedPageLayout?.shell.frameGap??contract.projectShell.geometry.frameGap??0)+2*Number(contract.projectShell.appearance.framePadding??0)+2:0
assert.ok(Number.isFinite(frameInsets)&&frameInsets>=0&&frameInsets<=400,'Invalid captured shell insets')
assert.ok(Number.isInteger(workspaceGap)&&workspaceGap>=0&&workspaceGap<=48,'Invalid captured workspace gap')
assert.equal(artifact?.status,'available','No approved captured layout source available')
const {status,sourceMode,sha256,...source}=artifact
assert.ok(sourceMode===undefined||sourceMode==='full','Fetch this same selected layout with layoutSource=full before exporting')
const hash=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex')
assert.equal(hash(canonicalJson(source)),sha256,'Layout source digest mismatch')
const output=resolve(out);assert.ok(!existsSync(output),'Never overwrite a consumer workspace')
assert.ok(contract.source?.project?.id&&contract.source.version&&contract.source.runtimeBuildId)
mkdirSync(output,{recursive:true})
for(const file of artifact.files){assert.ok(!file.path.includes('\\')&&!file.path.split('/').includes('..')&&!file.path.startsWith('/')&&!file.path.includes(':'));assert.equal(hash(file.content),file.sha256);const target=resolve(output,file.path);assert.ok(target.startsWith(output+sep));mkdirSync(dirname(target),{recursive:true});writeFileSync(target,file.content)}
const runtimeRoot=resolve(matchingRuntime),frozenPackage=existsSync(join(runtimeRoot,'release.json'))
const runtimeEntry=frozenPackage?'index.js':'runtime.js',runtimeStyle=frozenPackage?'dist/style.css':'style.css'
const runtimeJs=readFileSync(join(runtimeRoot,frozenPackage?'dist/runtime.js':'runtime.js'),'utf8')
assert.ok(runtimeJs.includes(contract.source.runtimeBuildId),'Runtime source identity does not match the selected contract')
if(frozenPackage){const release=JSON.parse(readFileSync(join(runtimeRoot,'release.json'),'utf8'));assert.equal(release.projectId,contract.source.project.id);assert.equal(release.releaseVersion,contract.source.version)}
else assert.equal(contract.source.version,'draft','Frozen contracts require the matching project package, not a generic runtime')
cpSync(runtimeRoot,join(output,'runtime'),{recursive:true})
writeFileSync(join(output,'contract.json'),JSON.stringify(contract,null,2)+'\n')
writeFileSync(join(output,'package.json'),JSON.stringify({name:'isolated-scene-consumer',private:true,type:'module',scripts:{build:'vite build'},dependencies:{...artifact.dependencies,'react-dom':artifact.dependencies['react-dom']??artifact.dependencies.react},devDependencies:{vite:lock.packages['node_modules/vite'].version,typescript:lock.packages['node_modules/typescript'].version}},null,2)+'\n')
writeFileSync(join(output,'index.html'),'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,#root{margin:0;min-height:100%}</style><div id="root"></div><script type="module" src="/main.tsx"></script></html>')
writeFileSync(join(output,'main.tsx'),`import React from 'react';import{createRoot}from'react-dom/client';import{${artifact.entry.exportName} as SceneLayout}from'./${artifact.entry.path}';import contract from './contract.json';import '@scene-runtime/style.css';const gap=${workspaceGap},frameInsets=${frameInsets};createRoot(document.getElementById('root')!).render(<${hostTag} style={{padding:gap,boxSizing:'border-box',height:'100dvh','--project-shell-available-height':'calc(100dvh - '+(gap*2)+'px)','--scene-available-height':'calc(100dvh - '+(gap*2+frameInsets)+'px)'} as React.CSSProperties}><SceneLayout themeVariables={contract.theme.tokens} shellMode="${mode}"${contract.scene.structure?' layoutOverrides={{structure:'+JSON.stringify(contract.scene.structure)+'}}':''}${contract.projectShell?' projectShell={contract.projectShell}':''}${contract.resolvedPageLayout?' {...contract.resolvedPageLayout.props} resolvedPageLayout={contract.resolvedPageLayout} contract={contract}':''}/></${hostTag}>);\n`)
writeFileSync(join(output,'vite.config.ts'),`import{defineConfig}from'vite';import{fileURLToPath}from'node:url';export default defineConfig({resolve:{alias:[{find:'@scene-runtime/style.css',replacement:fileURLToPath(new URL('./runtime/${runtimeStyle}',import.meta.url))},{find:'@scene-runtime',replacement:fileURLToPath(new URL('./runtime/${runtimeEntry}',import.meta.url))}]},esbuild:{jsx:'automatic'}});\n`)
writeFileSync(join(output,'README.md'),`# Target project layout\n\nProject: ${contract.source.project.id}\nVersion: ${contract.source.version}\nScene: ${contract.scene.id} / ${contract.scene.variant}\nRuntime: ${contract.source.runtimeBuildId}\n\nThe contract and every layout source file are included; local repository paths and chat history are not required. Install the declared npm dependencies, then run npm run build. The copied runtime must be the matching approved package/runtime; this exporter verified its identity.\n\nApply target project theme.tokens through themeVariables. Resolve projectLayout shell and page overrides in your host; do not add duplicate navigation. Prefer a saved target-project page plan before this shared layout. Preserve prototype fields, actions, state and permission flow. Replace the demo data and handlers at the boundary below; demo scenarios are verification fixtures, not requirements for the user's business.\n\n${JSON.stringify(artifact.fixtureBoundary,null,2)}\n\nA generic Skill ZIP supplies the workflow, not the target project data or executable package. This folder supplies selected project data. The website base URL is not an HTTP MCP endpoint; the existing stdio bridge reads its protected API. No HTTP gateway URL is implied.\n`)
console.log(JSON.stringify({output,project:contract.source.project.id,version:contract.source.version,scene:contract.scene.id,files:artifact.files.length,layoutSha256:sha256}))
writeFileSync(join(output,'EXPORT-TOOL.json'),JSON.stringify({schema:'scene-export-tool/1',revision:'2026-11-16-shell-context-3',sourceReference:'integrations/workspace-design/export-scene-layout.mts',sourceSha256:hash(readFileSync(new URL(import.meta.url))),mode,frameInsets,cliBundled:false,inputChecksum:contract.source.checksum,runtimeBuildId:contract.source.runtimeBuildId},null,2))
writeFileSync(join(output,'README.md'),readFileSync(join(output,'README.md'),'utf8')+`\nExplicit shell mode: ${mode}. Embedded bootstrap supplies the host main; standalone bootstrap supplies a div and SceneLayout owns main. The captured projectShell is forwarded when present. Viewport height is supplied by the host bootstrap. The repository exporter itself is not bundled; its exact revision/hash is recorded in EXPORT-TOOL.json. Legacy three-argument exporter calls remain embedded; pass the fourth argument explicitly for new tasks.\n`)


