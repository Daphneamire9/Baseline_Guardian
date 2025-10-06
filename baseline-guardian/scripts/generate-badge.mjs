import { readFileSync, writeFileSync } from 'node:fs';

function loadCount() {
  try {
    const j = JSON.parse(readFileSync('./baseline-report.json','utf8'));
    return (j.findings||[]).length||0;
  } catch { return 0; }
}
const count = Number(process.argv[2] ?? loadCount());
const ok = count === 0;
const label = 'baseline';
const text = ok ? 'clean' : `${count} issue${count===1?'':''}s`;
const color = ok ? '#2ea44f' : '#d73a49';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="20" role="img" aria-label="${label}: ${text}">
  <linearGradient id="s" x2="0" y2="100%"><stop offset="0" stop-color="#bbb" stop-opacity=".1"/><stop offset="1" stop-opacity=".1"/></linearGradient>
  <rect rx="3" width="160" height="20" fill="#555"/>
  <rect rx="3" x="70" width="90" height="20" fill="${color}"/>
  <path fill="${color}" d="M70 0h4v20h-4z"/>
  <rect rx="3" width="160" height="20" fill="url(#s)"/>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11">
    <text x="36" y="15">${label}</text>
    <text x="113" y="15">${text}</text>
  </g>
</svg>`;
writeFileSync('./baseline-badge.svg', svg, 'utf8');
console.log(`Wrote baseline-badge.svg (${ok?'green':'red'}).`);