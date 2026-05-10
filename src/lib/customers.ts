export interface Customer {
  id: string
  name: string
  email: string
  company: string
}

export interface Note {
  id: string
  text: string
  createdAt: string
}

export const MOCK_CUSTOMERS: Customer[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@acme.com', company: 'Acme Corp' },
  { id: '2', name: 'Bob Smith', email: 'bob@globex.com', company: 'Globex' },
  { id: '3', name: 'Carol Williams', email: 'carol@initech.com', company: 'Initech' },
  { id: '4', name: 'David Lee', email: 'david@umbrella.com', company: 'Umbrella Ltd' },
  { id: '5', name: 'Eva Martinez', email: 'eva@massive.com', company: 'Massive Dynamic' },
  { id: '6', name: 'Frank Chen', email: 'frank@soylent.com', company: 'Soylent Corp' },
]
