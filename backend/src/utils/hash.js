import crypto from "crypto";

export function generateDedupeKey(client_id, normalized) {
  const content = JSON.stringify({
    client_id,
    metric: normalized.metric,
    amount: normalized.amount,
    timestamp: normalized.timestamp.toISOString(),
  });

  return crypto.createHash("sha256").update(content).digest("hex");
}
