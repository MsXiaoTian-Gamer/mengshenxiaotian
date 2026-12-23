// 将本地明文 JSON 错题文件加密生成 src/data/interviewVault.encrypted.ts
// 用法：node scripts/encrypt-vault.mjs <plaintext.json> <password>
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')

const [, , inputFile, password] = process.argv
if (!inputFile || !password) {
  console.error('用法: node scripts/encrypt-vault.mjs <plaintext.json> <password>')
  process.exit(1)
}

const rawJson = fs.readFileSync(path.resolve(inputFile), 'utf8')
// 校验合法 JSON
const parsed = JSON.parse(rawJson)
if (!Array.isArray(parsed)) {
  console.error('错误: 输入 JSON 必须是错题数组。')
  process.exit(1)
}

const iterations = 120_000
const salt = crypto.randomBytes(16)
const iv = crypto.randomBytes(12)
const key = crypto.pbkdf2Sync(password, salt, iterations, 32, 'sha256')

const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
const encrypted = Buffer.concat([cipher.update(JSON.stringify(parsed), 'utf8'), cipher.final()])
const authTag = cipher.getAuthTag()
const combined = Buffer.concat([encrypted, authTag])

const payload = {
  v: 1,
  iterations,
  salt: salt.toString('base64'),
  iv: iv.toString('base64'),
  data: combined.toString('base64'),
  updatedAt: new Date().toISOString().slice(0, 10),
}

const outPath = path.join(root, 'src/data/interviewVault.encrypted.ts')
const content = [
  "import type { EncryptedVaultPayload } from '../lib/vaultCrypto'",
  '',
  '// 由 AES-256-GCM 加密生成；仓库与线上仅包含密文，不包含任何明文错题。',
  '// 更新方式：在 /interview-vault 解锁后点击「导出加密文件」，或运行 node scripts/encrypt-vault.mjs',
  `export const ENCRYPTED_INTERVIEW_VAULT: EncryptedVaultPayload | null = ${JSON.stringify(payload, null, 2)}`,
  '',
].join('\n')

fs.writeFileSync(outPath, content, 'utf8')
console.log(`已加密 ${parsed.length} 条错题 -> ${path.relative(root, outPath)}`)
