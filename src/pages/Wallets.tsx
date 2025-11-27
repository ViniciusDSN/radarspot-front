import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2 } from "lucide-react"
import type { Wallet, User } from "@/types"
import { walletService } from "@/services/walletService"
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
import { WalletForm } from "@/components/wallets/WalletForm"

export function Wallets() {
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [users, setUsers] = useState<Record<string, User>>({})
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedWallet, setSelectedWallet] = useState<Wallet | undefined>(undefined)

  const fetchData = async () => {
    try {
      setLoading(true)
      const [walletsData, usersData] = await Promise.all([
        walletService.getAll(0, 100),
        userService.getAll(0, 100)
      ])
      setWallets(walletsData.content)
      
      const usersMap: Record<string, User> = {}
      usersData.content.forEach(u => {
        if (u.id) usersMap[u.id] = u
      })
      setUsers(usersMap)
    } catch (error) {
      console.error("Failed to fetch data", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleCreate = async (values: any) => {
    try {
      await walletService.create(values)
      setIsDialogOpen(false)
      fetchData()
    } catch (error) {
      console.error("Failed to create wallet", error)
    }
  }

  const handleUpdate = async (values: any) => {
    if (!selectedWallet?.id) return
    try {
      await walletService.update(selectedWallet.id, values)
      setIsDialogOpen(false)
      setSelectedWallet(undefined)
      fetchData()
    } catch (error) {
      console.error("Failed to update wallet", error)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this wallet?")) {
      try {
        await walletService.delete(id)
        fetchData()
      } catch (error) {
        console.error("Failed to delete wallet", error)
      }
    }
  }

  const openCreateDialog = () => {
    setSelectedWallet(undefined)
    setIsDialogOpen(true)
  }

  const openEditDialog = (wallet: Wallet) => {
    setSelectedWallet(wallet)
    setIsDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Wallets</h1>
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 h-4 w-4" /> Add Wallet
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : wallets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No wallets found.
                </TableCell>
              </TableRow>
            ) : (
              wallets.map((wallet) => (
                <TableRow key={wallet.id}>
                  <TableCell className="font-mono text-xs">{wallet.id}</TableCell>
                  <TableCell>
                    {wallet.userId ? (users[wallet.userId]?.name || wallet.userId) : "Unknown"}
                  </TableCell>
                  <TableCell>${wallet.balance?.toFixed(2)}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(wallet)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => wallet.id && handleDelete(wallet.id)}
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
            <DialogTitle>{selectedWallet ? "Edit Wallet" : "Create Wallet"}</DialogTitle>
          </DialogHeader>
          <WalletForm
            defaultValues={selectedWallet}
            onSubmit={selectedWallet ? handleUpdate : handleCreate}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
