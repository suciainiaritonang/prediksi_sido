import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatIDR(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateStr))
}

export function formatVolume(volume: number): string {
  if (volume >= 1_000_000_000) return `${(volume / 1_000_000_000).toFixed(1)}M`
  if (volume >= 1_000_000) return `${(volume / 1_000_000).toFixed(1)}Jt`
  if (volume >= 1_000) return `${(volume / 1_000).toFixed(1)}Rb`
  return volume.toString()
}

export function getMapeColor(mape: number): string {
  if (mape < 10) return 'text-emerald-400'
  if (mape < 20) return 'text-blue-400'
  if (mape < 50) return 'text-amber-400'
  return 'text-red-400'
}

export function getMapeLabel(mape: number): { label: string; color: string; bg: string } {
  if (mape < 10) return { label: 'Sangat Baik', color: 'text-emerald-400', bg: 'bg-emerald-400/10' }
  if (mape < 20) return { label: 'Baik', color: 'text-blue-400', bg: 'bg-blue-400/10' }
  if (mape < 50) return { label: 'Cukup', color: 'text-amber-400', bg: 'bg-amber-400/10' }
  return { label: 'Kurang Baik', color: 'text-red-400', bg: 'bg-red-400/10' }
}
