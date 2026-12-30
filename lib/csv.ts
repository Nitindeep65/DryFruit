type Cell = string | number;

/** One table as text. Excel runs a cell that starts with =, +, - or @ as a formula, and customers type names, so those get a ' in front. */
export function toCsv(rows: Cell[][]) {
  const cell = (value: Cell) => {
    const text = typeof value === "string" && /^[=+\-@\t\r]/.test(value) ? `'${value}` : String(value);
    return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  return rows.map((row) => row.map(cell).join(",")).join("\r\n");
}

/** Saves a table on the admin's computer, for Excel or Google Sheets. */
export function downloadCsv(name: string, rows: Cell[][]) {
  // The first character tells Excel that the text is UTF-8, so names in Hindi stay readable.
  const url = URL.createObjectURL(new Blob(["\uFEFF", toCsv(rows)], { type: "text/csv" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: `${name}.csv` });
  link.click();
  URL.revokeObjectURL(url);
}
