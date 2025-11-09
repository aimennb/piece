export type CsvRecord = Record<string, string>;

function parseRows(content: string) {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentValue = "";
  let insideQuotes = false;

  const pushValue = () => {
    currentRow.push(currentValue);
    currentValue = "";
  };

  const pushRow = () => {
    pushValue();
    rows.push(currentRow);
    currentRow = [];
  };

  const trimmed = content.trim();
  if (!trimmed) {
    return rows;
  }

  for (let i = 0; i < trimmed.length; i += 1) {
    const char = trimmed[i];

    if (char === "\r") {
      continue;
    }

    if (char === '"') {
      if (insideQuotes && trimmed[i + 1] === '"') {
        currentValue += '"';
        i += 1;
      } else {
        insideQuotes = !insideQuotes;
      }
      continue;
    }

    if (char === "," && !insideQuotes) {
      pushValue();
      continue;
    }

    if (char === "\n" && !insideQuotes) {
      pushRow();
      continue;
    }

    currentValue += char;
  }

  pushRow();

  // Remove trailing empty rows that can result from final newlines.
  while (rows.length && rows[rows.length - 1].every((cell) => cell === "")) {
    rows.pop();
  }

  return rows;
}

export function parseCsv(content: string): CsvRecord[] {
  const rows = parseRows(content);
  if (!rows.length) {
    return [];
  }

  const [headerRow, ...dataRows] = rows;
  const headers = headerRow.map((header) => header.trim());

  return dataRows
    .filter((row) => row.some((cell) => cell.trim().length > 0))
    .map((row) => {
      const values = row.map((value) => value.trim());
      return Object.fromEntries(
        headers.map((header, index) => [header, values[index] ?? ""])
      ) as CsvRecord;
    });
}
