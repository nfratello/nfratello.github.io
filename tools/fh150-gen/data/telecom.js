/* tools/fh150-gen/data/telecom.js — FH150, Telecom & Media.
 * Hero: Rev8 deck, word for word (persona Rhea Banerjee, order fallout
 * to activation -- the lead outcome).
 * Outcomes table / outcome pages / Success stories / Why Microsoft / Demo:
 * condensed from the LIVE Telecom page content (index.html +
 * Outcomes/index.html), never invented. The live page has 5 outcomes,
 * matching the prompt's own count for this industry.
 */
'use strict';
const accentFor = { t1: '#0369a1', t2: '#0369a1', t3: '#7c3aed', t4: '#0e7490', t5: '#7c3aed' };

function outcome(cfg) { return cfg; }

module.exports = {
  folderName: 'Telecom',
  displayName: 'Telecom\u00a0&amp;\u00a0Media',
  liveFolder: 'Telecom',
  accent: '#0369a1',
  heroPhoto: 'telecom-hero.png', // Handoff\To Scout\FH150_Hero_Telecom_v3.png per FH150 item 9 (v3 supersedes v1/v2)
  heroPhotoPos: '55% 25%',
  headline: '47 stuck orders found overnight, all activated by morning',
  heroBody: 'Copilot sorts the overnight fallout, an agent fixes the stuck orders, and Dynamics\u00a0365 keeps the record.',
  personaRole: 'Order Operations Manager',
  personaCompany: 'Contoso Telecom',
  visionPoster: 'telecom-vision-poster.jpg',
  visionPosterPos: '55% 30%',
  visionLen: '1:39',
  demoEyebrow: 'A network day',
  demoHeadline: 'Walk a day at Contoso Telecom with Rhea Banerjee',
  demoBody: 'One operations manager, one network day, nine moments from the 6:50 AM brief to the morning view.',
  demoPoster: 'telecom-demo-poster.jpg',
  demoMoments: [
    { id: 'teams', time: '6:50 AM', label: 'Brief' },
    { id: 'command', time: '7:05 AM', label: 'Command' },
    { id: 'plan', time: '7:15 AM', label: 'Plan' },
    { id: 'outage', time: '12:40 PM', label: 'Outage' },
    { id: 'subscriber', time: '6:10 PM', label: 'Subscriber' },
    { id: 'agent', time: '6:15 PM', label: 'Agent' },
    { id: 'exceptions', time: '8:45 PM', label: 'Exceptions' },
    { id: 'govern', time: '9:30 PM', label: 'Govern' },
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
  var HOME = 'https://nfratello.github.io/Intelligent_Business_Process_Hub/Demo/Telecom/';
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
  successStoryImg: 'telecom-success-stories.webp', // placeholder: real photo (Telekom Srbija story), same pre-composite gap as Manufacturing/HighTech -- Needs Nick
  whyMicrosoftNoun: 'telecom and media',
  whyMicrosoftHeadline: 'Copilot is the UI for AI. Here is how it runs a network.',
  whyMicrosoftBody: 'People first, agents on the busywork, one secure platform underneath. Three moves leading telecom and media companies are making.',
  vizPeople: ['Order operations', 'Customer care', 'Account executive', 'Retention'],
  vizCopilotBody: 'One place to ask, plan and approve. Cowork carries out the multi-step work.',
  vizAgents: ['Fallout agent', 'Outage agent', 'Payment agent'],
  vizDyn365: [
    { icon: null, label: 'Field\u00a0Service' },
    { icon: null, label: 'Customer\u00a0Service' },
    { icon: null, label: 'Sales' },
    { icon: null, label: 'Customer Insights' },
  ],
  vizFooter: 'Connects to the systems the operator already runs.',
  mvCards: [
    { color: '#0e7490', color2: '#67e8f9', title: 'Copilot for every rep and manager', body: 'Faster answers for order operations, care and retention teams.', link: 'See Microsoft\u00a0365 Copilot' },
    { color: '#6d28d9', color2: '#c4b5fd', title: 'Agents across order-to-activate and care', body: 'Self-service and quality agents on top of the OSS/BSS and care stack you already run.', link: 'See Copilot\u00a0Studio and Agent\u00a0365' },
    { color: '#002050', color2: '#93c5fd', title: 'Subscriber data you can trust', body: 'Know which agents can reach billing and account data, and control it.', link: 'See Dynamics\u00a0365 and Microsoft Security' },
  ],
  runsOnFooter: 'Runs on: Cowork in Copilot plans the work. Agents are built in Copilot\u00a0Studio. Field\u00a0Service, Customer\u00a0Service, Sales and Customer Insights are Dynamics\u00a0365 apps.',

  outcomes: [
    outcome({
      slug: 'order-fallout-to-activation',
      title: 'Order fallout to activation',
      subtitle: 'Orders that fall out between systems are found overnight, fixed in a batch, and installs stay on schedule',
      role: 'Order Operations Manager', roleGroup: 'Network operations',
      accent: accentFor.t1, cardImg: 'telecom-outcome1-card.jpg', faceImg: 'telecom-outcome1-face.jpg', filmLen: '0:52',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'service', label: 'Field service' }, { key: 'sales', label: 'Customer service' }],
      hgroup1: 'Order fallout to', hgroup2: 'activation',
      problem: 'Orders fall out between systems, and nobody knows until the customer calls. The team fixes them one at a time, installs slip, and customers call to ask what happened.',
      kpiHeadline: '31 of 47 orders fixed by the agent overnight', kpiSub: 'Also moves: 1 decision for 16 orders, 16 of 16 installs kept, 0 customers who had to call',
      role2: 'Order Operations Manager', company: 'Contoso Telecom',
      momentsHeadline: "Rhea's night, in five moments", momentsSub: 'From the overnight fallout to the Friday review. Each moment shows what does the work.',
      moments: [
        { color: '#0369a1', time: '7:00 AM', title: 'The fallout', body: '47 fiber orders fell out overnight; the order fallout agent already fixed 31 of them and grouped the rest by cause.', tag: 'Agents', icon: 'agents', photo: 'telecom-order-fallout-to-activation-moment1.jpg' },
        { color: '#6d28d9', time: '7:10 AM', title: 'The cause', body: 'One cause explains all 16 remaining orders: a service address that does not match network inventory.', tag: 'Copilot', icon: 'copilot', photo: 'telecom-order-fallout-to-activation-moment2.jpg' },
        { color: '#0369a1', time: '7:15 AM', title: 'The decision', body: 'Rhea approves one batch fix instead of 16 separate ones; the agent corrects and resubmits every order.', tag: 'Copilot', icon: 'copilot', photo: 'telecom-order-fallout-to-activation-moment3.jpg' },
        { color: '#3b82f6', time: '10:30 AM', title: 'The install', body: 'Every install keeps its slot: crews arrive with the corrected address already on the work order.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'telecom-order-fallout-to-activation-moment4.jpg' },
        { color: '#0369a1', time: 'Friday', title: 'The review', body: 'Weekly fallout is down, and the address rule is fixed upstream so it does not come back.', tag: 'Copilot', icon: 'copilot', photo: 'telecom-order-fallout-to-activation-moment5.jpg' },
      ],
      today: ['Stuck orders found days later', 'Fixed one at a time across screens', 'Installs missed', 'Customers calling to chase'],
      after: ['Fallout found <b>overnight</b>', 'Fixed in <span class="ev">one batch</span>', 'Installs kept <b>on schedule</b>', 'Customers told before they ask'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Decides the batch', steps: ['Shows the overnight fallout and the root cause', 'Reviews the batch fix before it is approved', 'Combines the weekly review across systems', 'Flags the upstream fix'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Finds and fixes', steps: ['Order fallout agent checks orders against network inventory overnight', 'Groups the 16 exceptions by cause', 'Corrects and resubmits the batch once approved', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Field\u00a0Service holds the install work orders and crews', 'Customer\u00a0Service holds every customer conversation', 'Ordering system holds the resubmitted orders', 'Network inventory holds the service address'], footer: 'Field\u00a0Service and Customer\u00a0Service.' },
      ],
      kpis: [
        { color: '#0369a1', big: '31 of 47', label: 'Fixed by the agent overnight', sub: 'Not days later' },
        { color: '#8b5cf6', big: '1 decision', label: 'Clears all 16 remaining orders', sub: 'Not 16 separate fixes' },
        { color: '#3b82f6', big: '16 of 16', label: 'Installs kept on schedule', sub: 'Crews have the right address' },
        { color: '#0f172a', big: '0', label: 'Customers who had to call', sub: 'Told before they ask' },
      ],
      askerLabel: 'Rhea Banerjee asks', askPrompt: 'What happened with order fallout overnight?',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Field\u00a0Service and Customer\u00a0Service, Contoso tenant. Starts at 7:00 AM, the fallout.',
    }),
    outcome({
      slug: 'bill-shock-to-resolution',
      title: 'Bill shock to resolution',
      subtitle: 'A surprise charge is explained in plain words and credited in the same reply',
      role: 'Customer Care Specialist', roleGroup: 'Customer care',
      accent: accentFor.t2, cardImg: 'telecom-outcome2-card.jpg', faceImg: 'telecom-outcome2-face.jpg', filmLen: '0:51',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'sales', label: 'Customer service' }, { key: 'service', label: 'Contact center' }],
      hgroup1: 'Bill shock to', hgroup2: 'resolution',
      problem: 'A bill goes up, and nobody can say why. Care traces the charge across billing screens, asks a supervisor about the credit, and calls the customer back days later. Many become complaints.',
      kpiHeadline: '1 contact to resolve', kpiSub: 'Also moves: 11 minutes average time to answer, $42 credited the same morning, 312 cases traced to one rule',
      role2: 'Customer Care Specialist', company: 'Contoso Telecom',
      momentsHeadline: "Tobias's morning, in five moments", momentsSub: 'From the billing question to the fix at the source. Each moment shows what does the work.',
      moments: [
        { color: '#0369a1', time: '9:05 AM', title: 'The question', body: "Claire's bill is $42 higher than last month; her email becomes a case linked to her account.", tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'telecom-bill-shock-to-resolution-moment1.jpg' },
        { color: '#6d28d9', time: '9:12 AM', title: 'The explanation', body: 'The bill explainer agent traces the charge in seconds: a roaming pass billed twice.', tag: 'Agents', icon: 'agents', photo: 'telecom-bill-shock-to-resolution-moment2.jpg' },
        { color: '#0369a1', time: '9:15 AM', title: 'The reply', body: 'Cowork drafts a plain reply with the $42 credit; the credit is above Tobias\u2019s limit, so it routes for approval.', tag: 'Copilot', icon: 'copilot', photo: 'telecom-bill-shock-to-resolution-moment3.jpg' },
        { color: '#3b82f6', time: '9:20 AM', title: 'The approval', body: 'The supervisor approves in one click with the evidence attached; the reply is sent and the credit posts.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'telecom-bill-shock-to-resolution-moment4.jpg' },
        { color: '#0369a1', time: 'Friday', title: 'The pattern', body: 'Duplicate travel passes are the top cause of 312 cases this week, so billing fixes the rule.', tag: 'Copilot', icon: 'copilot', photo: 'telecom-bill-shock-to-resolution-moment5.jpg' },
      ],
      today: ['Days to answer one billing question', 'Charges traced across three billing screens', 'Credits wait for a supervisor call-back', 'Complaints from bill shock'],
      after: ['Answered <b>in minutes</b>', 'Charge explained <span class="ev">in plain words</span>', 'Credit approved <b>in one click</b>', 'Cause fixed at the source'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Drafts and reviews', steps: ['Asks why the bill went up', 'Drafts the plain-words reply and credit', 'Reviews billing contacts for the week', 'Routes the fix to the billing team'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Traces the charge', steps: ['Bill explainer agent traces each charge through billing', 'Finds the duplicate travel pass', 'Posts the approved credit', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Customer\u00a0Service holds the case and history', 'Contact\u00a0Center handles the chat and call', 'Supervisor approval recorded on the case', 'Credit posted to the billing account'], footer: 'Customer\u00a0Service and Contact\u00a0Center.' },
      ],
      kpis: [
        { color: '#0369a1', big: '1 contact', label: 'To resolve', sub: 'No call-back' },
        { color: '#8b5cf6', big: '11 minutes', label: 'Average time to answer', sub: 'Not days' },
        { color: '#3b82f6', big: '$42', label: 'Credited the same morning', sub: 'One click to approve' },
        { color: '#0f172a', big: '312 cases', label: 'Traced to one billing rule', sub: 'Fixed at the source' },
      ],
      askerLabel: 'Tobias Lund asks', askPrompt: 'Why did this bill go up $42?',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Customer\u00a0Service and Contact\u00a0Center, Contoso tenant. Starts at 9:05 AM, the question.',
    }),
    outcome({
      slug: 'outage-to-proactive-credit',
      title: 'Outage to proactive credit',
      subtitle: 'A fiber cut is mapped to every affected customer, crews are sent, and credits go out before the phones ring',
      role: 'Care Director', roleGroup: 'Customer care',
      accent: accentFor.t3, cardImg: 'telecom-outcome3-card.jpg', faceImg: 'telecom-outcome3-face.jpg', filmLen: '0:49',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'service', label: 'Field service' }, { key: 'sales', label: 'Customer service' }],
      hgroup1: 'Outage to proactive', hgroup2: 'credit',
      problem: 'When service goes down, customers find out first. The network team sees alarms, care sees angry calls, and nobody can say who is affected. Credits are applied weeks later, if at all.',
      kpiHeadline: '3,412 customers told before they called', kpiSub: 'Also moves: 23 minutes to notify, $38,900 credited the same day, about 90% fewer outage calls',
      role2: 'Care Director', company: 'Contoso Telecom',
      momentsHeadline: "Simone's day, in five moments", momentsSub: 'From the fiber cut to the weekly review. Each moment shows what does the work.',
      moments: [
        { color: '#7c3aed', time: '6:12 AM', title: 'The cut', body: 'A fiber cut takes 3,412 customers offline; the outage credit agent maps the alarm to every account behind it.', tag: 'Agents', icon: 'agents', photo: 'telecom-outage-to-proactive-credit-moment1.jpg' },
        { color: '#c026d3', time: '6:20 AM', title: 'The crew', body: 'The nearest splicing crew is dispatched with the right parts, targeting repair by 10:30 AM.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'telecom-outage-to-proactive-credit-moment2.jpg' },
        { color: '#7c3aed', time: '6:35 AM', title: 'The message', body: 'Cowork drafts a plain message with the repair estimate; it reaches all 3,412 customers by text and email.', tag: 'Copilot', icon: 'copilot', photo: 'telecom-outage-to-proactive-credit-moment3.jpg' },
        { color: '#3b82f6', time: '11:05 AM', title: 'The credit', body: 'The agent calculates $38,900 in credits by policy for every affected account, approved in one step.', tag: 'Agents', icon: 'agents', photo: 'telecom-outage-to-proactive-credit-moment4.jpg' },
        { color: '#c026d3', time: 'Next week', title: 'The review', body: 'Calls were avoided about 90% of the time, credits landed the same day, and churn in the area stayed flat.', tag: 'Copilot', icon: 'copilot', photo: 'telecom-outage-to-proactive-credit-moment5.jpg' },
      ],
      today: ['Hours to know who is affected', 'Thousands of calls in an outage', 'Weeks before credits are applied', 'Churn after repeat outages'],
      after: ['Customers told <b>in minutes</b>', 'Every account <span class="ev">mapped</span> to the outage', 'Credits <b>the same day</b>', 'Calls down by about 90%'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Decides and reviews', steps: ['Shows who is affected and the repair estimate', 'Drafts and approves the customer message', 'Approves credits calculated by policy', 'Reviews calls avoided and churn'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Maps and calculates', steps: ['Outage credit agent maps alarms to customer accounts', 'Calculates credits by policy for every account', 'Flags business accounts for a direct call', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Runs the crew and care', steps: ['Field\u00a0Service holds the work order, crew and parts', 'Customer\u00a0Service sends the message and logs it', 'Billing system posts the approved credit', 'Every account stays up to date'], footer: 'Field\u00a0Service and Customer\u00a0Service.' },
      ],
      kpis: [
        { color: '#7c3aed', big: '3,412', label: 'Customers told before they called', sub: 'Text and email' },
        { color: '#8b5cf6', big: '23 minutes', label: 'To notify', sub: 'Not hours' },
        { color: '#3b82f6', big: '$38,900', label: 'Credited the same day', sub: 'By policy, not a call' },
        { color: '#0f172a', big: '~90%', label: 'Fewer outage calls', sub: 'Customers told first' },
      ],
      askerLabel: 'Theo Marsh asks', askPrompt: 'Who is affected by the cut on the east ring?',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Field\u00a0Service and Customer\u00a0Service, Contoso tenant. Starts at 6:12 AM, the cut.',
    }),
    outcome({
      slug: 'business-quote-to-order',
      title: 'Business quote to order',
      subtitle: 'A multi-site quote is built from the catalog, checked for every site, and approved in minutes',
      role: 'Enterprise Account Executive', roleGroup: 'Business sales',
      accent: accentFor.t4, cardImg: 'telecom-outcome4-card.jpg', faceImg: 'telecom-outcome4-face.jpg', filmLen: '0:49',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'sales', label: 'Sales' }, { key: 'service', label: 'Field service' }],
      hgroup1: 'Business quote', hgroup2: 'to order',
      problem: 'A customer asks to add 40 sites. The seller rebuilds the quote in a spreadsheet, checks each address by email, and waits days for a discount approval. Some signed orders fail later because a site cannot be served.',
      kpiHeadline: '1 day to a 40-site quote', kpiSub: 'Also moves: 40 of 40 sites checked before quoting, 20 minutes to deal desk approval, 0 orders failed after signing',
      role2: 'Enterprise Account Executive', company: 'Contoso Telecom',
      momentsHeadline: "Hannah's week, in five moments", momentsSub: 'From the 40-site request to the signed order. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: 'Mon 10:00 AM', title: 'The request', body: 'Fabrikam Logistics wants 40 more sites and a quote by Wednesday; Hannah opens the opportunity in Cowork.', tag: 'Copilot', icon: 'copilot', photo: 'telecom-business-quote-to-order-moment1.jpg' },
        { color: '#60a5fa', time: 'Mon 10:20 AM', title: 'The check', body: 'The serviceability agent checks every address against the network: 37 sites are ready, 3 need a survey.', tag: 'Agents', icon: 'agents', photo: 'telecom-business-quote-to-order-moment2.jpg' },
        { color: '#0e7490', time: 'Mon 11:00 AM', title: 'The quote', body: 'Cowork builds the quote from the product catalog and flags an 18% discount that needs deal desk approval.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'telecom-business-quote-to-order-moment3.jpg' },
        { color: '#3b82f6', time: 'Mon 11:20 AM', title: 'The approval', body: 'The deal desk sees the margin, term and serviceability result together, and approves from Cowork in minutes.', tag: 'Copilot', icon: 'copilot', photo: 'telecom-business-quote-to-order-moment4.jpg' },
        { color: '#60a5fa', time: 'Wednesday', title: 'The order', body: 'Signed Wednesday: the order moves to ordering, and the three site surveys are already booked in Field\u00a0Service.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'telecom-business-quote-to-order-moment5.jpg' },
      ],
      today: ['A week to build a multi-site quote', 'Serviceability checked by email, site by site', 'Days for a discount approval', 'Orders that fail after signing'],
      after: ['Quoted <b>in a day</b>', 'Every site <span class="ev">checked first</span>', 'Approved <b>in minutes</b>', 'Orders that can be delivered'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Builds and decides', steps: ['Opens the opportunity and builds the quote', 'Shows the margin and serviceability risk', 'Routes the discount for deal desk approval', 'Confirms the signed order and surveys'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Checks every site', steps: ['Serviceability agent checks every address against the network', 'Flags sites needing a survey before they are promised', 'Writes the result to each quote line', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Sales holds the account, quote and approval', 'Field\u00a0Service books the site surveys', 'Order sent to the operator\u2019s ordering system', 'Discount and margin recorded on the quote'], footer: 'Sales and Field\u00a0Service.' },
      ],
      kpis: [
        { color: '#0e7490', big: '1 day', label: 'To a 40-site quote', sub: 'Not a week' },
        { color: '#06b6d4', big: '40 of 40', label: 'Sites checked before quoting', sub: 'Not after signing' },
        { color: '#3b82f6', big: '20 minutes', label: 'To deal desk approval', sub: 'Not days' },
        { color: '#0f172a', big: '0', label: 'Orders failed after signing', sub: 'Every site deliverable' },
      ],
      askerLabel: 'Hannah Kowalski asks', askPrompt: 'Build the Fabrikam 40-site quote.',
      demoLinkIcon: 'sales', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Sales and Field\u00a0Service, Contoso tenant. Starts at 11:00 AM, the quote.',
    }),
    outcome({
      slug: 'failed-payment-to-kept-subscriber',
      title: 'Failed payment to kept subscriber',
      subtitle: 'Failed payments are retried smartly, subscribers are reminded kindly, and the right ones get a save offer',
      role: 'Subscriber Retention Lead', roleGroup: 'Contoso Media',
      accent: accentFor.t5, cardImg: 'telecom-outcome5-card.jpg', faceImg: 'telecom-outcome5-face.jpg', filmLen: '0:53',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'sales', label: 'Customer Insights' }, { key: 'service', label: 'Customer service' }],
      hgroup1: 'Failed payment to', hgroup2: 'kept subscriber',
      problem: 'A streaming service sees thousands of failed payments each month. Retries run on a fixed schedule, every subscriber gets the same email, and access stops. Many never come back, even though they never chose to leave.',
      kpiHeadline: '71% of failed payments recovered', kpiSub: 'Also moves: $96,000 revenue kept this month, 330 save offers only where needed, 38% fewer subscribers lost to card failures',
      role2: 'Subscriber Retention Lead', company: 'Contoso Media',
      momentsHeadline: "Zoe's day, in five moments", momentsSub: 'From the failed-payment list to the month-end review. Each moment shows what does the work.',
      moments: [
        { color: '#7c3aed', time: '8:00 AM', title: 'The list', body: '2,180 payments failed this week; the payment recovery agent has already grouped them by reason and risk.', tag: 'Agents', icon: 'agents', photo: 'telecom-failed-payment-to-kept-subscriber-moment1.jpg' },
        { color: '#a78bfa', time: '8:15 AM', title: 'The plan', body: 'Cowork proposes smarter retry times, a card-update reminder, and a save offer only for the 330 most likely to leave.', tag: 'Copilot', icon: 'copilot', photo: 'telecom-failed-payment-to-kept-subscriber-moment2.jpg' },
        { color: '#7c3aed', time: '8:30 AM', title: 'The reminder', body: 'A friendly reminder goes out with a one-tap link to update an expired card; access stays on through a grace period.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'telecom-failed-payment-to-kept-subscriber-moment3.jpg' },
        { color: '#3b82f6', time: '8:45 PM', title: 'The chat', body: 'A subscriber asks about the save offer in chat; a service agent answers and hands the one open question to a person.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'telecom-failed-payment-to-kept-subscriber-moment4.jpg' },
        { color: '#a78bfa', time: 'Month end', title: 'The review', body: '71% of failed payments are recovered, and save offers went only to the subscribers who needed them.', tag: 'Copilot', icon: 'copilot', photo: 'telecom-failed-payment-to-kept-subscriber-moment5.jpg' },
      ],
      today: ['Thousands of failed payments a month', 'Retries on a fixed schedule', 'Same email for every subscriber', 'Subscribers lost who never meant to leave'],
      after: ['Retries <b>timed to succeed</b>', 'The right message <span class="ev">for each group</span>', 'Grace period, access kept', '71% of failed payments recovered'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Plans and reviews', steps: ['Shows failed payments ranked by reason and risk', 'Plans retries, reminders and save offers', 'Checks the offer against budget before approval', 'Reviews recovery at month end'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Groups and times', steps: ['Payment recovery agent groups failed payments by reason', 'Ranks subscribers by chance of leaving', 'Times retries to when they are likely to succeed', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Sends and serves', steps: ['Customer Insights sends consent-aware reminders', 'Customer\u00a0Service handles every chat and question', 'Billing platform holds the payment and retry history', 'Full history kept on every subscriber'], footer: 'Customer Insights and Customer\u00a0Service.' },
      ],
      kpis: [
        { color: '#7c3aed', big: '71%', label: 'Of failed payments recovered', sub: 'Not lost' },
        { color: '#8b5cf6', big: '$96,000', label: 'Revenue kept this month', sub: 'Recovered, not written off' },
        { color: '#3b82f6', big: '330', label: 'Save offers, only where needed', sub: '$4,950 total, inside budget' },
        { color: '#0f172a', big: '38%', label: 'Fewer subscribers lost to card failures', sub: 'Than before' },
      ],
      askerLabel: 'Zoe Calloway asks', askPrompt: 'Which failed payments should we act on first?',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Customer Insights and Customer\u00a0Service, Contoso tenant. Starts at 8:00 AM, the list.',
    }),
  ],
  successStories:   {
    "hero": {
      "kicker": "FROM THE FIELD · TELEKOM SRBIJA · SERBIA",
      "fig": "80–90%",
      "headline": "Copilot adoption across 1,000 users",
      "body": "Microsoft 365 Copilot built into its Microsoft 365 setup with governance and champions; grew from 1,000 to 4,500 licenses.",
      "products": [
        "Microsoft 365 Copilot"
      ],
      "href": "https://www.microsoft.com/en/customers/story/26889-telekom-srbija-microsoft-teams",
      "photoOut": "telecom-ss-hero-photo.webp",
      "logoOut": "telecom-ss-hero-logo.png"
    },
    "cards": [
      {
        "kicker": "MOBILEZONE · TELECOM RETAIL",
        "fig": "50%",
        "headline": "cut in IT resolution time",
        "body": "Two Copilot Studio agents, one for customers drawing on Dynamics 365 and one for IT in Teams, both escalating to Dynamics 365 Customer Service with full context.",
        "href": "https://www.microsoft.com/en/customers/story/26389-mobilezone-dynamics-365-customer-service",
        "photoOut": "telecom-ss-card1-photo.webp",
        "logoOut": "telecom-ss-card1-logo.png"
      },
      {
        "kicker": "VODAFONE · LEGAL DEPARTMENT",
        "fig": "four hours",
        "headline": "per week saved on average by Copilot users in legal",
        "body": "Analysis in the legal department found Microsoft 365 Copilot users save on average four hours per week, per person.",
        "href": "https://www.microsoft.com/en/customers/story/19346-vodafone-microsoft-365-copilot",
        "photoOut": "telecom-ss-card2-photo.webp",
        "logoOut": "telecom-ss-card2-logo.png"
      }
    ]
  },
};
