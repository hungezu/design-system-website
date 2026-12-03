import { execFile, execFileSync } from 'node:child_process'
import { existsSync, realpathSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, delimiter, dirname, isAbsolute, join, resolve } from 'node:path'
import { promisify } from 'node:util'

const exec = promisify(execFile)
type NpmOptions = { cwd: string; env?: NodeJS.ProcessEnv; timeout?: number; maxBuffer?: number }

export class NpmProcessError extends Error {
  constructor(message: string, readonly code: string, readonly diagnostics: Record<string, unknown>, cause?: unknown) {
    super(message, { cause })
    this.name = 'NpmProcessError'
  }
}

/** Resolve JavaScript, never a .cmd/.ps1 shim: all arguments remain execFile arguments. */
export function resolveNpmCli(env: NodeJS.ProcessEnv = process.env, nodeExecutable = process.execPath): string {
  if (env.npm_execpath && /(?:^|[\\/])npm-cli\.js$/i.test(env.npm_execpath)) {
    const cli = resolve(env.npm_execpath)
    if (existsSync(cli)) return cli
    throw new NpmProcessError('npm CLI 不存在，请检查 npm_execpath 或重新安装 npm。', 'NPM_CLI_NOT_FOUND', { cli })
  }
  const nodeDirectory = dirname(nodeExecutable)
  const candidates = [join(nodeDirectory, 'node_modules/npm/bin/npm-cli.js'), join(nodeDirectory, '../lib/node_modules/npm/bin/npm-cli.js')]
  try { candidates.push(join(dirname(createRequire(import.meta.url).resolve('npm/package.json')), 'bin/npm-cli.js')) } catch { /* npm may only be installed globally. */ }
  const path = Object.entries(env).find(([name]) => name.toLowerCase() === 'path')?.[1] ?? ''
  for (const directory of path.split(delimiter).filter(Boolean)) {
    candidates.push(join(directory, 'node_modules/npm/bin/npm-cli.js'), join(directory, '../lib/node_modules/npm/bin/npm-cli.js'))
    const executable = join(directory, 'npm')
    try { const target = realpathSync(executable); if (basename(target) === 'npm-cli.js') candidates.push(target) } catch { /* Not every PATH entry contains npm. */ }
  }
  const cli = candidates.find(candidate => isAbsolute(candidate) && existsSync(candidate))
  if (!cli) throw new NpmProcessError('找不到 npm CLI。请通过 npm script 启动，或安装与 Node 配套的 npm。', 'NPM_CLI_NOT_FOUND', { nodeExecutable })
  return cli
}

function failure(error: unknown, cli: string, args: string[], timeoutMs: number): NpmProcessError {
  const detail = error as { code?: string | number; status?: number; killed?: boolean; signal?: string; stdout?: string | Buffer; stderr?: string | Buffer; message?: string }
  const exitCode = typeof detail.code === 'number' ? detail.code : detail.status
  const timedOut = detail.code === 'ETIMEDOUT' || (detail.killed === true && detail.code == null)
  const code = timedOut ? 'NPM_TIMEOUT' : typeof exitCode === 'number' ? `NPM_EXIT_${exitCode}` : typeof detail.code === 'string' ? detail.code : 'NPM_PROCESS_FAILED'
  const stderr = String(detail.stderr ?? '').slice(-16_000)
  return new NpmProcessError(`npm ${args[0]} ${timedOut ? `超过 ${timeoutMs} ms` : '失败'}（${code}）${stderr ? `：${stderr}` : `：${detail.message ?? '无法启动子进程'}`}`, code, {
    executable: process.execPath, cli, args, timeoutMs, signal: detail.signal, stdout: String(detail.stdout ?? '').slice(-16_000), stderr,
  }, error)
}

export async function runNpm(args: string[], options: NpmOptions): Promise<string> {
  const cli = resolveNpmCli(options.env)
  const timeout = options.timeout ?? 120_000
  try {
    const { stdout } = await exec(process.execPath, [cli, ...args], { ...options, encoding: 'utf8', timeout, maxBuffer: options.maxBuffer ?? 1_000_000, windowsHide: true, shell: false })
    return stdout
  } catch (error) { throw failure(error, cli, args, timeout) }
}

export function runNpmSync(args: string[], options: NpmOptions): string {
  const cli = resolveNpmCli(options.env)
  const timeout = options.timeout ?? 120_000
  try {
    return execFileSync(process.execPath, [cli, ...args], { ...options, encoding: 'utf8', timeout, maxBuffer: options.maxBuffer ?? 1_000_000, windowsHide: true, shell: false, stdio: 'pipe' })
  } catch (error) { throw failure(error, cli, args, timeout) }
}
