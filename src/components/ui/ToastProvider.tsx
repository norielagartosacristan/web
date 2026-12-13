
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from 'lucide-react'

type ToastType = 'success' | 'error' | 'warning' | 'info'

interface ToastItem {
  id: number
  type: ToastType
  title: string
  message: string
}

interface ToastContextValue {
  toast: {
    success: (message: string, title?: string) => void
    error: (message: string, title?: string) => void
    warning: (message: string, title?: string) => void
    info: (message: string, title?: string) => void
  }
}

const ToastContext = createContext<ToastContextValue | null>(null)

const toastStyles: Record<
  ToastType,
  { icon: typeof CheckCircle2; color: string; background: string }
> = {
  success: {
    icon: CheckCircle2,
    color: 'text-emerald-600',
    background: 'bg-emerald-50',
  },
  error: {
    icon: AlertCircle,
    color: 'text-red-600',
    background: 'bg-red-50',
  },
  warning: {
    icon: AlertTriangle,
    color: 'text-[#D97706]',
    background: 'bg-orange-50',
  },
  info: {
    icon: Info,
    color: 'text-[#2878E5]',
    background: 'bg-blue-50',
  },
}

function ToastCard({
  item,
  onClose,
}: {
  item: ToastItem
  onClose: (id: number) => void
}) {
  const style = toastStyles[item.type]
  const Icon = style.icon

  useEffect(() => {
    const timer = window.setTimeout(() => onClose(item.id), 4500)
    return () => window.clearTimeout(timer)
  }, [item.id, onClose])

  return (
    <div
      role={item.type === 'error' || item.type === 'warning' ? 'alert' : 'status'}
      className="pointer-events-auto flex w-full items-start gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl ring-1 ring-black/5"
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.background}`}
      >
        <Icon size={21} className={style.color} />
      </div>

      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-sm font-bold text-[#102A4C]">{item.title}</p>
        <p className="mt-1 break-words text-sm leading-5 text-gray-600">
          {item.message}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onClose(item.id)}
        className="rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        aria-label="Dismiss notification"
      >
        <X size={17} />
      </button>
    </div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const addToast = useCallback(
    (type: ToastType, message: string, title?: string) => {
      const id = Date.now() + Math.random()

      setItems((current) => [
        ...current.slice(-3),
        {
          id,
          type,
          title:
            title ??
            ({
              success: 'Success',
              error: 'Something went wrong',
              warning: 'Attention Required',
              info: 'Information',
            } satisfies Record<ToastType, string>)[type],
          message,
        },
      ])
    },
    [],
  )

  const toast = {
    success: (message: string, title?: string) =>
      addToast('success', message, title),
    error: (message: string, title?: string) =>
      addToast('error', message, title),
    warning: (message: string, title?: string) =>
      addToast('warning', message, title),
    info: (message: string, title?: string) =>
      addToast('info', message, title),
  }

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}

      <div className="pointer-events-none fixed right-4 top-4 z-[9999] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 sm:right-6 sm:top-6">
        {items.map((item) => (
          <ToastCard key={item.id} item={item} onClose={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)

  if (!context) {
    throw new Error('useToast must be used inside ToastProvider.')
  }

  return context
}

