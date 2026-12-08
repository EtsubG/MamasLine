
import 'dotenv/config';
import { DatabaseSync } from 'node:sqlite';
import { MongoClient } from 'mongodb';
import { resolve } from 'node:path';

const sqlite = new DatabaseSync(
  resolve('data/mamas.db'),
  { readOnly: true }
);

const client = new MongoClient(process.env.MONGODB_URI);

const tables = [
  'users',
  'sessions',
  'pregnancies',
  'notifications',
  'facilities',
  'appointments'
];

function createDocument(table, row) {
  // Preserve the original SQLite ID and use it as MongoDB's _id.
  // Sessions use their token as their unique identifier.
  const documentId = table === 'sessions'
    ? row.token
    : row.id;

  if (documentId === undefined || documentId === null) {
    throw new Error(`Missing document ID in ${table}`);
  }

  return {
    ...row,
    _id: String(documentId)
  };
}

async function migrate() {
  try {
    await client.connect();

    const database = client.db(process.env.MONGODB_DB);

    console.log('\nStarting SQLite to MongoDB migration...\n');

    for (const table of tables) {
      const rows = sqlite
        .prepare(`SELECT * FROM "${table}"`)
        .all();

      if (rows.length === 0) {
        console.log(`${table}: No records to migrate.`);
        continue;
      }

      const collection = database.collection(table);

      const operations = rows.map((row) => ({
        updateOne: {
          filter: {
            _id: createDocument(table, row)._id
          },
          update: {
            $setOnInsert: createDocument(table, row)
          },
          upsert: true
        }
      }));

      const result = await collection.bulkWrite(
        operations,
        { ordered: true }
      );

      const total = await collection.countDocuments();

      console.log(
        `${table}: ${rows.length} source records | ` +
        `${result.upsertedCount} inserted | ` +
        `${total} total in MongoDB`
      );
    }

    console.log('\n========== MIGRATION VERIFICATION ==========');

    let allMatch = true;

    for (const table of tables) {
      const sourceCount = sqlite
        .prepare(`SELECT COUNT(*) AS total FROM "${table}"`)
        .get().total;

      const targetCount = await database
        .collection(table)
        .countDocuments();

      const matches = Number(sourceCount) === targetCount;

      console.log(
        `${table}: SQLite=${sourceCount}, MongoDB=${targetCount} ` +
        (matches ? '✓' : '✗')
      );

      if (!matches) allMatch = false;
    }

    if (!allMatch) {
      throw new Error(
        'Some record counts do not match. Check the migration output.'
      );
    }

    console.log('\nSUCCESS: All six collections have matching record counts.');

  } catch (error) {
    console.error('\nMigration failed:', error.message);
    process.exitCode = 1;
  } finally {
    sqlite.close();
    await client.close();
  }
}

await migrate();
