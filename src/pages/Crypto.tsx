import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2, Camera, RotateCcw } from "lucide-react"
import type { Cryptocurrency } from "@/types"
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

export function Crypto() {
  const [cryptos, setCryptos] = useState<Cryptocurrency[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedCrypto, setSelectedCrypto] = useState<Cryptocurrency | undefined>(undefined)

  const fetchCryptos = async () => {
    try {
      setLoading(true)
      const data = await cryptoService.getAll(0, 100)
      setCryptos(data.content)
    } catch (error) {
      console.error("Failed to fetch cryptos", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCryptos()
  }, [])

  const handleCreate = async (values: any) => {
    try {
      await cryptoService.create(values)
      setIsDialogOpen(false)
      fetchCryptos()
    } catch (error) {
      console.error("Failed to create crypto", error)
    }
  }

  const handleUpdate = async (values: any) => {
    if (!selectedCrypto?.id) return
    try {
      await cryptoService.update(selectedCrypto.id, values)
      setIsDialogOpen(false)
      setSelectedCrypto(undefined)
      fetchCryptos()
    } catch (error) {
      console.error("Failed to update crypto", error)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this cryptocurrency?")) {
      try {
        await cryptoService.delete(id)
        fetchCryptos()
      } catch (error) {
        console.error("Failed to delete crypto", error)
      }
    }
  }

  const handleSnapshot = async (id: string) => {
    try {
      await cryptoService.snapshot(id)
      alert("Snapshot created!")
    } catch (error) {
      console.error("Failed to create snapshot", error)
    }
  }

  const handleRestore = async () => {
    if (confirm("Are you sure you want to restore all cryptocurrencies to their last snapshot?")) {
      try {
        await cryptoService.restore()
        fetchCryptos()
        alert("Restored successfully!")
      } catch (error) {
        console.error("Failed to restore", error)
      }
    }
  }

  const openCreateDialog = () => {
    setSelectedCrypto(undefined)
    setIsDialogOpen(true)
  }

  const openEditDialog = (crypto: Cryptocurrency) => {
    setSelectedCrypto(crypto)
    setIsDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Cryptocurrencies</h1>
        <div className="space-x-2">
          <Button variant="outline" onClick={handleRestore}>
            <RotateCcw className="mr-2 h-4 w-4" /> Restore All
          </Button>
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" /> Add Crypto
          </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Symbol</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Price</TableHead>
              <TableHead className="w-[150px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : cryptos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No cryptocurrencies found.
                </TableCell>
              </TableRow>
            ) : (
              cryptos.map((crypto) => (
                <TableRow key={crypto.id}>
                  <TableCell className="font-bold">{crypto.symbol}</TableCell>
                  <TableCell>{crypto.name}</TableCell>
                  <TableCell>${crypto.currentPrice?.toFixed(2)}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Snapshot"
                        onClick={() => crypto.id && handleSnapshot(crypto.id)}
                      >
                        <Camera className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(crypto)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => crypto.id && handleDelete(crypto.id)}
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
            <DialogTitle>{selectedCrypto ? "Edit Crypto" : "Create Crypto"}</DialogTitle>
          </DialogHeader>
          <CryptoForm
            defaultValues={selectedCrypto}
            onSubmit={selectedCrypto ? handleUpdate : handleCreate}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
