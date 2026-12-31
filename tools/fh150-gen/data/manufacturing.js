/* tools/fh150-gen/data/manufacturing.js — FH150, Manufacturing.
 * Hero: Rev8 deck, word for word (persona Marcus Bell, predictive
 * maintenance -- the lead outcome).
 * Outcomes table / outcome pages / Success stories / Why Microsoft / Demo:
 * condensed from the LIVE Manufacturing page content (index.html +
 * Outcomes/index.html), never invented. The live page lists 5 outcomes,
 * not 6 as this prompt's own count said -- flagged under Needs Nick.
 */
'use strict';

const accentFor = { m1: '#a16207', m2: '#a16207', m3: '#7c3aed', m4: '#0e7490', m5: '#7c3aed' };

function outcome(cfg) { return cfg; }

module.exports = {
  folderName: 'Manufacturing',
  displayName: 'Manufacturing',
  liveFolder: 'Manufacturing',
  accent: '#7c3aed',
  heroPhoto: 'manufacturing-hero-wide.png', // FH154 fix (Dec 20): the FH150 correction's wide-letterbox crop was rendered from the Rev8 PDF page at 400dpi -- far beyond the embedded slide image's own native 1440x1103 pixels -- so it was upsampled before ever being cropped, visibly soft, and cut Marcus's face at the frame's own right edge. Re-extracted the slide's actual embedded JPEG (PyMuPDF, true native pixels, zero resampling) and cropped the photo region above the slide's own baked-in chat-card overlay, at native 736x375 (no upscale in either dimension) -- both Marcus Bell (the named persona, right) and his colleague fully in frame, no card, no clipped face. This is the maximum resolution available from the approved source; a larger original would need Nick to supply one (flagged under Needs Nick).
  heroPhotoPos: '50% 30%',
  headline: 'Six failures predicted, six prevented',
  heroBody: 'A winter maintenance window closes in on a bearing about to fail. Copilot plans the repair, an agent books the work around the production plan, and Dynamics\u00a0365 keeps the record.',
  personaRole: 'Maintenance Supervisor',
  personaCompany: 'Contoso Manufacturing',
  visionPoster: 'manufacturing-vision-poster.jpg', // copied from live Manufacturing_Vision_Poster.jpg
  visionPosterPos: '60% 35%',
  visionLen: '1:37',
  demoEyebrow: 'A day at Plant 1',
  demoHeadline: "Walk one day at Plant 1 with Luis Ortega",
  demoBody: 'One plant manager, one production day, nine moments from the 7:00 AM brief to the morning view.',
  demoPoster: 'manufacturing-demo-poster.jpg', // real poster, copied from live Intelligent_Business_Process_Hub/Demo/Manufacturing/poster.jpg
  demoMoments: [
    { id: 'teams', time: '7:00 AM', label: 'Brief' },
    { id: 'command', time: '7:15 AM', label: 'Command' },
    { id: 'plan', time: '7:30 AM', label: 'Plan' },
    { id: 'maintenance', time: '9:40 AM', label: 'Maintenance' },
    { id: 'supplier', time: '11:05 AM', label: 'Supplier' },
    { id: 'agent', time: '2:10 PM', label: 'Agent' },
    { id: 'quality', time: '2:40 PM', label: 'Quality' },
    { id: 'govern', time: '6:00 PM', label: 'Govern' },
    { id: 'morning', time: '7:00 AM', label: 'Morning' },
  ],
  demoScript: `<script>
/* FH150: ported from next/Hospitality's own live-demo embed mechanism
   (FH148) -- same postMessage/IntersectionObserver pattern, pointed at
   this industry's own live Demo folder. */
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
  var HOME = 'https://nfratello.github.io/Intelligent_Business_Process_Hub/Demo/Manufacturing/';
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
  successStoryImg: 'manufacturing-success-stories.webp', // placeholder: real photo (Lifetime Products story), but next/'s Success stories section expects one pre-composited multi-logo image like Hospitality's -- that composite doesn't exist for this industry. Needs Nick.
  whyMicrosoftNoun: 'manufacturing',
  whyMicrosoftHeadline: 'Copilot is the UI for AI. Here is how it runs a plant.',
  whyMicrosoftBody: 'People first, agents on the busywork, one secure platform underneath. Three moves leading manufacturers are making.',
  vizPeople: ['Order management', 'Maintenance', 'Quality', 'Plant manager'],
  vizCopilotBody: 'One place to ask, plan and approve. Cowork carries out the multi-step work.',
  vizAgents: ['Order agent', 'Maintenance agent', 'Quality agent'],
  vizDyn365: [
    { icon: 'supplychain', label: 'Supply Chain' },
    { icon: null, label: 'Field\u00a0Service' },
    { icon: null, label: 'Customer Service' },
    { icon: 'finance', label: 'Finance' },
  ],
  vizFooter: 'Connects to the systems the plant already runs.',
  mvCards: [
    { color: '#0e7490', color2: '#67e8f9', title: 'Copilot for every planner and engineer', body: 'Faster answers for order management, maintenance and quality teams.', link: 'See Microsoft\u00a0365 Copilot' },
    { color: '#6d28d9', color2: '#c4b5fd', title: 'Agents across order-to-cash and quality', body: 'Self-service and exception agents on top of the ERP and MES you already run.', link: 'See Copilot\u00a0Studio and Agent\u00a0365' },
    { color: '#002050', color2: '#93c5fd', title: 'Plant data you can trust', body: 'Know which agents can reach order, asset and supplier data, and control it.', link: 'See Dynamics\u00a0365 and Microsoft Security' },
  ],
  runsOnFooter: 'Runs on: Cowork in Copilot plans the work. Agents are built in Copilot\u00a0Studio. Supply chain, Field\u00a0Service, Customer\u00a0Service and Finance are Dynamics\u00a0365 apps.',

  outcomes: [
    outcome({
      slug: 'order-to-cash-promise-dates',
      title: 'Order to cash with promise dates',
      subtitle: 'A 38-line order confirmed with real dates before lunch, and paid on time',
      role: 'Order Management Lead', roleGroup: 'Sales and fulfillment',
      accent: accentFor.m1, cardImg: 'manufacturing-outcome1-card.jpg', faceImg: 'manufacturing-outcome1-face.jpg', filmLen: '1:09',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'sales', label: 'Sales' }, { key: 'supplychain', label: 'Supply chain' }],
      hgroup1: 'Order to cash with', hgroup2: 'promise dates',
      problem: 'Orders arrive as PDFs and are retyped. Dates are promised before anyone checks capacity or parts, so the plant expedites, customers chase, and credit issues appear only when the truck is loading.',
      kpiHeadline: '38 of 38 order lines entered by the agent', kpiSub: 'Also moves: minutes to a confirmed delivery date, same-morning split shipment, credit cleared before release',
      role2: 'Order Management Lead', company: 'Contoso Manufacturing',
      momentsHeadline: "Luis's morning, in five moments", momentsSub: 'From the PO landing to cash collected. Each moment shows what does the work.',
      moments: [
        { color: '#a16207', time: '7:10 AM', title: 'The order', body: 'The PO is already a sales order when Luis sits down: an order intake agent reads Fabrikam\u2019s 38-line PO, holding 2 price lines for review.', tag: 'Agents', icon: 'agents', photo: 'manufacturing-order-to-cash-promise-dates-moment1.jpg' },
        { color: '#8b5cf6', time: '7:30 AM', title: 'The promise', body: 'Cowork checks every line against the plan, not a spreadsheet: 16 of 24 units ship on time, 8 wait on a control board.', tag: 'Copilot', icon: 'copilot', photo: 'manufacturing-order-to-cash-promise-dates-moment2.jpg' },
        { color: '#a16207', time: '8:05 AM', title: 'The supplier', body: 'The Procurement Agent follows up with Northwind Electronics before anyone picks up the phone; the supplier confirms by 11:02 AM.', tag: 'Agents', icon: 'agents', photo: 'manufacturing-order-to-cash-promise-dates-moment3.jpg' },
        { color: '#8b5cf6', time: '11:20 AM', title: 'The customer', body: 'Cowork drafts the split-shipment confirmation \u2014 16 units March 6, 8 units March 13 \u2014 and Luis sends it after one read.', tag: 'Copilot', icon: 'copilot', photo: 'manufacturing-order-to-cash-promise-dates-moment4.jpg' },
        { color: '#3b82f6', time: '11:30 AM', title: 'The credit', body: 'Credit is cleared before release, not at the dock: Aisha sees the $86,000 exposure and releases the first shipment in a minute.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'manufacturing-order-to-cash-promise-dates-moment5.jpg' },
      ],
      today: ['POs retyped line by line', 'Dates promised from a spreadsheet', 'Part shortages found in the plant', 'Credit holds found at shipping'],
      after: ['Every PO becomes a sales order <span class="ev">right away</span>', 'Dates checked against the plan <b>for each line</b>', 'Supplier asked <b>the same morning</b>', '<b class="ev">Credit cleared</b> before release'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Plans the promise', steps: ['Reads available and capable to promise, by line', 'Finds the 8-unit constraint on control board CB-7', 'Drafts the split-shipment confirmation', 'Waits for approval'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Handle the volume', steps: ['Order intake agent turns the PO into a sales order', 'Holds 2 price-mismatched lines for review', 'Procurement Agent follows up with the supplier', 'Proposes the PO update for approval'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Supply\u00a0Chain\u00a0Management holds the sales order and plan', 'Purchase order updated with the supplier reply', 'Finance holds the credit limit and exposure', 'Invoice on shipment, cash on terms'], footer: 'Supply\u00a0Chain\u00a0Management and Finance.' },
      ],
      kpis: [
        { color: '#a16207', big: 'Minutes', label: 'To a confirmed delivery date', sub: 'Not days' },
        { color: '#8b5cf6', big: '38 of 38', label: 'Order lines entered by the agent', sub: 'From the PO email' },
        { color: '#3b82f6', big: 'Same morning', label: 'Split shipment agreed', sub: 'Customer told before lunch' },
        { color: '#0f172a', big: 'Before shipping', label: 'Credit cleared', sub: 'Not after' },
      ],
      askerLabel: 'Luis Ortega asks', askPrompt: 'Can we hit Fabrikam\u2019s March 6 date?',
      demoLinkIcon: 'supplychain', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Supply\u00a0Chain\u00a0Management, Contoso tenant. Starts at 7:30 AM, the promise.',
    }),
    outcome({
      slug: 'order-to-delivery-exceptions',
      title: 'Order-to-delivery exceptions',
      subtitle: 'Late orders rescued before the customer calls',
      role: 'Fulfillment Planner', roleGroup: 'Supply chain',
      accent: accentFor.m2, cardImg: 'manufacturing-outcome2-card.jpg', faceImg: 'manufacturing-outcome2-face.jpg', filmLen: '0:58',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'supplychain', label: 'Supply chain' }, { key: 'sales', label: 'Sales' }],
      hgroup1: 'Order-to-delivery', hgroup2: 'exceptions',
      problem: 'At-risk orders are found when the customer calls. Options are worked out in spreadsheets, and sales, the plant and logistics each run their own plan.',
      kpiHeadline: '11 of 14 at-risk orders rescued', kpiSub: 'Also moves: same-morning plan applied, one plan across every team, customer told before they ask',
      role2: 'Fulfillment Planner', company: 'Contoso Manufacturing',
      momentsHeadline: "Rachel's morning, in five moments", momentsSub: 'From the risk alert to the customer told. Each moment shows what does the work.',
      moments: [
        { color: '#a16207', time: 'Overnight', title: 'The detection', body: 'Cowork flags orders at risk, with the reason, before Rachel\u2019s shift starts.', tag: 'Copilot', icon: 'copilot', photo: 'manufacturing-order-to-delivery-exceptions-moment1.jpg' },
        { color: '#8b5cf6', time: 'Morning', title: 'The options', body: 'An agent with a Foundry model weighs every option on cost, margin and date, around the clock.', tag: 'Agents', icon: 'agents', photo: 'manufacturing-order-to-delivery-exceptions-moment2.jpg' },
        { color: '#a16207', time: 'Mid-morning', title: 'The decision', body: 'Rachel chooses one plan from the agent\u2019s options.', tag: 'Copilot', icon: 'copilot', photo: 'manufacturing-order-to-delivery-exceptions-moment3.jpg' },
        { color: '#3b82f6', time: 'Same morning', title: 'The alignment', body: 'Orders, production and transport update together in Supply\u00a0Chain\u00a0Management.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'manufacturing-order-to-delivery-exceptions-moment4.jpg' },
        { color: '#8b5cf6', time: 'Before noon', title: 'The customer', body: 'Cowork drafts the new-plan note to the customer, before they ask.', tag: 'Copilot', icon: 'copilot', photo: 'manufacturing-order-to-delivery-exceptions-moment5.jpg' },
      ],
      today: ['Late orders found when the customer calls', 'Options worked out in spreadsheets', 'Sales, plant and logistics on different plans', 'Root causes lost by Monday'],
      after: ['Risks found <b>days ahead</b>, with the reason', 'Options weighed <b>in seconds</b>', '<span class="ev">One plan</span> applied across every team', 'Customer told <b>before they ask</b>'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Directs the plan', steps: ['Surfaces orders at risk, with the reason', 'Presents the weighed options', 'Drafts the customer note', 'Waits for the planner\u2019s decision'], footer: 'One decision, not three meetings.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Weigh the options', steps: ['Built in Copilot\u00a0Studio with a Foundry model', 'Weighs cost, margin and date', 'Runs around the clock', 'Hands the choice to Rachel'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the plan aligned', steps: ['Supply\u00a0Chain\u00a0Management holds orders, production, transport', 'Sales holds the account', 'Plan applied across every team', 'Customer update logged'], footer: 'Supply\u00a0Chain\u00a0Management and Sales.' },
      ],
      kpis: [
        { color: '#a16207', big: '11 of 14', label: 'At-risk orders rescued', sub: 'Found days ahead' },
        { color: '#8b5cf6', big: 'Same morning', label: 'Plan applied', sub: 'Not end of week' },
        { color: '#3b82f6', big: '1 plan', label: 'Across sales, plant, logistics', sub: 'One source of truth' },
        { color: '#0f172a', big: 'Before', label: 'The customer calls', sub: 'Proactive, not reactive' },
      ],
      askerLabel: 'Rachel Kim asks', askPrompt: 'Which orders are at risk this week, and what are our options?',
      demoLinkIcon: 'sales', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Sales and Supply\u00a0Chain\u00a0Management, Contoso tenant. Starts at the plan.',
    }),
    outcome({
      slug: 'predictive-maintenance',
      title: 'Predictive maintenance',
      subtitle: 'Six failures predicted, six prevented',
      role: 'Maintenance Supervisor', roleGroup: 'Plant operations',
      accent: accentFor.m3, cardImg: 'manufacturing-outcome3-card.jpg', faceImg: 'manufacturing-outcome3-face.jpg', filmLen: '0:51',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'agents', label: 'Agents' }, { key: 'service', label: 'Customer Service' }],
      hgroup1: 'Predictive maintenance:', hgroup2: 'the breakdown that never happened',
      problem: 'Failures are found when the machine stops. Sensor alerts go unread, and parts and people are found at the last minute, with overtime to catch up.',
      kpiHeadline: '6 of 6 predicted failures prevented', kpiSub: 'Also moves: days of warning not minutes, 5 of 6 fixes in planned changeovers, zero late orders caused',
      role2: 'Maintenance Supervisor', company: 'Contoso Manufacturing',
      momentsHeadline: "Marcus's day, in five moments", momentsSub: 'From the vibration signal to the review. Each moment shows what does the work.',
      moments: [
        { color: '#7c3aed', time: 'Overnight', title: 'The signal', body: 'Vibration on two pumps starts to drift overnight.', tag: 'Agents', icon: 'agents', photo: 'manufacturing-predictive-maintenance-moment1.jpg' },
        { color: '#c026d3', time: 'Morning', title: 'The plan', body: 'Marcus asks Cowork which machines will fail and when to fix them.', tag: 'Copilot', icon: 'copilot', photo: 'manufacturing-predictive-maintenance-moment2.jpg' },
        { color: '#7c3aed', time: 'Mid-day', title: 'The booking', body: 'The agent books work orders around the production plan.', tag: 'Agents', icon: 'agents', photo: 'manufacturing-predictive-maintenance-moment3.jpg' },
        { color: '#3b82f6', time: 'Changeover', title: 'The fix', body: 'Technicians arrive with the right parts in Field\u00a0Service.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'manufacturing-predictive-maintenance-moment4.jpg' },
        { color: '#c026d3', time: 'End of day', title: 'The review', body: 'Six of six failures prevented, zero late orders.', tag: 'Copilot', icon: 'copilot', photo: 'manufacturing-predictive-maintenance-moment5.jpg' },
      ],
      today: ['Failures found when the machine stops', 'Sensor alerts go unread', 'Parts and people found at the last minute', 'Overtime to catch up'],
      after: ['Risk found <b>days ahead</b>', 'Every alert becomes a request', 'Work planned in the changeover, <b>part reserved</b>', '<span class="ev">Line keeps running</span>'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Plans the repair', steps: ['Reads the sensor risk', 'Proposes the best window, part and technician', 'Drafts the plan for approval', 'Reviews downtime avoided'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Watches every machine', steps: ['Maintenance agent with a Foundry model', 'Watches sensors around the clock', 'Raises the maintenance request', 'Books the work order'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Supply\u00a0Chain\u00a0Management holds the asset history', 'Maintenance requests and work orders', 'Spare parts reserved', 'Production schedule updated'], footer: 'Supply\u00a0Chain\u00a0Management and Field\u00a0Service.' },
      ],
      kpis: [
        { color: '#7c3aed', big: '6 of 6', label: 'Predicted failures prevented', sub: 'Zero surprises' },
        { color: '#8b5cf6', big: '0', label: 'Late orders caused', sub: 'Production kept moving' },
        { color: '#3b82f6', big: 'Days', label: 'Of warning, not minutes', sub: 'Planned, not reactive' },
        { color: '#0f172a', big: '5 of 6', label: 'Fixes in planned changeovers', sub: 'No unplanned downtime' },
      ],
      askerLabel: 'Marcus Bell asks', askPrompt: 'Which machines are likely to fail this week, and can we fix them without missing an order?',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Field\u00a0Service, Contoso tenant. Starts at 9:40 AM, the maintenance window.',
    }),
    outcome({
      slug: 'quality-to-supplier-corrective-action',
      title: 'Quality to supplier corrective action',
      subtitle: 'One cause, contained the same morning',
      role: 'Quality Manager', roleGroup: 'Quality and compliance',
      accent: accentFor.m4, cardImg: 'manufacturing-outcome4-card.jpg', faceImg: 'manufacturing-outcome4-face.jpg', filmLen: '1:03',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'service', label: 'Customer Service' }, { key: 'finance', label: 'Finance' }],
      hgroup1: 'Quality to supplier', hgroup2: 'corrective action',
      problem: 'Line data and customer complaints are reviewed separately. Lot tracing is done by spreadsheet and phone, and customers find out when units fail.',
      kpiHeadline: '212 units traced in minutes, not days', kpiSub: 'Also moves: same-morning cause linked, 9 customers told before they called, cost recovered from the supplier',
      role2: 'Quality Manager', company: 'Contoso Manufacturing',
      momentsHeadline: "Priya's morning, in five moments", momentsSub: 'From the first complaint to the supplier scorecard. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: 'Early morning', title: 'The detection', body: 'Cowork and an agent link line failures and customer complaints to one supplier lot.', tag: 'Copilot', icon: 'copilot', photo: 'manufacturing-quality-to-supplier-corrective-action-moment1.jpg' },
        { color: '#06b6d4', time: 'Mid-morning', title: 'The investigation', body: 'Cases, lots and supplier history come together in one view for Priya.', tag: 'Copilot', icon: 'copilot', photo: 'manufacturing-quality-to-supplier-corrective-action-moment2.jpg' },
        { color: '#0e7490', time: 'Mid-morning', title: 'The containment', body: 'Supply\u00a0Chain\u00a0Management raises the nonconformance, traces and blocks the lot.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'manufacturing-quality-to-supplier-corrective-action-moment3.jpg' },
        { color: '#3b82f6', time: 'Before noon', title: 'The customers', body: 'Customer\u00a0Service opens proactive cases with replacement kits for 9 customers.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'manufacturing-quality-to-supplier-corrective-action-moment4.jpg' },
        { color: '#0e7490', time: 'Afternoon', title: 'The supplier action', body: 'Cowork and Finance send the corrective action request and recover the cost.', tag: 'Copilot', icon: 'copilot', photo: 'manufacturing-quality-to-supplier-corrective-action-moment5.jpg' },
      ],
      today: ['Line data and complaints reviewed separately', 'Lot tracing by spreadsheet and phone', 'Customers find out when units fail', 'Supplier actions chased by email'],
      after: ['Line failures and complaints linked <b>within hours</b>', 'Lot traced across plants <b>in minutes</b>', 'Customers <span class="ev">told before they call</span>', 'Supplier request sent with evidence'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Investigates and decides', steps: ['Links line data and complaints to one cause', 'Presents the containment plan', 'Drafts customer messages', 'Sends the supplier corrective action request'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Find the pattern', steps: ['Case pattern agent built in Copilot\u00a0Studio', 'Links similar complaints', 'Foundry model watches line data', 'Surfaces the one cause'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Supply\u00a0Chain\u00a0Management holds lots and quality orders', 'Customer\u00a0Service holds the complaints', 'Finance holds the supplier credit note', 'Blocked stock tracked'], footer: 'Supply\u00a0Chain\u00a0Management, Customer\u00a0Service, Finance.' },
      ],
      kpis: [
        { color: '#0e7490', big: 'Same morning', label: 'Line data and 3 complaints linked', sub: 'To 1 cause' },
        { color: '#06b6d4', big: '212 units', label: 'Traced in minutes', sub: 'Not days' },
        { color: '#3b82f6', big: '9 customers', label: 'Told before they called', sub: 'Proactive outreach' },
        { color: '#0f172a', big: '$18,400', label: 'Cost recovered from the supplier', sub: 'Corrective action request' },
      ],
      askerLabel: 'Priya Raman asks', askPrompt: 'Trace every unit from the lot behind these complaints and open a corrective action with the supplier.',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Customer\u00a0Service and Supply\u00a0Chain\u00a0Management, Contoso tenant. Starts at 2:40 PM, quality.',
    }),
    outcome({
      slug: 'installed-equipment-service',
      title: 'Installed equipment service',
      subtitle: 'Fixed before the line stops',
      role: 'Service Operations Manager', roleGroup: 'Field service',
      accent: accentFor.m5, cardImg: 'manufacturing-outcome5-card.jpg', faceImg: 'manufacturing-outcome5-face.jpg', filmLen: '1:00',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'service', label: 'Customer Service' }, { key: 'sales', label: 'Sales' }],
      hgroup1: 'Installed equipment', hgroup2: 'service',
      problem: 'Service starts with the customer\u2019s call. Technicians arrive without the part, schedules are rebuilt by hand, and renewals are found after they lapse.',
      kpiHeadline: 'First-visit fix, with the right part on the truck', kpiSub: 'Also moves: fixed before the customer line stopped, minutes from alert to a scheduled job, renewal opportunity the same week',
      role2: 'Service Operations Manager', company: 'Contoso Manufacturing',
      momentsHeadline: "Morgan's day, in five moments", momentsSub: 'From the machine alert to the renewal. Each moment shows what does the work.',
      moments: [
        { color: '#7c3aed', time: 'Morning', title: 'The signal', body: 'A connected machine alert becomes a work order through Field\u00a0Service.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'manufacturing-installed-equipment-service-moment1.jpg' },
        { color: '#c026d3', time: 'Mid-morning', title: 'The plan', body: 'Morgan asks Cowork for risk, coverage and the right part.', tag: 'Copilot', icon: 'copilot', photo: 'manufacturing-installed-equipment-service-moment2.jpg' },
        { color: '#7c3aed', time: 'Mid-day', title: 'The schedule', body: 'The Scheduling Operations Agent proposes the right technician, part and time.', tag: 'Agents', icon: 'agents', photo: 'manufacturing-installed-equipment-service-moment3.jpg' },
        { color: '#3b82f6', time: 'Afternoon', title: 'The fix', body: 'The technician completes a guided repair on the mobile app, first visit.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'manufacturing-installed-equipment-service-moment4.jpg' },
        { color: '#c026d3', time: 'Same week', title: 'The renewal', body: 'Cowork connects the service save to a renewal opportunity in Sales.', tag: 'Copilot', icon: 'copilot', photo: 'manufacturing-installed-equipment-service-moment5.jpg' },
      ],
      today: ['Service starts with the customer call', 'Technicians arrive without the part', 'Schedules rebuilt by hand', 'Renewals found after they lapse'],
      after: ['Service starts with <b>the machine signal</b>', 'Part on the truck <b>before the visit</b>', 'Schedule proposed, <span class="ev">manager approves</span>', 'Renewal with the service story attached'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Directs the work', steps: ['Reads the risk and coverage', 'Proposes the service window', 'Checks the bill and the agreement', 'Flags the renewal opportunity'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Schedule it', steps: ['Connected Field\u00a0Service turns the signal into a work order', 'Scheduling Operations Agent proposes technician and part', 'Dispatcher approves', 'Part reserved on the truck'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Field\u00a0Service holds the asset and agreement', 'Work order and schedule', 'Finance holds the invoice', 'Sales holds the renewal'], footer: 'Field\u00a0Service, Finance and Sales.' },
      ],
      kpis: [
        { color: '#7c3aed', big: 'First visit', label: 'Fixed, right part on the truck', sub: 'No repeat trip' },
        { color: '#8b5cf6', big: 'Before', label: 'The customer line stopped', sub: 'Proactive service' },
        { color: '#3b82f6', big: 'Minutes', label: 'From alert to scheduled job', sub: 'Not days' },
        { color: '#0f172a', big: 'Same week', label: 'Renewal opportunity in Sales', sub: 'Connected to the save' },
      ],
      askerLabel: 'Morgan Reed asks', askPrompt: 'What is the risk on this customer\u2019s installed base, and do we have the part on hand?',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Field\u00a0Service, Contoso tenant. Starts at 2:10 PM, the agent.',
    }),
  ],
  successStories:   {
    "hero": {
      "kicker": "FROM THE FIELD · LIFETIME PRODUCTS · CONSUMER PRODUCTS",
      "fig": "50–80 to zero",
      "headline": "daily manual order touches",
      "body": "Dynamics 365 Finance and Supply Chain Management with Copilot Studio agents, Microsoft 365 Copilot and Power Automate now close retail orders overnight, and 45 employees have moved into new roles.",
      "products": [
        "Dynamics 365 Finance",
        "Dynamics 365 Supply Chain Management",
        "Copilot Studio"
      ],
      "href": "https://www.microsoft.com/en/customers/story/27087-lifetime-products-microsoft-copilot-studio",
      "photoOut": "manufacturing-ss-hero-photo.webp",
      "logoOut": "manufacturing-ss-hero-logo.png"
    },
    "cards": [
      {
        "kicker": "PAMARCO · MANUFACTURING",
        "fig": "up to 40%",
        "headline": "of financial close tasks automated by agents",
        "body": "Copilot Studio agents connected to Dynamics 365 through the Dynamics 365 ERP MCP Server automate month-end close, invoice coding and recurring reporting for a lean finance team.",
        "href": "https://www.microsoft.com/en/customers/story/27289-pamarco-technologies-dynamics-365-finance",
        "photoOut": "manufacturing-ss-card1-photo.webp",
        "logoOut": "manufacturing-ss-card1-logo.png"
      },
      {
        "kicker": "SIEMENS SMART INFRASTRUCTURE · GLOBAL",
        "fig": "25%",
        "headline": "less project slip, with reviews 20% faster",
        "body": "Project management, procurement, engineering, quality and finance run on Dynamics 365 Project Operations for more than 10,000 users across thousands of projects.",
        "href": "https://www.microsoft.com/en/customers/story/27349-siemens-smart-infrastructure-dynamics-365-project-operations",
        "photoOut": "manufacturing-ss-card2-photo.webp",
        "logoOut": "manufacturing-ss-card2-logo.png"
      }
    ]
  },
};
