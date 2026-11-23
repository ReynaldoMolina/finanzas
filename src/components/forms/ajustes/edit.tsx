"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import z from "zod"
import { ajustesSchema } from "@/validation/schema"
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "../../ui/field"
import { startTransition, useActionState } from "react"
import { stateDefault } from "@/database/actions/state-message"
import { Ajustes, SelectItemType } from "@/types"
import { useServerActionFeedback } from "@/hooks/use-server-status"
import { FormInputText } from "@/components/form-elements/form-input-text"
import { updateAjustes } from "@/database/actions/ajustes"
import { FormComboBox } from "@/components/form-elements/form-combo-box"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useRouter } from "next/navigation"

interface EditAjustesFormProps {
  ajustes: Ajustes
  cuentas: SelectItemType[]
}

export function EditAjustesForm({ ajustes, cuentas }: EditAjustesFormProps) {
  const formId = "edit-ajustes"
  const form = useForm<z.infer<typeof ajustesSchema>>({
    resolver: zodResolver(ajustesSchema),
    defaultValues: {
      cambio_dolar: ajustes.cambio_dolar,
      id_cuenta_efectivo: ajustes.id_cuenta_efectivo,
      id_cuenta_activos: ajustes.id_cuenta_activos,
      id_cuenta_ingresos: ajustes.id_cuenta_ingresos,
      id_cuenta_gastos: ajustes.id_cuenta_gastos,
    },
  })

  const [state, formAction, isPending] = useActionState(
    updateAjustes,
    stateDefault
  )

  function onSubmit(values: z.infer<typeof ajustesSchema>) {
    startTransition(() => {
      formAction({ values: values as Ajustes })
    })
  }

  useServerActionFeedback(state, { refresh: true })

  const router = useRouter()

  return (
    <form
      id={formId}
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-5 p-2"
    >
      <FieldGroup>
        <FieldSet>
          <FieldLegend>General</FieldLegend>
          <FieldDescription>
            Ajustes que se aplican a nivel general.
          </FieldDescription>
          <FormInputText
            control={form.control}
            name="cambio_dolar"
            label="Cambio de dólar"
          />
          <FormComboBox
            control={form.control}
            name="id_cuenta_efectivo"
            label="Cuenta de efectivo"
            items={cuentas}
            description="Cuenta de efectivo para los arqueos."
          />
        </FieldSet>
      </FieldGroup>

      <FieldSeparator />

      <FieldGroup>
        <FieldSet>
          <FieldLegend>Cuentas predeterminadas</FieldLegend>
          <FieldDescription>
            Se mostrarán cuando registres una transacción.
          </FieldDescription>
          <FormComboBox
            control={form.control}
            name="id_cuenta_activos"
            label="Cuenta de Activos"
            items={cuentas}
          />
          <FormComboBox
            control={form.control}
            name="id_cuenta_ingresos"
            label="Cuenta de Ingresos"
            items={cuentas}
          />
          <FormComboBox
            control={form.control}
            name="id_cuenta_gastos"
            label="Cuenta de Gastos"
            items={cuentas}
          />
        </FieldSet>
      </FieldGroup>

      <div className="flex flex-col gap-2">
        <Button type="submit" form={formId} disabled={isPending}>
          {isPending && <Spinner />}
          Guardar ajustes
        </Button>
        <Button variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
