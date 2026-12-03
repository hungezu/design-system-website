import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { writeRuntimeArchive } from './runtime-archive-writer'
import { listFiles, readRuntimeArchive, sha256, type RuntimeArchive } from './runtime-archive'

const buildId = `sha256:${'c'.repeat(64)}`
function populate(stage: string, content = 'original runtime') {
  for (const [path, bytes] of Object.entries({ 'dist/runtime.js': content, 'dist/style.css': '.test{}', 'types/delivery/project-runtime.d.ts': 'export {}', 'THIRD_PARTY_NOTICES.md': 'fixture notice' })) {
    mkdirSync(dirname(join(stage, path)), { recursive: true })
    writeFileSync(join(stage, path), bytes)
  }
  const manifest: RuntimeArchive = { schema: 'project-runtime-archive/1', buildId, peerDependencies: { react: '^19.1.1' }, files: listFiles(stage).map(path => { const data = readFileSync(join(stage, path)); return { path, bytes: data.length, sha256: sha256(data) } }) }
  writeFileSync(join(stage, 'runtime-archive.json'), JSON.stringify(manifest))
}

test('运行时归档同卷暂存、原子发布、不可覆盖及异常清理', async t => {
  const fixture = mkdtempSync(join(tmpdir(), 'runtime-writer-test-'))
  const temporaryParent = join(fixture, 'os-temp')
  mkdirSync(temporaryParent)
  try {
    await t.test('同卷在临时父目录生成，发布后完整校验且清理stage', () => {
      const root = join(fixture, 'same-device'), directory = join(root, buildId.slice(7))
      let stagePath = ''
      const result = writeRuntimeArchive(root, buildId, stage => {
        stagePath = stage
        assert.equal(dirname(dirname(stage)), temporaryParent)
        assert.equal(existsSync(directory), false)
        populate(stage)
        assert.equal(existsSync(directory), false)
      }, { temporaryParent })
      assert.equal(result.created, true)
      assert.equal(result.directory, directory)
      assert.deepEqual(readRuntimeArchive(root, buildId).manifest, result.manifest)
      assert.equal(existsSync(stagePath), false)
      assert.equal(readFileSync(join(directory, 'dist/runtime.js'), 'utf8'), 'original runtime')
      assert.deepEqual(readdirSync(temporaryParent), [])
    })

    await t.test('不同卷模拟时选择归档父目录，不尝试跨卷复制发布', () => {
      const root = join(fixture, 'different-device')
      let stagePath = ''
      const result = writeRuntimeArchive(root, buildId, stage => {
        stagePath = stage
        assert.equal(dirname(dirname(stage)), root)
        populate(stage)
      }, { temporaryParent, deviceFor: path => path === temporaryParent ? 1 : 2 })
      assert.equal(result.created, true)
      assert.equal(existsSync(stagePath), false)
      assert.deepEqual(readdirSync(root), [buildId.slice(7)])
    })

    await t.test('已存在的有效归档只校验，不执行写入回调', () => {
      const root = join(fixture, 'same-device'), directory = join(root, buildId.slice(7))
      const before = listFiles(directory).map(path => [path, readFileSync(join(directory, path))])
      const result = writeRuntimeArchive(root, buildId, () => { assert.fail('已有归档不应重新生成') }, { temporaryParent })
      assert.equal(result.created, false)
      assert.deepEqual(listFiles(directory).map(path => [path, readFileSync(join(directory, path))]), before)
    })

    await t.test('并发出现的有效归档保留原字节，当前stage丢弃并清理', () => {
      const root = join(fixture, 'concurrent-valid'), directory = join(root, buildId.slice(7))
      const existing = join(fixture, 'same-device', buildId.slice(7))
      let stagePath = ''
      const result = writeRuntimeArchive(root, buildId, stage => {
        stagePath = stage
        populate(stage, 'must not replace the existing archive')
        cpSync(existing, directory, { recursive: true })
      }, { temporaryParent })
      assert.equal(result.created, false)
      assert.equal(readFileSync(join(directory, 'dist/runtime.js'), 'utf8'), 'original runtime')
      assert.equal(existsSync(stagePath), false)
    })

    await t.test('生成失败清理部分stage，保留原错误且不暴露最终目录', () => {
      const root = join(fixture, 'failed-populate'), failure = new Error('populate failed')
      let stagePath = ''
      assert.throws(() => writeRuntimeArchive(root, buildId, stage => {
        stagePath = stage
        writeFileSync(join(stage, 'partial.txt'), 'partial')
        throw failure
      }, { temporaryParent }), error => error === failure)
      assert.equal(existsSync(stagePath), false)
      assert.deepEqual(readdirSync(root), [])
    })

    await t.test('发布前校验拒绝缺失或损坏资产，清理stage后同一构建可重试', () => {
      for (const defect of ['missing-manifest', 'missing-file', 'checksum']) {
        const root = join(fixture, `bad-${defect}`), directory = join(root, buildId.slice(7))
        let stagePath = ''
        assert.throws(() => writeRuntimeArchive(root, buildId, stage => {
          stagePath = stage
          populate(stage)
          if (defect === 'missing-manifest') unlinkSync(join(stage, 'runtime-archive.json'))
          else if (defect === 'missing-file') unlinkSync(join(stage, 'dist/style.css'))
          else writeFileSync(join(stage, 'dist/runtime.js'), 'bad checksum')
        }, { temporaryParent }))
        assert.equal(existsSync(stagePath), false)
        assert.equal(existsSync(directory), false)
        assert.deepEqual(readdirSync(temporaryParent), [])
        assert.equal(writeRuntimeArchive(root, buildId, stage => populate(stage), { temporaryParent }).created, true)
        readRuntimeArchive(root, buildId)
      }
    })

    await t.test('并发出现的无效目标拒绝覆盖，校验失败也清理当前stage', () => {
      const root = join(fixture, 'concurrent-invalid'), directory = join(root, buildId.slice(7))
      let stagePath = ''
      assert.throws(() => writeRuntimeArchive(root, buildId, stage => {
        stagePath = stage
        populate(stage)
        mkdirSync(directory)
      }, { temporaryParent }), /缺少匹配的组件代码归档/)
      assert.equal(existsSync(stagePath), false)
      assert.deepEqual(readdirSync(directory), [])
    })

    await t.test('已有归档校验失败时继续报错，禁止重建掩盖篡改', () => {
      const root = join(fixture, 'same-device'), runtime = join(root, buildId.slice(7), 'dist/runtime.js')
      writeFileSync(runtime, 'tampered')
      assert.throws(() => writeRuntimeArchive(root, buildId, () => { assert.fail('篡改归档不应被覆盖') }, { temporaryParent }), /归档内容校验失败/)
      assert.equal(readFileSync(runtime, 'utf8'), 'tampered')
    })
  } finally {
    rmSync(fixture, { recursive: true, force: true })
  }
})
