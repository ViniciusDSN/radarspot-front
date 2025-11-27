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
import type { Wallet } from "@/types"

const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  userId: z.string().min(1, { message: "User is required" }),
  balance: z.coerce.number().min(0, { message: "Balance must be positive" }),
})

interface WalletFormProps {
  defaultValues?: Wallet
  onSubmit: (values: z.infer<typeof formSchema>) => void
  isLoading?: boolean
}

export function WalletForm({ defaultValues, onSubmit, isLoading }: WalletFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: (defaultValues ? {
      name: defaultValues.name || "",
      userId: defaultValues.userId || "",
      balance: defaultValues.balance || 0,
    } : {
      name: "",
      userId: "",
      balance: 0,
    }) as any,
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-8">
        <FormField
          control={form.control as any}
          name="name"
          render={({ field }: { field: any }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="My Wallet" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control as any}
          name="balance"
          render={({ field }: { field: any }) => (
            <FormItem>
              <FormLabel>Balance</FormLabel>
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
