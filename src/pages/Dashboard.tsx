import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { walletService } from "@/services/walletService"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Wallet as WalletIcon } from "lucide-react"
import type { Wallet } from "@/types"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { WalletForm } from "@/components/wallets/WalletForm"

export function Dashboard() {
  const { user } = useAuth()
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const fetchWallets = async () => {
    if (!user?.id) return
    try {
      setLoading(true)
      // Ideally backend should support filtering by userId
      // For now we fetch all and filter client side or assume backend returns user's wallets
      const data = await walletService.getAll(0, 100)
      const userWallets = data.content.filter(w => w.userId === user.id)
      setWallets(userWallets)
    } catch (error) {
      console.error("Failed to fetch wallets", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWallets()
  }, [user])

  const handleCreateWallet = async (values: any) => {
    try {
      // Force userId to current user
      await walletService.create({ ...values, userId: user?.id })
      setIsDialogOpen(false)
      fetchWallets()
    } catch (error) {
      console.error("Failed to create wallet", error)
    }
  }

  const totalBalance = wallets.reduce((sum, wallet) => sum + (wallet.balance || 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">My Wallets</h1>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> New Wallet
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Total Balance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold">${totalBalance.toFixed(2)}</div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div>Loading wallets...</div>
        ) : wallets.length === 0 ? (
          <div className="col-span-full text-center text-muted-foreground">
            You don't have any wallets yet. Create one to get started.
          </div>
        ) : (
          wallets.map((wallet) => (
            <Link key={wallet.id} to={`/wallets/${wallet.id}`}>
              <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Wallet #{wallet.id?.substring(0, 8)}
                  </CardTitle>
                  <WalletIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ${wallet.balance?.toFixed(2)}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Wallet</DialogTitle>
          </DialogHeader>
          <WalletForm
            onSubmit={handleCreateWallet}
            defaultValues={{ name: "", userId: user?.id, balance: 0 }}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
