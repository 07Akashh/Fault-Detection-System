import { processEvent } from "../services/ingestion.service.js";
import {
  getEvents,
  getAggregations,
  getFailedEvents,
  getStats,
} from "../services/aggregation.service.js";

export function ingestEvent(req, res) {
  const { source, payload, simulate_failure } = req.body;

  if (
    !source ||
    !payload ||
    typeof payload !== "object" ||
    Object.keys(payload).length === 0
  ) {
    return res.status(400).json({
      success: false,
      error: "Invalid request: source and non-empty payload required",
    });
  }

  processEvent(source, payload, simulate_failure)
    .then((result) => {
      const statusCode = result.duplicate ? 200 : 201;
      res.status(statusCode).json(result);
    })
    .catch((error) => {
      res.status(500).json(error);
    });
}

export function queryEvents(req, res) {
  const filters = {
    client_id: req.query.client_id,
    start_date: req.query.start_date,
    end_date: req.query.end_date,
    limit: parseInt(req.query.limit) || 100,
  };

  getEvents(filters)
    .then((result) => res.json(result))
    .catch((error) => res.status(500).json(error));
}

export function queryAggregations(req, res) {
  const filters = {
    client_id: req.query.client_id,
    start_date: req.query.start_date,
    end_date: req.query.end_date,
  };

  getAggregations(filters)
    .then((result) => res.json(result))
    .catch((error) => res.status(500).json(error));
}

export function queryFailedEvents(req, res) {
  const limit = parseInt(req.query.limit) || 100;

  getFailedEvents(limit)
    .then((result) => res.json(result))
    .catch((error) => res.status(500).json(error));
}

export function queryStats(req, res) {
  getStats()
    .then((result) => res.json(result))
    .catch((error) => res.status(500).json(error));
}
