'use client'

import { cn } from '@/lib/utils'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
  activeTab: string
  onTabChange: (tab: string) => void
}

export function Sidebar({ collapsed, onToggle, activeTab, onTabChange }: SidebarProps) {
  const tabs = [
    { id: 'home', label: 'Home', icon: '⌘' },
    { id: 'dashboard', label: 'Dashboard', icon: '◫' },
    { id: 'settings', label: 'Settings', icon: '⚙' },
  ]

  return (
    <aside
      className={cn(
        'h-screen bg-[var(--bg-raised)] border-r border-[var(--border-default)] flex flex-col transition-all duration-150',
        collapsed ? 'w-12' : 'w-56'
      )}
    >
      <div className="h-12 border-b border-[var(--border-default)] flex items-center px-3">
        <button
          onClick={onToggle}
          className="w-6 h-6 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] interactive"
        >
          {collapsed ? '→' : '←'}
        </button>
        {!collapsed && <span className="ml-2 font-medium text-[var(--text-primary)]">LogLoom</span>}
      </div>
      <nav className="flex-1 py-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              'w-full h-8 px-3 flex items-center gap-3 text-sm interactive',
              activeTab === tab.id
                ? 'text-[var(--accent)] bg-[var(--accent)]/10'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
            )}
          >
            <span className="w-4 text-center">{tab.icon}</span>
            {!collapsed && <span>{tab.label}</span>}
          </button>
        ))}
      </nav>
    </aside>
  )
}