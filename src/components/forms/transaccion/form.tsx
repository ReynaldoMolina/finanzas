import { FormComboBox } from "@/components/form-elements/form-combo-box"
import { FormDatePicker } from "@/components/form-elements/form-date-picker"
import { FormInputText } from "@/components/form-elements/form-input-text"
import { FieldGroup, FieldSet } from "@/components/ui/field"
import { GroupedSelectResult } from "@/types"
import { transaccionSchema } from "@/validation/schema"
import { useSearchParams } from "next/navigation"
import { UseFormReturn } from "react-hook-form"
import z from "zod"
import { getLabels } from "./get-labels"
import { useUpdateParams } from "@/hooks/use-update-params"
import { TransaccionTipo, transaccionTipos } from "@/lib/tipos"
import { FormTextArea } from "@/components/form-elements/form-text-area"
import { FormSelect } from "@/components/form-elements/form-select"
import { CalculatorDrawer } from "./calculator"

type TransaccionFormValues = z.infer<typeof transaccionSchema>

interface Props {
  form: UseFormReturn<TransaccionFormValues>
  cuentas: GroupedSelectResult
  cambio_dolar: number
}

export function TransaccionForm({ form, cuentas, cambio_dolar }: Props) {
  const searchParams = useSearchParams()

  const { labelCategoria, labelCuenta } = getLabels(
    searchParams.get("tipo") as TransaccionTipo
  )

  const { updateParams } = useUpdateParams()

  return (
    <FieldSet>
      <FieldGroup className="flex-row">
        <FormDatePicker control={form.control} name="fecha" label="Fecha" />
        <FormSelect
          control={form.control}
          name="tipo"
          label="Tipo"
          items={transaccionTipos}
          onChangeExtra={(value) => {
            updateParams({
              tipo: value != null ? String(value) : null,
            })
            form.setValue("id_cuenta_origen", "" as unknown as number)
          }}
        />
      </FieldGroup>
      <FieldGroup>
        <div className="flex items-end gap-2">
          <FormInputText
            control={form.control}
            name="monto"
            label="Monto"
            textAddon="C$"
            inputMode="numeric"
          />
          <CalculatorDrawer
            initialValue={form.watch("monto")}
            onApply={(value) => {
              form.setValue("monto", value, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }}
            cambio_dolar={cambio_dolar}
          />
        </div>

        <FormComboBox
          control={form.control}
          name="id_cuenta_origen"
          items={cuentas.origen}
          label={labelCategoria}
        />

        <FormComboBox
          control={form.control}
          name="id_cuenta_destino"
          items={cuentas.destino}
          label={labelCuenta}
        />

        <FormTextArea
          control={form.control}
          name="descripcion"
          label="Descripción"
        />
      </FieldGroup>
    </FieldSet>
  )
}
