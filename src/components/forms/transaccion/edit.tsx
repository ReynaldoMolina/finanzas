"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import z from "zod"
import { transaccionSchema } from "@/validation/schema"
import { FieldGroup, FieldSet } from "../../ui/field"
import { startTransition, useActionState } from "react"
import { stateDefault } from "@/database/actions/state-message"
import { GroupedSelectResult, TransaccionById } from "@/types"
import { useServerActionFeedback } from "@/hooks/use-server-status"
import { ResponsiveDrawerFooter } from "../../responsive-drawer"
import { TransaccionTipo, transaccionTipos } from "@/lib/tipos"
import {
  deleteTransaccion,
  duplicateTransaccion,
  updateTransaccion,
} from "@/database/actions/transaccion"
import { FormDatePicker } from "@/components/form-elements/form-date-picker"
import { FormInputText } from "@/components/form-elements/form-input-text"
import { FormTextArea } from "@/components/form-elements/form-text-area"
import { getLabels } from "./get-labels"
import { useSearchParams } from "next/navigation"
import { FormSelect } from "@/components/form-elements/form-select"
import { useUpdateParams } from "@/hooks/use-update-params"
import { FormComboBox } from "@/components/form-elements/form-combo-box"
import { DeleteFormItem } from "@/components/form-elements/form-delete"
import { formDivStyle } from "@/lib/styles"
import { DuplicateFormItem } from "@/components/form-elements/form-duplicate"

interface EditTransaccionForm {
  transaccion: TransaccionById
  cuentas: GroupedSelectResult
}

export function EditTransaccionForm({
  transaccion,
  cuentas,
}: EditTransaccionForm) {
  const formId = "edit-transaccion"
  const form = useForm<z.infer<typeof transaccionSchema>>({
    resolver: zodResolver(transaccionSchema),
    defaultValues: {
      tipo: transaccion.tipo,
      fecha: transaccion.fecha,
      monto: transaccion.monto,
      id_cuenta_origen: transaccion.id_cuenta_origen,
      id_cuenta_destino: transaccion.id_cuenta_destino,
      descripcion: transaccion.descripcion,
    },
  })

  const [state, formAction, isPending] = useActionState(
    updateTransaccion,
    stateDefault
  )

  function onSubmit(values: z.infer<typeof transaccionSchema>) {
    startTransition(() => {
      formAction({ id: transaccion.id, values: values as TransaccionById })
    })
  }

  useServerActionFeedback(state, { refresh: true, back: true })

  const searchParams = useSearchParams()

  const { labelCategoria, labelCuenta } = getLabels(
    (searchParams.get("tipo") as TransaccionTipo) ?? transaccion.tipo
  )

  const { updateParams } = useUpdateParams()

  return (
    <>
      <form
        id={formId}
        onSubmit={form.handleSubmit(onSubmit)}
        className={formDivStyle}
      >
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
            <FormInputText
              control={form.control}
              name="monto"
              label="Monto"
              inputMode="numeric"
              textAddon="C$"
            />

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
          <FieldGroup className="flex-row gap-4">
            <DuplicateFormItem
              id={transaccion.id}
              title="transacción"
              handleDuplicate={duplicateTransaccion}
            />
            <DeleteFormItem
              id={transaccion.id}
              title="transacción"
              handleDelete={deleteTransaccion}
            />
          </FieldGroup>
        </FieldSet>
      </form>
      <ResponsiveDrawerFooter
        formId={formId}
        isPending={isPending}
        action="edit"
      />
    </>
  )
}
