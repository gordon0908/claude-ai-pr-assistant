'use client'

import { useRef, useState } from 'react'
import { MOCK_CUSTOMERS, type Customer, type Note } from '@/lib/customers'

function initials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export default function CustomersPage() {
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, Note[]>>({})
  const [noteInput, setNoteInput] = useState('')
  const [noteError, setNoteError] = useState(false)
  const [focusedIdx, setFocusedIdx] = useState(0)
  const itemRefs = useRef<(HTMLLIElement | null)[]>([])

  const filtered = MOCK_CUSTOMERS.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.email.toLowerCase().includes(query.toLowerCase()) ||
      c.company.toLowerCase().includes(query.toLowerCase()),
  )

  const safeIdx = filtered.length === 0 ? 0 : Math.min(focusedIdx, filtered.length - 1)

  const selected = MOCK_CUSTOMERS.find((c) => c.id === selectedId) ?? null
  const selectedNotes = selectedId ? (notes[selectedId] ?? []) : []

  function handleSelect(customer: Customer) {
    if (customer.id === selectedId) return
    setSelectedId(customer.id)
    setNoteInput('')
    setNoteError(false)
  }

  function handleAddNote() {
    if (!selectedId) return
    if (!noteInput.trim()) {
      setNoteError(true)
      return
    }
    const note: Note = {
      id: crypto.randomUUID(),
      text: noteInput.trim(),
      createdAt: new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }),
    }
    setNotes((prev) => ({
      ...prev,
      [selectedId]: [note, ...(prev[selectedId] ?? [])],
    }))
    setNoteInput('')
    setNoteError(false)
  }

  function handleListKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = Math.min(safeIdx + 1, filtered.length - 1)
      setFocusedIdx(next)
      itemRefs.current[next]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const prev = Math.max(safeIdx - 1, 0)
      setFocusedIdx(prev)
      itemRefs.current[prev]?.focus()
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      const customer = filtered[safeIdx]
      if (customer) handleSelect(customer)
    }
  }

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto flex w-full max-w-5xl flex-1 gap-6 p-6">
        {/* Left panel — list + search */}
        <section className="w-72 shrink-0">
          <input
            type="search"
            placeholder="Name, email or company…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="mb-4 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:ring-zinc-400"
            aria-label="Search customers"
          />

          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-400">No customers found.</p>
          ) : (
            <ul
              role="listbox"
              aria-label="Customer list"
              className="space-y-1"
              onKeyDown={handleListKeyDown}
            >
              {filtered.map((customer, index) => {
                const isSelected = customer.id === selectedId
                const noteCount = (notes[customer.id] ?? []).length
                return (
                  <li
                    key={customer.id}
                    role="option"
                    aria-selected={isSelected}
                    tabIndex={safeIdx === index ? 0 : -1}
                    ref={(el) => {
                      itemRefs.current[index] = el
                    }}
                    onClick={() => {
                      setFocusedIdx(index)
                      handleSelect(customer)
                    }}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400 ${
                      isSelected
                        ? 'bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900'
                        : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isSelected
                          ? 'bg-white/20 text-white dark:bg-zinc-900/20 dark:text-zinc-900'
                          : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      {initials(customer.name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{customer.name}</span>
                      <span
                        className={`block truncate text-xs ${isSelected ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-400'}`}
                      >
                        {customer.company}
                      </span>
                    </span>
                    {noteCount > 0 && (
                      <span
                        aria-label={`${noteCount} notes`}
                        className={`shrink-0 rounded-full px-1.5 py-0.5 text-xs font-medium ${
                          isSelected
                            ? 'bg-white/20 text-white dark:bg-zinc-900/20 dark:text-zinc-900'
                            : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-400'
                        }`}
                      >
                        {noteCount}
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {/* Right panel — notes */}
        <section className="flex-1" aria-label="Customer notes">
          {selected === null ? (
            <div className="flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-zinc-200 dark:border-zinc-800">
              <p className="text-sm text-zinc-400">Select a customer to view and add notes.</p>
            </div>
          ) : (
            <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
              <div className="border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
                <p className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                  {selected.name}
                </p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {selected.email} · {selected.company}
                </p>
              </div>

              <div className="p-5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    handleAddNote()
                  }}
                  noValidate
                  className="mb-6"
                >
                  <label
                    htmlFor="note-input"
                    className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Add note
                  </label>
                  <textarea
                    id="note-input"
                    value={noteInput}
                    onChange={(e) => {
                      setNoteInput(e.target.value)
                      if (noteError && e.target.value.trim()) setNoteError(false)
                    }}
                    rows={3}
                    maxLength={2000}
                    placeholder="Write a note about this customer…"
                    className={`w-full resize-none rounded-lg border px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 dark:text-zinc-50 dark:placeholder:text-zinc-500 ${
                      noteError
                        ? 'border-red-400 focus:ring-red-400 dark:border-red-500 dark:focus:ring-red-500'
                        : 'border-zinc-300 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:focus:ring-zinc-400'
                    }`}
                    aria-describedby={noteError ? 'note-error' : undefined}
                  />
                  {noteError && (
                    <p id="note-error" role="alert" className="mt-1 text-xs text-red-500">
                      Note cannot be empty.
                    </p>
                  )}
                  <button
                    type="submit"
                    className="mt-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                  >
                    Add note
                  </button>
                </form>

                {selectedNotes.length === 0 ? (
                  <p className="text-sm text-zinc-400">No notes yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {selectedNotes.map((note) => (
                      <li
                        key={note.id}
                        className="rounded-lg bg-zinc-50 px-4 py-3 dark:bg-zinc-800"
                      >
                        <p className="text-sm text-zinc-800 dark:text-zinc-100">{note.text}</p>
                        <p className="mt-1 text-xs text-zinc-400">{note.createdAt}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
