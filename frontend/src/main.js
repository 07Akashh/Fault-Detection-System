import "./style.css";
import { handleEventSubmit } from "./eventForm.js";
import {
  loadStats,
  loadEvents,
  loadAggregations,
  loadFailedEvents,
} from "./dataLoader.js";

// Initialize application
function init() {
  // Load initial data
  loadStats();
  loadEvents();
  loadAggregations();
  loadFailedEvents();

  // Setup form handler
  const eventForm = document.getElementById("eventForm");
  eventForm.addEventListener("submit", handleEventSubmit);

  // Make functions available globally for onclick handlers
  window.loadStats = loadStats;
  window.loadEvents = loadEvents;
  window.loadAggregations = loadAggregations;
  window.loadFailedEvents = loadFailedEvents;

  console.log("✓ Application initialized");
}

// Start when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
