import { getAllUsers } from '@/actions/users'
import { setUserRole } from '@/actions/users'
import Topbar from '@/components/topbar'
import UsersClient from './users-client'

export default async function UsersPage() {
  const users = await getAllUsers()
  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Topbar title="Users & Roles" showAddButton={false} />
      <UsersClient users={users} />
    </div>
  )
}
