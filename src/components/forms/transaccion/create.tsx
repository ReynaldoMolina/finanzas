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
import { TransaccionTipo } from "@/lib/tipos"
import { createTransaccion } from "@/database/actions/transaccion"
import { dateToIso } from "@/lib/formatters"
import { formDivStyle } from "@/lib/styles"
import { TransaccionForm } from "./form"

interface CreateTransaccionForm {
  tipo: TransaccionTipo
  cuentas: GroupedSelectResult
  cambio_dolar: number
}

export function CreateTransaccionForm({
  tipo,
  cuentas,
  cambio_dolar,
}: CreateTransaccionForm) {
  const formId = "create-transaccion"
  const form = useForm<z.infer<typeof transaccionSchema>>({
    resolver: zodResolver(transaccionSchema),
    defaultValues: {
      tipo: tipo,
      fecha: dateToIso(new Date()),
      monto: "",
      id_cuenta_origen: undefined,
      id_cuenta_destino: undefined,
      descripcion: "",
    },
  })

  const [state, formAction, isPending] = useActionState(
    createTransaccion,
    stateDefault
  )

  function onSubmit(values: z.infer<typeof transaccionSchema>) {
    startTransition(() => {
      formAction({ values: values as TransaccionById })
    })
  }

  useServerActionFeedback(state, {
    refresh: true,
    back: true,
  })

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
        action="create"
        title="transacción"
      />
    </>
  )
}
