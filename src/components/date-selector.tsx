import { Dispatch, SetStateAction, useState } from "react"
import { getCurrentMonth } from "@/lib/get-date"
import { dateIsoToDate, dateToIso } from "@/lib/formatters"
import { SearchParamsProps } from "@/types"
import { Button } from "./ui/button"
import { useUpdateParams } from "@/hooks/use-update-params"
import { DatePicker } from "./date-picker"
import { Switch } from "./ui/switch"
import { Label } from "./ui/label"
import { Field, FieldGroup } from "./ui/field"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "./ui/drawer"
import { useIsMobile } from "@/hooks/use-mobile"

interface DateSelector {
  searchParams: SearchParamsProps
  isDrawerOpen: boolean
  setIsDrawerOpen: Dispatch<SetStateAction<boolean>>
}

interface DateRange {
  from: string
  to: string
}

export function DateSelector({
  searchParams,
  isDrawerOpen,
  setIsDrawerOpen,
}: DateSelector) {
  const { firstDay, lastDay } = getCurrentMonth()
  const { updateParams } = useUpdateParams()
  const isMobile = useIsMobile()

  const [range, setRange] = useState<DateRange>({
    from: searchParams?.from ?? firstDay,
    to: searchParams?.to ?? lastDay,
  })
  const [isSingle, setIsSingle] = useState(false)

  function handleOpenChange(isOpen: boolean) {
    if (isOpen) {
      setRange({
        from: searchParams?.from ?? firstDay,
        to: searchParams?.to ?? lastDay,
      })
    }
    setIsDrawerOpen(isOpen)
  }

  return (
    <Drawer
      open={isDrawerOpen}
      onOpenChange={handleOpenChange}
      swipeDirection={isMobile ? "down" : "right"}
      showSwipeHandle={isMobile}
    >
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Seleccionar fecha</DrawerTitle>
          <DrawerDescription>
            Elige el período que quieres filtrar.
          </DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-col gap-6 p-4">
          <div className="inline-flex gap-2">
            <Switch
              id="is-single"
              checked={isSingle}
              onCheckedChange={setIsSingle}
            />
            <Label htmlFor="is-single">Seleccionar solo un día</Label>
          </div>
          <Field>
            <FieldGroup>
              <DateRangePicker
                name="from"
                label={isSingle ? "Fecha" : "Desde"}
                range={range}
                setRange={setRange}
              />
              {!isSingle && (
                <DateRangePicker
                  name="to"
                  label="Hasta"
                  range={range}
                  setRange={setRange}
                />
              )}
            </FieldGroup>
          </Field>
        </div>
        <DrawerFooter>
          <Button
            type="button"
            onClick={() => {
              updateParams({
                from: range.from,
                to: isSingle ? range.from : range.to,
              })
              setIsDrawerOpen(false)
            }}
          >
            Filtrar
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

interface DateRangePicker {
  name: "from" | "to"
  label: string
  range: DateRange
  setRange: Dispatch<SetStateAction<DateRange>>
}

function DateRangePicker({ name, label, range, setRange }: DateRangePicker) {
  function handleChange(date: Date | undefined) {
    if (date) {
      const formattedDate = dateToIso(date)
      setRange({ ...range, [name]: formattedDate })
    }
  }

  return (
    <DatePicker
      label={label}
      date={dateIsoToDate(range[name])}
      handleChange={handleChange}
    />
  )
}
