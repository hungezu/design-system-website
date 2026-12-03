import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { readRuntimeArchive } from '../server/runtime-archive'
import identity from '../src/data/generated/runtime-build.json'
import { computeRuntimeIdentity } from './runtime-identity'

export async function ensureProjectRuntime(runtimeRoot = resolve(process.env.WORKSPACE_RUNTIME_ARCHIVES ?? 'artifacts/runtime-builds')) {
  if (existsSync(join(runtimeRoot, identity.buildId.slice(7)))) return readRuntimeArchive(runtimeRoot, identity.buildId)
  if (computeRuntimeIdentity().buildId !== identity.buildId) {
    throw new Error('运行时标识与部署源码不一致。请使用同一构建的站点、服务和运行时归档。')
  }
  mkdirSync(runtimeRoot, { recursive: true })
  const stage = mkdtempSync(join(runtimeRoot, '.runtime-build-'))
  try {
    const [{ build }, { default: config }, { archiveProjectRuntime }] = await Promise.all([
      import('vite'), import('../vite.project-delivery.config'), import('./archive-project-runtime'),
    ])
    const dist = join(stage, 'dist'), types = join(stage, 'types')
    await build({ ...config, configFile: false, build: { ...config.build, outDir: dist } })
    execFileSync(process.execPath, [
      resolve('node_modules/typescript/bin/tsc'), '-p', 'tsconfig.project-delivery.json',
      '--outDir', types, '--tsBuildInfoFile', join(stage, 'types.tsbuildinfo'),
    ], { stdio: 'inherit', windowsHide: true })
    return await archiveProjectRuntime(runtimeRoot, dist, types)
  } finally {
    rmSync(stage, { recursive: true, force: true })
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { manifest } = await ensureProjectRuntime()
  console.log(`Project runtime verified: ${manifest.buildId}`)
}
