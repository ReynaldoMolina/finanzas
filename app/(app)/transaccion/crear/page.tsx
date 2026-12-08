export const dynamic = "force-dynamic"

import { CreateTransaccionForm } from "@/components/forms/transaccion/create"
import { ResponsiveDrawer } from "@/components/responsive-drawer"
import { getCuentasTransaccionCombobox } from "@/database/get-data/cuenta"
import { TransaccionTipo } from "@/lib/tipos"
import { PageProps } from "@/types"

const title = "Crear transacción"

export const metadata = { title }

export default async function Page({ searchParams }: PageProps) {
  const { tipo } = await searchParams
  const { cuentas } = await getCuentasTransaccionCombobox({
    searchParams: await searchParams,
  })

  return (
    <ResponsiveDrawer title={title}>
      <CreateTransaccionForm
        tipo={tipo ?? ("" as unknown as TransaccionTipo)}
        cuentas={cuentas}
      />
    </ResponsiveDrawer>
  )
}
