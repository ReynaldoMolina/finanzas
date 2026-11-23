import * as z from "zod"
import {
  moneyAmountString,
  zTextToNumber,
  zNumberNullable,
  zTextToNumberNullable,
} from "./zod-helper"
import { TRANSACCION_TIPO } from "@/lib/tipos"

export const cuentaSchema = z.object({
  id_padre: zTextToNumberNullable(),
  nombre: z.string().trim().min(1, "Escribe un nombre."),
  is_group: z.boolean(),
  is_dollar: z.boolean(),
})

export const transaccionSchema = z.object({
  tipo: z.enum(TRANSACCION_TIPO, { message: "Selecciona un tipo." }),
  fecha: z.string().min(1, "Requerido"),
  monto: moneyAmountString(),
  id_cuenta_origen: zTextToNumber(),
  id_cuenta_destino: zTextToNumber(),
  descripcion: z.string().trim().nullable(),
})

export const plantillaSchema = z.object({
  tipo: z.enum(TRANSACCION_TIPO, { message: "Selecciona un tipo." }),
  nombre: z.string().trim().min(1, "Requerido"),
  monto: moneyAmountString(),
  id_cuenta_origen: zTextToNumber(),
  id_cuenta_destino: zTextToNumber(),
  descripcion: z.string().trim().nullable(),
})

export const arqueoSchema = z.object({
  id_cuenta: zTextToNumber("Selecciona una opción."),
  dolar_100: zNumberNullable(),
  dolar_50: zNumberNullable(),
  dolar_20: zNumberNullable(),
  dolar_10: zNumberNullable(),
  dolar_5: zNumberNullable(),
  dolar_2: zNumberNullable(),
  dolar_1: zNumberNullable(),
  nio_1000: zNumberNullable(),
  nio_500: zNumberNullable(),
  nio_200: zNumberNullable(),
  nio_100: zNumberNullable(),
  nio_50: zNumberNullable(),
  nio_20: zNumberNullable(),
  nio_10: zNumberNullable(),
  nio_5: zNumberNullable(),
  nio_1: zNumberNullable(),
  nio_050: zNumberNullable(),
  nio_025: zNumberNullable(),
  nio_010: zNumberNullable(),
})

export const ajustesSchema = z.object({
  cambio_dolar: moneyAmountString(),
  id_cuenta_efectivo: zTextToNumber("Selecciona una opción."),
  id_cuenta_activos: zTextToNumber("Selecciona una opción."),
  id_cuenta_ingresos: zTextToNumber("Selecciona una opción."),
  id_cuenta_gastos: zTextToNumber("Selecciona una opción."),
})

export const contadorSchema = z.object({
  dolar_100: zNumberNullable(),
  dolar_50: zNumberNullable(),
  dolar_20: zNumberNullable(),
  dolar_10: zNumberNullable(),
  dolar_5: zNumberNullable(),
  dolar_2: zNumberNullable(),
  dolar_1: zNumberNullable(),
  nio_1000: zNumberNullable(),
  nio_500: zNumberNullable(),
  nio_200: zNumberNullable(),
  nio_100: zNumberNullable(),
  nio_50: zNumberNullable(),
  nio_20: zNumberNullable(),
  nio_10: zNumberNullable(),
  nio_5: zNumberNullable(),
  nio_1: zNumberNullable(),
  nio_050: zNumberNullable(),
  nio_025: zNumberNullable(),
  nio_010: zNumberNullable(),
})
