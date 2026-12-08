import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DB;

if (!uri) {
  throw new Error("MONGODB_URI is missing from environment variables");
}

if (!databaseName) {
  throw new Error("MONGODB_DB is missing from environment variables");
}

const client = new MongoClient(uri);

let connectionPromise;

export async function getDb() {
  if (!connectionPromise) {
    connectionPromise = (async () => {
      await client.connect();

      const database = client.db(databaseName);

      await database.collection("users").createIndex(
        { email: 1 },
        { unique: true }
      );

      await database.collection("sessions").createIndex(
        { token: 1 },
        { unique: true }
      );

      await Promise.all([
        database.collection("pregnancies").createIndex({ user_id: 1 }),
        database.collection("notifications").createIndex({ user_id: 1 }),
        database.collection("appointments").createIndex({ user_id: 1 })
      ]);

      console.log("Connected to MongoDB Atlas");

      return database;
    })().catch((error) => {
      connectionPromise = null;
      throw error;
    });
  }

  return connectionPromise;
}
