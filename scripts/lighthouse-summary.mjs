import { readFile } from 'node:fs/promises'
for (const file of process.argv.slice(2)) {
  const report = JSON.parse(await readFile(file, 'utf8'))
  console.log(JSON.stringify({ file, version: report.lighthouseVersion, url: report.finalUrl,
    scores: Object.fromEntries(Object.entries(report.categories).map(([key, value]) => [key, Math.round(value.score * 100)])),
    lcp: report.audits['largest-contentful-paint'].displayValue,
    cls: report.audits['cumulative-layout-shift'].numericValue,
    tbt: report.audits['total-blocking-time'].displayValue,
    issues: Object.values(report.audits).filter(audit => audit.score === 0 && audit.scoreDisplayMode === 'binary').map(audit => ({ id: audit.id, details: audit.details?.items })),
  }, null, 2))
}
