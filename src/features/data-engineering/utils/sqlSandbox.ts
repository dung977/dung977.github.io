import initSqlJs, { type SqlJsStatic } from 'sql.js';

let sqlJsPromise: Promise<SqlJsStatic> | null = null;

async function loadSqlJs(): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    sqlJsPromise = initSqlJs({
      locateFile: () => '/sql/sql-wasm.wasm',
    });
  }
  return sqlJsPromise;
}

export interface SqlExecutionResult {
  ok: boolean;
  columns: string[];
  rows: Array<Array<string | number | null>>;
  rowCount: number;
  elapsedMs: number;
  error?: string;
}

export interface SqlGradeResult {
  userResult: SqlExecutionResult;
  expectedResult: SqlExecutionResult | null;
  passed: boolean;
  diffReason?: string;
}

export async function runSqlInSandbox(
  setupSql: string,
  userQuery: string
): Promise<SqlExecutionResult> {
  const started = performance.now();
  try {
    const SQL = await loadSqlJs();
    const db = new SQL.Database();
    try {
      if (setupSql.trim()) {
        db.run(setupSql);
      }
      const results = db.exec(userQuery);
      const elapsedMs = Math.round((performance.now() - started) * 10) / 10;

      if (results.length === 0) {
        return {
          ok: true,
          columns: [],
          rows: [],
          rowCount: 0,
          elapsedMs,
        };
      }

      const last = results[results.length - 1];
      const rows = last.values.map((r) =>
        r.map((cell) => {
          if (cell === null || cell === undefined) return null;
          if (cell instanceof Uint8Array) return `[BLOB ${cell.byteLength}B]`;
          return cell;
        })
      );

      return {
        ok: true,
        columns: last.columns,
        rows,
        rowCount: rows.length,
        elapsedMs,
      };
    } finally {
      db.close();
    }
  } catch (err) {
    const elapsedMs = Math.round((performance.now() - started) * 10) / 10;
    return {
      ok: false,
      columns: [],
      rows: [],
      rowCount: 0,
      elapsedMs,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function normalizeCell(val: string | number | null): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') {
    return Number.isInteger(val) ? String(val) : String(Math.round(val * 10000) / 10000);
  }
  const num = Number(val);
  if (val.trim() !== '' && !Number.isNaN(num) && /^-?\d+(\.\d+)?$/.test(val.trim())) {
    return Number.isInteger(num) ? String(num) : String(Math.round(num * 10000) / 10000);
  }
  return val.trim();
}

function normalizeRows(
  rows: Array<Array<string | number | null>>,
  orderSensitive: boolean
): string[] {
  const serialized = rows.map((r) => r.map(normalizeCell).join('\u001f'));
  if (!orderSensitive) {
    serialized.sort();
  }
  return serialized;
}

/**
 * Execute both the user's SQL query and the reference solution on isolated SQLite WASM instances
 * and compare normalized outputs (columns count & cell values).
 */
export async function gradeSqlInSandbox(
  setupSql: string,
  userQuery: string,
  referenceQuery: string,
  orderSensitive = false
): Promise<SqlGradeResult> {
  const userResult = await runSqlInSandbox(setupSql, userQuery);
  if (!userResult.ok) {
    return {
      userResult,
      expectedResult: null,
      passed: false,
      diffReason: 'Câu lệnh SQL gặp lỗi cú pháp hoặc thực thi.',
    };
  }

  const expectedResult = await runSqlInSandbox(setupSql, referenceQuery);
  if (!expectedResult.ok) {
    return {
      userResult,
      expectedResult,
      passed: false,
      diffReason: 'Không thể chạy lời giải chuẩn để đối chiếu.',
    };
  }

  if (userResult.columns.length !== expectedResult.columns.length) {
    return {
      userResult,
      expectedResult,
      passed: false,
      diffReason: `Số cột chưa khớp (của bạn: ${userResult.columns.length} cột, mong đợi: ${expectedResult.columns.length} cột).`,
    };
  }

  if (userResult.rowCount !== expectedResult.rowCount) {
    return {
      userResult,
      expectedResult,
      passed: false,
      diffReason: `Số dòng chưa khớp (của bạn: ${userResult.rowCount} dòng, mong đợi: ${expectedResult.rowCount} dòng).`,
    };
  }

  const userNorm = normalizeRows(userResult.rows, orderSensitive);
  const expNorm = normalizeRows(expectedResult.rows, orderSensitive);

  for (let i = 0; i < expNorm.length; i++) {
    if (userNorm[i] !== expNorm[i]) {
      return {
        userResult,
        expectedResult,
        passed: false,
        diffReason: orderSensitive
          ? `Giá trị hoặc thứ tự sắp xếp khác biệt tại dòng ${i + 1}.`
          : 'Giá trị các dòng trả về chưa khớp với kết quả mong đợi.',
      };
    }
  }

  return {
    userResult,
    expectedResult,
    passed: true,
  };
}
