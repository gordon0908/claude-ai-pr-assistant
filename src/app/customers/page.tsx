import type { Metadata } from 'next'
import CustomersPage from '@/components/customers/CustomersPage'

export const metadata: Metadata = {
  title: 'Customers',
  description: 'Browse and annotate your customers.',
}

export default function Page() {
  return (
    <>
      <header className="border-b border-zinc-200 bg-white px-6 py-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Customers
        </h1>
      </header>
      <CustomersPage />
    </>
  )
}
