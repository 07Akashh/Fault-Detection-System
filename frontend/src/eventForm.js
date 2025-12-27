import API from "./api.js";
import { showAlert } from "./utils.js";

// Handle event form submission
export function handleEventSubmit(event) {
  event.preventDefault();

  const sourceInput = document.getElementById("source");
  const payloadInput = document.getElementById("payload");
  const failureCheckbox = document.getElementById("simulateFailure");

  const source = sourceInput.value.trim();
  const payloadText = payloadInput.value.trim();
  const simulateFailure = failureCheckbox.checked;

  // Validate source
  if (!source) {
    showAlert("error", "Please enter a client ID");
    return;
  }

  // Validate and parse payload
  if (!payloadText) {
    showAlert("error", "Please enter event payload");
    return;
  }

  let payload;
  try {
    payload = JSON.parse(payloadText);
  } catch (error) {
    showAlert("error", "Invalid JSON format: " + error.message);
    return;
  }

  // Check if payload is empty
  if (Object.keys(payload).length === 0) {
    showAlert("error", "Payload cannot be empty");
    return;
  }

  // Submit event
  const eventData = {
    source: source,
    payload: payload,
    simulate_failure: simulateFailure,
  };

  API.post("/events", eventData)
    .then((result) => {
      if (result.success) {
        if (result.duplicate) {
          showAlert(
            "duplicate",
            `Event already processed (duplicate detected)\nContent Hash: ${result.contentHash}`
          );
        } else {
          showAlert(
            "success",
            `Event processed successfully!\nRaw Event ID: ${result.rawEventId}\nNormalized Event ID: ${result.normalizedEventId}\nContent Hash: ${result.contentHash}`
          );

          // Clear form
          payloadInput.value = "";
          failureCheckbox.checked = false;
        }

        // Refresh data
        setTimeout(() => {
          window.loadStats();
          window.loadEvents();
          window.loadAggregations();
        }, 500);
      } else {
        showAlert("error", `Processing failed: ${result.error}`);

        // Refresh failed events
        setTimeout(() => {
          window.loadStats();
          window.loadFailedEvents();
        }, 500);
      }
    })
    .catch((error) => {
      showAlert("error", "Network error: " + error.message);
    });
}
