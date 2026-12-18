import { getMongoDb } from "@/lib/mongodb"

export async function GET() {
  try {
    const db = getMongoDb()
    await db.command({ ping: 1 })
    return Response.json({ ok: true, message: "MongoDB connected" })
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    )
  }
}