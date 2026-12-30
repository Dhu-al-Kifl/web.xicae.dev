/**
 * sqlite-recipe.ts — In-Memory SQLite 3 WASM Recipe & Schema Engine
 * Ported from webcode.xicae.dev SQLite WASM runtime.
 * Generates client-side sql.js execution plans, validates queries, and provides schema blueprints.
 * Strictly < 200 lines.
 */

export interface SqliteRecipeRequest {
  operation?: 'validate' | 'sample_queries' | 'client_runner_recipe' | 'ddl_schema';
  dataset?: 'northwind' | 'chinook' | 'custom' | 'empty';
  sqlQuery?: string;
  tableName?: string;
  columns?: Array<{ name: string; type: 'INTEGER' | 'TEXT' | 'REAL' | 'BLOB'; primaryKey?: boolean; notNull?: boolean }>;
}

export interface SqliteRecipeResponse {
  operation: string;
  dataset: string;
  status: 'valid' | 'syntax_error';
  message: string;
  ddlStatement?: string;
  validatedStatements?: string[];
  sampleQueries?: Array<{ name: string; query: string; purpose: string }>;
  clientRunnerSnippet?: string;
}

export function validateSqlSyntax(rawSql: string): { valid: boolean; statements: string[]; error?: string } {
  const clean = (rawSql || '').trim();
  if (!clean) return { valid: true, statements: [] };

  // Split into statements by semicolon, ignoring inside quotes
  const statements: string[] = [];
  let current = '';
  let inQuote: string | null = null;

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    if ((char === "'" || char === '"' || char === '`') && clean[i - 1] !== '\\') {
      if (!inQuote) inQuote = char;
      else if (inQuote === char) inQuote = null;
    }
    if (char === ';' && !inQuote) {
      if (current.trim()) statements.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  if (current.trim()) statements.push(current.trim());

  if (inQuote) {
    return { valid: false, statements: [], error: `Unterminated quote string (${inQuote}) detected in SQL query.` };
  }

  // Validate allowed statement keywords
  const validKeywords = /^(SELECT|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|PRAGMA|WITH|EXPLAIN|BEGIN|COMMIT|ROLLBACK)\b/i;
  for (const stmt of statements) {
    if (!validKeywords.test(stmt)) {
      return { valid: false, statements, error: `Unrecognized or unsafe SQL statement beginning: "${stmt.slice(0, 30)}..."` };
    }
  }

  return { valid: true, statements };
}

export function generateSqliteRecipe(req: SqliteRecipeRequest): SqliteRecipeResponse {
  const op = req.operation || 'validate';
  const dataset = req.dataset || (req.sqlQuery ? 'custom' : 'northwind');
  const query = req.sqlQuery || '';

  const { valid, statements, error } = validateSqlSyntax(query);
  if (!valid) {
    return {
      operation: op,
      dataset,
      status: 'syntax_error',
      message: error || 'SQL syntax validation failed.',
      sampleQueries: []
    };
  }

  // DDL Generator
  let ddl: string | undefined;
  if (req.tableName && req.columns && req.columns.length > 0) {
    const colDefs = req.columns.map(c => {
      let def = `  ${c.name} ${c.type}`;
      if (c.primaryKey) def += ' PRIMARY KEY';
      if (c.notNull) def += ' NOT NULL';
      return def;
    }).join(',\n');
    ddl = `CREATE TABLE IF NOT EXISTS ${req.tableName} (\n${colDefs}\n);`;
  }

  // Sample Queries based on dataset
  const sampleQueries: Array<{ name: string; query: string; purpose: string }> = [];
  if (dataset === 'northwind') {
    sampleQueries.push(
      { name: 'Top Customers by Order Count', query: 'SELECT c.CompanyName, COUNT(o.OrderID) AS OrderCount FROM Customers c JOIN Orders o ON c.CustomerID = o.CustomerID GROUP BY c.CustomerID ORDER BY OrderCount DESC LIMIT 5;', purpose: 'Aggregate relational join query' },
      { name: 'Product Inventory Value', query: 'SELECT ProductName, UnitPrice, UnitsInStock, (UnitPrice * UnitsInStock) AS InventoryValue FROM Products WHERE UnitsInStock > 0 ORDER BY InventoryValue DESC LIMIT 10;', purpose: 'Calculated column & ordering' }
    );
  } else if (dataset === 'chinook') {
    sampleQueries.push(
      { name: 'Top Selling Artists', query: 'SELECT a.Name, COUNT(il.InvoiceLineId) AS TrackSales FROM Artist a JOIN Album al ON a.ArtistId = al.ArtistId JOIN Track t ON al.AlbumId = t.AlbumId JOIN InvoiceLine il ON t.TrackId = il.TrackId GROUP BY a.ArtistId ORDER BY TrackSales DESC LIMIT 5;', purpose: 'Multi-table join & group aggregate' },
      { name: 'Invoices by Billing Country', query: 'SELECT BillingCountry, COUNT(InvoiceId) AS TotalInvoices, ROUND(SUM(Total), 2) AS Revenue FROM Invoice GROUP BY BillingCountry ORDER BY Revenue DESC LIMIT 10;', purpose: 'Geographic sales rollup' }
    );
  }

  // Client-side WASM Runner Snippet (sql.js)
  const clientRunnerSnippet = `// Zero-cloud in-memory SQLite execution via sql.js
import initSqlJs from 'sql.js';

async function runSqliteQuery(sql) {
  const SQL = await initSqlJs({ locateFile: file => \`https://sql.js.org/dist/\${file}\` });
  const db = new SQL.Database();
  
  // Execute SQL statements
  const results = db.exec(sql);
  
  // Format output as array of row objects
  return results.map(res => {
    return res.values.map(row => {
      const obj = {};
      res.columns.forEach((col, idx) => { obj[col] = row[idx]; });
      return obj;
    });
  });
}`;

  return {
    operation: op,
    dataset,
    status: 'valid',
    message: `Validated ${statements.length} SQL statement(s) successfully for dataset: ${dataset}.`,
    ddlStatement: ddl,
    validatedStatements: statements,
    sampleQueries,
    clientRunnerSnippet
  };
}
