import {
  deleteTransaccion,
  duplicateTransaccion,
} from "@/database/actions/transaccion"
import { ChevronDown, CopyIcon, PencilIcon, TrashIcon } from "lucide-react"

import { useState } from "react"
import Link from "next/link"
import { DuplicateTableItem } from "../duplicate"
import { DeleteTableItem } from "../delete"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

export function TransaccionOptions({ id }: { id: number }) {
  const [open, setOpen] = useState(false)
  const [dialogMenu, setDialogMenu] = useState<
    "duplicate" | "delete" | undefined
  >(undefined)

  function handleDialogMenu() {
    switch (dialogMenu) {
      case "duplicate":
        return (
          <DuplicateTableItem
            id={id}
            open={open}
            setOpen={setOpen}
            title="transacción"
            handleDuplicate={duplicateTransaccion}
          />
        )
      case "delete":
        return (
          <DeleteTableItem
            id={id}
            open={open}
            setOpen={setOpen}
            title="transacción"
            handleDelete={deleteTransaccion}
          />
        )

      default:
        return null
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-xs">
              <ChevronDown />
            </Button>
          }
        />
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuItem render={<Link href={`transaccion/${id}`} />}>
              <PencilIcon /> Editar
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setDialogMenu("duplicate")
                setOpen(true)
              }}
            >
              <CopyIcon /> Duplicar
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => {
                setDialogMenu("delete")
                setOpen(true)
              }}
            >
              <TrashIcon /> Eliminar
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {handleDialogMenu()}
    </>
  )
}
