export function parseDate(dateString) {
  if (!dateString) return new Date();

  const formats = [
    /^\d{4}\/\d{2}\/\d{2}$/,
    /^\d{4}-\d{2}-\d{2}$/,
    /^\d{2}\/\d{2}\/\d{4}$/,
  ];

  for (const format of formats) {
    if (format.test(dateString)) {
      const parsed = new Date(dateString);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }
  }

  return new Date();
}

export function parseAmount(amount) {
  if (typeof amount === "number") return amount;
  if (typeof amount === "string") {
    const cleaned = amount.replace(/[$,]/g, "");
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}
