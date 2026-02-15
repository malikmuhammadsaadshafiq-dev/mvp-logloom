'use client'

import { cn } from '@/lib/utils'

interface LogEntry {
  id: string
  functionName: string
  language: string
  originalCode: string
  generatedLog: string
  severity: 'info' | 'warn' | 'error'
  correlationId: string
  timestamp: string
  status: 'analyzed' | 'pending' | 'error'
  metrics: string[]
}

interface LogEntryCardProps {
  entry: LogEntry
  onDelete: () => void
  onCopy: () => void
  isFading?: boolean
}

export function LogEntryCard({ entry, onDelete, onCopy, isFading }: LogEntryCardProps) {
  return (
    <div
      className={cn(
        'bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-4 transition-opacity duration-300',
        isFading && 'opacity-0'
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <h3 className="font-medium text-[var(--text-primary)]">{entry.functionName}</h3>
          <span className="px-2 py-0.5 text-xs rounded bg-[var(--bg-overlay)] text-[var(--text-secondary)]">
            {entry.language}
          </span>
          <span
            className={cn(
              'px-2 py-0.5 text-xs rounded',
              entry.severity === 'error' && 'bg-[var(--color-error)]/20 text-[var(--color-error)]',
              entry.severity === 'warn' && 'bg-[var(--color-warning)]/20 text-[var(--color-warning)]',
              entry.severity === 'info' && 'bg-[var(--color-success)]/20 text-[var(--color-success)]'
            )}
          >
            {entry.severity}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onCopy}
            className="h-7 px-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] rounded interactive"
          >
            Copy Log
          </button>
          <button
            onClick={onDelete}
            className="h-7 px-2 text-xs font-medium text-[var(--color-error)] hover:bg-[var(--color-error)]/10 border border-[var(--border-default)] rounded interactive"
          >
            Delete
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-1">
          <div className="text-xs text-[var(--text-tertiary)]">Original Code</div>
          <pre className="bg-[var(--bg-base)] border border-[var(--border-default)] rounded p-2 text-xs text-[var(--text-secondary)] overflow-x-auto font-mono">
            {entry.originalCode}
          </pre>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-[var(--text-tertiary)]">Generated Log</div>
          <pre className="bg-[var(--bg-base)] border border-[var(--border-default)] rounded p-2 text-xs text-[var(--accent)] overflow-x-auto font-mono">
            {entry.generatedLog}
          </pre>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-4 text-xs text-[var(--text-tertiary)]">
        <span>ID: {entry.correlationId}</span>
        <span>{new Date(entry.timestamp).toLocaleDateString()}</span>
        {entry.metrics.length > 0 && (
          <span>Metrics: {entry.metrics.join(', ')}</span>
        )}
      </div>
    </div>
  )
}