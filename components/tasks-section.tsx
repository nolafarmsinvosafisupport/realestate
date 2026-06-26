'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { addTask, toggleTask, updateTaskLabel } from '@/actions/tasks'
import type { Task } from '@prisma/client'

const PRESET_LABELS = [
  { name: 'Urgent',     color: '#ff4d6a', bg: 'rgba(255,77,106,0.15)' },
  { name: 'Follow Up',  color: '#f0a500', bg: 'rgba(240,165,0,0.15)' },
  { name: 'Waiting',    color: '#4a9eff', bg: 'rgba(74,158,255,0.15)' },
  { name: 'In Progress',color: '#9b6dff', bg: 'rgba(155,109,255,0.15)' },
  { name: 'Call',       color: '#2ecc8a', bg: 'rgba(46,204,138,0.15)' },
  { name: 'Paperwork',  color: '#e05c2a', bg: 'rgba(224,92,42,0.15)' },
]

type Props = { clientId: string; tasks: Task[] }

export function TasksSection({ clientId, tasks }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [newText, setNewText] = useState('')
  const [selectedLabel, setSelectedLabel] = useState<(typeof PRESET_LABELS)[0] | null>(null)

  const open = tasks.filter(t => !t.done)
  const done = tasks.filter(t => t.done).reverse()

  function handleToggle(taskId: string) {
    startTransition(async () => {
      await toggleTask(clientId, taskId)
      router.refresh()
    })
  }

  function handleAdd() {
    if (!newText.trim()) return
    startTransition(async () => {
      await addTask(clientId, {
        text: newText.trim(),
        label: selectedLabel?.name ?? null,
        labelColor: selectedLabel?.color ?? null,
        labelBg: selectedLabel?.bg ?? null,
        urgent: selectedLabel?.name === 'Urgent',
      })
      setNewText('')
      setSelectedLabel(null)
      router.refresh()
    })
  }

  return (
    <div>
      {/* Open tasks */}
      <div className="flex flex-col gap-2 mb-3">
        {open.map(t => <TaskRow key={t.id} task={t} onToggle={() => handleToggle(t.id)} />)}
        {open.length === 0 && <p className="text-xs py-1" style={{ color: 'var(--muted)' }}>No open tasks</p>}
      </div>

      {/* Completed */}
      {done.length > 0 && (
        <>
          <div className="flex items-center gap-2 my-2 text-[10px] uppercase tracking-wider font-[family-name:var(--font-mono)]"
            style={{ color: 'var(--muted)' }}>
            Completed ({done.length})
            <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
          </div>
          <div className="flex flex-col gap-2 mb-3">
            {done.map(t => <TaskRow key={t.id} task={t} onToggle={() => handleToggle(t.id)} />)}
          </div>
        </>
      )}

      {/* Label picker */}
      <div className="mt-3">
        <div className="text-[10px] font-[family-name:var(--font-mono)] mb-1.5" style={{ color: 'var(--muted)' }}>
          LABEL FOR NEW TASK (OPTIONAL)
        </div>
        <div className="flex flex-wrap gap-1.5 mb-2.5">
          {PRESET_LABELS.map(l => (
            <button
              key={l.name}
              onClick={() => setSelectedLabel(selectedLabel?.name === l.name ? null : l)}
              className="px-2.5 py-0.5 rounded-full text-[11px] font-[family-name:var(--font-mono)] border transition-all"
              style={{
                background: l.bg,
                color: l.color,
                borderColor: selectedLabel?.name === l.name ? l.color : 'transparent',
                boxShadow: selectedLabel?.name === l.name ? `0 0 0 2px ${l.color}40` : undefined,
              }}
            >
              {l.name}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={newText}
            onChange={e => setNewText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            placeholder="Add a task..."
            className="flex-1 rounded-lg px-3 py-2 text-xs outline-none"
            style={{
              background: 'var(--surface2)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
            }}
          />
          <button onClick={handleAdd} disabled={pending || !newText.trim()} className="px-3 py-2 rounded-lg text-xs border transition-colors disabled:opacity-50"
            style={{ borderColor: 'var(--border)', color: 'var(--label)' }}>
            Add
          </button>
        </div>
      </div>
    </div>
  )
}

function TaskRow({ task, onToggle }: { task: Task; onToggle: () => void }) {
  return (
    <div className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm border transition-opacity ${task.done ? 'opacity-50' : ''}`}
      style={{ background: 'var(--surface2)', borderColor: 'var(--border)' }}>
      <button
        onClick={onToggle}
        className="w-[18px] h-[18px] rounded flex-shrink-0 flex items-center justify-center text-[11px] font-bold transition-colors"
        style={task.done
          ? { background: 'var(--green)', border: '2px solid var(--green)', color: '#000' }
          : { background: 'transparent', border: '2px solid var(--border)', color: 'transparent' }
        }
      >
        {task.done ? '✓' : ''}
      </button>
      <span className="flex-1" style={task.done ? { textDecoration: 'line-through', color: 'var(--muted)' } : {}}>
        {task.text}
      </span>
      {task.label && (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-[family-name:var(--font-mono)] flex-shrink-0"
          style={{ background: task.labelBg ?? 'var(--surface)', color: task.labelColor ?? 'var(--label)' }}>
          {task.label}
        </span>
      )}
    </div>
  )
}
