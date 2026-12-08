"use client"

import { ReactNode, useState } from "react"
import { useIsMobile } from "@/hooks/use-mobile"
import { Spinner } from "@/components/ui/spinner"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "./ui/drawer"
import { Button } from "./ui/button"
import { useRouter } from "next/navigation"
import { FormAction } from "@/types"
import { XIcon } from "lucide-react"

interface ResponsiveDrawer {
  children: ReactNode
  title: string
}

export function ResponsiveDrawer({ children, title }: ResponsiveDrawer) {
  const isMobile = useIsMobile()
  const [open, setOpen] = useState(true)
  const router = useRouter()

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      router.back()
    }
  }

  return (
    <Drawer
      showSwipeHandle={isMobile}
      open={open}
      onOpenChange={handleOpenChange}
      swipeDirection={isMobile ? "down" : "right"}
    >
      <DrawerContent>
        <DrawerHeader className="flex-row justify-between">
          <Button variant="ghost" size="icon" disabled className="md:hidden" />
          <div className="flex flex-col gap-0.5 md:gap-1.5 md:text-left">
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>Edita la información.</DrawerDescription>
          </div>
          <DrawerClose
            render={
              <Button variant="ghost" size="icon">
                <XIcon />
              </Button>
            }
          />
        </DrawerHeader>
        {children}
      </DrawerContent>
    </Drawer>
  )
}

interface ResponsiveDrawerFooter {
  formId: string
  isPending: boolean
  action: FormAction
  title?: string
}

export function ResponsiveDrawerFooter({
  formId,
  isPending,
  action,
  title,
}: ResponsiveDrawerFooter) {
  const buttonAction = action === "create" ? "Crear" : "Guardar"
  return (
    <DrawerFooter>
      <Button type="submit" form={formId} disabled={isPending}>
        {isPending && <Spinner />}
        {title ? `${buttonAction} ${title}` : buttonAction}
      </Button>
      {/* <DrawerClose render={<Button variant="outline" />}>Cancelar</DrawerClose> */}
    </DrawerFooter>
  )
}
