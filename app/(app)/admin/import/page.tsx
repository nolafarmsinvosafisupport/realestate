import { requireRole } from '@/lib/auth'
import Topbar from '@/components/topbar'
import ImportClient from './import-client'

export default async function ImportPage() {
  await requireRole('admin')
  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Topbar title="Import Data" showAddButton={false} />
      <ImportClient />
    </div>
  )
}
