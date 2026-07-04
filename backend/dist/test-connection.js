"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
async function test() {
    const url = 'postgresql://postgres:123456@localhost:5432/db-ctinventory';
    const client = new pg_1.Client({ connectionString: url });
    try {
        await client.connect();
        console.log(`✅ Success! Connected to: ${url}`);
        // Check if there are any tables
        const res = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
        console.log("Tables in public schema:", res.rows.map(r => r.table_name));
        await client.end();
    }
    catch (e) {
        console.log(`❌ Failed: ${e.message}`);
    }
}
test();
//# sourceMappingURL=test-connection.js.map