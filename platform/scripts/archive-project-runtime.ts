import { thirdPartyNotices } from './third-party-notices'
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { listFiles, sha256, type RuntimeArchive } from '../server/runtime-archive'
import { writeRuntimeArchive } from '../server/runtime-archive-writer'
import { computeRuntimeIdentity } from './runtime-identity'
import identity from '../src/data/generated/runtime-build.json'
export async function archiveProjectRuntime(runtimeRoot = 'artifacts/runtime-builds', dist = 'dist-project-runtime', types = 'dist-project-types') {
  if (computeRuntimeIdentity().buildId !== identity.buildId) throw new Error('源码在构建期间发生变化，请重新构建。')
  const executable = await import(pathToFileURL(resolve(dist, 'runtime.js')).href)
  if (executable.RUNTIME_BUILD_ID !== identity.buildId) throw new Error('编译代码的运行时标识不一致。')
  return writeRuntimeArchive(runtimeRoot, identity.buildId, stage => {
    cpSync(dist, join(stage, 'dist'), { recursive: true })
    cpSync(types, join(stage, 'types'), { recursive: true })
    mkdirSync(join(stage, 'types/runtime/vendor'), { recursive: true })
    cpSync('src/runtime/vendor/runtime.d.ts', join(stage, 'types/runtime/vendor/runtime.d.ts'))
    cpSync('src/runtime/vendor/types', join(stage, 'types/runtime/vendor/types'), { recursive: true })
    for (const path of listFiles(join(stage, 'types')).filter(path => path.endsWith('.d.ts'))) {
      const file = join(stage, 'types', path)
      writeFileSync(file, readFileSync(file, 'utf8').replace(/^import ['"][^'"\n]+\.css['"];?\n/gm, ''))
    }
    const notices = thirdPartyNotices()
    writeFileSync(join(stage, 'THIRD_PARTY_NOTICES.md'), notices)
    const ariaVersion = JSON.parse(readFileSync('node_modules/react-aria-components/package.json','utf8')).version
    const manifest: RuntimeArchive = { schema: 'project-runtime-archive/1', buildId: identity.buildId, peerDependencies: { react: '^19.1.1', 'react-dom': '^19.1.1' }, declarationDependencies: {'react-aria-components':ariaVersion}, files: listFiles(stage).map(path => { const data = readFileSync(join(stage, path)); return { path, bytes: data.length, sha256: sha256(data) } }) }
    writeFileSync(join(stage, 'runtime-archive.json'), JSON.stringify(manifest, null, 2))
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const archive = await archiveProjectRuntime()
  console.log(archive.created ? `Runtime archived: ${archive.directory}` : `Runtime archive already verified: ${identity.buildId}`)
}
