import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import type { Cryptocurrency } from "@/types"

const formSchema = z.object({
  symbol: z.string().min(1, { message: "Symbol is required" }),
  name: z.string().min(1, { message: "Name is required" }),
  currentPrice: z.coerce.number().min(0, { message: "Price must be positive" }),
  amount: z.coerce.number().min(0, { message: "Amount must be positive" }),
})

interface CryptoFormProps {
  defaultValues?: Cryptocurrency
  onSubmit: (values: z.infer<typeof formSchema>) => void
  isLoading?: boolean
}

export function CryptoForm({ defaultValues, onSubmit, isLoading }: CryptoFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: (defaultValues ? {
      symbol: defaultValues.symbol || "",
      name: defaultValues.name || "",
      currentPrice: defaultValues.currentPrice || 0,
      amount: defaultValues.amount || 0,
    } : {
      symbol: "",
      name: "",
      currentPrice: 0,
      amount: 0,
    }) as any,
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-8">
        <FormField
          control={form.control as any}
          name="symbol"
          render={({ field }: { field: any }) => (
            <FormItem>
              <FormLabel>Symbol</FormLabel>
              <FormControl>
                <Input placeholder="BTC" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control as any}
          name="name"
          render={({ field }: { field: any }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Bitcoin" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control as any}
          name="currentPrice"
          render={({ field }: { field: any }) => (
            <FormItem>
              <FormLabel>Current Price</FormLabel>
              <FormControl>
                <Input type="number" placeholder="0.00" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Saving..." : "Save"}
        </Button>
      </form>
    </Form>
  )
}
