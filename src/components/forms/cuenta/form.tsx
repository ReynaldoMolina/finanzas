import { FormComboBox } from "@/components/form-elements/form-combo-box"
import { FormInputText } from "@/components/form-elements/form-input-text"
import { FormSwitch } from "@/components/form-elements/form-switch"
import { FieldGroup, FieldSet } from "@/components/ui/field"
import { SelectItemType } from "@/types"
import { cuentaSchema } from "@/validation/schema"
import { Control } from "react-hook-form"
import z from "zod"

type CuentaFormValues = z.infer<typeof cuentaSchema>

interface Props {
  control: Control<CuentaFormValues>
  cuentas: SelectItemType[]
}

export function CuentaForm({ control, cuentas }: Props) {
  return (
    <FieldSet>
      <FieldGroup>
        <FormInputText control={control} name="nombre" label="Nombre" />
        <FormComboBox
          control={control}
          name="id_padre"
          items={cuentas}
          label="Cuenta padre"
        />
      </FieldGroup>
      <FieldGroup className="gap-4">
        <FormSwitch
          control={control}
          name="is_group"
          label="Cuenta grupo"
          description="Organiza otras cuentas dentro de esta."
        />
        <FormSwitch
          control={control}
          name="is_dollar"
          label="Mostrar en dólares"
          description="El saldo se mostrará también en dólares."
        />
      </FieldGroup>
    </FieldSet>
  )
}
