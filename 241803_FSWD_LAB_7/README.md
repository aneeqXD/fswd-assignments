# Lab 7 - Task 1: Student Management API

This extends the supplied Node.js in-memory API with CRUD for **students, teachers, attendance, and marks**. It uses only the built-in `node:http` module and needs no packages or database.

Task 2 is implemented in [Task 2 - Ecommerce Store](<Task 2 - Ecommerce Store/README.md>) using the supplied GadgetHub project with persistent JSON-file APIs. Run `node "Task 2 - Ecommerce Store/server.js"` and open `http://localhost:3005` for that store.

## Run

Use Node.js 20 or newer. From this folder:

```sh
node task1.js
```

Base URL: `http://localhost:3004`. Open it in a browser to see the module URLs. Use Postman or another API client to send JSON requests. Set `Content-Type: application/json` for requests with a body.

**Data exists only in memory. Restarting the server clears every record.** IDs are generated separately for each module and are not reused after deletion during a server run.

## Endpoints

Replace `{module}` with `students`, `teachers`, `attendance`, or `marks` and `{id}` with a record's numeric ID.

| Operation | Method | Endpoint | Success |
| --- | --- | --- | --- |
| Create | POST | `/{module}` | 201 and the created record |
| Read all | GET | `/{module}` | 200 and an array |
| Read one | GET | `/{module}/{id}` | 200 and the record |
| Replace all editable fields | PUT | `/{module}/{id}` | 200 and the updated record |
| Update selected fields | PATCH | `/{module}/{id}` | 200 and the updated record |
| Delete | DELETE | `/{module}/{id}` | 204 with no response body |

Examples: `GET /students`, `GET /teachers/1`, `PUT /attendance/1`, and `DELETE /marks/1`.

## Example JSON bodies

Create a student first. The original example still works: `POST /students`:

```json
{"name":"Ali"}
```

Response on a fresh server:

```json
{"id":1,"name":"Ali"}
```

`POST /teachers`:

```json
{"name":"Sara","subject":"Full Stack Development"}
```

`POST /attendance` (use the ID returned when creating the student):

```json
{"studentId":1,"date":"2026-10-25","status":"present"}
```

`POST /marks`:

```json
{"studentId":1,"subject":"Full Stack Development","obtainedMarks":85,"totalMarks":100}
```

For `PUT`, send the same complete set of fields as a create request. For example, `PUT /teachers/1`:

```json
{"name":"Sara Ahmed","subject":"Web Development"}
```

For `PATCH`, send only the fields to change. For example, `PATCH /marks/1`:

```json
{"obtainedMarks":90}
```

## Validation and relationships

- All fields shown in each create example are required. Extra fields, including a client-supplied `id`, are rejected. Names and subjects are trimmed and must not be blank.
- Attendance and marks must reference an existing student with a numeric `studentId`.
- Attendance dates must be real dates in `YYYY-MM-DD` format. Status is `present`, `absent`, or `leave` (case-insensitive).
- Marks must be JSON numbers. `totalMarks` must be greater than zero, and `obtainedMarks` must be between zero and `totalMarks`. Decimal marks are allowed.
- Deleting a student also deletes that student's attendance and marks. Other students' records and all teachers remain.
- Invalid input returns 400, unknown routes or missing records return 404, unsupported methods return 405, and bodies larger than 64 KiB return 413. Errors use `{"error":"message"}`.
