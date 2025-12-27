import { parseDate, parseAmount } from "../utils/dateParser.js";

export function normalize(payload) {
  const metric =
    payload.metric || payload.event_type || payload.type || "unknown";
  const amount = parseAmount(payload.amount || payload.value || 0);
  const timestamp = parseDate(payload.timestamp || payload.date);

  return { metric, amount, timestamp };
}
