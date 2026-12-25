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
  // Must match the Express backend (server/src/config/db.ts) and the seed script
  // (client/scripts/seed.ts), both of which use marketPlaceDB.
  // client.db(undefined) falls back to the URI's database name or "test", which
  // would make existing users/accounts invisible to Better Auth sign-in.
  return client.db(process.env.MONGODB_DB || "marketPlaceDB")
}

export { client }