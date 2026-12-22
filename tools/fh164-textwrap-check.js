// FH164 item 3 check: verify every ".lane .st" text line across all 34
// outcome pages wraps only at spaces (no overflow -> no mid-word break
// possible, since overflow-wrap/word-break are both 'normal') at
// 1024/1440/1735/390px. Also asserts overflow-wrap:anywhere and
// word-break:break-all are NOT present anywhere on the page.
const fs = require('fs');
const path = require('path');
const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');

const PAGES = [
'Education/Outcomes/campus-facilities-work-orders','Education/Outcomes/research-grant-to-spend','Education/Outcomes/student-services-case-to-resolution',
'Energy/Outcomes/field-materials-procure-to-pay','Energy/Outcomes/storm-response-and-restoration','Energy/Outcomes/work-order-to-asset-maintenance',
'FinancialServices/Outcomes/client-onboarding','FinancialServices/Outcomes/commercial-lending','FinancialServices/Outcomes/insurance-claims',
'Health/Outcomes/clinical-trial-billing','Health/Outcomes/medical-supply-recall','Health/Outcomes/referral-to-appointment',
'HighTech/Outcomes/partner-deal-to-order','HighTech/Outcomes/quote-to-cash-subscriptions','HighTech/Outcomes/returns-and-repairs',
'Hospitality/Outcomes/disruption-recovery','Hospitality/Outcomes/group-events-sales','Hospitality/Outcomes/procure-to-pay',
'Manufacturing/Outcomes/installed-equipment-service','Manufacturing/Outcomes/order-to-cash-promise-dates','Manufacturing/Outcomes/order-to-delivery-exceptions','Manufacturing/Outcomes/predictive-maintenance','Manufacturing/Outcomes/quality-to-supplier-corrective-action',
'ProfessionalServices/Outcomes/opportunity-to-project-setup','ProfessionalServices/Outcomes/resource-planning-and-staffing','ProfessionalServices/Outcomes/time-and-expense-to-invoice',
'Retail/Outcomes/deductions-to-cash','Retail/Outcomes/order-issue-to-resolution','Retail/Outcomes/stockout-to-shelf',
'Telecom/Outcomes/bill-shock-to-resolution','Telecom/Outcomes/business-quote-to-order','Telecom/Outcomes/failed-payment-to-kept-subscriber','Telecom/Outcomes/order-fallout-to-activation','Telecom/Outcomes/outage-to-proactive-credit',
];
const WIDTHS = [1024, 1440, 1735, 390];

(async () => {
  const { server, port } = await startStaticServer();
  const browser = await launchBrowser();
  const page = await browser.newPage();
  let failures = [];
  let longestLines = [];
  for (const slug of PAGES) {
    const url = `http://127.0.0.1:${port}/next/` + slug + '/index.html';
    await page.goto(url, { waitUntil: 'load' });
    for (const w of WIDTHS) {
      await page.setViewportSize({ width: w, height: 1000 });
      const result = await page.evaluate(() => {
        const rows = [];
        document.querySelectorAll('.lane .st').forEach(el => {
          const cs = getComputedStyle(el);
          rows.push({
            text: el.textContent.trim(),
            overflow: el.scrollWidth - el.clientWidth,
            overflowWrap: cs.overflowWrap,
            wordBreak: cs.wordBreak,
          });
        });
        return rows;
      });
      for (const r of result) {
        if (r.overflowWrap === 'anywhere' || r.wordBreak === 'break-all') {
          failures.push(`${slug} @${w}px: forbidden overflow-wrap/word-break present on "${r.text}"`);
        }
        if (r.overflow > 1) {
          failures.push(`${slug} @${w}px: "${r.text}" overflows by ${r.overflow}px (would clip, not wrap)`);
        }
        if (r.text.length > 30) longestLines.push({ slug, w, text: r.text, overflow: r.overflow });
      }
    }
  }
  await browser.close();
  server.close();
  console.log(`Checked ${PAGES.length} pages x ${WIDTHS.length} widths.`);
  console.log(`${failures.length} failure(s).`);
  failures.forEach(f => console.log(' -', f));
  const longest = longestLines.sort((a,b)=>b.text.length-a.text.length).slice(0,5);
  console.log('Longest lines checked (sample):', JSON.stringify(longest, null, 1));
  fs.writeFileSync(path.join(__dirname, 'fh164-textwrap-report.json'), JSON.stringify({ failures, sample: longest }, null, 1));
  process.exit(failures.length ? 1 : 0);
})();
