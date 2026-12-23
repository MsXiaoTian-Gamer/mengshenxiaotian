export type VaultStatus = 'red' | 'yellow' | 'green'

export interface VaultCard {
  id: string
  category: string
  trigger: string
  question: string
  mistake: string
  answer30s: string
  keywords: string[]
  followUp: string
  status: VaultStatus
  source?: string
  updatedAt: string
}

export const VAULT_STATUS_META: Record<
  VaultStatus,
  { label: string; short: string; className: string }
> = {
  red: { label: '红灯 · 待攻克', short: '红灯', className: 'is-red' },
  yellow: { label: '黄灯 · 巩固中', short: '黄灯', className: 'is-yellow' },
  green: { label: '绿灯 · 已掌握', short: '绿灯', className: 'is-green' },
}

export const VAULT_CATEGORIES = [
  '表达与口误',
  'Unity 3C / 镜头',
  '架构 / 设计模式',
  '异步 / UniTask',
  '算法 / 寻路',
  '性能优化 / UGUI',
  'C# 基础',
] as const
