'use client'

import { useState, createContext, useContext, ReactNode, useCallback } from 'react'

export interface Toast {
  id: string
  title: string
  message: string
  type: 'success' | 'error' | 'info' | 'warning'
  duration?: number
}

interface ToastContextType {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Date.now().toString()
    const newToast: Toast = { ...toast, id }

    setToasts(prev => [...prev, newToast])

    // Auto-remove after duration
    const duration = toast.duration || 4000
    const timeout = setTimeout(() => {
      removeToast(id)
    }, duration)

    return () => clearTimeout(timeout)
  }, [removeToast])

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (context === undefined) {
    throw new Error('useToast must be used within ToastProvider')
  }
  return context
}

function ToastContainer() {
  const { toasts, removeToast } = useToast()

  return (
    <div className="fixed top-4 right-4 z-[999] flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map(toast => (
        <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  )
}

function Toast({
  toast,
  onClose,
}: {
  toast: Toast
  onClose: () => void
}) {
  const iconMap = {
    success: '✓',
    error: '✕',
    info: 'ℹ️',
    warning: '⚠️',
  }

  const colorMap = {
    success: 'from-emerald-500 to-emerald-600',
    error: 'from-red-500 to-red-600',
    info: 'from-blue-500 to-blue-600',
    warning: 'from-amber-500 to-amber-600',
  }

  const icon = iconMap[toast.type]
  const color = colorMap[toast.type]

  return (
    <div
      className={`rounded-lg shadow-lg overflow-hidden animate-in slide-in-from-top-4 fade-in duration-300 glass-card pointer-events-auto`}
    >
      <div className={`bg-gradient-to-r ${color} h-1 w-full`} />
      <div className="p-4 flex items-start gap-3">
        <span className="text-xl flex-shrink-0">{icon}</span>
        <div className="flex-1">
          <h4 className="font-semibold text-white text-sm">{toast.title}</h4>
          <p className="text-zinc-300 text-sm mt-0.5">{toast.message}</p>
        </div>
        <button
          onClick={onClose}
          className="text-zinc-400 hover:text-white transition-colors flex-shrink-0"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}
