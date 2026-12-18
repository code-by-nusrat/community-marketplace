import { MongoClient, type Db } from "mongodb"

const uri = process.env.MONGODB_URI
if (!uri) {
  throw new Error("MONGODB_URI is missing. Add it to client/.env.local and restart npm run dev.")
}

// Keep one client alive across hot reloads in development
const globalForMongo = globalThis as unknown as { _mongoClient?: MongoClient }

const client = globalForMongo._mongoClient ?? new MongoClient(uri)
if (process.env.NODE_ENV !== "production") {
  globalForMongo._mongoClient = client
}

export function getMongoDb(): Db {
  // Uses the database name in the URI (e.g. .../bechedaw?...) or "bechedaw" if none is given
  return client.db(process.env.MONGODB_DB || undefined)
}

export { client }