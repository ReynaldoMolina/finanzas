import { getAjustes } from "@/database/get-data/ajustes"
import { EditAjustesForm } from "../forms/ajustes/edit"
import { getCuentasCombobox } from "@/database/get-data/cuenta"

export async function AjustesWrapper() {
  const { data } = await getAjustes()
  const { data: cuentas } = await getCuentasCombobox()

  return <EditAjustesForm ajustes={data} cuentas={cuentas} />
}
