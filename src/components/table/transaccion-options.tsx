import {
  deleteTransaccion,
  duplicateTransaccion,
} from "@/database/actions/transaccion"
import { ChevronDown, CopyIcon, PencilIcon, TrashIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
} from "../ui/dropdown-menu"
import { DeleteTableItem } from "./delete"
import { Button } from "../ui/button"
import { useState } from "react"
import Link from "next/link"
import { DuplicateTableItem } from "./duplicate"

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
            <Button
              variant="ghost"
              size="icon-xs"
              className="[&_svg:not([class*='size-'])]:size-3.5"
            >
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
