/* tools/fh150-gen/data/energy.js — FH150, Energy.
 * Hero: Rev8 deck, word for word (persona Isaac Adeyemi, work order to
 * asset maintenance -- the lead outcome; this is outcome 2 of 3 on the
 * live page order, reordered first here to match the approved hero).
 * Outcomes table / outcome pages / Success stories / Why Microsoft / Demo:
 * condensed from the LIVE Energy page content (index.html +
 * Outcomes/index.html), never invented. The live page has 3 outcomes,
 * matching the prompt's own count for this industry.
 */
'use strict';
const accentFor = { e1: '#0e7490', e2: '#7c3aed', e3: '#0e7490' };

function outcome(cfg) { return cfg; }

module.exports = {
  folderName: 'Energy',
  displayName: 'Energy',
  liveFolder: 'Energy',
  accent: '#15803d',
  heroPhoto: 'energy-hero-wide.png', // wide letterbox crop up front (FH150 correction pattern) -- original near-square crop had zero horizontal pan room under background-size:cover
  heroPhotoPos: '100% 25%',
  headline: 'A failing transformer repaired the same day, with no unplanned outage',
  heroBody: 'Copilot plans the repair, an agent books the crew, parts and window, and Dynamics\u00a0365 keeps the record.',
  personaRole: 'Substation Maintenance Manager',
  personaCompany: 'Contoso Energy',
  visionPoster: 'energy-vision-poster.jpg',
  visionPosterPos: '55% 30%',
  visionLen: '1:30',
  demoEyebrow: 'A storm day',
  demoHeadline: 'Walk the storm day with Nadia Haddad',
  demoBody: 'One operations director, one storm day, nine moments from the 5:00 AM brief to the morning view.',
  demoPoster: 'energy-demo-poster.jpg',
  demoMoments: [
    { id: 'teams', time: '5:00 AM', label: 'Brief' },
    { id: 'command', time: '5:40 AM', label: 'Command' },
    { id: 'plan', time: '7:00 AM', label: 'Plan' },
    { id: 'materials', time: '9:20 AM', label: 'Materials' },
    { id: 'customers', time: '9:30 AM', label: 'Customers' },
    { id: 'agent', time: '9:35 AM', label: 'Agent' },
    { id: 'criticalcare', time: '9:45 AM', label: 'Critical care' },
    { id: 'govern', time: '5:30 PM', label: 'Govern' },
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
  var HOME = 'https://nfratello.github.io/Intelligent_Business_Process_Hub/Demo/Energy/';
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
  successStoryImg: 'energy-success-stories.webp', // placeholder: real photo (E.ON UK story), same pre-composite gap as other industries -- Needs Nick
  whyMicrosoftNoun: 'energy',
  whyMicrosoftHeadline: 'Copilot is the UI for AI. Here is how it runs a utility.',
  whyMicrosoftBody: 'People first, agents on the busywork, one secure platform underneath. Three moves leading energy teams are making.',
  vizPeople: ['Operations director', 'Maintenance', 'Supply chain', 'Regulatory'],
  vizCopilotBody: 'One place to ask, plan and approve. Cowork carries out the multi-step work.',
  vizAgents: ['Storm agent', 'Asset agent', 'Procure agent'],
  vizDyn365: [
    { icon: null, label: 'Field\u00a0Service' },
    { icon: null, label: 'Contact\u00a0Center' },
    { icon: null, label: 'Supply\u00a0Chain\u00a0Management' },
    { icon: null, label: 'Finance' },
  ],
  vizFooter: 'Connects to the systems the utility already runs.',
  mvCards: [
    { color: '#0e7490', color2: '#67e8f9', title: 'Copilot for every operations team', body: 'Faster storm response, maintenance and procure-to-pay, in Copilot and Cowork.', link: 'See Microsoft\u00a0365 Copilot' },
    { color: '#6d28d9', color2: '#c4b5fd', title: 'Agents across the grid', body: 'Self-service and exception agents on top of the asset and ERP systems you already run.', link: 'See Copilot\u00a0Studio and Agent\u00a0365' },
    { color: '#002050', color2: '#93c5fd', title: 'Grid and customer data you can trust', body: 'Know which agents can reach outage, asset and billing data, and control it.', link: 'See Dynamics\u00a0365 and Microsoft Security' },
  ],
  runsOnFooter: 'Runs on: Cowork in Copilot plans the work. Agents are built in Copilot\u00a0Studio. Field\u00a0Service, Contact\u00a0Center, Supply\u00a0Chain\u00a0Management and Finance are Dynamics\u00a0365 apps.',

  outcomes: [
    outcome({
      slug: 'work-order-to-asset-maintenance',
      title: 'Work order to asset maintenance',
      subtitle: 'From a dissolved gas signal to a same-day repair, with no unplanned outage',
      role: 'Substation Maintenance Manager', roleGroup: 'Asset maintenance',
      accent: accentFor.e1, cardImg: 'energy-outcome1-card.jpg', faceImg: 'energy-outcome1-face.jpg', filmLen: '1:15',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'supplychain', label: 'Supply chain' }, { key: 'service', label: 'Field service' }],
      hgroup1: 'Work order to', hgroup2: 'asset maintenance',
      problem: 'Substation monitors already report gas and temperature, but the readings live in a separate system, maintenance requests are typed by hand, parts and clearances are chased by phone, and crews close jobs on paper -- the asset history is never complete.',
      kpiHeadline: 'Same day from gas signal to repaired transformer', kpiSub: 'Also moves: no outage for the 14,200 customers it serves, one record for signal, parts, crew and cost, 7 more transformers of the same model checked',
      role2: 'Substation Maintenance Manager', company: 'Contoso Energy',
      momentsHeadline: "Isaac's day, in five moments", momentsSub: 'From the rising gas reading to the reliability review. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: '6:20 AM', title: 'The signal', body: 'Transformer T-114\u2019s gas readings start climbing; an agent registers the readings and opens a maintenance request.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'energy-work-order-to-asset-maintenance-moment1.jpg' },
        { color: '#6d28d9', time: '7:00 AM', title: 'The plan', body: 'Cowork gives Isaac the likely cause, the parts on hand and a safe 1 PM to 6 PM outage window in one brief.', tag: 'Copilot', icon: 'copilot', photo: 'energy-work-order-to-asset-maintenance-moment2.jpg' },
        { color: '#0e7490', time: '8:15 AM', title: 'The crew', body: 'A crew certified on the kit is booked for the window; two routine inspections move to make room.', tag: 'Agents', icon: 'agents', photo: 'energy-work-order-to-asset-maintenance-moment3.jpg' },
        { color: '#3b82f6', time: '1:10 PM', title: 'The repair', body: 'The crew arrives with the parts, history and clearance already in hand; the transformer is back in service by 5:20 PM.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'energy-work-order-to-asset-maintenance-moment4.jpg' },
        { color: '#0e7490', time: 'Day 30', title: 'The review', body: 'Gas readings are back to normal, the repair cost $38,600, and 7 sister transformers get monthly checks.', tag: 'Copilot', icon: 'copilot', photo: 'energy-work-order-to-asset-maintenance-moment5.jpg' },
      ],
      today: ['Monitor alarms read by whoever is on shift', 'Maintenance requests typed by hand', 'Parts and clearances chased by phone', 'Job results written on paper'],
      after: ['Readings become <b>a maintenance request</b>', 'Risk, parts and window <span class="ev">in one brief</span>', 'Work order, parts and clearance approved together', 'Reliability reviewed with cost and history'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Plans the repair', steps: ['Reads asset history, readings and stock', 'Finds the kit and checks the load transfer plan', 'Drafts the work order and clearance request', 'Reviews cost, history and sister assets'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Catches and books', steps: ['Condition monitoring agent turns readings into a request', 'Scheduling agent proposes the qualified crew', 'Moves routine inspections to make room', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Supply\u00a0Chain\u00a0Management holds the asset, counters and work order', 'Field\u00a0Service holds the crew booking and mobile job', 'Parts, labor and clearance recorded on the work order', 'Full asset history kept in one record'], footer: 'Supply\u00a0Chain\u00a0Management and Field\u00a0Service.' },
      ],
      kpis: [
        { color: '#0e7490', big: 'Same day', label: 'Gas signal to repaired transformer', sub: 'Not after it trips' },
        { color: '#8b5cf6', big: '14,200', label: 'Customers with no outage', sub: 'Load moved in advance' },
        { color: '#3b82f6', big: '$38,600', label: 'Repair cost, known same day', sub: 'Not estimated after the fact' },
        { color: '#0f172a', big: '7', label: 'Sister transformers now checked', sub: 'Same model and age' },
      ],
      askerLabel: 'Isaac Adeyemi asks', askPrompt: 'The gas reading on transformer T4 jumped. What do we do before it fails?',
      demoLinkIcon: 'supplychain', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Supply\u00a0Chain\u00a0Management and Field\u00a0Service, Contoso tenant. Starts at 7:00 AM, the plan.',
    }),
    outcome({
      slug: 'storm-response-and-restoration',
      title: 'Storm response and restoration',
      subtitle: 'From the first outage call to restored power and a regulator-ready report',
      role: 'Director of Customer Operations', roleGroup: 'Customer operations',
      accent: accentFor.e2, cardImg: 'energy-outcome2-card.jpg', faceImg: 'energy-outcome2-face.jpg', filmLen: '1:18',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'service', label: 'Contact center' }, { key: 'agents', label: 'Agents' }],
      hgroup1: 'Storm response and', hgroup2: 'restoration',
      problem: 'When a storm hits, call volume jumps tenfold. Restoration times live in the outage system but never reach customers, crews are tracked on whiteboards, critical-care customers wait in the same queue as everyone else, and the after-action report takes weeks.',
      kpiHeadline: '8 in 10 storm contacts answered by the AI agent', kpiSub: 'Also moves: 1,140 of 1,140 critical-care customers contacted by a person, minutes from an outage event to a booked crew, Day 5 after-action draft, not week six',
      role2: 'Director of Customer Operations', company: 'Contoso Energy',
      momentsHeadline: "Nadia's storm day, in five moments", momentsSub: 'From the morning briefing to the after-action report. Each moment shows what does the work.',
      moments: [
        { color: '#7c3aed', time: '5:10 AM', title: 'The briefing', body: 'Cowork briefs the storm desk before the first crew rolls: 62,700 customers out and climbing, 780 critical-care, mutual aid suggested.', tag: 'Copilot', icon: 'copilot', photo: 'energy-storm-response-and-restoration-moment1.jpg' },
        { color: '#a78bfa', time: '5:40 AM', title: 'The crews', body: 'Every outage gets a crew booked, hospitals first, with mutual aid on the same schedule board.', tag: 'Agents', icon: 'agents', photo: 'energy-storm-response-and-restoration-moment2.jpg' },
        { color: '#7c3aed', time: '6:15 AM', title: 'The customers', body: 'Customers get a restoration time before they think to call; the AI agent answers 82% of contacts.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'energy-storm-response-and-restoration-moment3.jpg' },
        { color: '#3b82f6', time: '7:05 AM', title: 'The critical care', body: 'Medical-baseline customers go straight to a person, never a queue; all 1,140 are reached.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'energy-storm-response-and-restoration-moment4.jpg' },
        { color: '#a78bfa', time: 'Day 5', title: 'The report', body: 'The after-action summary drafts from the record -- timeline, crews and critical-care outreach -- not from memory.', tag: 'Copilot', icon: 'copilot', photo: 'energy-storm-response-and-restoration-moment5.jpg' },
      ],
      today: ['Storm briefings built by hand from screenshots', 'Crews and mutual aid tracked on whiteboards', 'Customers call to ask when power returns', 'After-action report assembled over weeks'],
      after: ['Briefing ready <b>from the OMS, crews and queues</b>', 'Restoration times sent <span class="ev">before customers call</span>', 'Critical-care customers routed to people', 'After-action draft from the record in days'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Briefs and steers', steps: ['Briefs the storm desk from outages, crews and queues', 'Finds restoration times at risk and suggests crew moves', 'Drafts the after-action summary from the record', 'Reviews mutual aid and critical-care outreach'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Answers and dispatches', steps: ['Turns outage events into Field\u00a0Service work orders', 'Proposes crew bookings, critical facilities first', 'AI agent answers most calls with real restoration times', 'Hands critical-care and exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Runs the response', steps: ['Field\u00a0Service holds work orders, crews and bookings', 'Contact\u00a0Center holds every conversation and routing', 'Medical baseline flag routes critical-care calls to people', 'The outage system stays the source of restoration times'], footer: 'Field\u00a0Service and Contact\u00a0Center.' },
      ],
      kpis: [
        { color: '#7c3aed', big: '8 in 10', label: 'Storm contacts answered by the AI agent', sub: 'Average wait under 2 minutes' },
        { color: '#8b5cf6', big: '1,140 of 1,140', label: 'Critical-care customers contacted by a person', sub: 'Never a queue' },
        { color: '#3b82f6', big: 'Minutes', label: 'From outage event to booked crew', sub: 'Not whiteboards' },
        { color: '#0f172a', big: 'Day 5', label: 'After-action draft, not week six', sub: 'Built from the record' },
      ],
      askerLabel: 'Carlos Mendoza asks', askPrompt: 'Brief the storm desk: what is out and what do we need?',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Field\u00a0Service and Contact\u00a0Center, Contoso tenant. Starts at 5:40 AM, the crews.',
    }),
    outcome({
      slug: 'field-materials-procure-to-pay',
      title: 'Field materials procure to pay',
      subtitle: 'From a crew request at dawn to materials in the yard and a matched invoice the same day',
      role: 'Supply Chain Manager', roleGroup: 'Field materials',
      accent: accentFor.e3, cardImg: 'energy-outcome3-card.jpg', faceImg: 'energy-outcome3-face.jpg', filmLen: '1:13',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'supplychain', label: 'Supply chain' }, { key: 'finance', label: 'Finance' }],
      hgroup1: 'Field materials', hgroup2: 'procure to pay',
      problem: 'After a storm, crews need materials now. Requests arrive by text, buyers chase suppliers by email, laydown yard receipts are written on paper, and accounting sorts capital from O&M weeks later -- so invoices get paid for goods that never arrived in good shape.',
      kpiHeadline: 'Same day from crew request to materials in the yard', kpiSub: 'Also moves: $104,500 coded to capital or O&M from the start, $1,150 caught before payment, not after, one thread from requisition to payment',
      role2: 'Supply Chain Manager', company: 'Contoso Energy',
      momentsHeadline: "Maya's day, in five moments", momentsSub: 'From the crew\u2019s request to the month-end close. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: '6:45 AM', title: 'The request', body: 'A line crew needs poles, transformers and conductor; Cowork checks the yards and prepares a requisition coded to the project.', tag: 'Copilot', icon: 'copilot', photo: 'energy-field-materials-procure-to-pay-moment1.jpg' },
        { color: '#60a5fa', time: '7:30 AM', title: 'The order', body: 'The $104,500 requisition is approved and the purchase order is out by 7:30, split across capital and O&M.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'energy-field-materials-procure-to-pay-moment2.jpg' },
        { color: '#0e7490', time: '9:10 AM', title: 'The supplier', body: 'The Procurement Agent reads the supplier\u2019s reply and proposes a date change for one line; the buyer approves.', tag: 'Agents', icon: 'agents', photo: 'energy-field-materials-procure-to-pay-moment3.jpg' },
        { color: '#3b82f6', time: '3:20 PM', title: 'The receipt', body: 'The yard scans each line on a handheld and holds the one damaged pole; the receipt posts only for what was accepted.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'energy-field-materials-procure-to-pay-moment4.jpg' },
        { color: '#60a5fa', time: 'Day 30', title: 'The close', body: 'Every dollar is paid on terms and split between capital and O&M, with the damaged pole credited back.', tag: 'Copilot', icon: 'copilot', photo: 'energy-field-materials-procure-to-pay-moment5.jpg' },
      ],
      today: ['Field requests sent by text', 'Supplier replies buried in inboxes', 'Yard receipts written on paper', 'Capital and O&M sorted at month end'],
      after: ['Field requests <b>become coded requisitions</b>', 'Supplier replies <span class="ev">become proposed changes</span>', 'Yard receipts scanned on a handheld', 'Capital and O&M coded from the start'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Codes and reviews', steps: ['Drafts the coded requisition from the field request', 'Drafts the credit note for the damaged pole', 'Shows the month-end capital and O&M split', 'Opens the asset capitalization proposal'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Follows up and matches', steps: ['Procurement Agent reads supplier replies and proposes changes', 'Vendor invoice automation three-way matches invoices to receipts', 'Holds the invoice line that does not match', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Supply\u00a0Chain\u00a0Management holds the requisition and purchase order', 'Yard receipt posts only for accepted goods', 'Finance holds the invoice match, credit note and payment', 'Project coding flows from the purchase order'], footer: 'Supply\u00a0Chain\u00a0Management and Finance.' },
      ],
      kpis: [
        { color: '#0e7490', big: 'Same day', label: 'Crew request to materials in the yard', sub: 'Not days later' },
        { color: '#06b6d4', big: '$104,500', label: 'Coded to capital or O&M from the start', sub: 'Not sorted at month end' },
        { color: '#3b82f6', big: '$1,150', label: 'Caught before payment, not after', sub: 'One damaged pole, held' },
        { color: '#0f172a', big: '1', label: 'Thread from requisition to payment', sub: 'Not three separate systems' },
      ],
      askerLabel: 'Jordan Pierce asks', askPrompt: 'Order what we need to rebuild the Elm Road line.',
      demoLinkIcon: 'finance', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Supply\u00a0Chain\u00a0Management and Finance, Contoso tenant. Starts at 7:30 AM, the order.',
    }),
  ],
  successStories:   {
    "hero": {
      "kicker": "FROM THE FIELD · ADNOC",
      "fig": "up to 75,000 hours",
      "headline": "saved per month with Copilot",
      "body": "ADNOC deployed Copilot company-wide and employees have built more than 36,000 agents that automate work such as bid evaluation and compliance reviews.",
      "products": [
        "Microsoft Copilot",
        "Copilot Studio"
      ],
      "href": "https://www.microsoft.com/en/customers/story/27796-abu-dhabi-national-oil-company-microsoft-copilot",
      "photoOut": "energy-ss-hero-photo.webp",
      "logoOut": "energy-ss-hero-logo.png"
    },
    "cards": [
      {
        "kicker": "REGIONAL WATER AUTHORITY",
        "fig": "10 hours",
        "headline": "saved weekly per customer service employee",
        "body": "The utility replaced an aging SAP system with Dynamics 365 and added Copilot for call summaries and agent assistance, automating billing and largely eliminating billing errors.",
        "href": "https://www.microsoft.com/en/customers/story/25543-regional-water-authority-dynamics-365-contact-center/",
        "photoOut": "energy-ss-card1-photo.webp",
        "logoOut": "energy-ss-card1-logo.png"
      },
      {
        "kicker": "E.ON UK",
        "fig": "20%",
        "headline": "shorter field job duration",
        "body": "Sales, customer service, field service and asset management run on Dynamics 365 for 2,900 employees, with technicians on the Field Service mobile app.",
        "href": "https://www.microsoft.com/en/customers/story/23367-eon-uk-dynamics-365-customer-service/",
        "photoOut": "energy-ss-card2-photo.webp",
        "logoOut": "energy-ss-card2-logo.png"
      }
    ]
  },
};
