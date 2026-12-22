/* tools/fh150-gen/data/retail.js — FH150, Retail & Consumer Goods.
 * Hero: Rev8 deck, word for word (persona Maya Thompson, stockout to
 * shelf -- the lead outcome). Uses FH150_Hero_Retail_v2.png per item 9.
 * Outcomes table / outcome pages / Success stories / Why Microsoft / Demo:
 * condensed from the LIVE Retail page content (index.html +
 * Outcomes/index.html), never invented. The live page has 3 outcomes,
 * matching the prompt's own count for this industry.
 */
'use strict';
const accentFor = { r1: '#0e7490', r2: '#7c3aed', r3: '#0e7490' };

function outcome(cfg) { return cfg; }

module.exports = {
  folderName: 'Retail',
  displayName: 'Retail &amp; Consumer Goods',
  liveFolder: 'Retail',
  accent: '#be123c',
  heroPhoto: 'retail-hero-wide.png', // wide letterbox crop up front (FH150 correction pattern) -- original near-square crop had zero horizontal pan room under background-size:cover
  heroPhotoPos: '100% 25%',
  headline: 'Fourteen stores refilled before they ran out',
  heroBody: 'Copilot spots the stores at risk, an agent moves the stock in time, and Dynamics\u00a0365 keeps the record.',
  personaRole: 'Replenishment Manager',
  personaCompany: 'Contoso Brands',
  visionPoster: 'retail-vision-poster.jpg',
  visionPosterPos: '55% 30%',
  visionLen: '1:33',
  demoEyebrow: 'A promotion week',
  demoHeadline: 'Walk a promotion week with Maya Thompson',
  demoBody: 'One replenishment lead, one promotion week, nine moments from the 6:15 AM brief to the morning view.',
  demoPoster: 'retail-demo-poster.jpg',
  demoMoments: [
    { id: 'teams', time: '6:15 AM', label: 'Brief' },
    { id: 'command', time: '6:30 AM', label: 'Command' },
    { id: 'plan', time: '6:45 AM', label: 'Plan' },
    { id: 'deductions', time: '11:00 AM', label: 'Deductions' },
    { id: 'customer', time: '7:45 PM', label: 'Customer' },
    { id: 'agent', time: '7:50 PM', label: 'Agent' },
    { id: 'exceptions', time: '8:30 PM', label: 'Exceptions' },
    { id: 'govern', time: '11:45 PM', label: 'Govern' },
    { id: 'morning', time: '7:00 AM', label: 'Morning' },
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
  var HOME = 'https://nfratello.github.io/Intelligent_Business_Process_Hub/Demo/Retail/';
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
  successStoryImg: 'retail-success-stories.webp', // placeholder: real photo (LC Waikiki story), same pre-composite gap as other industries -- Needs Nick
  whyMicrosoftNoun: 'retail',
  whyMicrosoftHeadline: 'Copilot is the UI for AI. Here is how it runs a retailer.',
  whyMicrosoftBody: 'People first, agents on the busywork, one secure platform underneath. Three moves leading retail teams are making.',
  vizPeople: ['Replenishment', 'Deductions', 'Customer care', 'Operations'],
  vizCopilotBody: 'One place to ask, plan and approve. Cowork carries out the multi-step work.',
  vizAgents: ['Stock agent', 'Remit agent', 'Service agent'],
  vizDyn365: [
    { icon: null, label: 'Commerce' },
    { icon: null, label: 'Supply\u00a0Chain\u00a0Management' },
    { icon: null, label: 'Finance' },
    { icon: null, label: 'Customer\u00a0Service' },
  ],
  vizFooter: 'Connects to the systems the retailer already runs.',
  mvCards: [
    { color: '#0e7490', color2: '#67e8f9', title: 'Copilot for every store and merchandising team', body: 'Faster replenishment, deductions and service, in Copilot and Cowork.', link: 'See Microsoft\u00a0365 Copilot' },
    { color: '#6d28d9', color2: '#c4b5fd', title: 'Agents across stock, deductions and service', body: 'Self-service and exception agents on top of the commerce and ERP systems you already run.', link: 'See Copilot\u00a0Studio and Agent\u00a0365' },
    { color: '#002050', color2: '#93c5fd', title: 'Store and customer data you can trust', body: 'Know which agents can reach inventory, deduction and customer data, and control it.', link: 'See Dynamics\u00a0365 and Microsoft Security' },
  ],
  runsOnFooter: 'Runs on: Cowork in Copilot plans the work. Agents are built in Copilot\u00a0Studio. Commerce, Supply\u00a0Chain\u00a0Management, Finance and Customer\u00a0Service are Dynamics\u00a0365 apps.',

  outcomes: [
    outcome({
      slug: 'stockout-to-shelf',
      title: 'Stockout to shelf',
      subtitle: 'Stores about to run out are found early, and stock is moved before customers notice',
      role: 'Replenishment Manager', roleGroup: 'Store replenishment',
      accent: accentFor.r1, cardImg: 'retail-outcome1-card.jpg', faceImg: 'retail-outcome1-face.jpg', filmLen: '0:55',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'sales', label: 'Commerce' }, { key: 'supplychain', label: 'Supply chain' }],
      hgroup1: 'Stockout to', hgroup2: 'shelf',
      problem: 'A promotion sells faster than planned. Store sales live in the point of sale, stock lives in the warehouse system, and the planner finds out when stores call -- by then the weekend sales are lost.',
      kpiHeadline: '0 of 14 stores ran out', kpiSub: 'Also moves: minutes to a replenishment plan, 6,040 units moved instead of bought, $171,000 weekend sales kept',
      role2: 'Replenishment Manager', company: 'Contoso Brands',
      momentsHeadline: "Maya's day, in five moments", momentsSub: 'From the Thursday risk to the Monday review. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: '6:30 AM', title: 'The risk', body: 'Fourteen stores will run out by Saturday; Cowork shows which ones, and when, from store sales and on-hand stock.', tag: 'Copilot', icon: 'copilot', photo: 'retail-stockout-to-shelf-moment1.jpg' },
        { color: '#6d28d9', time: '6:45 AM', title: 'The plan', body: 'Cowork proposes transfers first, then one purchase order for the rest; Maya checks the top three stores and approves.', tag: 'Copilot', icon: 'copilot', photo: 'retail-stockout-to-shelf-moment2.jpg' },
        { color: '#0e7490', time: '7:15 AM', title: 'The transfers', body: '14 transfer orders release before the first truck leaves; the warehouse supervisor loads the morning trucks.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'retail-stockout-to-shelf-moment3.jpg' },
        { color: '#3b82f6', time: 'Fri 9:00 AM', title: 'The store', body: 'The shelf is full before the weekend rush; an agent checks every store and confirms the risk is gone.', tag: 'Agents', icon: 'agents', photo: 'retail-stockout-to-shelf-moment4.jpg' },
        { color: '#0e7490', time: 'Monday', title: 'The review', body: '0 of 14 stores ran out, $171,000 in sales kept, and the forecast is fixed for the next promotion.', tag: 'Copilot', icon: 'copilot', photo: 'retail-stockout-to-shelf-moment5.jpg' },
      ],
      today: ['Stockouts found on Monday', 'Transfers set up by hand, one at a time', 'Buying more while stock sits in other stores', 'Weekend sales lost'],
      after: ['Risk seen <b>days ahead</b>', 'Plan built <span class="ev">in minutes</span>', 'Stock moved before buying more', 'Shelves full before the rush'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Plans and reviews', steps: ['Shows stores at risk and sales lost', 'Plans transfers first, then purchase orders', 'Reviews the promotion outcome', 'Flags the forecast fix for next time'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Watches stock', steps: ['Stock check agent watches sales against stock hourly', 'Flags stores at risk before they call', 'Confirms the risk is cleared after transfers', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Commerce holds store sales and store stock', 'Supply\u00a0Chain\u00a0Management holds warehouse and transfers', 'Purchase orders cover what transfers cannot', 'Stores receive and restock through Commerce'], footer: 'Commerce and Supply\u00a0Chain\u00a0Management.' },
      ],
      kpis: [
        { color: '#0e7490', big: '0 of 14', label: 'Stores ran out', sub: 'All refilled before the weekend' },
        { color: '#8b5cf6', big: 'Minutes', label: 'To a replenishment plan', sub: 'Not a Monday scramble' },
        { color: '#3b82f6', big: '6,040', label: 'Units moved, not bought', sub: 'Stock already in the network' },
        { color: '#0f172a', big: '$171,000', label: 'Weekend sales kept', sub: 'Not lost' },
      ],
      askerLabel: 'Maya Thompson asks', askPrompt: 'Which stores will run out of the holiday bundle this week, and how do we fix it?',
      demoLinkIcon: 'supplychain', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Commerce and Supply\u00a0Chain\u00a0Management, Contoso tenant. Starts at 6:45 AM, the plan.',
    }),
    outcome({
      slug: 'deductions-to-cash',
      title: 'Deductions to cash',
      subtitle: 'Every short payment matched to its promotion or claim, and resolved before it is written off',
      role: 'Deductions Analyst', roleGroup: 'Trade finance',
      accent: accentFor.r2, cardImg: 'retail-outcome2-card.jpg', faceImg: 'retail-outcome2-face.jpg', filmLen: '0:56',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'finance', label: 'Finance' }, { key: 'sales', label: 'Sales' }],
      hgroup1: 'Deductions to', hgroup2: 'cash',
      problem: 'Retailers take deductions for promotions, damages and late deliveries. Each has to be matched to a promotion, proof of delivery or claim; most teams work them by hand, and the old ones are written off.',
      kpiHeadline: '33 of 41 matched in minutes', kpiSub: 'Also moves: same morning disputes sent with evidence, 5 of 6 disputes repaid, $0 written off this month',
      role2: 'Deductions Analyst', company: 'Contoso Brands',
      momentsHeadline: "Kofi's day, in five moments", momentsSub: 'From the short payment to the recovered cash. Each moment shows what does the work.',
      moments: [
        { color: '#7c3aed', time: '8:00 AM', title: 'The remittance', body: 'A $2.4 million payment arrives $186,000 short; the remittance agent reads it and creates 41 linked deductions.', tag: 'Agents', icon: 'agents', photo: 'retail-deductions-to-cash-moment1.jpg' },
        { color: '#a78bfa', time: '8:20 AM', title: 'The match', body: 'Cowork matches 33 of 41 to promotions and damage claims before Kofi finishes his coffee; 8 have no support.', tag: 'Copilot', icon: 'copilot', photo: 'retail-deductions-to-cash-moment2.jpg' },
        { color: '#7c3aed', time: '9:00 AM', title: 'The decision', body: 'Kofi and trade marketing clear the 33 matches against accruals and prepare disputes for the 6 invalid ones.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'retail-deductions-to-cash-moment3.jpg' },
        { color: '#3b82f6', time: '9:30 AM', title: 'The dispute', body: 'Cowork drafts the dispute with the agreement, prices and proof of delivery; the account manager sends it the same morning.', tag: 'Copilot', icon: 'copilot', photo: 'retail-deductions-to-cash-moment4.jpg' },
        { color: '#a78bfa', time: 'Day 18', title: 'The cash', body: 'Five of six disputes are repaid; the CFO sees recovered cash and the root cause to fix with sales.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'retail-deductions-to-cash-moment5.jpg' },
      ],
      today: ['Remittances keyed by hand', 'Matching across sales and finance reports', 'Disputes sent too late', 'Old deductions written off'],
      after: ['Deductions created <b>as payments arrive</b>', '33 of 41 matched <span class="ev">in minutes</span>', 'Disputes sent with evidence in days', 'Nothing ages out'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Matches and drafts', steps: ['Matches deductions to promotions and claims', 'Flags the ones with no support', 'Drafts the dispute with evidence attached', 'Reviews deductions trending this quarter'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Reads the remittance', steps: ['Remittance agent reads the payment and creates deductions', 'Links each one to its invoice', 'Prepares disputes for invalid lines', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Finance holds payments, deductions and accruals', 'Sales holds accounts and trade promotion agreements', 'Cleared deductions settle against accruals', 'Repayments tracked against disputes'], footer: 'Finance and Sales.' },
      ],
      kpis: [
        { color: '#7c3aed', big: '33 of 41', label: 'Matched in minutes', sub: 'Not weeks of hand-matching' },
        { color: '#8b5cf6', big: 'Same morning', label: 'Disputes sent with evidence', sub: 'Not after the window closes' },
        { color: '#3b82f6', big: '5 of 6', label: 'Disputes repaid', sub: '$412,000 recovered this quarter' },
        { color: '#0f172a', big: '$0', label: 'Written off this month', sub: 'Nothing ages out' },
      ],
      askerLabel: 'Kofi Mensah asks', askPrompt: 'Explain the Northwind deductions.',
      demoLinkIcon: 'finance', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Finance and Sales, Contoso tenant. Starts at 8:20 AM, the match.',
    }),
    outcome({
      slug: 'order-issue-to-resolution',
      title: 'Order issue to resolution',
      subtitle: 'A customer reports a problem once, and the replacement, exceptions and fix happen without a second call',
      role: 'Customer Care Lead', roleGroup: 'Customer care',
      accent: accentFor.r3, cardImg: 'retail-outcome3-card.jpg', faceImg: 'retail-outcome3-face.jpg', filmLen: '0:56',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'service', label: 'Contact center' }, { key: 'sales', label: 'Commerce' }],
      hgroup1: 'Order issue to', hgroup2: 'resolution',
      problem: 'A customer gets a damaged order. The chat cannot see the order, the agent cannot issue the replacement, and the refund waits for an email approval. The customer calls back, and the same damage happens again next week.',
      kpiHeadline: '1 contact to make it right', kpiSub: 'Also moves: same night replacement shipped, 91% resolved without a hand-off, 68% fewer damage cases',
      role2: 'Customer Care Lead', company: 'Contoso Brands',
      momentsHeadline: "Jasmine's week, in five moments", momentsSub: 'From the broken jars to the packaging fix. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: '7:45 PM', title: 'The report', body: 'Two of six jars arrive broken; a service agent finds the order in chat and offers a free replacement.', tag: 'Agents', icon: 'agents', photo: 'retail-order-issue-to-resolution-moment1.jpg' },
        { color: '#60a5fa', time: '11:20 PM', title: 'The replacement', body: 'The replacement ships that night within the damage policy; no one had to approve an email.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'retail-order-issue-to-resolution-moment2.jpg' },
        { color: '#0e7490', time: 'Next day', title: 'The exceptions', body: 'Twelve cases beyond policy reach a care specialist with the order, photos and conversation already attached.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'retail-order-issue-to-resolution-moment3.jpg' },
        { color: '#3b82f6', time: 'Friday', title: 'The pattern', body: 'Cowork finds that most broken jars ship from one fulfillment center, in one box size, on one carrier route.', tag: 'Copilot', icon: 'copilot', photo: 'retail-order-issue-to-resolution-moment4.jpg' },
        { color: '#60a5fa', time: '2 weeks later', title: 'The fix', body: 'Packaging switches to a padded box; damage cases fall 68% and repeat customers come back.', tag: 'Copilot', icon: 'copilot', photo: 'retail-order-issue-to-resolution-moment5.jpg' },
      ],
      today: ['Three contacts for one problem', 'Refunds approved by email', 'Customers repeat their story', 'Damage keeps happening'],
      after: ['Resolved <b>in one contact</b>', 'Replacement ships <span class="ev">the same night</span>', 'Exceptions reach a person with context', 'Root cause found and fixed'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Finds the pattern', steps: ['Summarizes exceptions with a suggested resolution', 'Finds why damage cases are up this month', 'Tracks whether the packaging fix worked', 'Measures cases, refunds and repeat orders'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Resolves in chat', steps: ['Service agent resolves most reports in one chat', 'Issues replacements within policy, no approval needed', 'Runs around the clock in Contact\u00a0Center', 'Hands exceptions to a person with context'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Commerce holds the order, replacement and refund', 'Customer\u00a0Service and Contact\u00a0Center hold the conversation', 'Exception queue routes cases beyond policy', 'Cases linked to orders and shipments for the pattern'], footer: 'Commerce and Customer\u00a0Service.' },
      ],
      kpis: [
        { color: '#0e7490', big: '1 contact', label: 'To make it right', sub: 'Not three conversations' },
        { color: '#06b6d4', big: 'Same night', label: 'Replacement shipped', sub: 'No email approval needed' },
        { color: '#3b82f6', big: '91%', label: 'Resolved without a hand-off', sub: 'Agent handles it end to end' },
        { color: '#0f172a', big: '68%', label: 'Fewer damage cases', sub: 'After the packaging fix' },
      ],
      askerLabel: 'Jasmine Brooks asks', askPrompt: 'Why are damaged delivery cases up this month?',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Contact\u00a0Center and Commerce, Contoso tenant. Starts at 7:45 PM, the report.',
    }),
  ],
  successStories:   {
    "hero": {
      "kicker": "FROM THE FIELD · TIENDAS CUADRA",
      "fig": "100%",
      "headline": "of customer questions it receives resolved by the assistant",
      "body": "A 24/7 Copilot Studio assistant connected to Dynamics 365 Customer Service and Finance answers order, shipping and product questions and opens cases when a person is needed.",
      "products": [
        "Copilot Studio",
        "Dynamics 365 Customer Service"
      ],
      "href": "https://www.microsoft.com/en/customers/story/26459-tiendas-cuadra-microsoft-copilot-studio/",
      "photoOut": "retail-ss-hero-photo.webp",
      "logoOut": "retail-ss-hero-logo.png"
    },
    "cards": [
      {
        "kicker": "VERA BRADLEY",
        "fig": "25%",
        "headline": "fewer live-agent chat escalations",
        "body": "Moved finance, commerce, supply chain, sales and service onto Dynamics 365, then added a Copilot Studio self-service agent in Dynamics 365 Customer Service.",
        "href": "https://www.microsoft.com/en/customers/story/24992-vera-bradley-dynamics-365-finance",
        "photoOut": "retail-ss-card1-photo.webp",
        "logoOut": "retail-ss-card1-logo.png"
      },
      {
        "kicker": "LC WAIKIKI",
        "fig": "30-50%",
        "headline": "less time retrieving routine financial data",
        "body": "Runs Dynamics 365 Finance and Supply Chain Management with Copilot Studio agents such as FinChat, and cut its monthly close from 10-12 days to five.",
        "href": "https://www.microsoft.com/en/customers/story/26176-lc-waikiki-dynamics-365-finance/",
        "photoOut": "retail-ss-card2-photo.webp",
        "logoOut": "retail-ss-card2-logo.png"
      }
    ]
  },
};
