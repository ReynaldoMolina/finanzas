"use server"

import { eq } from "drizzle-orm"
import {
  stateUpdateSuccess,
  stateUpdateError,
  stateCreateError,
  stateDeleteSuccess,
  stateDeleteError,
  stateCreateSuccess,
  stateDuplicateError,
  stateDuplicateSuccess,
} from "./state-message"
import { ServerStatus, TransaccionById } from "@/types"
import { db } from ".."
import { transaccion } from "../schema/schema"
import { getTransaccionById } from "../get-data/transaccion"
import { today } from "@/lib/get-date"

interface CreateTransaccion {
  values: TransaccionById
}

export async function createTransaccion(
  prevState: ServerStatus,
  data: CreateTransaccion
) {
  try {
    await db.insert(transaccion).values(data.values)

    return stateCreateSuccess
  } catch (error) {
    console.error(error)
    return stateCreateError
  }
}

interface UpdateTransaccion {
  id: number | string
  values: TransaccionById
}

export async function updateTransaccion(
  prevState: ServerStatus,
  data: UpdateTransaccion
) {
  try {
    await db
      .update(transaccion)
      .set(data.values)
      .where(eq(transaccion.id, Number(data.id)))
    return stateUpdateSuccess
  } catch (error) {
    console.error(error)
    return stateUpdateError
  }
}

export interface DeleteTransaccion {
  id: number | string
}

export async function deleteTransaccion(
  prevState: ServerStatus,
  data: DeleteTransaccion
) {
  try {
    await db.delete(transaccion).where(eq(transaccion.id, Number(data.id)))
    return stateDeleteSuccess
  } catch (error) {
    console.error(error)
    return stateDeleteError
  }
}

export interface DuplicateTransaccion {
  id: number | string
  today: string
}

export async function duplicateTransaccion(
  prevState: ServerStatus,
  data: DuplicateTransaccion
) {
  try {
    const existing = await getTransaccionById(String(data.id))

    if (!existing) {
      return stateDuplicateError
    }

    const { id: _id, fecha, ...rest } = existing.data

    await db.insert(transaccion).values({
      fecha: data.today,
      ...rest,
    })

    return stateDuplicateSuccess
  } catch (error) {
    console.error(error)
    return stateDuplicateError
  }
}
