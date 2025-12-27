# Data Processing System

Fault-tolerant event ingestion system with MongoDB single-collection architecture.

## Architecture

### Single Collection Design

**Collection:** `events`

```javascript
{
  _id: ObjectId,
  client_id: "client_A",

  raw: {
    payload: { ... },
    received_at: ISODate
  },

  normalized: {
    metric: "value",
    amount: 1200,
    timestamp: ISODate
  },

  dedupe_key: "sha256_hash",
  status: "PROCESSED" | "FAILED" | "RECEIVED",
  error_reason: "optional"
}
```

### Project Structure

```
backend/src/
├── controllers/
│   └── event.controller.js
├── services/
│   ├── ingestion.service.js
│   ├── normalization.service.js
│   └── aggregation.service.js
├── models/
│   └── event.model.js
├── utils/
│   ├── hash.js
│   └── dateParser.js
├── config/
│   └── database.js
└── app.js
```

## Quick Start

### Prerequisites

- MongoDB running on `mongodb://localhost:27017`
- Node.js 18+

### Backend

```bash
cd backend
npm install
npm start
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## How It Works

### 1. Event Ingestion

**Request:**

```json
POST /api/events
{
  "source": "client_A",
  "payload": {
    "metric": "purchase",
    "amount": "1200",
    "timestamp": "2024/01/01"
  },
  "simulate_failure": false
}
```

**Flow:**

1. Normalize payload
2. Generate dedupe_key (SHA-256 hash)
3. Start MongoDB transaction
4. Insert event document
5. Commit or rollback

**Response:**

```json
{
  "success": true,
  "duplicate": false,
  "eventId": "...",
  "dedupe_key": "...",
  "normalized": { ... }
}
```

### 2. Deduplication

**Mechanism:**

- Unique index on `dedupe_key`
- Same event → same hash → duplicate rejected
- MongoDB error code 11000 → idempotent response

### 3. Failure Handling

**Transaction Rollback:**

- DB fails → transaction aborts
- No partial writes
- Safe to retry

**Failed Event Logging:**

```javascript
{
  client_id: "client_A",
  raw: { payload, received_at },
  status: "FAILED",
  error_reason: "error message"
}
```

### 4. Aggregation (Projection-Based)

**Query processed events:**

```javascript
db.events
  .find({ status: "PROCESSED" })
  .select("client_id normalized dedupe_key");
```

**Aggregate by client:**

```javascript
db.events.aggregate([
  { $match: { status: "PROCESSED" } },
  {
    $group: {
      _id: "$client_id",
      event_count: { $sum: 1 },
      total_amount: { $sum: "$normalized.amount" },
    },
  },
]);
```

## API Endpoints

### POST /api/events

Ingest new event

### GET /api/events

Get processed events

- Query params: `client_id`, `start_date`, `end_date`, `limit`

### GET /api/aggregations

Get aggregated statistics

- Query params: `client_id`, `start_date`, `end_date`

### GET /api/failed-events

Get failed events

- Query params: `limit`

### GET /api/stats

Get processing statistics

## MongoDB Indexes

```javascript
{ dedupe_key: 1 } // unique, sparse
{ client_id: 1, "normalized.timestamp": 1 }
{ status: 1 }
```

## Design Decisions

### Why Single Collection?

✅ **Simplicity** - One source of truth
✅ **Atomicity** - Single document updates
✅ **Flexibility** - Projection-based views
✅ **Performance** - Fewer joins, better indexes

### Why Projection?

Instead of duplicating data:

- Query with `status` filter
- Project only needed fields
- Same data, different views

### Why MongoDB Transactions?

- Atomic operations
- Rollback on failure
- Retry safety
- No partial state

## Interview Explanation

> "I used a single MongoDB collection that stores both raw and normalized data. Raw input is preserved immutably, while normalized data is added once processing succeeds. Idempotency is enforced using a deterministic SHA-256 hash with a unique sparse index. MongoDB transactions ensure retries and failures never create partial or duplicate state. Different use cases read the same data using projections and status filters."

## What Assumptions Did I Make?

1. **Data Consistency Over Speed** - ACID transactions
2. **Content-Based Idempotency** - SHA-256 hash from normalized data
3. **Single Source of Truth** - One collection, multiple views
4. **Immutable Raw Data** - Always preserved for audit

## How Does the System Prevent Double Counting?

**Dedupe Key:**

```javascript
hash(client_id + metric + amount + timestamp);
```

**Unique Index:**

- MongoDB enforces uniqueness
- Duplicate insert → error code 11000
- Return success (idempotent)

## What Happens If the Database Fails Mid-Request?

**Transaction Flow:**

1. Start transaction
2. Insert event
3. DB fails
4. **Automatic rollback**
5. No data written
6. Client retries
7. Processes successfully

## What Would Break First at Scale?

1. **MongoDB Write Throughput** (~10K-50K writes/sec)

   - Solution: Sharding by client_id

2. **Aggregation Queries** (millions of events)

   - Solution: Materialized views, time-series collections

3. **Index Size** (large dedupe_key index)

   - Solution: TTL indexes, archival strategy

4. **Memory** (large documents)
   - Solution: Document size limits, compression

## Tech Stack

- **Backend:** Node.js + Express
- **Database:** MongoDB with transactions
- **Frontend:** Vite + Vanilla JS

---

**Clean, minimal, production-ready** 🚀
