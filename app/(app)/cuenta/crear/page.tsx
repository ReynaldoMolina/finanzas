export const dynamic = "force-dynamic"

import { CreateCuentaForm } from "@/components/forms/cuenta/create"
import { ResponsiveDrawer } from "@/components/responsive-drawer"
import { getCuentasCombobox } from "@/database/get-data/cuenta"

const title = "Crear cuenta"

export const metadata = {
  title,
}

export default async function Page() {
  const { data } = await getCuentasCombobox()

  return (
    <ResponsiveDrawer title={title}>
      <CreateCuentaForm cuentas={data} />
    </ResponsiveDrawer>
  )
}
