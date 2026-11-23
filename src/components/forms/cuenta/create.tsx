"use client"

import z from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { cuentaSchema } from "@/validation/schema"
import { startTransition, useActionState } from "react"
import { stateDefault } from "@/database/actions/state-message"
import { CuentaById, SelectItemType } from "@/types"
import { createCuenta } from "@/database/actions/cuenta"
import { useServerActionFeedback } from "@/hooks/use-server-status"
import { ResponsiveDrawerFooter } from "../../responsive-drawer"
import { formDivStyle } from "@/lib/styles"
import { CuentaForm } from "./form"

interface CreateCuentaFormProps {
  cuentas: SelectItemType[]
}

export function CreateCuentaForm({ cuentas }: CreateCuentaFormProps) {
  const formId = "create-cuenta"
  const form = useForm<z.infer<typeof cuentaSchema>>({
    resolver: zodResolver(cuentaSchema),
    defaultValues: {
      id_padre: undefined,
      nombre: "",
      is_group: false,
      is_dollar: false,
    },
  })

  const [state, formAction, isPending] = useActionState(
    createCuenta,
    stateDefault
  )

  function onSubmit(values: z.infer<typeof cuentaSchema>) {
    startTransition(() => {
      formAction({ values: values as CuentaById })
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
        action="create"
        title="cuenta"
      />
    </>
  )
}
