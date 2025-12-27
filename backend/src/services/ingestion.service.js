import Event from "../models/event.model.js";
import { normalize } from "./normalization.service.js";
import { generateDedupeKey } from "../utils/hash.js";

export function processEvent(source, payload, simulateFailure = false) {
  return new Promise((resolve, reject) => {
    const client_id = payload.client_id || source;
    const normalized = normalize(payload);
    const dedupe_key = generateDedupeKey(client_id, normalized);

    if (simulateFailure) {
      Event.create({
        client_id,
        raw: { payload, received_at: new Date() },
        status: "FAILED",
        error_reason: "Simulated database failure",
      })
        .then(() => {
          reject({
            success: false,
            error: "Simulated database failure",
          });
        })
        .catch(() => {
          reject({
            success: false,
            error: "Simulated database failure",
          });
        });
      return;
    }

    Event.create({
      client_id,
      raw: {
        payload,
        received_at: new Date(),
      },
      normalized,
      dedupe_key,
      status: "PROCESSED",
    })
      .then((result) => {
        resolve({
          success: true,
          duplicate: false,
          eventId: result._id,
          dedupe_key,
          normalized,
        });
      })
      .catch((error) => {
        if (error.code === 11000) {
          resolve({
            success: true,
            duplicate: true,
            message: "Event already processed",
          });
        } else {
          Event.create({
            client_id,
            raw: { payload, received_at: new Date() },
            status: "FAILED",
            error_reason: error.message,
          })
            .then(() => {
              reject({
                success: false,
                error: error.message,
              });
            })
            .catch(() => {
              reject({
                success: false,
                error: error.message,
              });
            });
        }
      });
  });
}
