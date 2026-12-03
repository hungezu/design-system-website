import { createHash } from 'node:crypto'
import { copyFile, cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const site = fileURLToPath(new URL('../', import.meta.url))
const publicDir = path.join(site, 'public')
const repo = path.resolve(site, '..')
const sceneSource = path.join(repo, 'examples', 'scenes')
const release = JSON.parse(await readFile(fileURLToPath(import.meta.resolve('@design-workspace/scene-generation-sample/release.json')), 'utf8'))
const version = JSON.parse(await readFile(path.join(repo, 'package.json'), 'utf8')).version
if (release.projectId !== 'scene-generation-sample' || release.releaseVersion !== version)
  throw new Error('Install the scene package from this release before building the website.')

const downloadDir = path.join(publicDir, 'downloads')
await mkdir(downloadDir, {recursive:true})
const archives = {}
for (const name of ['catalog-acceptance', 'scene-generation-sample']) {
  const file = `design-workspace-${name}-${version}.tgz`
  const source = path.join(repo, 'packages', file)
  const bytes = await readFile(source)
  archives[name] = {file, sha256:createHash('sha256').update(bytes).digest('hex')}
  await copyFile(source, path.join(downloadDir, file))
}

const scenes = (await readdir(sceneSource)).filter(file => file.endsWith('.tsx')).map(file => file.slice(0,-4)).sort()
const work = await mkdtemp(path.join(site, '.scene-build-'))
const out = path.join(publicDir, 'generated-scenes-current')
try {
  await cp(path.join(site, 'tooling', 'scene-preview'), work, {recursive:true})
  await cp(sceneSource, path.join(work, 'scenes'), {recursive:true})
  await build({
    configFile:false, root:work, base:'./', publicDir:false,
    esbuild:{jsx:'automatic'}, logLevel:'warn',
    build:{outDir:out,emptyOutDir:true},
  })
} finally {
  // mkdtemp creates this unique working folder directly inside the platform project.
  if (path.dirname(work) === path.resolve(site) && path.basename(work).startsWith('.scene-build-'))
    await rm(work, {recursive:true,force:true})
}

const priorUrl = path.join(publicDir,'generated-scenes')
await mkdir(priorUrl, {recursive:true})
const html = await readFile(path.join(out,'index.html'),'utf8')
// Both historical paths preserve the scene in the hash and use the same built assets.
await writeFile(path.join(priorUrl,'index.html'),html.replaceAll('./assets/', '../generated-scenes-current/assets/'))
const manifest = JSON.stringify({
  runtimeBuildId:release.runtimeBuildId, project:release.projectId, version,
  packageSha256:archives['scene-generation-sample'].sha256,
  scenes:scenes.map(key => 'template-'+key),
  entries:scenes.map(key => ({id:'template-'+key,href:'./index.html#'+key})),
  downloads:archives,
},null,2)+'\n'
await Promise.all([out,priorUrl].map(dir => writeFile(path.join(dir,'generation.json'),manifest)))
console.log(`Prepared ${scenes.length} synthetic scenes and two version ${version} local downloads.`)
