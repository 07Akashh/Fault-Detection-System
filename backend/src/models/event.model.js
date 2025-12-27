import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    client_id: {
      type: String,
      required: true,
      index: true,
    },

    raw: {
      payload: {
        type: mongoose.Schema.Types.Mixed,
        required: true,
      },
      received_at: {
        type: Date,
        default: Date.now,
      },
    },

    normalized: {
      metric: String,
      amount: Number,
      timestamp: Date,
    },

    dedupe_key: {
      type: String,
      unique: true,
      sparse: true,
    },

    status: {
      type: String,
      enum: ["RECEIVED", "PROCESSED", "FAILED"],
      default: "RECEIVED",
      index: true,
    },

    error_reason: String,
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ client_id: 1, "normalized.timestamp": 1 });
eventSchema.index({ dedupe_key: 1 }, { unique: true, sparse: true });

export default mongoose.model("Event", eventSchema);
