export const dynamic = "force-dynamic"

import { CreateTransaccionForm } from "@/components/forms/transaccion/create"
import { ResponsiveDrawer } from "@/components/responsive-drawer"
import { getAjustesCambioDolar } from "@/database/get-data/ajustes"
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
  const { cambio_dolar } = await getAjustesCambioDolar()

  return (
    <ResponsiveDrawer title={title}>
      <CreateTransaccionForm
        tipo={tipo ?? ("" as unknown as TransaccionTipo)}
        cuentas={cuentas}
        cambio_dolar={cambio_dolar}
      />
    </ResponsiveDrawer>
  )
}
