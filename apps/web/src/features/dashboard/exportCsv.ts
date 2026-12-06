import type { Application } from '@jobtrack/types';

const columns: [string, (a: Application) => string | null][] = [
  ['Company', (a) => a.company],
  ['Role', (a) => a.role],
  ['Stage', (a) => a.stage],
  ['Location', (a) => a.location],
  ['Salary', (a) => a.salary],
  ['Job link', (a) => a.jobUrl],
  ['Date applied', (a) => a.appliedAt],
  ['Follow up on', (a) => a.followUpAt],
];

/** Quotes a cell, and defuses spreadsheet formulas such as =HYPERLINK(...) typed into a field. */
function cell(value: string | null): string {
  let text = value ?? '';
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function applicationsToCsv(list: Application[]): string {
  const rows = [
    columns.map(([title]) => cell(title)),
    ...list.map((a) => columns.map(([, get]) => cell(get(a)))),
  ];
  return rows.map((row) => row.join(',')).join('\r\n');
}

export function downloadCsv(list: Application[]) {
  // The byte-order mark makes Excel read accented names correctly.
  const blob = new Blob(['﻿', applicationsToCsv(list)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `jobtrack-applications-${new Date().toLocaleDateString('en-CA')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
