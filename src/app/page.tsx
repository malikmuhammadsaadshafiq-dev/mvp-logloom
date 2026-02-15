'use client'

import { useState, useEffect } from 'react'
import { Sidebar } from '@/components/Sidebar'
import { LogEntryCard } from '@/components/LogEntryCard'
import { Toast } from '@/components/Toast'
import { askAI } from '@/lib/ai'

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

export default function Home() {
  const [activeTab, setActiveTab] = useState('home')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [items, setItems] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('date')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [darkMode, setDarkMode] = useState(true)
  const [userName, setUserName] = useState('Alex Chen')
  
  const [codeInput, setCodeInput] = useState('')
  const [functionName, setFunctionName] = useState('')
  const [language, setLanguage] = useState('typescript')
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({})
  const [analyzing, setAnalyzing] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('logloom-entries')
    if (saved) {
      setItems(JSON.parse(saved))
    } else {
      setItems([
        {
          id: '1',
          functionName: 'processPayment',
          language: 'typescript',
          originalCode: 'async function processPayment(userId: string, amount: number) {\n  const charge = await db.charges.create({ userId, amount });\n  return charge;\n}',
          generatedLog: 'logger.info({\n  correlationId: req.correlationId,\n  userId,\n  amount,\n  event: "payment_processed",\n  duration_ms: Date.now() - start\n});',
          severity: 'info',
          correlationId: 'corr-2024-03-15-001',
          timestamp: '2024-03-15T09:23:45Z',
          status: 'analyzed',
          metrics: ['duration_ms', 'amount_usd']
        },
        {
          id: '2',
          functionName: 'fetchUserProfile',
          language: 'javascript',
          originalCode: 'function fetchUserProfile(userId) {\n  return fetch(`/api/users/${userId}`).then(r => r.json());\n}',
          generatedLog: 'logger.debug({\n  correlationId,\n  userId,\n  event: "fetch_user_start"\n});',
          severity: 'info',
          correlationId: 'corr-2024-03-14-042',
          timestamp: '2024-03-14T14:32:12Z',
          status: 'analyzed',
          metrics: ['http_latency', 'response_size']
        },
        {
          id: '3',
          functionName: 'validateAuthToken',
          language: 'typescript',
          originalCode: 'function validateAuthToken(token: string): boolean {\n  return jwt.verify(token, SECRET);\n}',
          generatedLog: 'logger.warn({\n  correlationId,\n  event: "token_validation_failed",\n  error: err.message\n});',
          severity: 'warn',
          correlationId: 'corr-2024-03-13-103',
          timestamp: '2024-03-13T11:15:33Z',
          status: 'analyzed',
          metrics: ['validation_time']
        },
        {
          id: '4',
          functionName: 'updateInventory',
          language: 'python',
          originalCode: 'def update_inventory(item_id, quantity):\n    db.execute("UPDATE inventory SET qty = %s WHERE id = %s", (quantity, item_id))',
          generatedLog: 'logger.info({\n  correlation_id: correlation_id,\n  item_id: item_id,\n  quantity: quantity,\n  event: "inventory_updated"\n})',
          severity: 'info',
          correlationId: 'corr-2024-03-12-087',
          timestamp: '2024-03-12T16:45:22Z',
          status: 'analyzed',
          metrics: ['db_query_time', 'rows_affected']
        },
        {
          id: '5',
          functionName: 'sendEmailNotification',
          language: 'typescript',
          originalCode: 'async function sendEmailNotification(to: string, template: string) {\n  await emailService.send({ to, template });\n}',
          generatedLog: 'logger.error({\n  correlationId,\n  to,\n  template,\n  event: "email_send_failed",\n  error: error.message\n});',
          severity: 'error',
          correlationId: 'corr-2024-03-11-056',
          timestamp: '2024-03-11T08:12:09Z',
          status: 'analyzed',
          metrics: ['send_duration', 'retry_count']
        },
        {
          id: '6',
          functionName: 'calculateTaxRate',
          language: 'javascript',
          originalCode: 'function calculateTaxRate(amount, region) {\n  const rate = TAX_RATES[region];\n  return amount * rate;\n}',
          generatedLog: 'logger.info({\n  correlationId,\n  amount,\n  region,\n  calculated_rate: rate,\n  event: "tax_calculated"\n});',
          severity: 'info',
          correlationId: 'corr-2024-03-10-034',
          timestamp: '2024-03-10T13:28:55Z',
          status: 'analyzed',
          metrics: ['calculation_time']
        },
        {
          id: '7',
          functionName: 'generateReport',
          language: 'python',
          originalCode: 'def generate_report(start_date, end_date):\n    data = db.query("SELECT * FROM sales WHERE date BETWEEN %s AND %s", (start_date, end_date))\n    return create_pdf(data)',
          generatedLog: 'logger.info({\n  correlation_id: correlation_id,\n  start_date: str(start_date),\n  end_date: str(end_date),\n  event: "report_generated",\n  record_count: len(data)\n})',
          severity: 'info',
          correlationId: 'corr-2024-03-09-019',
          timestamp: '2024-03-09T10:45:18Z',
          status: 'analyzed',
          metrics: ['generation_time', 'memory_usage']
        },
        {
          id: '8',
          functionName: 'parseCSVData',
          language: 'typescript',
          originalCode: 'function parseCSVData(filePath: string): string[][] {\n  const content = fs.readFileSync(filePath, "utf-8");\n  return content.split("\\n").map(line => line.split(","));\n}',
          generatedLog: 'logger.warn({\n  correlationId,\n  filePath,\n  event: "csv_parse_warning",\n  row_count: rows.length\n});',
          severity: 'warn',
          correlationId: 'corr-2024-03-08-067',
          timestamp: '2024-03-08T15:33:41Z',
          status: 'analyzed',
          metrics: ['parse_duration', 'file_size_mb']
        },
        {
          id: '9',
          functionName: 'resizeImage',
          language: 'javascript',
          originalCode: 'async function resizeImage(buffer, width, height) {\n  return sharp(buffer).resize(width, height).toBuffer();\n}',
          generatedLog: 'logger.info({\n  correlationId,\n  width,\n  height,\n  event: "image_resized",\n  processing_time_ms\n});',
          severity: 'info',
          correlationId: 'corr-2024-03-07-023',
          timestamp: '2024-03-07T09:12:37Z',
          status: 'analyzed',
          metrics: ['processing_time', 'input_size', 'output_size']
        },
        {
          id: '10',
          functionName: 'deleteOldRecords',
          language: 'python',
          originalCode: 'def delete_old_records(days=30):\n    cutoff = datetime.now() - timedelta(days=days)\n    return db.execute("DELETE FROM logs WHERE created_at < %s", (cutoff,))',
          generatedLog: 'logger.info({\n  correlation_id: correlation_id,\n  cutoff_date: str(cutoff),\n  event: "cleanup_completed",\n  deleted_count: result.rowcount\n})',
          severity: 'info',
          correlationId: 'corr-2024-03-06-091',
          timestamp: '2024-03-06T11:58:03Z',
          status: 'analyzed',
          metrics: ['delete_duration', 'records_removed']
        },
        {
          id: '11',
          functionName: 'syncDatabase',
          language: 'typescript',
          originalCode: 'async function syncDatabase(source: string, target: string) {\n  const data = await fetchFromSource(source);\n  await writeToTarget(target, data);\n}',
          generatedLog: 'logger.error({\n  correlationId,\n  source,\n  target,\n  event: "sync_failed",\n  error: err.message,\n  retry_attempt: attempt\n});',
          severity: 'error',
          correlationId: 'corr-2024-03-05-044',
          timestamp: '2024-03-05T14:22:19Z',
          status: 'analyzed',
          metrics: ['sync_duration', 'records_synced']
        },
        {
          id: '12',
          functionName: 'cacheResults',
          language: 'javascript',
          originalCode: 'function cacheResults(key, data, ttl=3600) {\n  redis.setex(key, ttl, JSON.stringify(data));\n}',
          generatedLog: 'logger.debug({\n  correlationId,\n  key,\n  ttl,\n  event: "cache_set",\n  data_size_bytes\n});',
          severity: 'info',
          correlationId: 'corr-2024-03-04-078',
          timestamp: '2024-03-04T16:35:52Z',
          status: 'analyzed',
          metrics: ['cache_write_time']
        }
      ])
    }
    setTimeout(() => setLoading(false), 600)
  }, [])

  useEffect(() => {
    localStorage.setItem('logloom-entries', JSON.stringify(items))
  }, [items])

  const handleDelete = (id: string) => {
    setDeletingId(id)
    setTimeout(() => {
      setItems(items.filter(i => i.id !== id))
      setDeletingId(null)
      setToast({ message: 'Entry deleted successfully', type: 'success' })
    }, 300)
  }

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault()
    const errors: {[key: string]: string} = {}
    if (!functionName.trim()) errors.functionName = 'Function name is required'
    if (!codeInput.trim()) errors.codeInput = 'Code snippet is required'
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    setAnalyzing(true)
    try {
      const systemPrompt = 'You are an expert in observability and structured logging. Generate production-ready error handling and JSON logging statements for the given code. Include try-catch blocks, correlation IDs, and appropriate severity levels. Return only the generated logging code without explanation.'
      const result = await askAI(`Analyze this ${language} function and generate structured logging:\n\n${codeInput}`, systemPrompt)
      
      const newEntry: LogEntry = {
        id: Date.now().toString(),
        functionName,
        language,
        originalCode: codeInput,
        generatedLog: result || `logger.info({\n  correlationId: generateId(),\n  event: "${functionName}_executed",\n  timestamp: new Date().toISOString()\n});`,
        severity: 'info',
        correlationId: `corr-${new Date().toISOString().split('T')[0]}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
        timestamp: new Date().toISOString(),
        status: 'analyzed',
        metrics: ['execution_time', 'memory_usage']
      }
      setItems([newEntry, ...items])
      setCodeInput('')
      setFunctionName('')
      setFormErrors({})
      setToast({ message: 'Analysis complete', type: 'success' })
    } catch (err) {
      setToast({ message: 'Analysis failed', type: 'error' })
    } finally {
      setAnalyzing(false)
    }
  }

  const handleExport = () => {
    const data = JSON.stringify(items, null, 2)
    navigator.clipboard.writeText(data)
    setToast({ message: 'Data copied to clipboard', type: 'success' })
  }

  const handleCopyLog = (log: string) => {
    navigator.clipboard.writeText(log)
    setToast({ message: 'Log copied to clipboard', type: 'success' })
  }

  const filteredItems = items
    .filter(i => i.functionName.toLowerCase().includes(searchQuery.toLowerCase()) || i.language.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      if (sortBy === 'name') return a.functionName.localeCompare(b.functionName)
      return 0
    })

  const analyzedCount = items.filter(i => i.status === 'analyzed').length
  const errorCount = items.filter(i => i.severity === 'error').length

  return (
    <div className="flex h-screen bg-[var(--bg-base)]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-12 border-b border-[var(--border-default)] flex items-center justify-between px-4 shrink-0">
          <h1 className="font-medium text-[var(--text-primary)]">LogLoom</h1>
          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Search functions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 w-64 px-3 bg-[var(--bg-raised)] border border-[var(--border-default)] rounded text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent)] focus:outline-none transition-colors"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-8 px-3 bg-[var(--bg-raised)] border border-[var(--border-default)] rounded text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="date">Sort by Date</option>
              <option value="name">Sort by Name</option>
            </select>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-[1200px] mx-auto">
            {activeTab === 'home' && (
              <div className="space-y-6">
                <form onSubmit={handleAnalyze} className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-4 space-y-4">
                  <h2 className="font-medium text-[var(--text-primary)]">Analyze New Function</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Function Name</label>
                      <input
                        value={functionName}
                        onChange={(e) => setFunctionName(e.target.value)}
                        placeholder="e.g., processPayment"
                        className="w-full h-8 px-3 bg-[var(--bg-base)] border border-[var(--border-default)] rounded text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                      />
                      {formErrors.functionName && <span className="text-xs text-[var(--color-error)] mt-1 block">{formErrors.functionName}</span>}
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Language</label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full h-8 px-3 bg-[var(--bg-base)] border border-[var(--border-default)] rounded text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                      >
                        <option value="typescript">TypeScript</option>
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="go">Go</option>
                        <option value="rust">Rust</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        type="submit"
                        disabled={analyzing}
                        className="h-8 px-4 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium rounded interactive disabled:opacity-50 flex items-center gap-2"
                      >
                        {analyzing && <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                        Analyze with AI
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Code Snippet</label>
                    <textarea
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="Paste your function code here..."
                      rows={4}
                      className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-default)] rounded text-sm text-[var(--text-primary)] font-mono focus:border-[var(--accent)] focus:outline-none resize-none"
                    />
                    {formErrors.codeInput && <span className="text-xs text-[var(--color-error)] mt-1 block">{formErrors.codeInput}</span>}
                  </div>
                </form>

                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-32 bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg animate-pulse" />
                    ))}
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="text-center py-16 border border-dashed border-[var(--border-default)] rounded-lg">
                    <div className="text-2xl mb-2">📭</div>
                    <p className="text-[var(--text-secondary)] mb-2">No entries found</p>
                    <button
                      onClick={() => { setActiveTab('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="text-[var(--accent)] text-sm font-medium hover:underline"
                    >
                      Add your first code snippet to analyze
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredItems.map((item) => (
                      <LogEntryCard
                        key={item.id}
                        entry={item}
                        onDelete={() => handleDelete(item.id)}
                        onCopy={() => handleCopyLog(item.generatedLog)}
                        isFading={deletingId === item.id}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-4">
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Total Analyses</div>
                    <div className="text-2xl font-semibold text-[var(--text-primary)]">{items.length}</div>
                  </div>
                  <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-4">
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Completed</div>
                    <div className="text-2xl font-semibold text-[var(--color-success)]">{analyzedCount}</div>
                  </div>
                  <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-4">
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Errors Detected</div>
                    <div className="text-2xl font-semibold text-[var(--color-error)]">{errorCount}</div>
                  </div>
                  <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-4">
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Success Rate</div>
                    <div className="text-2xl font-semibold text-[var(--text-primary)]">
                      {items.length > 0 ? Math.round((analyzedCount / items.length) * 100) : 0}%
                    </div>
                  </div>
                </div>
                <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-4">
                  <h3 className="font-medium text-[var(--text-primary)] mb-4">Recent Activity</h3>
                  <div className="space-y-2">
                    {items.slice(0, 5).map((item) => (
                      <div key={item.id} className="flex items-center justify-between py-2 border-b border-[var(--border-default)] last:border-0">
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-[var(--text-tertiary)]">{new Date(item.timestamp).toLocaleDateString()}</span>
                          <span className="text-sm text-[var(--text-primary)]">{item.functionName}</span>
                          <span className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-overlay)] text-[var(--text-secondary)]">{item.language}</span>
                        </div>
                        <span className={`text-xs ${item.severity === 'error' ? 'text-[var(--color-error)]' : item.severity === 'warn' ? 'text-[var(--color-warning)]' : 'text-[var(--color-success)]'}`}>
                          {item.severity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="max-w-2xl space-y-6">
                <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-4 space-y-4">
                  <h3 className="font-medium text-[var(--text-primary)]">Preferences</h3>
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <div className="text-sm text-[var(--text-primary)]">Dark Mode</div>
                      <div className="text-xs text-[var(--text-secondary)]">Use dark theme throughout the app</div>
                    </div>
                    <button
                      onClick={() => setDarkMode(!darkMode)}
                      className="w-11 h-6 bg-[var(--accent)] rounded-full relative transition-colors"
                    >
                      <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${darkMode ? 'left-6' : 'left-1'}`} />
                    </button>
                  </div>
                  <div className="border-t border-[var(--border-default)] pt-4">
                    <label className="block text-sm text-[var(--text-primary)] mb-1.5">Display Name</label>
                    <input
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="e.g., Sarah Chen"
                      className="w-full h-8 px-3 bg-[var(--bg-base)] border border-[var(--border-default)] rounded text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div className="border-t border-[var(--border-default)] pt-4">
                    <label className="block text-sm text-[var(--text-primary)] mb-1.5">Data Export</label>
                    <button
                      onClick={handleExport}
                      className="h-8 px-4 bg-[var(--bg-overlay)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-primary)] text-sm font-medium rounded interactive"
                    >
                      Export to JSON
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}