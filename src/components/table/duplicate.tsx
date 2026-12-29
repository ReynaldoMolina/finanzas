"use client"

import { Dispatch, SetStateAction, useState, useTransition } from "react"
import { CopyIcon } from "lucide-react"
import { Button } from "../ui/button"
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
  AlertDialogTrigger,
} from "../ui/alert-dialog"
import { ServerStatus } from "@/types"
import { useServerActionFeedback } from "@/hooks/use-server-status"
import { stateDefault } from "@/database/actions/state-message"
import { DuplicateTransaccion } from "@/database/actions/transaccion"
import { dateToIso } from "@/lib/formatters"

interface DuplicateTableItemProps {
  id: number | string
  title?: string
  open: boolean
  setOpen: Dispatch<SetStateAction<boolean>>
  handleDuplicate: (
    prevState: ServerStatus,
    payload: DuplicateTransaccion
  ) => Promise<ServerStatus>
}

export function DuplicateTableItem({
  id,
  open,
  setOpen,
  title,
  handleDuplicate,
}: DuplicateTableItemProps) {
  const [isPending, startTransition] = useTransition()
  const [actionState, setActionState] = useState<ServerStatus | undefined>(
    undefined
  )

  useServerActionFeedback(actionState, { refresh: true })

  function onDuplicate() {
    startTransition(async () => {
      const result = await handleDuplicate(stateDefault, {
        id,
        today: dateToIso(new Date()),
      })
      setActionState(result)
      setOpen(false)
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Duplicar {title}?</AlertDialogTitle>
          <AlertDialogDescription>
            Se va a duplicar con la fecha de hoy.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onDuplicate} disabled={isPending}>
            {isPending && <Spinner />} Duplicar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
