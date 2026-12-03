import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path, { join } from 'node:path'
import { test } from 'node:test'
import { installedPackageEntry, installedPackageRoot, isDirectoryDescendant } from '../scripts/delivery-paths'
import { NpmProcessError, resolveNpmCli, runNpm, runNpmSync } from './npm-process'

test('npm 直接 CLI 调用保留独立参数、失败诊断及重试能力', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'npm args & literal-'))
  try {
    const cli = join(directory, 'npm-cli.js')
    writeFileSync(cli, `const args=process.argv.slice(2);if(args[0]==='fail'){console.error('diagnostic stderr');console.log('diagnostic stdout');process.exit(7)}console.log(JSON.stringify(args))`)
    const options = { cwd: directory, env: { ...process.env, npm_execpath: cli } }
    const args = ['pack', 'space argument', 'a&b', '%PATH%', '!value!', '$(echo unsafe)', '"quoted"', '^caret', ';semicolon']
    assert.deepEqual(JSON.parse(runNpmSync(args, options)), args)
    assert.deepEqual(JSON.parse(await runNpm(args, options)), args)
    const expectedFailure = (error: unknown) => {
      assert.ok(error instanceof NpmProcessError)
      assert.equal(error.code, 'NPM_EXIT_7')
      assert.match(String(error.diagnostics.stderr), /diagnostic stderr/)
      assert.match(String(error.diagnostics.stdout), /diagnostic stdout/)
      assert.equal(error.diagnostics.executable, process.execPath)
      return true
    }
    assert.throws(() => runNpmSync(['fail'], options), expectedFailure)
    await assert.rejects(runNpm(['fail'], options), expectedFailure)
    assert.deepEqual(JSON.parse(await runNpm(['retry'], options)), ['retry'])
    assert.throws(() => resolveNpmCli({ npm_execpath: join(directory, 'missing/npm-cli.js') }), (error: unknown) => error instanceof NpmProcessError && error.code === 'NPM_CLI_NOT_FOUND')
  } finally { rmSync(directory, { recursive: true, force: true }) }
})

test('真实 npm 在含空格和命令元字符的路径打包，并安装为独立 Consumer 包', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'npm delivery-'))
  try {
    const source = join(directory, 'package source & percent% caret^'), packed = join(directory, 'pack output & literal%'), consumer = join(directory, 'consumer')
    for (const dir of [source, packed, consumer]) mkdirSync(dir)
    writeFileSync(join(source, 'package.json'), JSON.stringify({ name: '@local/delivery-process-test', version: '1.0.0', scripts: { prepack: 'node -e "process.exit(123)"' }, files: ['index.js'] }))
    writeFileSync(join(source, 'index.js'), 'module.exports = 1')
    writeFileSync(join(consumer, 'package.json'), JSON.stringify({ name: 'isolated-delivery-consumer', private: true }))
    const result = JSON.parse(await runNpm(['pack', '--ignore-scripts', '--json', '--pack-destination', packed, '--cache', join(directory, 'cache')], { cwd: source })) as Array<{ filename: string }>
    const archive = join(packed, result[0].filename)
    assert.ok(readFileSync(archive).length > 0)
    runNpmSync(['install', archive, '--ignore-scripts', '--no-audit', '--no-fund', '--package-lock=false', '--offline', '--cache', join(directory, 'cache')], { cwd: consumer })
    const modules = join(consumer, 'node_modules'), installed = installedPackageRoot(join(modules, '@local/delivery-process-test'), modules)
    assert.equal(installedPackageEntry(installed, './index.js'), join(installed, 'index.js'))
    assert.throws(() => installedPackageEntry(installed, '../../../package.json'), /实际安装包目录/)
    assert.throws(() => installedPackageEntry(installed, join(source, 'index.js')), /实际安装包目录/)
    symlinkSync(source, join(modules, '@local/source-link'), process.platform === 'win32' ? 'junction' : 'dir')
    assert.throws(() => installedPackageRoot(join(modules, '@local/source-link'), modules), /源码软链接/)
    symlinkSync(source, join(installed, 'linked-directory'), process.platform === 'win32' ? 'junction' : 'dir')
    assert.throws(() => installedPackageEntry(installed, './linked-directory/index.js'), /实际安装包目录/)
    const linkedModules = join(consumer, 'linked-modules')
    symlinkSync(source, linkedModules, process.platform === 'win32' ? 'junction' : 'dir')
    mkdirSync(join(source, 'nested-package'))
    assert.throws(() => installedPackageRoot(join(linkedModules, 'nested-package'), linkedModules), /源码软链接/)
  } finally { rmSync(directory, { recursive: true, force: true }) }
})

test('npm 同步和异步真实挂起后及时超时，保留超时上限及信号并可重试', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'npm-timeout-'))
  try {
    const cli = join(directory, 'npm-cli.js')
    writeFileSync(cli, `if(process.argv[2]==='hang'){console.error('waiting for timeout');setInterval(()=>{},1000)}else{console.log('retry succeeded')}`)
    const options = { cwd: directory, env: { ...process.env, npm_execpath: cli }, timeout: 150 }
    const expectedTimeout = (error: unknown) => {
      assert.ok(error instanceof NpmProcessError)
      assert.equal(error.code, 'NPM_TIMEOUT')
      assert.equal(error.diagnostics.timeoutMs, 150)
      assert.equal(error.diagnostics.signal, 'SIGTERM')
      assert.ok(error.cause)
      assert.match(error.message, /超过 150 ms/)
      return true
    }
    await assert.rejects(runNpm(['hang'], options), expectedTimeout)
    assert.throws(() => runNpmSync(['hang'], options), expectedTimeout)
    assert.match(await runNpm(['retry'], { ...options, timeout: 5_000 }), /retry succeeded/)
    assert.match(runNpmSync(['retry'], { ...options, timeout: 5_000 }), /retry succeeded/)
  } finally { rmSync(directory, { recursive: true, force: true }) }
})

test('安装目录边界兼容 Windows/POSIX，拒绝根本身、前缀同名目录与跨盘路径', () => {
  assert.equal(isDirectoryDescendant('C:\\consumer\\node_modules', 'C:\\consumer\\node_modules\\@local\\design-system', path.win32), true)
  assert.equal(isDirectoryDescendant('C:\\Consumer\\node_modules', 'c:\\consumer\\node_modules\\@local\\design-system', path.win32), true)
  assert.equal(isDirectoryDescendant('C:\\consumer\\node_modules', 'C:\\consumer\\node_modules', path.win32), false)
  assert.equal(isDirectoryDescendant('C:\\consumer\\node_modules', 'C:\\consumer\\node_modules-other\\design-system', path.win32), false)
  assert.equal(isDirectoryDescendant('C:\\consumer\\node_modules', 'D:\\consumer\\node_modules\\design-system', path.win32), false)
  assert.equal(isDirectoryDescendant('/consumer/node_modules', '/consumer/node_modules/@local/design-system', path.posix), true)
  assert.equal(isDirectoryDescendant('/consumer/node_modules', '/consumer/node_modules-other/design-system', path.posix), false)
  assert.equal(isDirectoryDescendant('/consumer/node_modules', '/consumer/src', path.posix), false)
})
