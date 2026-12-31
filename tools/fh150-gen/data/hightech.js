/* tools/fh150-gen/data/hightech.js — FH150, High Tech.
 * Hero: Rev8 deck, word for word (persona Lucia Ferreira, quote to cash
 * for subscriptions -- the lead outcome).
 * Outcomes table / outcome pages / Success stories / Why Microsoft / Demo:
 * condensed from the LIVE HighTech page content, never invented.
 */
'use strict';
const accentFor = { h1: '#0e7490', h2: '#7c3aed', h3: '#0e7490' };

function outcome(cfg) { return cfg; }

module.exports = {
  folderName: 'HighTech',
  displayName: 'High Tech',
  liveFolder: 'HighTech',
  accent: '#0e7490',
  heroPhoto: 'hightech-hero-wide.png', // FH154 fix (Dec 20): the FH150 correction's man-only crop still left zero horizontal pan room once the box widened past ~1700px (box aspect overtook the crop's own aspect), so at 1920 a second person (Lucia Ferreira, the actual named Account Executive persona) became partly visible at the card's left edge, face half covered. Re-cropped the SAME approved source (FH150_Hero_HighTech.png) to Lucia alone -- she is the role the badge/demo copy names, the male colleague is cropped out cleanly, no half face -- at a wider letterbox aspect (1.82) so pan room holds through 1920. No new photo generated.
  heroPhotoPos: '60% 15%',
  headline: 'An expansion quote approved, signed and billing the same day',
  heroBody: 'Fabrikam wants 400 more seats before its renewal. Copilot builds the quote, an agent routes the approval and the signature, and Dynamics\u00a0365 keeps the record.',
  personaRole: 'Account Executive',
  personaCompany: 'Contoso Software',
  visionPoster: 'hightech-vision-poster.jpg',
  visionPosterPos: '55% 35%',
  visionLen: '1:34',
  demoEyebrow: 'A sales day',
  demoHeadline: 'Walk a day at Contoso Software with Lucia Ferreira',
  demoBody: 'One account executive, one sales day, nine moments from the 7:40 AM brief to the morning view.',
  demoPoster: 'hightech-demo-poster.jpg',
  demoMoments: [
    { id: 'teams', time: '7:40 AM', label: 'Brief' },
    { id: 'command', time: '7:55 AM', label: 'Command' },
    { id: 'plan', time: '8:05 AM', label: 'Plan' },
    { id: 'devices', time: '9:30 AM', label: 'Devices' },
    { id: 'customer', time: '1:10 PM', label: 'Customer' },
    { id: 'agent', time: '1:15 PM', label: 'Agent' },
    { id: 'exceptions', time: '1:20 PM', label: 'Exceptions' },
    { id: 'govern', time: '5:00 PM', label: 'Govern' },
    { id: 'morning', time: '7:30 AM', label: 'Morning' },
  ],
  demoScript: `<script>
(function () {
  var sec = document.getElementById('demo');
  var pv = document.getElementById('dPv');
  var poster = document.getElementById('dPoster');
  var posterBtn = document.getElementById('dPosterBtn');
  var exBtn = document.getElementById('dEx');
  var openBtn = document.getElementById('dOpen');
  var startBtn = document.getElementById('dStart');
  var chRow = document.getElementById('dCh');
  if (!sec || !pv) return;
  var current = 'teams';
  var frame = null;
  var HOME = 'https://nfratello.github.io/Intelligent_Business_Process_Hub/Demo/HighTech/';
  function openFrame(moment) {
    if (frame) { try { frame.contentWindow.postMessage({ type: 'goto', id: moment }, '*'); } catch (e) {} return; }
    poster.style.display = 'none';
    frame = document.createElement('iframe');
    frame.src = HOME + '#' + moment;
    frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
    pv.appendChild(frame);
  }
  posterBtn.addEventListener('click', function () { openFrame(current); });
  openBtn.addEventListener('click', function () { openFrame(current); });
  startBtn.addEventListener('click', function () { current = 'teams'; openFrame('teams'); });
  exBtn.addEventListener('click', function () { window.open(HOME + '#' + current, '_blank'); });
  chRow.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    Array.from(chRow.children).forEach(function (c) { c.classList.remove('on'); });
    b.classList.add('on');
    current = b.dataset.id;
    openFrame(current);
  });
})();
</script>`,
  successStoryImg: 'hightech-success-stories.webp', // placeholder: real photo (Microsoft Devices story), same pre-composite gap as Manufacturing -- Needs Nick
  whyMicrosoftNoun: 'high tech',
  whyMicrosoftHeadline: 'Copilot is the UI for AI. Here is how it runs a software company.',
  whyMicrosoftBody: 'People first, agents on the busywork, one secure platform underneath. Three moves leading high-tech companies are making.',
  vizPeople: ['Account executive', 'Customer care', 'Channel sales', 'Billing'],
  vizCopilotBody: 'One place to ask, plan and approve. Cowork carries out the multi-step work.',
  vizAgents: ['Approval agent', 'Billing agent', 'Case agent'],
  vizDyn365: [
    { icon: null, label: 'Sales' },
    { icon: 'finance', label: 'Finance' },
    { icon: 'supplychain', label: 'Supply Chain' },
    { icon: null, label: 'Customer\u00a0Service' },
  ],
  vizFooter: 'Connects to the systems the software company already runs.',
  mvCards: [
    { color: '#0e7490', color2: '#67e8f9', title: 'Copilot for every rep and engineer', body: 'Faster answers for sales, support and partner teams, in Copilot and Cowork.', link: 'See Microsoft\u00a0365 Copilot' },
    { color: '#6d28d9', color2: '#c4b5fd', title: 'Agents across quote, case and partner deal', body: 'Self-service and exception agents on top of the CRM and ERP you already run.', link: 'See Copilot\u00a0Studio and Agent\u00a0365' },
    { color: '#002050', color2: '#93c5fd', title: 'Customer and partner data you can trust', body: 'Know which agents can reach quote, case and partner data, and control it.', link: 'See Dynamics\u00a0365 and Microsoft Security' },
  ],
  runsOnFooter: 'Runs on: Cowork in Copilot plans the work. Agents are built in Copilot\u00a0Studio. Sales, Finance, Supply chain and Customer\u00a0Service are Dynamics\u00a0365 apps.',

  outcomes: [
    outcome({
      slug: 'quote-to-cash-subscriptions',
      title: 'Quote to cash for subscriptions',
      subtitle: 'An expansion quote approved, signed and on a billing schedule the same day',
      role: 'Account Executive', roleGroup: 'Sales',
      accent: accentFor.h1, cardImg: 'hightech-outcome1-card.jpg', faceImg: 'hightech-outcome1-face.jpg', filmLen: '1:14',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'sales', label: 'Sales' }, { key: 'finance', label: 'Finance' }],
      hgroup1: 'Quote to cash for', hgroup2: 'subscriptions',
      problem: 'Quotes are built from old contracts by hand. Discount approvals are chased by email, signed quotes are rekeyed into billing, and usage overage is billed from spreadsheets.',
      kpiHeadline: 'Same day from expansion quote to billing schedule', kpiSub: 'Also moves: 18% discount decided in minutes, $6,520 usage overage invoiced, 6 months of renewal warning',
      role2: 'Account Executive', company: 'Contoso Software',
      momentsHeadline: "Lucia's day, in five moments", momentsSub: 'From the expansion ask to the revenue check. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: '8:05 AM', title: 'The quote', body: 'Fabrikam wants 400 more seats. Cowork builds the quote from the contract and flags the 22% discount as over policy.', tag: 'Copilot', icon: 'copilot', photo: 'hightech-quote-to-cash-subscriptions-moment1.jpg' },
        { color: '#6d28d9', time: '8:40 AM', title: 'The approval', body: 'An approval flow routes the discount to the deal desk with account history; 18% is approved instead of 22%.', tag: 'Agents', icon: 'agents', photo: 'hightech-quote-to-cash-subscriptions-moment2.jpg' },
        { color: '#0e7490', time: '11:30 AM', title: 'The billing', body: 'The signed quote syncs to Finance; a billing setup agent adds the 400 seats to the existing schedule for review.', tag: 'Agents', icon: 'agents', photo: 'hightech-quote-to-cash-subscriptions-moment3.jpg' },
        { color: '#3b82f6', time: '2:00 PM', title: 'The usage', body: 'Cowork checks November usage against the tiers and drafts a $6,520 overage invoice.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'hightech-quote-to-cash-subscriptions-moment4.jpg' },
        { color: '#0e7490', time: '4:30 PM', title: 'The revenue', body: 'Revenue recognition follows the contract automatically; the day closes with nothing left to reconcile.', tag: 'Copilot', icon: 'copilot', photo: 'hightech-quote-to-cash-subscriptions-moment5.jpg' },
      ],
      today: ['Quotes built from old contracts by hand', 'Discount approvals chased by email', 'Signed quotes rekeyed into billing', 'Usage overage billed from spreadsheets'],
      after: ['Quotes built from the contract <b>in minutes</b>', 'Discounts routed and decided <b>the same hour</b>', 'Signed quotes become <span class="ev">billing lines</span> for review', 'Usage checked against tiers before invoicing'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Builds and checks', steps: ['Builds the quote from the contract', 'Checks usage against the tiers', 'Drafts the overage invoice', 'Reviews revenue against the contract'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Route and prepare', steps: ['Approval flow routes the over-policy discount', 'Billing setup agent prepares the schedule line', 'Sales Opportunity Agent watches the renewal', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Sales holds the opportunity and quote', 'Finance holds the billing schedule and usage', 'Invoices and deferrals recorded', 'Revenue recognized by month'], footer: 'Sales and Finance.' },
      ],
      kpis: [
        { color: '#0e7490', big: 'Same day', label: 'Expansion quote to billing schedule', sub: 'Not weeks' },
        { color: '#8b5cf6', big: '18%', label: 'Discount decided in minutes', sub: 'Not 22% in days' },
        { color: '#3b82f6', big: '$6,520', label: 'Usage overage invoiced', sub: 'Not missed' },
        { color: '#0f172a', big: '6 months', label: 'Of warning before renewal', sub: 'Not the last month' },
      ],
      askerLabel: 'Lucia Ferreira asks', askPrompt: 'Quote 400 more seats for Fabrikam, co-termed to August 31.',
      demoLinkIcon: 'sales', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Sales and Finance, Contoso tenant. Starts at 8:05 AM, the quote.',
    }),
    outcome({
      slug: 'returns-and-repairs',
      title: 'Returns and repairs',
      subtitle: 'A failed edge gateway replaced the same day, and the cause sent to engineering',
      role: 'Customer Care Lead', roleGroup: 'Customer support',
      accent: accentFor.h2, cardImg: 'hightech-outcome2-card.jpg', faceImg: 'hightech-outcome2-face.jpg', filmLen: '1:15',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'service', label: 'Customer Service' }, { key: 'supplychain', label: 'Supply chain' }],
      hgroup1: 'Returns and', hgroup2: 'repairs',
      problem: 'Cases are typed by hand during the call. Warranty is checked serial by serial, replacements wait for the return, and failure patterns are found months later.',
      kpiHeadline: '6.5 hours from failure to a running lift gate', kpiSub: 'Also moves: replacement shipped before the return, 23 cases traced to one power module lot',
      role2: 'Customer Care Lead', company: 'Contoso Software',
      momentsHeadline: "Keisha's morning, in five moments", momentsSub: 'From the failure call to the engineering change request. Each moment shows what does the work.',
      moments: [
        { color: '#7c3aed', time: '6:40 AM', title: 'The case', body: 'An edge gateway at Alpine Ski House starts rebooting. The case is ready before the engineer finishes the chat.', tag: 'Agents', icon: 'agents', photo: 'hightech-returns-and-repairs-moment1.jpg' },
        { color: '#c026d3', time: '7:05 AM', title: 'The decision', body: 'Warranty, stock and the fix come back in one answer, not three lookups.', tag: 'Copilot', icon: 'copilot', photo: 'hightech-returns-and-repairs-moment2.jpg' },
        { color: '#7c3aed', time: '7:20 AM', title: 'The return', body: 'The replacement ships before the broken unit is even boxed.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'hightech-returns-and-repairs-moment3.jpg' },
        { color: '#3b82f6', time: '9:30 AM', title: 'The pattern', body: 'One failure turns out to be twenty-three; engineering hears the same day.', tag: 'Copilot', icon: 'copilot', photo: 'hightech-returns-and-repairs-moment4.jpg' },
        { color: '#c026d3', time: '1:10 PM', title: 'The follow-up', body: 'The lift gate is running, and the case keeps track of the return.', tag: 'Agents', icon: 'agents', photo: 'hightech-returns-and-repairs-moment5.jpg' },
      ],
      today: ['Cases typed by hand during the call', 'Warranty checked serial by serial', 'Replacements wait for the return', 'Failure patterns found months later'],
      after: ['Cases created <b>from the conversation</b>', 'Warranty and stock checked <b>in one answer</b>', '<span class="ev">Advance replacement</span> shipped the same morning', 'Failure trends sent to engineering the same day'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Decides and checks', steps: ['Reads warranty, stock and the fix', 'Checks the failure pattern', 'Reviews the case close-out', 'Flags the engineering change'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Create and track', steps: ['Case Management Agent creates the case from chat', 'Updates case fields from incoming email', 'Tracks the return and replacement', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Customer\u00a0Service holds the case and entitlement', 'Supply\u00a0Chain\u00a0Management holds the serial history', 'Return orders and disposition codes', 'Engineering change requests routed'], footer: 'Customer\u00a0Service and Supply\u00a0Chain\u00a0Management.' },
      ],
      kpis: [
        { color: '#7c3aed', big: '6.5 hours', label: 'From failure to a running gate', sub: 'Same morning' },
        { color: '#8b5cf6', big: 'Before return', label: 'Replacement shipped', sub: 'In advance' },
        { color: '#3b82f6', big: '23 cases', label: 'Traced to one power module lot', sub: 'Pattern found same day' },
        { color: '#0f172a', big: 'Day 9', label: 'Unit refurbished, credit posted', sub: 'Closed out' },
      ],
      askerLabel: 'Keisha Banks asks', askPrompt: 'What is the warranty, stock and fix for this edge gateway failure?',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Customer\u00a0Service and Supply\u00a0Chain\u00a0Management, Contoso tenant. Starts at 9:30 AM, the pattern.',
    }),
    outcome({
      slug: 'partner-deal-to-order',
      title: 'Partner deal to order',
      subtitle: 'A partner deal registered overnight becomes an order by the afternoon',
      role: 'Channel Sales Manager', roleGroup: 'Partner sales',
      accent: accentFor.h3, cardImg: 'hightech-outcome3-card.jpg', faceImg: 'hightech-outcome3-face.jpg', filmLen: '1:14',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'sales', label: 'Sales' }, { key: 'supplychain', label: 'Supply chain' }],
      hgroup1: 'Partner deal', hgroup2: 'to order',
      problem: 'Registrations arrive by email and spreadsheet. Conflicts are found after both partners invest, partner prices are typed on each quote, and incentives are calculated at quarter end.',
      kpiHeadline: 'Under 16 hours from registration to order', kpiSub: 'Also moves: 63-day idle claim settled by the program rule, $4,320 extra discount, 3% partner rebate on the order',
      role2: 'Channel Sales Manager', company: 'Contoso Software',
      momentsHeadline: "Tara's day, in five moments", momentsSub: 'From the overnight registration to the partner rebate. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: '7:30 AM', title: 'The registration', body: "Proseware's registration for a 120-gateway deal was checked for conflicts overnight.", tag: 'Agents', icon: 'agents', photo: 'hightech-partner-deal-to-order-moment1.jpg' },
        { color: '#06b6d4', time: '8:10 AM', title: 'The decision', body: 'Tara settles the conflict with the program rules, not a phone fight.', tag: 'Copilot', icon: 'copilot', photo: 'hightech-partner-deal-to-order-moment2.jpg' },
        { color: '#0e7490', time: '10:30 AM', title: 'The quote', body: 'The quote uses the reseller price list, so every partner pays the same.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'hightech-partner-deal-to-order-moment3.jpg' },
        { color: '#3b82f6', time: '11:05 AM', title: 'The discount', body: 'The deal desk approves the extra discount, with a condition.', tag: 'Agents', icon: 'agents', photo: 'hightech-partner-deal-to-order-moment4.jpg' },
        { color: '#06b6d4', time: '3:40 PM', title: 'The order', body: 'The won quote becomes an order with ship dates and the partner rebate.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'hightech-partner-deal-to-order-moment5.jpg' },
      ],
      today: ['Registrations by email and spreadsheet', 'Conflicts found after both partners invest', 'Partner prices typed on each quote', 'Incentives calculated at quarter end'],
      after: ['Registrations <b>on a partner site</b>', 'Conflicts <span class="ev">checked overnight</span> by an agent', 'Reseller price list on every quote', 'Rebates estimated <b>on the order</b>'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Decides the conflict', steps: ['Settles the registration conflict', 'Reviews the extra discount request', 'Checks the partner statement', 'Shares the rebate estimate'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Check and route', steps: ['Deal registration agent checks conflicts overnight', 'Approval flow routes extra discounts', 'Built in Copilot\u00a0Studio', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Sales holds the registration and quote', 'Supply\u00a0Chain\u00a0Management holds the order', 'Reseller price list applied', 'Partner rebate tracked'], footer: 'Sales and Supply\u00a0Chain\u00a0Management.' },
      ],
      kpis: [
        { color: '#0e7490', big: 'Under 16 hours', label: 'From registration to order', sub: 'Same business day' },
        { color: '#06b6d4', big: '63 days', label: 'Idle claim settled by the rule', sub: 'Program rule, not a fight' },
        { color: '#3b82f6', big: '$4,320', label: 'Extra discount, 3-year term', sub: 'Traded, not given away' },
        { color: '#0f172a', big: '3%', label: 'Partner rebate on the order', sub: 'Not at quarter end' },
      ],
      askerLabel: 'Tara Lindqvist asks', askPrompt: 'Check Proseware\u2019s new registration for conflicts and price the reseller quote.',
      demoLinkIcon: 'sales', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Sales and Supply\u00a0Chain\u00a0Management, Contoso tenant. Starts at 10:30 AM, the quote.',
    }),
  ],
  successStories:   {
    "hero": {
      "kicker": "FROM THE FIELD · MICROSOFT · DEVICES",
      "fig": "85%",
      "headline": "of demand for discontinued spare parts met from recovered hardware",
      "body": "Microsoft connects Copilot Cowork to Dynamics 365 ERP to speed sourcing decisions and put recovered datacenter hardware back to work, with 92% of decommissioned hardware reused or recycled.",
      "products": [
        "Copilot Cowork",
        "Microsoft 365 Copilot",
        "Dynamics 365 ERP"
      ],
      "href": "https://www.microsoft.com/en/customers/story/27804-microsoft-dynamics-erp",
      "photoOut": "hightech-ss-hero-photo.webp",
      "logoOut": "hightech-ss-hero-logo.png"
    },
    "cards": [
      {
        "kicker": "LENOVO · DEVICES",
        "fig": "15%",
        "headline": "higher support agent productivity, 20% less handling time",
        "body": "Lenovo Premier Support uses Dynamics 365 Contact Center and Customer Service with Copilot to deliver AI-assisted support around the clock in nine languages.",
        "href": "https://www.microsoft.com/en/customers/story/19784-lenovo-dynamics-365-customer-service",
        "photoOut": "hightech-ss-card1-photo.webp",
        "logoOut": "hightech-ss-card1-logo.png"
      },
      {
        "kicker": "LTM · TECHNOLOGY CONSULTING",
        "fig": "15%",
        "headline": "productivity increase in key areas",
        "body": "The technology consulting company built governed Copilot Studio agents for HR, sales, customer feedback and revenue operations, reached through Microsoft 365 Copilot and Teams.",
        "href": "https://www.microsoft.com/en/customers/story/27781-ltm-microsoft-copilot-studio",
        "photoOut": "hightech-ss-card2-photo.webp",
        "logoOut": "hightech-ss-card2-logo.png"
      }
    ]
  },
};
