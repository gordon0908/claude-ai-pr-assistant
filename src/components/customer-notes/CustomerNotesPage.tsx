'use client'

import { useCallback, useEffect, useReducer } from 'react'

const MAX_NAME_LENGTH = 255
const MAX_NOTE_LENGTH = 2000

interface CustomerNote {
  id: string
  customer_name: string
  note: string
  created_at: string
}

interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

interface FormState {
  customerName: string
  note: string
  errors: { customerName?: string; note?: string }
  submitError: string | null
  submitting: boolean
}

type FormAction =
  | { type: 'SET_FIELD'; field: 'customerName' | 'note'; value: string }
  | { type: 'SUBMIT_START' }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; error: string }
  | { type: 'SHOW_ERRORS'; errors: FormState['errors'] }

function validate(customerName: string, note: string): FormState['errors'] {
  const errors: FormState['errors'] = {}
  if (!customerName.trim()) errors.customerName = 'Customer name is required'
  if (!note.trim()) errors.note = 'Note is required'
  return errors
}

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'SET_FIELD':
      return {
        ...state,
        [action.field]: action.value,
        errors: { ...state.errors, [action.field]: undefined },
        submitError: null,
      }
    case 'SHOW_ERRORS':
      return { ...state, errors: action.errors }
    case 'SUBMIT_START':
      return { ...state, submitting: true, submitError: null }
    case 'SUBMIT_SUCCESS':
      return { customerName: '', note: '', errors: {}, submitError: null, submitting: false }
    case 'SUBMIT_ERROR':
      return { ...state, submitting: false, submitError: action.error }
  }
}

const initialFormState: FormState = {
  customerName: '',
  note: '',
  errors: {},
  submitError: null,
  submitting: false,
}

interface NotesState {
  notes: CustomerNote[]
  loading: boolean
  fetchError: string | null
}

type NotesAction =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; notes: CustomerNote[] }
  | { type: 'FETCH_ERROR'; error: string }
  | { type: 'PREPEND'; note: CustomerNote }

function notesReducer(state: NotesState, action: NotesAction): NotesState {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, fetchError: null }
    case 'FETCH_SUCCESS':
      return { notes: action.notes, loading: false, fetchError: null }
    case 'FETCH_ERROR':
      return { ...state, loading: false, fetchError: action.error }
    case 'PREPEND':
      return { ...state, notes: [action.note, ...state.notes] }
  }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function CustomerNotesPage() {
  const [formState, dispatchForm] = useReducer(formReducer, initialFormState)
  const [notesState, dispatchNotes] = useReducer(notesReducer, {
    notes: [],
    loading: true,
    fetchError: null,
  })

  const fetchNotes = useCallback(async () => {
    dispatchNotes({ type: 'FETCH_START' })
    try {
      const res = await fetch('/api/customer-notes')
      const json: ApiResponse<CustomerNote[]> = await res.json()
      if (json.success && json.data) {
        dispatchNotes({ type: 'FETCH_SUCCESS', notes: json.data })
      } else {
        dispatchNotes({ type: 'FETCH_ERROR', error: json.error ?? 'Failed to load notes' })
      }
    } catch {
      dispatchNotes({ type: 'FETCH_ERROR', error: 'Network error — could not load notes' })
    }
  }, [])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errors = validate(formState.customerName, formState.note)
    if (Object.keys(errors).length > 0) {
      dispatchForm({ type: 'SHOW_ERRORS', errors })
      return
    }

    dispatchForm({ type: 'SUBMIT_START' })
    try {
      const res = await fetch('/api/customer-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: formState.customerName,
          note: formState.note,
        }),
      })
      const json: ApiResponse<CustomerNote> = await res.json()
      if (json.success && json.data) {
        dispatchNotes({ type: 'PREPEND', note: json.data })
        dispatchForm({ type: 'SUBMIT_SUCCESS' })
      } else {
        dispatchForm({ type: 'SUBMIT_ERROR', error: json.error ?? 'Failed to save note' })
      }
    } catch {
      dispatchForm({ type: 'SUBMIT_ERROR', error: 'Network error — could not save note' })
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 px-4 py-12">
      <div className="max-w-2xl mx-auto space-y-12">

        {/* Header */}
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-2">Internal tool</p>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-50">Customer Notes</h1>
          <p className="mt-1 text-sm text-zinc-400">Log observations and follow-ups per customer.</p>
        </div>

        {/* Form */}
        <section aria-labelledby="form-heading">
          <h2 id="form-heading" className="sr-only">Add a note</h2>
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 space-y-5 shadow-xl shadow-black/40"
          >
            <div className="space-y-1">
              <label htmlFor="customerName" className="block text-xs font-medium text-zinc-400 uppercase tracking-wide">
                Customer name
              </label>
              <input
                id="customerName"
                type="text"
                value={formState.customerName}
                maxLength={MAX_NAME_LENGTH}
                onChange={(e) => dispatchForm({ type: 'SET_FIELD', field: 'customerName', value: e.target.value })}
                placeholder="Acme Corp"
                aria-describedby={formState.errors.customerName ? 'customerName-error' : undefined}
                aria-invalid={!!formState.errors.customerName}
                className={`w-full rounded-lg bg-zinc-800 border px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:ring-2 focus:ring-indigo-500/70 ${
                  formState.errors.customerName
                    ? 'border-red-500/70 focus:ring-red-500/50'
                    : 'border-zinc-700 hover:border-zinc-600'
                }`}
              />
              {formState.errors.customerName && (
                <p id="customerName-error" className="text-xs text-red-400 pt-0.5">
                  {formState.errors.customerName}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="note" className="block text-xs font-medium text-zinc-400 uppercase tracking-wide">
                  Note
                </label>
                <span className="text-xs text-zinc-600 tabular-nums">
                  {formState.note.length}/{MAX_NOTE_LENGTH}
                </span>
              </div>
              <textarea
                id="note"
                rows={4}
                value={formState.note}
                maxLength={MAX_NOTE_LENGTH}
                onChange={(e) => dispatchForm({ type: 'SET_FIELD', field: 'note', value: e.target.value })}
                placeholder="What happened in this interaction?"
                aria-describedby={formState.errors.note ? 'note-error' : undefined}
                aria-invalid={!!formState.errors.note}
                className={`w-full resize-y rounded-lg bg-zinc-800 border px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:ring-2 focus:ring-indigo-500/70 ${
                  formState.errors.note
                    ? 'border-red-500/70 focus:ring-red-500/50'
                    : 'border-zinc-700 hover:border-zinc-600'
                }`}
              />
              {formState.errors.note && (
                <p id="note-error" className="text-xs text-red-400 pt-0.5">
                  {formState.errors.note}
                </p>
              )}
            </div>

            {formState.submitError && (
              <p role="alert" className="text-xs text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">
                {formState.submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={formState.submitting}
              className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2.5 text-sm font-medium text-white transition focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-zinc-900"
            >
              {formState.submitting ? 'Saving…' : 'Save note'}
            </button>
          </form>
        </section>

        {/* Notes list */}
        <section aria-labelledby="notes-heading">
          <h2 id="notes-heading" className="text-lg font-semibold text-zinc-200 mb-4">
            Saved notes
          </h2>

          {notesState.loading && (
            <div
              className="space-y-3"
              role="status"
              aria-label="Loading notes"
              aria-busy="true"
            >
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 animate-pulse">
                  <div className="h-3 bg-zinc-700 rounded w-1/3 mb-3" />
                  <div className="h-3 bg-zinc-700 rounded w-full mb-2" />
                  <div className="h-3 bg-zinc-700 rounded w-4/5" />
                </div>
              ))}
            </div>
          )}

          {notesState.fetchError && (
            <p role="alert" className="text-sm text-red-400 bg-red-950/40 border border-red-900/50 rounded-xl px-4 py-3">
              {notesState.fetchError}
            </p>
          )}

          {!notesState.loading && !notesState.fetchError && notesState.notes.length === 0 && (
            <p className="text-sm text-zinc-500 border border-dashed border-zinc-800 rounded-xl px-4 py-8 text-center">
              No notes yet. Add one above.
            </p>
          )}

          {!notesState.loading && notesState.notes.length > 0 && (
            <ul className="space-y-3">
              {notesState.notes.map((n) => (
                <li
                  key={n.id}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-4 hover:border-zinc-700 transition"
                >
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <span className="text-sm font-semibold text-indigo-300">{n.customer_name}</span>
                    <time
                      dateTime={n.created_at}
                      className="text-xs text-zinc-500 shrink-0 font-mono"
                    >
                      {formatDate(n.created_at)}
                    </time>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{n.note}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
