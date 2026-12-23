// 客户端 AES-256-GCM 加解密工具（Web Crypto API，无第三方依赖）
// 线上打包与 Git 仓库仅存密文；输入密码后仅在当前浏览器内存中解密。

export interface EncryptedVaultPayload {
  v: 1
  iterations: number
  salt: string // base64
  iv: string // base64
  data: string // base64 (AES-GCM ciphertext + auth tag)
  updatedAt: string
}

const DEFAULT_ITERATIONS = 120_000
const enc = new TextEncoder()
const dec = new TextDecoder()

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64)
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i)
  }
  return out
}

async function deriveKey(password: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
    'deriveKey',
  ])
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function encryptVaultJson<T>(
  value: T,
  password: string,
  updatedAt = new Date().toISOString().slice(0, 10),
): Promise<EncryptedVaultPayload> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(password, salt, DEFAULT_ITERATIONS)
  const plaintext = enc.encode(JSON.stringify(value))
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    plaintext,
  )
  return {
    v: 1,
    iterations: DEFAULT_ITERATIONS,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    data: bytesToBase64(new Uint8Array(cipherBuf)),
    updatedAt,
  }
}

export async function decryptVaultJson<T>(
  payload: EncryptedVaultPayload,
  password: string,
): Promise<T> {
  const salt = base64ToBytes(payload.salt)
  const iv = base64ToBytes(payload.iv)
  const ciphertext = base64ToBytes(payload.data)
  const key = await deriveKey(password, salt, payload.iterations || DEFAULT_ITERATIONS)
  const plainBuf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    ciphertext as BufferSource,
  )
  return JSON.parse(dec.decode(plainBuf)) as T
}

export function formatEncryptedTsFile(payload: EncryptedVaultPayload): string {
  return [
    "import type { EncryptedVaultPayload } from '../lib/vaultCrypto'",
    '',
    '// 由 AES-256-GCM 加密生成；仓库与线上仅包含密文，不包含任何明文错题。',
    '// 更新方式：在 /interview-vault 解锁后点击「导出加密文件」，或运行 node scripts/encrypt-vault.mjs',
    `export const ENCRYPTED_INTERVIEW_VAULT: EncryptedVaultPayload | null = ${JSON.stringify(payload, null, 2)}`,
    '',
  ].join('\n')
}
