import API from "./api.js";
import {
  formatDateTime,
  formatNumber,
  escapeHtml,
  truncateText,
} from "./utils.js";

// Load statistics
export function loadStats() {
  API.get("/stats")
    .then((data) => {
      if (data.success) {
        document.getElementById("statTotal").textContent =
          data.stats.total || 0;
        document.getElementById("statSuccess").textContent =
          data.stats.success || 0;
        document.getElementById("statFailed").textContent =
          data.stats.failed || 0;
        document.getElementById("statPending").textContent =
          data.stats.pending || 0;
      }
    })
    .catch((error) => {
      console.error("Failed to load statistics:", error);
    });
}

// Load processed events
export function loadEvents() {
  API.get("/events", { limit: 50 })
    .then((data) => {
      const container = document.getElementById("eventsContainer");

      if (data.success && data.events && data.events.length > 0) {
        const tableHTML = `
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Client</th>
                <th>Metric</th>
                <th>Amount</th>
                <th>Timestamp</th>
                <th>Hash</th>
              </tr>
            </thead>
            <tbody>
              ${data.events
                .map(
                  (event) => `
                <tr>
                  <td>${event.id}</td>
                  <td><code>${escapeHtml(event.client_id)}</code></td>
                  <td>${escapeHtml(event.metric)}</td>
                  <td>${formatNumber(event.amount)}</td>
                  <td>${formatDateTime(event.timestamp)}</td>
                  <td><code>${event.content_hash.substring(
                    0,
                    12
                  )}...</code></td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        `;
        container.innerHTML = tableHTML;
      } else {
        container.innerHTML =
          '<div class="empty-state"><p>No processed events yet.</p></div>';
      }
    })
    .catch((error) => {
      console.error("Failed to load events:", error);
    });
}

// Load aggregations
export function loadAggregations() {
  const clientId = document.getElementById("filterClient").value.trim();
  const startDate = document.getElementById("filterStartDate").value;
  const endDate = document.getElementById("filterEndDate").value;

  const params = {};
  if (clientId) params.client_id = clientId;
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;

  API.get("/aggregations", params)
    .then((data) => {
      const container = document.getElementById("aggregationsContainer");

      if (data.success && data.aggregations && data.aggregations.length > 0) {
        const cardsHTML = data.aggregations
          .map(
            (agg) => `
          <div class="agg-card">
            <h3>Client: ${escapeHtml(agg.client_id)}</h3>
            <div class="agg-grid">
              <div class="agg-item">
                <span>Event Count</span>
                <span>${agg.event_count}</span>
              </div>
              <div class="agg-item">
                <span>Total Amount</span>
                <span>${formatNumber(agg.total_amount)}</span>
              </div>
              <div class="agg-item">
                <span>Average Amount</span>
                <span>${formatNumber(agg.avg_amount)}</span>
              </div>
              <div class="agg-item">
                <span>First Event</span>
                <span>${formatDateTime(agg.first_event)}</span>
              </div>
              <div class="agg-item">
                <span>Last Event</span>
                <span>${formatDateTime(agg.last_event)}</span>
              </div>
            </div>
          </div>
        `
          )
          .join("");

        container.innerHTML = cardsHTML;
      } else {
        container.innerHTML =
          '<div class="empty-state"><p>No aggregations yet. Submit some events to see data.</p></div>';
      }
    })
    .catch((error) => {
      console.error("Failed to load aggregations:", error);
    });
}

// Load failed events
export function loadFailedEvents() {
  API.get("/failed-events", { limit: 20 })
    .then((data) => {
      const container = document.getElementById("failedEventsContainer");

      if (data.success && data.events && data.events.length > 0) {
        const tableHTML = `
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Source</th>
                <th>Error</th>
                <th>Received At</th>
                <th>Payload</th>
              </tr>
            </thead>
            <tbody>
              ${data.events
                .map(
                  (event) => `
                <tr>
                  <td>${event.id}</td>
                  <td><code>${escapeHtml(event.source)}</code></td>
                  <td style="color: var(--error);">${escapeHtml(
                    event.error_message || "Unknown error"
                  )}</td>
                  <td>${formatDateTime(event.received_at)}</td>
                  <td><code>${truncateText(event.payload, 50)}</code></td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        `;
        container.innerHTML = tableHTML;
      } else {
        container.innerHTML =
          '<div class="empty-state"><p>No failed events.</p></div>';
      }
    })
    .catch((error) => {
      console.error("Failed to load failed events:", error);
    });
}
