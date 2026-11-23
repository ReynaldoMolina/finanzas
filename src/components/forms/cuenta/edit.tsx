"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import z from "zod"
import { cuentaSchema } from "@/validation/schema"
import { startTransition, useActionState } from "react"
import { stateDefault } from "@/database/actions/state-message"
import { updateCuenta } from "@/database/actions/cuenta"
import { Cuenta, SelectItemType } from "@/types"
import { useServerActionFeedback } from "@/hooks/use-server-status"
import { ResponsiveDrawerFooter } from "../../responsive-drawer"
import { formDivStyle } from "@/lib/styles"
import { CuentaForm } from "./form"

interface EditCuentaForm {
  cuenta: Cuenta
  cuentas: SelectItemType[]
}

export function EditCuentaForm({ cuenta, cuentas }: EditCuentaForm) {
  const formId = "edit-cuenta"
  const form = useForm<z.infer<typeof cuentaSchema>>({
    resolver: zodResolver(cuentaSchema),
    defaultValues: {
      id_padre: cuenta.id_padre ?? undefined,
      nombre: cuenta.nombre,
      is_group: cuenta.is_group,
      is_dollar: cuenta.is_dollar,
    },
  })

  const [state, formAction, isPending] = useActionState(
    updateCuenta,
    stateDefault
  )

  function onSubmit(values: z.infer<typeof cuentaSchema>) {
    startTransition(() => {
      formAction({ id: cuenta.id, values: values as Cuenta })
    })
  }

  useServerActionFeedback(state, { refresh: true, back: true })

  return (
    <>
      <form
        id={formId}
        onSubmit={form.handleSubmit(onSubmit)}
        className={formDivStyle}
      >
        <CuentaForm control={form.control} cuentas={cuentas} />
      </form>
      <ResponsiveDrawerFooter
        formId={formId}
        isPending={isPending}
        action="edit"
        title="cuenta"
      />
    </>
  )
}
