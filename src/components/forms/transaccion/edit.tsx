"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import z from "zod"
import { transaccionSchema } from "@/validation/schema"
import { startTransition, useActionState } from "react"
import { stateDefault } from "@/database/actions/state-message"
import { GroupedSelectResult, TransaccionById } from "@/types"
import { useServerActionFeedback } from "@/hooks/use-server-status"
import { ResponsiveDrawerFooter } from "../../responsive-drawer"
import { updateTransaccion } from "@/database/actions/transaccion"
import { formDivStyle } from "@/lib/styles"
import { TransaccionForm } from "./form"

interface EditTransaccionForm {
  transaccion: TransaccionById
  cuentas: GroupedSelectResult
  cambio_dolar: number
}

export function EditTransaccionForm({
  transaccion,
  cuentas,
  cambio_dolar,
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

  return (
    <>
      <form
        id={formId}
        onSubmit={form.handleSubmit(onSubmit)}
        className={formDivStyle}
      >
        <TransaccionForm
          form={form}
          cuentas={cuentas}
          cambio_dolar={cambio_dolar}
        />
      </form>
      <ResponsiveDrawerFooter
        formId={formId}
        isPending={isPending}
        action="edit"
      />
    </>
  )
}
