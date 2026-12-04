import type { IconSource } from './icons.svelte'

export type ToastTone =
  | 'neutral'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'error'

export type ToastPlacement =
  | 'top-end'
  | 'top-center'
  | 'bottom-end'
  | 'bottom-center'

export type ToastAction = {
  label: string
  onclick: (event: MouseEvent) => void
  dismissOnClick?: boolean
}

export type ToastOptions = {
  id?: string
  title: string
  description?: string
  tone?: ToastTone
  icon?: IconSource | false
  duration?: number
  dismissible?: boolean
  dismissLabel?: string
  action?: ToastAction
}

export type ToastRecord = {
  readonly id: string
  readonly title: string
  readonly description?: string
  readonly tone: ToastTone
  readonly icon: IconSource | false
  readonly duration: number
  readonly dismissible: boolean
  readonly dismissLabel: string
  readonly action?: ToastAction
  revealed: boolean
  closing: boolean
}

export type ToasterOptions = {
  maxVisible?: number
  defaultDuration?: number
}

export type Toaster = {
  readonly items: readonly ToastRecord[]
  push: (options: ToastOptions) => string
  dismiss: (id: string) => void
  dismissAll: () => void
  pause: (id: string) => void
  resume: (id: string) => void
  completeClose: (id: string) => void
}

const DEFAULT_TOAST_ICONS: Record<ToastTone, string> = {
  neutral: 'information-o',
  primary: 'check-circle',
  secondary: 'information-o',
  tertiary: 'status_warning',
  error: 'error',
}

type TimerEntry = {
  timer?: ReturnType<typeof setTimeout>
  remaining: number
  startedAt: number
}

let nextToastSequence = 1

export function createToaster(config: ToasterOptions = {}): Toaster {
  const maxVisible = config.maxVisible ?? 5
  const defaultDuration = config.defaultDuration ?? 4200

  let records = $state<ToastRecord[]>([])
  const timers = new Map<string, TimerEntry>()

  function clearTimer(id: string) {
    const entry = timers.get(id)
    if (entry?.timer !== undefined) {
      clearTimeout(entry.timer)
      entry.timer = undefined
    }
  }

  function scheduleDismiss(id: string, delay: number) {
    if (delay <= 0) return

    clearTimer(id)
    const entry: TimerEntry = {
      remaining: delay,
      startedAt: Date.now(),
    }
    entry.timer = setTimeout(() => {
      timers.delete(id)
      dismiss(id)
    }, delay)
    timers.set(id, entry)
  }

  function removeRecord(id: string) {
    clearTimer(id)
    timers.delete(id)
    records = records.filter((item) => item.id !== id)
  }

  function completeClose(id: string) {
    const target = records.find((item) => item.id === id)
    if (!target || !target.closing) return
    removeRecord(id)
  }

  function dismiss(id: string) {
    const target = records.find((item) => item.id === id)
    if (!target || target.closing) return

    clearTimer(id)
    timers.delete(id)
    target.revealed = false
    target.closing = true

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      removeRecord(id)
    } else {
      // Fallback cleanup in case transitionend is skipped (e.g., background tab).
      setTimeout(() => {
        completeClose(id)
      }, 260)
    }
  }

  function dismissAll() {
    for (const item of [...records]) {
      dismiss(item.id)
    }
  }

  function pause(id: string) {
    const entry = timers.get(id)
    if (!entry || entry.timer === undefined) return

    clearTimeout(entry.timer)
    entry.timer = undefined
    const elapsed = Date.now() - entry.startedAt
    entry.remaining = Math.max(250, entry.remaining - elapsed)
  }

  function resume(id: string) {
    const target = records.find((item) => item.id === id)
    if (!target || target.closing) return

    const entry = timers.get(id)
    if (!entry || entry.timer !== undefined) return

    scheduleDismiss(id, entry.remaining)
  }

  function push(options: ToastOptions): string {
    const id = options.id ?? `lds-toast-${nextToastSequence++}`
    const tone: ToastTone = options.tone ?? 'neutral'
    const duration = options.duration ?? defaultDuration
    const resolvedIcon: IconSource | false =
      options.icon === false ||
      (typeof options.icon === 'string' && options.icon.trim() === '')
        ? false
        : (options.icon ?? DEFAULT_TOAST_ICONS[tone])

    const existingIndex = records.findIndex((item) => item.id === id)
    if (existingIndex >= 0) {
      clearTimer(id)
      records.splice(existingIndex, 1)
    }

    const record: ToastRecord = {
      id,
      title: options.title,
      description: options.description,
      tone,
      icon: resolvedIcon,
      duration,
      dismissible: options.dismissible ?? true,
      dismissLabel: options.dismissLabel ?? 'Dismiss',
      action: options.action,
      revealed: false,
      closing: false,
    }

    records.push(record)

    const activeRecords = records.filter((item) => !item.closing)
    if (activeRecords.length > maxVisible) {
      const overflow = activeRecords.length - maxVisible
      for (let i = 0; i < overflow; i += 1) {
        dismiss(activeRecords[i].id)
      }
    }

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const current = records.find((item) => item.id === id)
      if (current) current.revealed = true
    } else {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const current = records.find((item) => item.id === id)
          if (current && !current.closing) current.revealed = true
        })
      })
    }

    if (duration > 0) {
      scheduleDismiss(id, duration)
    }

    return id
  }

  return {
    get items() {
      return records
    },
    push,
    dismiss,
    dismissAll,
    pause,
    resume,
    completeClose,
  }
}

export const toaster = createToaster()

export function toast(options: ToastOptions): string {
  return toaster.push(options)
}
