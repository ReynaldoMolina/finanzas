"use client"

import { useState } from "react"
import { CalculatorIcon, DeleteIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { useIsMobile } from "@/hooks/use-mobile"

interface MontoCalculatorDrawerProps {
  initialValue?: string | number
  onApply: (value: string) => void
  cambio_dolar: number
}

function evaluateExpression(expr: string): number | null {
  const sanitized = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/\s+/g, "")

  if (!sanitized || !/^[0-9+\-*/.]+$/.test(sanitized)) return null

  const tokens = sanitized.match(/\d*\.?\d+|[+\-*/]/g)
  if (!tokens) return null

  // Primero multiplicación y división
  const stack: (number | string)[] = []
  let i = 0

  while (i < tokens.length) {
    const token = tokens[i]
    if (token === "*" || token === "/") {
      const prev = stack.pop()
      const next = Number(tokens[i + 1])
      if (typeof prev !== "number" || Number.isNaN(next)) return null
      if (token === "/" && next === 0) return null
      stack.push(token === "*" ? prev * next : prev / next)
      i += 2
    } else if (token === "+" || token === "-") {
      stack.push(token)
      i += 1
    } else {
      const num = Number(token)
      if (Number.isNaN(num)) return null
      stack.push(num)
      i += 1
    }
  }

  // Luego suma y resta
  if (typeof stack[0] !== "number") return null
  let result = stack[0]

  for (let j = 1; j < stack.length; j += 2) {
    const op = stack[j]
    const next = stack[j + 1]
    if (typeof next !== "number") return null
    if (op === "+") result += next
    if (op === "-") result -= next
  }

  return Number.isFinite(result) ? Number(result.toFixed(2)) : null
}

const MIDDLE_KEYS = ["7", "8", "9", "×", "4", "5", "6", "-", "1", "2", "3", "+"]

export function CalculatorDrawer({
  initialValue,
  onApply,
  cambio_dolar,
}: MontoCalculatorDrawerProps) {
  const [open, setOpen] = useState(false)
  const [expression, setExpression] = useState("")
  const [error, setError] = useState<string | null>(null)

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    setError(null)
    if (nextOpen) {
      const raw =
        initialValue !== undefined && initialValue !== null
          ? String(initialValue).trim()
          : ""
      setExpression(raw && raw !== "0" ? raw : "")
    }
  }

  function append(value: string) {
    setError(null)
    setExpression((prev) => prev + value)
  }

  function handleCambioDolar() {
    setError(null)
    setExpression((prev) => prev + cambio_dolar)
  }

  function handleClear() {
    setError(null)
    setExpression("")
  }

  function handleBackspace() {
    setError(null)
    setExpression((prev) => prev.slice(0, -1))
  }

  function handleCalculate() {
    const result = evaluateExpression(expression)
    if (result === null) {
      setError("Expresión inválida")
      return
    }
    setError(null)
    setExpression(String(result))
  }

  function handleApply() {
    const result = evaluateExpression(expression)
    if (result === null) {
      setError("Expresión inválida")
      return
    }
    onApply(String(result))
    setOpen(false)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault()
      handleCalculate()
    }
  }

  const isMobile = useIsMobile()

  return (
    <Drawer
      open={open}
      onOpenChange={handleOpenChange}
      showSwipeHandle
      swipeDirection={isMobile ? "down" : "right"}
    >
      <DrawerTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Abrir calculadora"
            className="shrink-0"
          >
            <CalculatorIcon />
          </Button>
        }
      />

      <DrawerContent>
        <DrawerHeader className="flex-row justify-between">
          <Button variant="ghost" size="icon" disabled className="md:hidden" />
          <div className="flex flex-col gap-0.5 md:gap-1.5 md:text-left">
            <DrawerTitle>Calculadora</DrawerTitle>
            <DrawerDescription>Calcula el monto a usar.</DrawerDescription>
          </div>
          <DrawerClose
            render={
              <Button variant="ghost" size="icon">
                <XIcon />
              </Button>
            }
          />
        </DrawerHeader>

        <div className="flex flex-col gap-3 p-4">
          <div className="flex flex-col gap-1">
            <Input
              value={expression}
              onChange={(e) => {
                setError(null)
                // Permite escribir solo números, operadores y decimales desde PC
                const cleaned = e.target.value.replace(/[^0-9+\-*/×÷.\s]/g, "")
                setExpression(cleaned)
              }}
              onKeyDown={handleKeyDown}
              placeholder="0"
              className="h-12 text-right font-mono"
            />
            {error && (
              <span className="text-right text-xs text-destructive">
                {error}
              </span>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2">
            {/* Fila 1: vacío, C, borrar, dividir */}
            <Button
              type="button"
              variant="outline"
              onClick={handleCambioDolar}
              className="h-12 min-w-0 truncate px-1.5 text-xs leading-tight font-medium whitespace-normal sm:px-3 sm:text-sm"
            >
              Cambio dólar
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-12 text-lg font-medium"
              onClick={handleClear}
            >
              C
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-12 text-lg font-medium"
              onClick={handleBackspace}
              aria-label="Borrar último dígito"
            >
              <DeleteIcon className="size-4" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="h-12 text-lg font-medium"
              onClick={() => append("÷")}
            >
              ÷
            </Button>

            {/* Filas 2–4: 7-9, ×, 4-6, -, 1-3, + */}
            {MIDDLE_KEYS.map((key) => {
              const isOperator = ["+", "-", "×"].includes(key)

              return (
                <Button
                  key={key}
                  type="button"
                  variant={isOperator ? "secondary" : "outline"}
                  className="h-12 text-lg font-medium"
                  onClick={() => append(key)}
                >
                  {key}
                </Button>
              )
            })}

            {/* Fila 5: vacío, 0, ., = */}
            <Button
              type="button"
              variant="outline"
              className="h-12 text-lg font-medium"
              disabled
            />
            <Button
              type="button"
              variant="outline"
              className="h-12 text-lg font-medium"
              onClick={() => append("0")}
            >
              0
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-12 text-lg font-medium"
              onClick={() => append(".")}
            >
              .
            </Button>
            <Button
              type="button"
              variant="default"
              className="h-12 text-lg font-medium"
              onClick={handleCalculate}
            >
              =
            </Button>
          </div>
        </div>

        <DrawerFooter>
          <Button type="button" disabled={error !== null} onClick={handleApply}>
            Usar monto
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
