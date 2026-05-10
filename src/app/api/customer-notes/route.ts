import { query } from '@/lib/db'

const MAX_NAME_LENGTH = 255
const MAX_NOTE_LENGTH = 2000

interface CustomerNoteRow {
  id: string
  customer_name: string
  note: string
  created_at: string
}

export async function GET() {
  try {
    const notes = await query<CustomerNoteRow>(
      'SELECT id, customer_name, note, created_at FROM customer_notes ORDER BY created_at DESC',
    )
    return Response.json({ success: true, data: notes })
  } catch {
    return Response.json({ success: false, error: 'Failed to fetch notes' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ success: false, error: 'Request body must be valid JSON' }, { status: 400 })
  }

  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return Response.json({ success: false, error: 'Request body must be a JSON object' }, { status: 400 })
  }

  const { customerName, note } = body as Record<string, unknown>

  if (typeof customerName !== 'string' || !customerName.trim()) {
    return Response.json({ success: false, error: 'customerName is required' }, { status: 422 })
  }
  if (customerName.trim().length > MAX_NAME_LENGTH) {
    return Response.json(
      { success: false, error: `customerName must be ${MAX_NAME_LENGTH} characters or fewer` },
      { status: 422 },
    )
  }

  if (typeof note !== 'string' || !note.trim()) {
    return Response.json({ success: false, error: 'note is required' }, { status: 422 })
  }
  if (note.trim().length > MAX_NOTE_LENGTH) {
    return Response.json(
      { success: false, error: `note must be ${MAX_NOTE_LENGTH} characters or fewer` },
      { status: 422 },
    )
  }

  try {
    const [created] = await query<CustomerNoteRow>(
      `INSERT INTO customer_notes (customer_name, note)
       VALUES ($1, $2)
       RETURNING id, customer_name, note, created_at`,
      [customerName.trim(), note.trim()],
    )
    return Response.json({ success: true, data: created }, { status: 201 })
  } catch {
    return Response.json({ success: false, error: 'Failed to create note' }, { status: 500 })
  }
}
