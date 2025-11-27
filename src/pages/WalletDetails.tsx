import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"
import type { Wallet, Cryptocurrency } from "@/types"
import { walletService } from "@/services/walletService"
import { cryptoService } from "@/services/cryptoService"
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
import { CryptoForm } from "@/components/crypto/CryptoForm"

export function WalletDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const [cryptos, setCryptos] = useState<Cryptocurrency[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const fetchData = async () => {
    if (!id) return
    try {
      setLoading(true)
      const walletData = await walletService.getById(id)
      
      // Access Control: Check if wallet belongs to current user
      // Note: In a real app, backend should enforce this.
      // Here we do a client-side check.
      // We need to access the user from context, but we are inside useEffect.
      // We'll use the user object from the outer scope (from useAuth).
      if (user?.id && walletData.userId !== user.id) {
        alert("You do not have permission to view this wallet.")
        navigate("/")
        return
      }

      setWallet(walletData)

      // Fetch all cryptos and filter by walletId
      // Ideally backend should have /wallets/:id/cryptos
      const cryptoData = await cryptoService.getAll(0, 100)
      const walletCryptos = cryptoData.content.filter(c => c.walletId === id)
      setCryptos(walletCryptos)
    } catch (error) {
      console.error("Failed to fetch wallet details", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [id, user])

  const handleAddCrypto = async (values: any) => {
    if (!id) return
    try {
      await cryptoService.create({ ...values, walletId: id })
      setIsDialogOpen(false)
      fetchData()
    } catch (error) {
      console.error("Failed to add crypto", error)
    }
  }

  const handleDeleteCrypto = async (cryptoId: string) => {
    if (confirm("Are you sure you want to delete this cryptocurrency?")) {
      try {
        await cryptoService.delete(cryptoId)
        fetchData()
      } catch (error) {
        console.error("Failed to delete crypto", error)
      }
    }
  }

  if (loading) return <div>Loading...</div>
  if (!wallet) return <div>Wallet not found</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">
          Wallet #{wallet.id?.substring(0, 8)}
        </h1>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-xl font-semibold">
          Balance: ${wallet.balance?.toFixed(2)}
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Crypto
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Symbol</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cryptos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No cryptocurrencies in this wallet.
                </TableCell>
              </TableRow>
            ) : (
              cryptos.map((crypto) => (
                <TableRow key={crypto.id}>
                  <TableCell className="font-bold">{crypto.symbol}</TableCell>
                  <TableCell>{crypto.name}</TableCell>
                  <TableCell>${crypto.currentPrice?.toFixed(2)}</TableCell>
                  <TableCell>{crypto.amount || 0}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => crypto.id && handleDeleteCrypto(crypto.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
            <DialogTitle>Add Cryptocurrency</DialogTitle>
          </DialogHeader>
          <CryptoForm onSubmit={handleAddCrypto} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
