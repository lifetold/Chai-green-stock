// Builds one PDF guide per job role from js/help-content.js into help/guide-<role>.pdf.
// Run from the repo root: node tools/build-help-pdfs.mjs   (needs Playwright)
import { HELP, ROLE_NAMES } from '../js/help-content.js';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const css = `@page{size:A4;margin:16mm 15mm}body{font-family:Arial,Helvetica,sans-serif;color:#1a1a1a;font-size:10.5pt;line-height:1.45}
.cover{border-bottom:3px solid #0f2b23;margin-bottom:6mm;padding-bottom:3mm}h1{color:#0f2b23;font-size:22pt;margin:0}
.cover p{margin:1mm 0;color:#555}section{break-inside:avoid-page;margin-bottom:5mm}
h2{color:#0f2b23;font-size:14pt;margin:5mm 0 0;border-bottom:1px solid #cfd8d2;padding-bottom:1mm}
h3{font-size:11pt;margin:3mm 0 1mm}ol{margin:0 0 0 6mm;padding:0}li{margin:.6mm 0}`;
const b = await chromium.launch(); const p = await b.newPage();
for (const [role, name] of Object.entries(ROLE_NAMES)) {
  const body = HELP.filter(s => s.who.includes(role)).map(s => `<section><h2>${esc(s.title)}</h2>${s.topics.map(t =>
    `<h3>${esc(t.q)}</h3><ol>${t.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`).join('')}</section>`).join('');
  await p.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
    <div class="cover"><h1>Chai Green app guide: ${esc(name)}</h1><p>chai-green-stock.vercel.app</p>
    <p>Sign in with your own email and password. These are the instructions for your job.</p></div>${body}</body></html>`);
  await p.pdf({ path: path.join(root, 'help', `guide-${role}.pdf`), format: 'A4', printBackground: true, displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `<div style="font:8px Arial;width:100%;text-align:center;color:#777">Chai Green app guide: ${esc(name)} · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>` });
  console.log('built', role);
}
await b.close();
