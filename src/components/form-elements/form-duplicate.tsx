"use client"

import { useState, useTransition } from "react"
import { CopyIcon } from "lucide-react"
import {
  Item,
  ItemMedia,
  ItemContent,
  ItemTitle,
  ItemActions,
} from "../ui/item"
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

interface DuplicateFormItemProps {
  id: number | string
  title?: string
  handleDuplicate: (
    prevState: ServerStatus,
    payload: DuplicateTransaccion
  ) => Promise<ServerStatus>
}

export function DuplicateFormItem({
  id,
  title,
  handleDuplicate,
}: DuplicateFormItemProps) {
  const [isPending, startTransition] = useTransition()
  const [actionState, setActionState] = useState<ServerStatus | undefined>(
    undefined
  )

  useServerActionFeedback(actionState, { refresh: true, back: true })

  function onDuplicate() {
    startTransition(async () => {
      const result = await handleDuplicate(stateDefault, {
        id,
        today: dateToIso(new Date()),
      })
      setActionState(result)
    })
  }

  return (
    <Item variant="outline" size="sm">
      <ItemMedia variant="icon">
        <CopyIcon />
      </ItemMedia>

      <ItemContent>
        <ItemTitle>Duplicar{title && ` ${title}`}</ItemTitle>
      </ItemContent>

      <ItemActions>
        <AlertDialog>
          <AlertDialogTrigger render={<Button variant="outline" />}>
            Duplicar
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Duplicar {title}?</AlertDialogTitle>
              <AlertDialogDescription>
                Se va a duplicar esta transacción.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending}>
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction onClick={onDuplicate} disabled={isPending}>
                {isPending && <Spinner />} Duplicar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </ItemActions>
    </Item>
  )
}
