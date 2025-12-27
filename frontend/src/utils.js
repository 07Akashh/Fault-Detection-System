// UI utilities module
export function showAlert(type, message) {
  const alertBox = document.getElementById("submitResult");
  alertBox.className = `alert ${type}`;
  alertBox.textContent = message;
  alertBox.style.display = "block";

  setTimeout(() => {
    alertBox.style.display = "none";
  }, 10000);
}

export function formatDateTime(dateString) {
  if (!dateString) return "N/A";

  try {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (error) {
    return dateString;
  }
}

export function formatNumber(value) {
  if (value === null || value === undefined) return "0.00";
  const num = parseFloat(value);
  return isNaN(num) ? "0.00" : num.toFixed(2);
}

export function escapeHtml(text) {
  if (!text) return "";
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

export function truncateText(text, maxLength) {
  if (!text) return "";
  if (text.length <= maxLength) return escapeHtml(text);
  return escapeHtml(text.substring(0, maxLength)) + "...";
}
