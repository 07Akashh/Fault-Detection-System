import Event from "../models/event.model.js";

export function getEvents(filters = {}) {
  return new Promise((resolve, reject) => {
    const query = { status: "PROCESSED" };

    if (filters.client_id) {
      query.client_id = filters.client_id;
    }

    if (filters.start_date || filters.end_date) {
      query["normalized.timestamp"] = {};
      if (filters.start_date) {
        query["normalized.timestamp"].$gte = new Date(filters.start_date);
      }
      if (filters.end_date) {
        query["normalized.timestamp"].$lte = new Date(filters.end_date);
      }
    }

    Event.find(query)
      .select("client_id normalized dedupe_key createdAt")
      .limit(filters.limit || 100)
      .sort({ createdAt: -1 })
      .then((events) => {
        resolve({
          success: true,
          count: events.length,
          events: events.map((e) => ({
            id: e._id,
            client_id: e.client_id,
            metric: e.normalized.metric,
            amount: e.normalized.amount,
            timestamp: e.normalized.timestamp,
            content_hash: e.dedupe_key,
          })),
        });
      })
      .catch((error) => {
        reject({ success: false, error: error.message });
      });
  });
}

export function getAggregations(filters = {}) {
  return new Promise((resolve, reject) => {
    const matchStage = { status: "PROCESSED" };

    if (filters.client_id) {
      matchStage.client_id = filters.client_id;
    }

    if (filters.start_date || filters.end_date) {
      matchStage["normalized.timestamp"] = {};
      if (filters.start_date) {
        matchStage["normalized.timestamp"].$gte = new Date(filters.start_date);
      }
      if (filters.end_date) {
        matchStage["normalized.timestamp"].$lte = new Date(filters.end_date);
      }
    }

    Event.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$client_id",
          event_count: { $sum: 1 },
          total_amount: { $sum: "$normalized.amount" },
          avg_amount: { $avg: "$normalized.amount" },
          first_event: { $min: "$normalized.timestamp" },
          last_event: { $max: "$normalized.timestamp" },
        },
      },
      { $sort: { event_count: -1 } },
    ])
      .then((results) => {
        resolve({
          success: true,
          aggregations: results.map((r) => ({
            client_id: r._id,
            event_count: r.event_count,
            total_amount: r.total_amount,
            avg_amount: r.avg_amount,
            first_event: r.first_event,
            last_event: r.last_event,
          })),
        });
      })
      .catch((error) => {
        reject({ success: false, error: error.message });
      });
  });
}

export function getFailedEvents(limit = 100) {
  return new Promise((resolve, reject) => {
    Event.find({ status: "FAILED" })
      .select("client_id raw error_reason createdAt")
      .limit(limit)
      .sort({ createdAt: -1 })
      .then((events) => {
        resolve({
          success: true,
          count: events.length,
          events: events.map((e) => ({
            id: e._id,
            source: e.client_id,
            payload: JSON.stringify(e.raw.payload),
            error_message: e.error_reason,
            received_at: e.raw.received_at,
          })),
        });
      })
      .catch((error) => {
        reject({ success: false, error: error.message });
      });
  });
}

export function getStats() {
  return new Promise((resolve, reject) => {
    Event.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ])
      .then((results) => {
        const stats = {
          total: 0,
          success: 0,
          failed: 0,
          pending: 0,
        };

        results.forEach((r) => {
          stats.total += r.count;
          if (r._id === "PROCESSED") stats.success = r.count;
          if (r._id === "FAILED") stats.failed = r.count;
          if (r._id === "RECEIVED") stats.pending = r.count;
        });

        resolve({ success: true, stats });
      })
      .catch((error) => {
        reject({ success: false, error: error.message });
      });
  });
}
