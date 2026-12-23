"use client"

import { Dispatch, SetStateAction, useState, useTransition } from "react"
import { Spinner } from "../ui/spinner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog"
import { ServerStatus } from "@/types"
import { useServerActionFeedback } from "@/hooks/use-server-status"
import { stateDefault } from "@/database/actions/state-message"
import { DeleteTransaccion } from "@/database/actions/transaccion"

interface DeleteTableItemProps {
  id: number | string
  open: boolean
  setOpen: Dispatch<SetStateAction<boolean>>
  title?: string
  handleDelete: (
    prevState: ServerStatus,
    payload: DeleteTransaccion
  ) => Promise<ServerStatus>
}

export function DeleteTableItem({
  id,
  open,
  setOpen,
  title,
  handleDelete,
}: DeleteTableItemProps) {
  const [isPending, startTransition] = useTransition()
  const [actionState, setActionState] = useState<ServerStatus | undefined>(
    undefined
  )

  useServerActionFeedback(actionState, { refresh: true })

  function onDelete() {
    startTransition(async () => {
      const result = await handleDelete(stateDefault, { id })
      setActionState(result)
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar {title}?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={onDelete}
            disabled={isPending}
          >
            {isPending && <Spinner />} Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
