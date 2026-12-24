import { createClient } from '@libsql/client';
import path from 'path';
import fs from 'fs';
import { BATCHES, SUBJECTS } from '../data/initialData';
import { hashPassword, isHashedPassword, verifyPassword } from './auth';

// Uses Turso cloud SQLite when TURSO_DATABASE_URL is set (Vercel production),
// otherwise opens local SQLite file automatically (zero setup for local PC).
function createDbClient() {
  const tursoUrl = process.env.TURSO_DATABASE_URL?.trim();
  if (tursoUrl) {
    return createClient({
      url: tursoUrl,
      authToken: process.env.TURSO_AUTH_TOKEN?.trim(),
    });
  }

  const localPath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'college_attendance.sqlite');
  fs.mkdirSync(path.dirname(localPath), { recursive: true });
  return createClient({
    url: `file:${localPath.replace(/\\/g, '/')}`,
  });
}

const globalForDb = globalThis;
const client = globalForDb.__ghristuLibsql || createDbClient();
if (process.env.NODE_ENV !== 'production') {
  globalForDb.__ghristuLibsql = client;
}

export function getDbMode() {
  return process.env.TURSO_DATABASE_URL ? 'Turso Cloud SQLite (libSQL)' : 'Local SQLite 3 (libSQL)';
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS admins (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    role_title TEXT NOT NULL,
    badge TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS batches (
    batch_code TEXT PRIMARY KEY,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS subjects (
    subject_name TEXT PRIMARY KEY,
    department TEXT DEFAULT 'Computer Engineering',
    credits INTEGER DEFAULT 4
  )`,
  `CREATE TABLE IF NOT EXISTS teachers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    employee_id TEXT UNIQUE NOT NULL,
    department TEXT NOT NULL,
    phone TEXT,
    avatar TEXT DEFAULT '👨‍🏫',
    active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS teacher_subjects (
    teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    subject_name TEXT NOT NULL REFERENCES subjects(subject_name) ON DELETE CASCADE,
    PRIMARY KEY (teacher_id, subject_name)
  )`,
  `CREATE TABLE IF NOT EXISTS teacher_batches (
    teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    batch_code TEXT NOT NULL REFERENCES batches(batch_code) ON DELETE CASCADE,
    PRIMARY KEY (teacher_id, batch_code)
  )`,
  `CREATE TABLE IF NOT EXISTS students (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    roll_no TEXT DEFAULT '',
    college_id TEXT UNIQUE NOT NULL,
    batch_code TEXT NOT NULL REFERENCES batches(batch_code) ON DELETE CASCADE,
    email TEXT,
    phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS attendance_sessions (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    batch_code TEXT NOT NULL REFERENCES batches(batch_code) ON DELETE CASCADE,
    subject_name TEXT NOT NULL REFERENCES subjects(subject_name) ON DELETE CASCADE,
    teacher_id TEXT REFERENCES teachers(id) ON DELETE SET NULL,
    teacher_name TEXT NOT NULL,
    slot TEXT NOT NULL,
    topic TEXT,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS attendance_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL REFERENCES attendance_sessions(id) ON DELETE CASCADE,
    student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK(status IN ('P', 'A', 'L', 'E')),
    UNIQUE(session_id, student_id)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_students_batch ON students(batch_code)`,
  `CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance_sessions(date)`,
  `CREATE INDEX IF NOT EXISTS idx_attendance_batch ON attendance_sessions(batch_code)`,
  `CREATE INDEX IF NOT EXISTS idx_attendance_subject ON attendance_sessions(subject_name)`,
  `CREATE INDEX IF NOT EXISTS idx_records_session ON attendance_records(session_id)`,
  `CREATE INDEX IF NOT EXISTS idx_records_student ON attendance_records(student_id)`,
];

let initPromise = null;

export async function ensureDbReady() {
  if (!initPromise) {
    initPromise = (async () => {
      try {
        await client.execute('PRAGMA foreign_keys = ON');
      } catch {
        // Remote Turso handles foreign keys internally per connection
      }

      for (const stmt of SCHEMA_STATEMENTS) {
        await client.execute(stmt);
      }

      // Safe migration: ensure roll_no column exists on older DBs
      const colInfo = await client.execute('PRAGMA table_info(students)');
      const hasRollNo = colInfo.rows.some((r) => String(r.name) === 'roll_no');
      if (!hasRollNo) {
        await client.execute("ALTER TABLE students ADD COLUMN roll_no TEXT DEFAULT ''");
      }

      // Ensure batches FA1-FA7 and configured subjects exist
      for (const b of BATCHES) {
        await client.execute({
          sql: 'INSERT OR IGNORE INTO batches (batch_code, description) VALUES (?, ?)',
          args: [b, `Engineering Batch ${b}`],
        });
      }
      for (const s of SUBJECTS) {
        await client.execute({
          sql: 'INSERT OR IGNORE INTO subjects (subject_name) VALUES (?)',
          args: [s],
        });
      }

      // Migrate any legacy plain-text admin passwords to scrypt hashes
      const adminRows = await client.execute('SELECT id, password FROM admins');
      for (const a of adminRows.rows) {
        if (!isHashedPassword(String(a.password))) {
          await client.execute({
            sql: 'UPDATE admins SET password = ? WHERE id = ?',
            args: [hashPassword(String(a.password)), String(a.id)],
          });
        }
      }

      // Bootstrap Supreme Admins on fresh Turso cloud DB from BOOTSTRAP_ADMINS_JSON env var
      if (adminRows.rows.length === 0 && process.env.BOOTSTRAP_ADMINS_JSON) {
        try {
          const list = JSON.parse(process.env.BOOTSTRAP_ADMINS_JSON);
          if (Array.isArray(list)) {
            for (const a of list) {
              if (a.username && a.password) {
                const pw = isHashedPassword(a.password) ? a.password : hashPassword(a.password);
                await client.execute({
                  sql: `INSERT OR IGNORE INTO admins (id, username, password, name, role, role_title, badge)
                        VALUES (?, ?, ?, ?, ?, ?, ?)`,
                  args: [
                    a.username,
                    a.username,
                    pw,
                    a.name || a.username,
                    a.role || 'supreme_admin',
                    a.roleTitle || 'Supreme Administrator',
                    a.badge || 'Supreme Admin 👑',
                  ],
                });
              }
            }
          }
        } catch (err) {
          console.error('Failed to parse BOOTSTRAP_ADMINS_JSON:', err.message);
        }
      }

      // Migrate any legacy plain-text teacher passwords
      const teacherRows = await client.execute('SELECT id, password FROM teachers');
      for (const t of teacherRows.rows) {
        if (!isHashedPassword(String(t.password))) {
          await client.execute({
            sql: 'UPDATE teachers SET password = ? WHERE id = ?',
            args: [hashPassword(String(t.password)), String(t.id)],
          });
        }
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

function rowToPlainObject(row) {
  const obj = {};
  for (const [k, v] of Object.entries(row)) {
    obj[k] = typeof v === 'bigint' ? Number(v) : v;
  }
  return obj;
}

function naturalBatchSort(a, b) {
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

function normalizeBatchCode(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

export const sqlDb = {
  async findAdmin(username, password) {
    await ensureDbReady();
    const res = await client.execute({
      sql: 'SELECT username, password, name, role, role_title as roleTitle, badge FROM admins WHERE LOWER(username) = LOWER(?)',
      args: [String(username || '').trim()],
    });
    const row = res.rows[0];
    if (!row || !verifyPassword(String(password || '').trim(), String(row.password))) return null;
    return {
      username: String(row.username),
      name: String(row.name),
      role: String(row.role),
      roleTitle: String(row.roleTitle),
      badge: String(row.badge),
    };
  },

  async findTeacher(usernameOrEmail, password) {
    await ensureDbReady();
    const u = String(usernameOrEmail || '').trim().toLowerCase();
    const p = String(password || '').trim();
    const res = await client.execute({
      sql: 'SELECT * FROM teachers WHERE LOWER(username) = ? OR LOWER(email) = ?',
      args: [u, u],
    });
    const row = res.rows[0];
    if (!row || !verifyPassword(p, String(row.password))) return null;
    return this.hydrateTeacher(row);
  },

  async hydrateTeacher(row) {
    const id = String(row.id);
    const [subRes, batchRes] = await Promise.all([
      client.execute({ sql: 'SELECT subject_name FROM teacher_subjects WHERE teacher_id = ?', args: [id] }),
      client.execute({ sql: 'SELECT batch_code FROM teacher_batches WHERE teacher_id = ?', args: [id] }),
    ]);

    return {
      id,
      name: String(row.name),
      username: String(row.username),
      email: String(row.email),
      employeeId: String(row.employee_id),
      department: String(row.department),
      phone: row.phone ? String(row.phone) : '',
      avatar: row.avatar ? String(row.avatar) : '👨‍🏫',
      active: Boolean(row.active),
      subjects: subRes.rows.map((r) => String(r.subject_name)),
      batches: batchRes.rows.map((r) => String(r.batch_code)),
    };
  },

  async getTeachers() {
    await ensureDbReady();
    const res = await client.execute('SELECT * FROM teachers ORDER BY created_at DESC');
    const out = [];
    for (const row of res.rows) {
      out.push(await this.hydrateTeacher(row));
    }
    return out;
  },

  async addTeacher(data) {
    await ensureDbReady();
    const id = `TCH-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`;
    const username = data.username?.trim() || data.name.trim().toLowerCase().split(' ')[0] + '1';
    const passwordHash = hashPassword(data.password?.trim() || 'teacher@123');
    const employeeId = data.employeeId?.trim() || `FAC-${Math.floor(1000 + Math.random() * 9000)}`;

    const stmts = [
      {
        sql: `INSERT INTO teachers (id, name, username, password, email, employee_id, department, phone, avatar, active)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        args: [
          id,
          data.name.trim(),
          username,
          passwordHash,
          data.email.trim(),
          employeeId,
          data.department || 'Computer Engineering',
          data.phone || '+91 90000 00000',
          data.avatar || '👨‍🏫',
        ],
      },
    ];

    if (Array.isArray(data.subjects)) {
      for (const s of data.subjects) {
        if (s && s.trim()) {
          stmts.push({ sql: 'INSERT OR IGNORE INTO subjects (subject_name) VALUES (?)', args: [s.trim()] });
          stmts.push({ sql: 'INSERT OR IGNORE INTO teacher_subjects (teacher_id, subject_name) VALUES (?, ?)', args: [id, s.trim()] });
        }
      }
    }

    if (Array.isArray(data.batches)) {
      for (const b of data.batches) {
        if (b && b.trim()) {
          stmts.push({ sql: 'INSERT OR IGNORE INTO batches (batch_code, description) VALUES (?, ?)', args: [b.trim(), `Engineering Batch ${b.trim()}`] });
          stmts.push({ sql: 'INSERT OR IGNORE INTO teacher_batches (teacher_id, batch_code) VALUES (?, ?)', args: [id, b.trim()] });
        }
      }
    }

    await client.batch(stmts, 'write');
    const created = await client.execute({ sql: 'SELECT * FROM teachers WHERE id = ?', args: [id] });
    return this.hydrateTeacher(created.rows[0]);
  },

  async updateTeacher(id, data) {
    await ensureDbReady();
    const hashedNewPassword = data.password && data.password.trim() ? hashPassword(data.password.trim()) : null;

    const stmts = [
      {
        sql: `UPDATE teachers
              SET name = COALESCE(?, name),
                  username = COALESCE(?, username),
                  password = COALESCE(?, password),
                  email = COALESCE(?, email),
                  employee_id = COALESCE(?, employee_id),
                  department = COALESCE(?, department),
                  phone = COALESCE(?, phone)
              WHERE id = ?`,
        args: [
          data.name ?? null,
          data.username ?? null,
          hashedNewPassword,
          data.email ?? null,
          data.employeeId ?? null,
          data.department ?? null,
          data.phone ?? null,
          id,
        ],
      },
    ];

    if (Array.isArray(data.subjects)) {
      stmts.push({ sql: 'DELETE FROM teacher_subjects WHERE teacher_id = ?', args: [id] });
      for (const s of data.subjects) {
        if (s && s.trim()) {
          stmts.push({ sql: 'INSERT OR IGNORE INTO subjects (subject_name) VALUES (?)', args: [s.trim()] });
          stmts.push({ sql: 'INSERT OR IGNORE INTO teacher_subjects (teacher_id, subject_name) VALUES (?, ?)', args: [id, s.trim()] });
        }
      }
    }

    if (Array.isArray(data.batches)) {
      stmts.push({ sql: 'DELETE FROM teacher_batches WHERE teacher_id = ?', args: [id] });
      for (const b of data.batches) {
        if (b && b.trim()) {
          stmts.push({ sql: 'INSERT OR IGNORE INTO batches (batch_code, description) VALUES (?, ?)', args: [b.trim(), `Engineering Batch ${b.trim()}`] });
          stmts.push({ sql: 'INSERT OR IGNORE INTO teacher_batches (teacher_id, batch_code) VALUES (?, ?)', args: [id, b.trim()] });
        }
      }
    }

    await client.batch(stmts, 'write');
    const updated = await client.execute({ sql: 'SELECT * FROM teachers WHERE id = ?', args: [id] });
    if (!updated.rows[0]) throw new Error('Teacher not found');
    return this.hydrateTeacher(updated.rows[0]);
  },

  async deleteTeacher(id) {
    await ensureDbReady();
    await client.batch(
      [
        { sql: 'DELETE FROM teacher_subjects WHERE teacher_id = ?', args: [id] },
        { sql: 'DELETE FROM teacher_batches WHERE teacher_id = ?', args: [id] },
        { sql: 'UPDATE attendance_sessions SET teacher_id = NULL WHERE teacher_id = ?', args: [id] },
        { sql: 'DELETE FROM teachers WHERE id = ?', args: [id] },
      ],
      'write'
    );
    return true;
  },

  async getStudents(batchFilter = null) {
    await ensureDbReady();
    const res = batchFilter
      ? await client.execute({
          sql: `SELECT * FROM students
                WHERE batch_code = ?
                ORDER BY CASE WHEN COALESCE(roll_no, '') = '' THEN 1 ELSE 0 END,
                         CAST(roll_no AS INTEGER) ASC,
                         roll_no ASC,
                         college_id ASC`,
          args: [batchFilter],
        })
      : await client.execute(
          `SELECT * FROM students
           ORDER BY batch_code ASC,
                    CASE WHEN COALESCE(roll_no, '') = '' THEN 1 ELSE 0 END,
                    CAST(roll_no AS INTEGER) ASC,
                    roll_no ASC,
                    college_id ASC`
        );

    return res.rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      rollNo: r.roll_no ? String(r.roll_no) : '',
      collegeId: String(r.college_id),
      batch: String(r.batch_code),
      email: r.email ? String(r.email) : '',
      phone: r.phone ? String(r.phone) : '',
    }));
  },

  async addStudent(data) {
    await ensureDbReady();
    const id = `STU-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`;
    const rollNo = (data.rollNo || '').toString().trim().toUpperCase();
    const collegeId = data.collegeId.trim().toUpperCase();
    const batch = data.batch;
    const email = data.email || `${data.name.toLowerCase().replace(/\s+/g, '.')}.${batch.toLowerCase()}@ghristu.edu.in`;
    const phone = data.phone || '+91 98000 00000';

    await client.execute({
      sql: 'INSERT INTO students (id, name, roll_no, college_id, batch_code, email, phone) VALUES (?, ?, ?, ?, ?, ?, ?)',
      args: [id, data.name.trim(), rollNo, collegeId, batch, email, phone],
    });

    return { id, name: data.name.trim(), rollNo, collegeId, batch, email, phone };
  },

  async addBulkStudents(studentsList) {
    await ensureDbReady();
    const added = [];
    const stmts = [];

    studentsList.forEach((s, idx) => {
      if (s.name && s.collegeId && s.batch) {
        const id = `STU-${Date.now().toString().slice(-4)}-${idx}`;
        const rollNo = (s.rollNo || '').toString().trim().toUpperCase();
        const cid = s.collegeId.trim().toUpperCase();
        const email = s.email || `${s.name.toLowerCase().replace(/\s+/g, '.')}.${s.batch.toLowerCase()}@ghristu.edu.in`;
        const phone = s.phone || '+91 98000 00000';
        stmts.push({
          sql: 'INSERT INTO students (id, name, roll_no, college_id, batch_code, email, phone) VALUES (?, ?, ?, ?, ?, ?, ?)',
          args: [id, s.name.trim(), rollNo, cid, s.batch, email, phone],
        });
        added.push({ id, name: s.name.trim(), rollNo, collegeId: cid, batch: s.batch, email, phone });
      }
    });

    if (stmts.length > 0) await client.batch(stmts, 'write');
    return added;
  },

  async deleteStudent(id) {
    await ensureDbReady();
    await client.batch(
      [
        { sql: 'DELETE FROM attendance_records WHERE student_id = ?', args: [id] },
        { sql: 'DELETE FROM students WHERE id = ?', args: [id] },
      ],
      'write'
    );
    return true;
  },

  // Admin: update specific attendance marks (P/A/L/E) for one student
  async updateStudentAttendance(studentId, updates) {
    await ensureDbReady();
    const allowed = new Set(['P', 'A', 'L', 'E']);
    const stmts = [];
    for (const u of updates || []) {
      if (u?.sessionId && allowed.has(u.status)) {
        stmts.push({
          sql: `INSERT INTO attendance_records (session_id, student_id, status)
                VALUES (?, ?, ?)
                ON CONFLICT(session_id, student_id) DO UPDATE SET status = excluded.status`,
          args: [String(u.sessionId), String(studentId), u.status],
        });
      }
    }
    if (stmts.length > 0) {
      await client.batch(stmts, 'write');
    }
    return { updated: stmts.length };
  },

  // Admin: reset attendance marks for a single student (keeps student profile intact)
  async resetStudentAttendance(studentId) {
    await ensureDbReady();
    const res = await client.execute({
      sql: 'DELETE FROM attendance_records WHERE student_id = ?',
      args: [String(studentId)],
    });
    return { deleted: Number(res.rowsAffected || 0) };
  },

  // Admin: reset all attendance sessions & records (keeps students, teachers, admins, subjects, batches)
  async resetAllAttendance() {
    await ensureDbReady();
    await client.batch(
      ['DELETE FROM attendance_records', 'DELETE FROM attendance_sessions'],
      'write'
    );
    return true;
  },

  async getAttendance(batch = null, subject = null, date = null) {
    await ensureDbReady();
    let sql = 'SELECT * FROM attendance_sessions WHERE 1=1';
    const args = [];
    if (batch) {
      sql += ' AND batch_code = ?';
      args.push(batch);
    }
    if (subject) {
      sql += ' AND subject_name = ?';
      args.push(subject);
    }
    if (date) {
      sql += ' AND date = ?';
      args.push(date);
    }
    sql += ' ORDER BY date DESC, recorded_at DESC';

    const sessRes = await client.execute({ sql, args });
    if (sessRes.rows.length === 0) return [];

    // Batch fetch all attendance records in 1 fast query (great for remote Turso latency!)
    const allRecRes = await client.execute('SELECT session_id, student_id, status FROM attendance_records');
    const recMap = new Map();
    for (const r of allRecRes.rows) {
      const sid = String(r.session_id);
      if (!recMap.has(sid)) recMap.set(sid, {});
      recMap.get(sid)[String(r.student_id)] = String(r.status);
    }

    return sessRes.rows.map((s) => ({
      id: String(s.id),
      date: String(s.date),
      batch: String(s.batch_code),
      subject: String(s.subject_name),
      teacherId: s.teacher_id ? String(s.teacher_id) : null,
      teacherName: String(s.teacher_name),
      slot: String(s.slot),
      topic: s.topic ? String(s.topic) : '',
      recordedAt: s.recorded_at ? String(s.recorded_at) : '',
      records: recMap.get(String(s.id)) || {},
    }));
  },

  async saveAttendance(data) {
    await ensureDbReady();
    const id = data.id || `ATT-${Date.now()}`;

    const stmts = [
      {
        sql: `INSERT INTO attendance_sessions (id, date, batch_code, subject_name, teacher_id, teacher_name, slot, topic)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)
              ON CONFLICT(id) DO UPDATE SET
                date = excluded.date,
                batch_code = excluded.batch_code,
                subject_name = excluded.subject_name,
                slot = excluded.slot,
                topic = excluded.topic`,
        args: [
          id,
          data.date,
          data.batch,
          data.subject,
          data.teacherId || null,
          data.teacherName || 'Faculty Member',
          data.slot || 'Lecture 1',
          data.topic || '',
        ],
      },
      { sql: 'DELETE FROM attendance_records WHERE session_id = ?', args: [id] },
    ];

    if (data.records) {
      for (const [studentId, status] of Object.entries(data.records)) {
        stmts.push({
          sql: 'INSERT INTO attendance_records (session_id, student_id, status) VALUES (?, ?, ?)',
          args: [id, studentId, status],
        });
      }
    }

    await client.batch(stmts, 'write');
    return {
      id,
      date: data.date,
      batch: data.batch,
      subject: data.subject,
      teacherId: data.teacherId,
      teacherName: data.teacherName,
      slot: data.slot,
      topic: data.topic,
      records: data.records,
      recordedAt: new Date().toISOString(),
    };
  },

  async executeRawQuery(sqlQuery) {
    await ensureDbReady();
    const trimmed = String(sqlQuery || '').trim();
    const lower = trimmed.toLowerCase();
    if (!lower.startsWith('select') && !lower.startsWith('pragma')) {
      throw new Error('Only SELECT and PRAGMA queries are permitted in the SQL Console for safety.');
    }
    const res = await client.execute(trimmed);
    return res.rows.map((row) => {
      const obj = rowToPlainObject(row);
      if (Object.prototype.hasOwnProperty.call(obj, 'password')) {
        obj.password = '•••••••• (encrypted)';
      }
      return obj;
    });
  },

  async getBatches() {
    await ensureDbReady();
    const res = await client.execute('SELECT batch_code, description, created_at FROM batches');
    return res.rows
      .map((r) => ({
        code: String(r.batch_code),
        description: r.description ? String(r.description) : '',
        createdAt: r.created_at ? String(r.created_at) : '',
      }))
      .sort((a, b) => naturalBatchSort(a.code, b.code));
  },

  async addBatch(batchCode, description = '') {
    await ensureDbReady();
    const code = normalizeBatchCode(batchCode);
    if (!code || !/^[A-Z0-9_-]{2,20}$/.test(code)) {
      const err = new Error('Batch code must be 2-20 characters (letters, numbers, - or _ only, e.g. FA8 or FB1).');
      err.status = 400;
      throw err;
    }

    const existing = await client.execute({
      sql: 'SELECT batch_code FROM batches WHERE UPPER(batch_code) = UPPER(?)',
      args: [code],
    });
    if (existing.rows.length > 0) {
      const err = new Error(`Batch "${code}" already exists.`);
      err.status = 409;
      throw err;
    }

    const desc = String(description || '').trim() || `Engineering Batch ${code}`;
    await client.execute({
      sql: 'INSERT INTO batches (batch_code, description) VALUES (?, ?)',
      args: [code, desc],
    });

    return { code, description: desc };
  },

  async deleteBatch(batchCode) {
    await ensureDbReady();
    const code = normalizeBatchCode(batchCode);
    const existing = await client.execute({
      sql: 'SELECT batch_code FROM batches WHERE batch_code = ?',
      args: [code],
    });
    if (existing.rows.length === 0) {
      const err = new Error(`Batch "${code}" not found.`);
      err.status = 404;
      throw err;
    }

    // Safety guard: never silently cascade-delete real student or attendance data
    const [stuRes, sessRes] = await Promise.all([
      client.execute({ sql: 'SELECT COUNT(*) as cnt FROM students WHERE batch_code = ?', args: [code] }),
      client.execute({ sql: 'SELECT COUNT(*) as cnt FROM attendance_sessions WHERE batch_code = ?', args: [code] }),
    ]);
    const studentCount = Number(stuRes.rows[0]?.cnt || 0);
    const sessionCount = Number(sessRes.rows[0]?.cnt || 0);

    if (studentCount > 0 || sessionCount > 0) {
      const err = new Error(
        `Cannot delete Batch "${code}" because it has ${studentCount} student(s) and ${sessionCount} attendance session(s). Remove or move them first.`
      );
      err.status = 409;
      throw err;
    }

    await client.batch(
      [
        { sql: 'DELETE FROM teacher_batches WHERE batch_code = ?', args: [code] },
        { sql: 'DELETE FROM batches WHERE batch_code = ?', args: [code] },
      ],
      'write'
    );
    return { deleted: code };
  },

  async getState(user = null) {
    await ensureDbReady();
    const isAdmin = Boolean(user && (user.role === 'admin' || user.role === 'supreme_admin'));
    const [batchRes, subRes, adminRes, teachers, students, attendance] = await Promise.all([
      client.execute('SELECT batch_code FROM batches'),
      client.execute('SELECT subject_name FROM subjects ORDER BY subject_name ASC'),
      isAdmin
        ? client.execute('SELECT username, name, role, role_title as roleTitle, badge FROM admins')
        : Promise.resolve({ rows: [] }),
      this.getTeachers(),
      this.getStudents(),
      this.getAttendance(),
    ]);

    return {
      batches: batchRes.rows.map((r) => String(r.batch_code)).sort(naturalBatchSort),
      subjects: subRes.rows.map((r) => String(r.subject_name)),
      adminAccounts: adminRes.rows.map(rowToPlainObject),
      teachers: isAdmin ? teachers : teachers.filter((t) => t.id === user?.sub),
      students,
      attendance,
      engine: getDbMode(),
    };
  },

  async resetDatabase() {
    await ensureDbReady();
    await client.batch(
      [
        'DELETE FROM attendance_records',
        'DELETE FROM attendance_sessions',
        'DELETE FROM teacher_batches',
        'DELETE FROM teacher_subjects',
        'DELETE FROM students',
        'DELETE FROM teachers',
      ],
      'write'
    );
    return this.getState({ role: 'supreme_admin' });
  },

  async exportBackup() {
    await ensureDbReady();
    const [admins, batches, subjects, teachers, teacher_subjects, teacher_batches, students, attendance_sessions, attendance_records] =
      await Promise.all([
        client.execute('SELECT * FROM admins'),
        client.execute('SELECT * FROM batches'),
        client.execute('SELECT * FROM subjects'),
        client.execute('SELECT * FROM teachers'),
        client.execute('SELECT * FROM teacher_subjects'),
        client.execute('SELECT * FROM teacher_batches'),
        client.execute('SELECT * FROM students'),
        client.execute('SELECT * FROM attendance_sessions'),
        client.execute('SELECT * FROM attendance_records'),
      ]);

    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      institution: 'G H Raisoni International Skill Tech University, Pune',
      tables: {
        admins: admins.rows.map(rowToPlainObject),
        batches: batches.rows.map(rowToPlainObject),
        subjects: subjects.rows.map(rowToPlainObject),
        teachers: teachers.rows.map(rowToPlainObject),
        teacher_subjects: teacher_subjects.rows.map(rowToPlainObject),
        teacher_batches: teacher_batches.rows.map(rowToPlainObject),
        students: students.rows.map(rowToPlainObject),
        attendance_sessions: attendance_sessions.rows.map(rowToPlainObject),
        attendance_records: attendance_records.rows.map(rowToPlainObject),
      },
    };
  },

  async importBackup(backup) {
    await ensureDbReady();
    const t = backup?.tables;
    if (!t || !Array.isArray(t.students) || !Array.isArray(t.batches)) {
      throw new Error('Invalid backup file format.');
    }

    const stmts = [
      'DELETE FROM attendance_records',
      'DELETE FROM attendance_sessions',
      'DELETE FROM teacher_batches',
      'DELETE FROM teacher_subjects',
      'DELETE FROM students',
      'DELETE FROM teachers',
    ];

    for (const r of t.batches || []) {
      stmts.push({
        sql: 'INSERT OR IGNORE INTO batches (batch_code, description) VALUES (?, ?)',
        args: [r.batch_code, r.description || `Engineering Batch ${r.batch_code}`],
      });
    }
    for (const r of t.subjects || []) {
      stmts.push({
        sql: 'INSERT OR IGNORE INTO subjects (subject_name, department, credits) VALUES (?, ?, ?)',
        args: [r.subject_name, r.department || 'Computer Engineering', r.credits || 4],
      });
    }
    for (const a of t.admins || []) {
      const pw = isHashedPassword(a.password) ? a.password : hashPassword(a.password);
      stmts.push({
        sql: `INSERT INTO admins (id, username, password, name, role, role_title, badge)
              VALUES (?, ?, ?, ?, ?, ?, ?)
              ON CONFLICT(username) DO UPDATE SET
                password = excluded.password,
                name = excluded.name,
                role = excluded.role,
                role_title = excluded.role_title,
                badge = excluded.badge`,
        args: [a.id || a.username, a.username, pw, a.name, a.role, a.role_title, a.badge],
      });
    }
    for (const r of t.teachers || []) {
      const pw = isHashedPassword(r.password) ? r.password : hashPassword(r.password);
      stmts.push({
        sql: `INSERT OR REPLACE INTO teachers (id, name, username, password, email, employee_id, department, phone, avatar, active)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [r.id, r.name, r.username, pw, r.email, r.employee_id, r.department, r.phone || '', r.avatar || '👨‍🏫', r.active ?? 1],
      });
    }
    for (const r of t.teacher_subjects || []) {
      stmts.push({
        sql: 'INSERT OR IGNORE INTO teacher_subjects (teacher_id, subject_name) VALUES (?, ?)',
        args: [r.teacher_id, r.subject_name],
      });
    }
    for (const r of t.teacher_batches || []) {
      stmts.push({
        sql: 'INSERT OR IGNORE INTO teacher_batches (teacher_id, batch_code) VALUES (?, ?)',
        args: [r.teacher_id, r.batch_code],
      });
    }
    for (const r of t.students || []) {
      stmts.push({
        sql: `INSERT OR REPLACE INTO students (id, name, roll_no, college_id, batch_code, email, phone)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [r.id, r.name, r.roll_no || '', r.college_id, r.batch_code, r.email || '', r.phone || ''],
      });
    }
    for (const r of t.attendance_sessions || []) {
      stmts.push({
        sql: `INSERT OR REPLACE INTO attendance_sessions (id, date, batch_code, subject_name, teacher_id, teacher_name, slot, topic, recorded_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [r.id, r.date, r.batch_code, r.subject_name, r.teacher_id || null, r.teacher_name, r.slot, r.topic || '', r.recorded_at || new Date().toISOString()],
      });
    }
    for (const r of t.attendance_records || []) {
      stmts.push({
        sql: 'INSERT OR REPLACE INTO attendance_records (session_id, student_id, status) VALUES (?, ?, ?)',
        args: [r.session_id, r.student_id, r.status],
      });
    }

    await client.batch(stmts, 'write');
    return {
      students: (t.students || []).length,
      teachers: (t.teachers || []).length,
      attendance_sessions: (t.attendance_sessions || []).length,
      attendance_records: (t.attendance_records || []).length,
    };
  },
};
