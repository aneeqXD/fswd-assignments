// Lab 7 - Task 1: Student Management System using an in-memory API.
// Run: node task1.js
// All records are cleared when the server restarts.
const http = require('node:http');

const PORT = 3004;
const MAX_BODY_SIZE = 65536; // 64 KiB, as in the supplied example.

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Read JSON safely, including requests sent in several chunks.
async function readJson(req) {
  const chunks = [];
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_SIZE) {
      throw new HttpError(413, 'Request body must not exceed 64 KiB');
    }
    chunks.push(chunk);
  }

  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new HttpError(400, 'Invalid JSON');
    }
    throw error;
  }

  if (!body || Array.isArray(body) || typeof body !== 'object') {
    throw new HttpError(400, 'A JSON object is required');
  }
  return body;
}

function positiveId(value) {
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw new HttpError(400, 'ID must be a positive integer');
  }
  return Number(value);
}

function requiredText(value, field) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new HttpError(400, `${field} must be a non-empty string`);
  }
  return value.trim();
}

// Each server gets its own set of in-memory arrays.
function createServer() {
  const students = [];
  const teachers = [];
  const attendance = [];
  const marks = [];

  function existingStudent(studentId) {
    if (!Number.isSafeInteger(studentId) || studentId < 1) {
      throw new HttpError(400, 'studentId must be a positive integer');
    }
    if (!students.some((student) => student.id === studentId)) {
      throw new HttpError(400, 'studentId must refer to an existing student');
    }
    return studentId;
  }

  // Each module has its own array, ID sequence, fields, and validation.
  const modules = {
    students: {
      records: students,
      nextId: 1,
      fields: ['name'],
      validate(body) {
        return { name: requiredText(body.name, 'name') };
      },
    },
    teachers: {
      records: teachers,
      nextId: 1,
      fields: ['name', 'subject'],
      validate(body) {
        return {
          name: requiredText(body.name, 'name'),
          subject: requiredText(body.subject, 'subject'),
        };
      },
    },
    attendance: {
      records: attendance,
      nextId: 1,
      fields: ['studentId', 'date', 'status'],
      validate(body) {
        const studentId = existingStudent(body.studentId);
        const date = requiredText(body.date, 'date');
        const parsedDate = new Date(`${date}T00:00:00.000Z`);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)
            || Number.isNaN(parsedDate.getTime())
            || parsedDate.toISOString().slice(0, 10) !== date) {
          throw new HttpError(400, 'date must be a valid date in YYYY-MM-DD format');
        }
        const status = requiredText(body.status, 'status').toLowerCase();
        if (!['present', 'absent', 'leave'].includes(status)) {
          throw new HttpError(400, 'status must be present, absent, or leave');
        }
        return { studentId, date, status };
      },
    },
    marks: {
      records: marks,
      nextId: 1,
      fields: ['studentId', 'subject', 'obtainedMarks', 'totalMarks'],
      validate(body) {
        const studentId = existingStudent(body.studentId);
        const subject = requiredText(body.subject, 'subject');
        const { obtainedMarks, totalMarks } = body;
        if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
          throw new HttpError(400, 'totalMarks must be a number greater than zero');
        }
        if (!Number.isFinite(obtainedMarks) || obtainedMarks < 0
            || obtainedMarks > totalMarks) {
          throw new HttpError(400, 'obtainedMarks must be a number from 0 to totalMarks');
        }
        return { studentId, subject, obtainedMarks, totalMarks };
      },
    },
  };

  // The same CRUD routes serve all four modules.
  return http.createServer(async (req, res) => {
    const send = (status, body, headers = {}) => {
      res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        ...headers,
      });
      res.end(body === undefined ? undefined : JSON.stringify(body));
    };

    try {
      const { pathname } = new URL(req.url, 'http://localhost');
      if (req.method === 'GET' && pathname === '/') {
        return send(200, {
          message: 'Student Management System - In-Memory API',
          endpoints: Object.keys(modules).map((name) => `/${name}`),
          note: 'All data is cleared when the server restarts.',
        });
      }

      const route = /^\/(students|teachers|attendance|marks)(?:\/([^/]+))?\/?$/.exec(pathname);
      if (!route) return send(404, { error: 'Not found' });

      const [, moduleName, rawId] = route;
      const module = modules[moduleName];
      const id = rawId === undefined ? undefined : positiveId(rawId);
      const allowed = id === undefined ? ['GET', 'POST'] : ['GET', 'PUT', 'PATCH', 'DELETE'];
      if (!allowed.includes(req.method)) {
        return send(405, { error: 'Method not allowed' }, { Allow: allowed.join(', ') });
      }

      // Read all records: GET /students, /teachers, /attendance, /marks.
      if (req.method === 'GET' && id === undefined) {
        return send(200, module.records);
      }

      let body;
      if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
        body = await readJson(req);
        if (Object.keys(body).some((field) => !module.fields.includes(field))) {
          throw new HttpError(400, `Allowed fields: ${module.fields.join(', ')}`);
        }
        if (req.method === 'PATCH' && Object.keys(body).length === 0) {
          throw new HttpError(400, 'Provide at least one field to update');
        }
      }

      // Create a record: POST /students (and the other modules).
      if (req.method === 'POST') {
        const fields = module.validate(body);
        const record = { id: module.nextId++, ...fields };
        module.records.push(record);
        return send(201, record, { Location: `/${moduleName}/${record.id}` });
      }

      const index = module.records.findIndex((record) => record.id === id);
      if (index === -1) return send(404, { error: 'Record not found' });
      const record = module.records[index];

      // Read one record: GET /students/1.
      if (req.method === 'GET') return send(200, record);

      // PUT replaces all editable fields; PATCH updates only supplied fields.
      if (req.method === 'PUT' || req.method === 'PATCH') {
        const input = req.method === 'PATCH' ? { ...record, ...body } : body;
        const updated = { id, ...module.validate(input) };
        module.records[index] = updated;
        return send(200, updated);
      }

      // Delete a record: DELETE /students/1.
      module.records.splice(index, 1);
      if (moduleName === 'students') {
        // Remove linked attendance and marks to avoid orphaned student records.
        for (const records of [attendance, marks]) {
          for (let i = records.length - 1; i >= 0; i--) {
            if (records[i].studentId === id) records.splice(i, 1);
          }
        }
      }
      return send(204);
    } catch (error) {
      if (error instanceof HttpError) return send(error.status, { error: error.message });
      console.error(error);
      return send(500, { error: 'Server error' });
    }
  });
}

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, () => {
    console.log(`Student Management API: http://localhost:${PORT}`);
    console.log('Modules: /students, /teachers, /attendance, /marks');
    console.log('Data is stored in memory and resets when the server restarts.');
  });
}

module.exports = { createServer };
