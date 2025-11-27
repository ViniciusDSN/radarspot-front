import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2 } from "lucide-react"
import type { User } from "@/types"
import { userService } from "@/services/userService"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { UserForm } from "@/components/users/UserForm"

export function Users() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | undefined>(undefined)

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const data = await userService.getAll(0, 100) // Fetching 100 for now
      setUsers(data.content)
    } catch (error) {
      console.error("Failed to fetch users", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleCreate = async (values: any) => {
    try {
      await userService.create(values)
      setIsDialogOpen(false)
      fetchUsers()
    } catch (error) {
      console.error("Failed to create user", error)
    }
  }

  const handleUpdate = async (values: any) => {
    if (!selectedUser?.id) return
    try {
      await userService.update(selectedUser.id, values)
      setIsDialogOpen(false)
      setSelectedUser(undefined)
      fetchUsers()
    } catch (error) {
      console.error("Failed to update user", error)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      try {
        await userService.delete(id)
        fetchUsers()
      } catch (error) {
        console.error("Failed to delete user", error)
      }
    }
  }

  const openCreateDialog = () => {
    setSelectedUser(undefined)
    setIsDialogOpen(true)
  }

  const openEditDialog = (user: User) => {
    setSelectedUser(user)
    setIsDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Users</h1>
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 h-4 w-4" /> Add User
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center">
                  No users found.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(user)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => user.id && handleDelete(user.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedUser ? "Edit User" : "Create User"}</DialogTitle>
          </DialogHeader>
          <UserForm
            defaultValues={selectedUser}
            onSubmit={selectedUser ? handleUpdate : handleCreate}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
