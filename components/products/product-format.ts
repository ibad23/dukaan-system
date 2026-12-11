const rupeeFormat = new Intl.NumberFormat("en-PK");

// Days run on Pakistan time (PRD §5, rule 6).
const dateTimeFormat = new Intl.DateTimeFormat("en-PK", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Karachi",
});

export function formatRupees(amount: number): string {
  return `Rs ${rupeeFormat.format(amount)}`;
}

export function formatDateTime(date: Date): string {
  return dateTimeFormat.format(date);
}
