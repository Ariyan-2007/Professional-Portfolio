// Test-only local SQLite stand-in: intercept only fake D1 account, never real credentials.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
const database = new DatabaseSync(":memory:");
database.exec(readFileSync(new URL("../migrations/001-content.sql", import.meta.url), "utf8"));
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  if (String(input) !== "https://api.cloudflare.com/client/v4/accounts/test-account/d1/database/test-db/query") return originalFetch(input, init);
  try {
    const { sql, params } = JSON.parse(init.body);
    const results = database.prepare(sql).all(...params);
    return Response.json({success:true,result:[{success:true,results}]});
  } catch(error) {
    console.error("Mock D1 query failed",error.message);
    return Response.json({success:false,result:[]},{status:400});
  }
};
