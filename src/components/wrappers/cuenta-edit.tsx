import { getCuentaById, getCuentasCombobox } from "@/database/get-data/cuenta"
import { SearchParamsProps } from "@/types"
import { notFound } from "next/navigation"
import { EditCuentaForm } from "../forms/cuenta/edit"

interface Props {
  id: string
  searchParams: SearchParamsProps
}

export async function CuentaEditWrapper({ id }: Props) {
  const { data } = await getCuentaById(id)

  if (!data) return notFound()

  const { data: cuentas } = await getCuentasCombobox()

  return <EditCuentaForm cuenta={data} cuentas={cuentas} />
}
