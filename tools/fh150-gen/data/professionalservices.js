/* tools/fh150-gen/data/professionalservices.js — FH150, Professional
 * Services. Hero: Rev8 deck, word for word (persona Ingrid Halvorsen,
 * opportunity to project setup -- the lead outcome).
 * Outcomes table / outcome pages / Success stories / Why Microsoft / Demo:
 * condensed from the LIVE ProfessionalServices page content (index.html +
 * Outcomes/index.html), never invented. The live page has 3 outcomes,
 * matching the prompt's own count for this industry. Capability-status
 * labels (Available/Configurable/Preview) on the live page are dropped,
 * same as Energy, since they are out of scope for this template.
 */
'use strict';
const accentFor = { p1: '#0e7490', p2: '#7c3aed', p3: '#0e7490' };

function outcome(cfg) { return cfg; }

module.exports = {
  folderName: 'ProfessionalServices',
  displayName: 'Professional Services',
  liveFolder: 'ProfessionalServices',
  accent: '#475569',
  heroPhoto: 'professionalservices-hero-wide.png', // wide letterbox crop up front (FH150 correction pattern) -- original near-square crop had zero horizontal pan room under background-size:cover
  heroPhotoPos: '100% 25%',
  headline: 'A statement of work priced, approved and set up as a project in one day',
  heroBody: 'Copilot prices the statement of work, an agent checks margin and routes approval, and Dynamics\u00a0365 keeps the record.',
  personaRole: 'Engagement Director',
  personaCompany: 'Contoso Consulting',
  visionPoster: 'professionalservices-vision-poster.jpg',
  visionPosterPos: '55% 30%',
  visionLen: '1:24',
  demoEyebrow: 'A month-end day',
  demoHeadline: 'Walk a month-end day with Ingrid Halvorsen',
  demoBody: 'One engagement director, one month-end day, nine moments from the 7:40 AM brief to the morning view.',
  demoPoster: 'professionalservices-demo-poster.jpg',
  demoMoments: [
    { id: 'teams', time: '7:40 AM', label: 'Brief' },
    { id: 'command', time: '8:30 AM', label: 'Command' },
    { id: 'plan', time: '9:30 AM', label: 'Plan' },
    { id: 'staffing', time: '10:30 AM', label: 'Staffing' },
    { id: 'time', time: '11:20 AM', label: 'Time' },
    { id: 'agent', time: '12:30 PM', label: 'Agent' },
    { id: 'exceptions', time: '2:00 PM', label: 'Exceptions' },
    { id: 'govern', time: '5:00 PM', label: 'Govern' },
    { id: 'morning', time: 'Next morning', label: 'Morning' },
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
  var HOME = 'https://nfratello.github.io/Intelligent_Business_Process_Hub/Demo/ProfessionalServices/';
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
  successStoryImg: 'professionalservices-success-stories.webp', // placeholder: real photo (BDO USA story), same pre-composite gap as other industries -- Needs Nick
  whyMicrosoftNoun: 'professional services',
  whyMicrosoftHeadline: 'Copilot is the UI for AI. Here is how it runs a consultancy.',
  whyMicrosoftBody: 'People first, agents on the busywork, one secure platform underneath. Three moves leading professional services teams are making.',
  vizPeople: ['Engagement', 'Project control', 'Resourcing', 'Practice leadership'],
  vizCopilotBody: 'One place to ask, plan and approve. Cowork carries out the multi-step work.',
  vizAgents: ['Estimate agent', 'Time agent', 'Staffing agent'],
  vizDyn365: [
    { icon: null, label: 'Sales' },
    { icon: null, label: 'Project Operations' },
    { icon: null, label: 'Finance' },
  ],
  vizFooter: 'Connects to the systems the practice already runs.',
  mvCards: [
    { color: '#0e7490', color2: '#67e8f9', title: 'Copilot for every consultant and manager', body: 'Faster answers for proposals, staffing and billing, in Copilot and Cowork.', link: 'See Microsoft\u00a0365 Copilot' },
    { color: '#6d28d9', color2: '#c4b5fd', title: 'Agents across quote, time and staffing', body: 'Self-service and exception agents on top of the project ERP you already run.', link: 'See Copilot\u00a0Studio and Agent\u00a0365' },
    { color: '#002050', color2: '#93c5fd', title: 'Client and project data you can trust', body: 'Know which agents can reach quote, time and billing data, and control it.', link: 'See Dynamics\u00a0365 and Microsoft Security' },
  ],
  runsOnFooter: 'Runs on: Cowork in Copilot plans the work. Agents are built in Copilot\u00a0Studio. Sales, Project Operations and Finance are Dynamics\u00a0365 apps.',

  outcomes: [
    outcome({
      slug: 'opportunity-to-project-setup',
      title: 'Opportunity to project setup',
      subtitle: 'A statement of work priced, approved and set up as a project before the next morning',
      role: 'Engagement Director', roleGroup: 'Engagement management',
      accent: accentFor.p1, cardImg: 'professionalservices-outcome1-card.jpg', faceImg: 'professionalservices-outcome1-face.jpg', filmLen: '1:16',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'sales', label: 'Sales' }, { key: 'agents', label: 'Agents' }],
      hgroup1: 'Opportunity to', hgroup2: 'project setup',
      problem: 'Estimates are rebuilt in spreadsheets from old proposals. Margin is checked late, approvals wait in inboxes, and after the client signs, someone retypes the deal into a project and asks for staff by email.',
      kpiHeadline: 'Same day from SOW to approved quote', kpiSub: 'Also moves: 32.8% margin, up from 27.1%, 1 sign-off from the practice director in Cowork, next-morning kickoff pack and 6 role requests',
      role2: 'Engagement Director', company: 'Contoso Consulting',
      momentsHeadline: "Ingrid's day, in five moments", momentsSub: 'From the overnight SOW to the next-morning kickoff. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: '7:40 AM', title: 'The SOW', body: 'Woodgrove Bank\u2019s SOW lands overnight; a proposal estimate agent drafts a two-line quote and holds one scope question.', tag: 'Agents', icon: 'agents', photo: 'professionalservices-opportunity-to-project-setup-moment1.jpg' },
        { color: '#6d28d9', time: '9:30 AM', title: 'The margin', body: 'Cowork compares options against the quote; moving 1,200 build hours to the nearshore center lifts margin to 32.8% at the same price.', tag: 'Copilot', icon: 'copilot', photo: 'professionalservices-opportunity-to-project-setup-moment2.jpg' },
        { color: '#0e7490', time: '11:00 AM', title: 'The sign-off', body: 'The practice director approves from one summary: margin, delivery model and the one scope assumption.', tag: 'Copilot', icon: 'copilot', photo: 'professionalservices-opportunity-to-project-setup-moment3.jpg' },
        { color: '#3b82f6', time: '4:10 PM', title: 'The win', body: 'Woodgrove signs; the quote becomes a project contract and six resource requests go out the same afternoon.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'professionalservices-opportunity-to-project-setup-moment4.jpg' },
        { color: '#0e7490', time: 'Next morning', title: 'The kickoff', body: 'The kickoff pack -- deck, plan, team and risks -- is ready before the team is, with the client invite drafted.', tag: 'Copilot', icon: 'copilot', photo: 'professionalservices-opportunity-to-project-setup-moment5.jpg' },
      ],
      today: ['Estimates rebuilt in spreadsheets', 'Margin checked after the price is out', 'Approvals chased by email', 'Won deals retyped into projects'],
      after: ['Every SOW <b>drafted into a quote overnight</b>', 'Margin options checked <span class="ev">before pricing</span>', 'Director sign-off from one summary', 'Won quote becomes contract and project'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Finds the margin', steps: ['Compares margin options against the quote', 'Summarizes the deal for director sign-off', 'Builds the kickoff pack and client invite', 'Reviews the approval before it is recorded'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Drafts the quote', steps: ['Proposal estimate agent reads the SOW overnight', 'Drafts a two-line quote from similar past projects', 'Holds scope questions for review', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Sales holds the opportunity and account', 'Project Operations holds the quote, estimate and contract', 'Won quote becomes a contract and a project', 'Resource requests sent the day it is signed'], footer: 'Sales and Project Operations.' },
      ],
      kpis: [
        { color: '#0e7490', big: 'Same day', label: 'SOW to approved quote', sub: 'Not weeks' },
        { color: '#8b5cf6', big: '32.8%', label: 'Margin, up from 27.1%', sub: 'Same price to the client' },
        { color: '#3b82f6', big: '1 sign-off', label: 'Practice director, in Cowork', sub: 'Not three inboxes' },
        { color: '#0f172a', big: '6', label: 'Role requests sent the day it is signed', sub: 'Not weeks later' },
      ],
      askerLabel: 'Ingrid Halvorsen asks', askPrompt: 'Price the Tailspin statement of work and set it up as a project today.',
      demoLinkIcon: 'sales', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Sales and Project Operations, Contoso tenant. Starts at 9:30 AM, the margin.',
    }),
    outcome({
      slug: 'time-and-expense-to-invoice',
      title: 'Time and expense to invoice',
      subtitle: 'Missing time, receipts and approvals cleared by lunch, and the invoice posted the same day',
      role: 'Project Controller', roleGroup: 'Project finance',
      accent: accentFor.p2, cardImg: 'professionalservices-outcome2-card.jpg', faceImg: 'professionalservices-outcome2-face.jpg', filmLen: '1:15',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'sales', label: 'Project Operations' }, { key: 'finance', label: 'Finance' }],
      hgroup1: 'Time and expense', hgroup2: 'to invoice',
      problem: 'Consultants submit time late and receipts later. Project managers approve hundreds of entries one by one, invoices go out a week after month-end, and work in progress sits unbilled while cash waits.',
      kpiHeadline: 'Same day Tailspin invoice posted at month-end', kpiSub: 'Also moves: 0 hours of time missing at close, 119 of 128 entries ready for one-step approval, $186 overcharge caught before the client',
      role2: 'Project Controller', company: 'Contoso Consulting',
      momentsHeadline: "Leah's month-end day, in five moments", momentsSub: 'From the morning briefing to the next-morning close. Each moment shows what does the work.',
      moments: [
        { color: '#7c3aed', time: '7:30 AM', title: 'The briefing', body: 'Cowork shows what stands between Leah and billing: 22 hours still missing, 31 receipts not in reports, 1,940 entries to approve.', tag: 'Copilot', icon: 'copilot', photo: 'professionalservices-time-and-expense-to-invoice-moment1.jpg' },
        { color: '#a78bfa', time: '8:30 AM', title: 'The receipts', body: 'The Expense Agent reads nine forwarded receipts, itemizes the hotel bill and groups everything by project.', tag: 'Agents', icon: 'agents', photo: 'professionalservices-time-and-expense-to-invoice-moment2.jpg' },
        { color: '#7c3aed', time: '10:00 AM', title: 'The approvals', body: 'The Approvals Agent checks all 128 entries against policy; the project manager approves 119 in one step.', tag: 'Agents', icon: 'agents', photo: 'professionalservices-time-and-expense-to-invoice-moment3.jpg' },
        { color: '#3b82f6', time: '2:00 PM', title: 'The invoice', body: 'Cowork checks the draft invoice against the contract, catches a $186 travel-cap overcharge before the client does.', tag: 'Copilot', icon: 'copilot', photo: 'professionalservices-time-and-expense-to-invoice-moment4.jpg' },
        { color: '#a78bfa', time: '4:00 PM', title: 'The posting', body: 'The invoice posts on month-end day, not in week two; accrued revenue reverses so nothing counts twice.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'professionalservices-time-and-expense-to-invoice-moment5.jpg' },
      ],
      today: ['Timesheets chased by email', 'Receipts typed in line by line', 'Entries approved one by one', 'Invoices out a week after month-end'],
      after: ['Time drafted <b>from bookings</b>, gaps flagged', 'Receipts <span class="ev">become expense lines</span>', 'Only exceptions reach the project manager', 'Invoices posted on month-end day'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Checks and closes', steps: ['Shows what stands between the team and billing', 'Checks the draft invoice against the contract', 'Builds the October close summary', 'Flags the contract nearing its cap'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Drafts time and expenses', steps: ['Time Entry Agent drafts timesheets from bookings', 'Expense Agent turns receipts into expense lines', 'Approvals Agent checks entries against policy', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Project Operations holds time, approvals and the billing backlog', 'Finance holds expenses, the posted invoice and WIP', 'Accrued revenue reverses when the invoice posts', 'Revenue recognized by percent complete'], footer: 'Project Operations and Finance.' },
      ],
      kpis: [
        { color: '#7c3aed', big: 'Same day', label: 'Tailspin invoice posted at month-end', sub: 'Not week two' },
        { color: '#8b5cf6', big: '0 hours', label: 'Time missing at close', sub: 'Gaps flagged and nudged' },
        { color: '#3b82f6', big: '119 of 128', label: 'Entries ready for one-step approval', sub: 'Only exceptions reach a person' },
        { color: '#0f172a', big: '$186', label: 'Overcharge caught before the client', sub: 'Checked against the contract first' },
      ],
      askerLabel: 'Leah Brennan asks', askPrompt: 'What stands between us and October billing?',
      demoLinkIcon: 'finance', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Project Operations and Finance, Contoso tenant. Starts at 2:00 PM, the invoice.',
    }),
    outcome({
      slug: 'resource-planning-and-staffing',
      title: 'Resource planning and staffing',
      subtitle: 'From six resource requests to a hard-booked team and a utilization forecast, in one day',
      role: 'Resource Manager', roleGroup: 'Resourcing',
      accent: accentFor.p3, cardImg: 'professionalservices-outcome3-card.jpg', faceImg: 'professionalservices-outcome3-face.jpg', filmLen: '1:16',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'sales', label: 'Project Operations' }, { key: 'agents', label: 'Agents' }],
      hgroup1: 'Resource planning', hgroup2: 'and staffing',
      problem: 'Requests arrive by email. Skills sit in profiles nobody updates, availability lives on the schedule board and cost in finance. Consultants wait on the bench while projects wait for people, and double bookings surface after the client meets the team.',
      kpiHeadline: 'Same day: 6 roles staffed, not two weeks', kpiSub: 'Also moves: 5 people staffed from the bench first, 640-hour conflict solved with the start date kept, 73% Q1 utilization forecast, from 72%',
      role2: 'Resource Manager', company: 'Contoso Consulting',
      momentsHeadline: "Paula's day, in five moments", momentsSub: 'From the overnight requests to the next-morning forecast. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: '6:30 AM', title: 'The requests', body: 'A staffing agent shortlists candidates overnight for five of six roles; the data architect role needs a decision.', tag: 'Agents', icon: 'agents', photo: 'professionalservices-resource-planning-and-staffing-moment1.jpg' },
        { color: '#60a5fa', time: '8:00 AM', title: 'The bench', body: 'Cowork shows four bench consultants fit, two roles roll off other projects, and the blended cost beats the plan.', tag: 'Copilot', icon: 'copilot', photo: 'professionalservices-resource-planning-and-staffing-moment2.jpg' },
        { color: '#0e7490', time: '10:30 AM', title: 'The conflict', body: 'Cowork proposes splitting the data architect role between two people so the client\u2019s start date holds without a double booking.', tag: 'Copilot', icon: 'copilot', photo: 'professionalservices-resource-planning-and-staffing-moment3.jpg' },
        { color: '#3b82f6', time: '2:30 PM', title: 'The booking', body: 'The project manager accepts all six proposed roles; bookings turn hard and the start date is confirmed.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'professionalservices-resource-planning-and-staffing-moment4.jpg' },
        { color: '#60a5fa', time: 'Next morning', title: 'The forecast', body: 'The practice director sees Q1 utilization lift to 73% and a data architect gap in March, before it happens.', tag: 'Copilot', icon: 'copilot', photo: 'professionalservices-resource-planning-and-staffing-moment5.jpg' },
      ],
      today: ['Requests arrive by email', 'Skills checked from memory', 'Conflicts found after booking', 'Utilization known only after the close'],
      after: ['Requests <b>come from the project plan</b>', 'Shortlists scored <span class="ev">on skills, cost and availability</span>', 'Conflicts solved before booking', 'Utilization forecast from bookings'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Matches and resolves', steps: ['Shows bench options and trade-offs in one view', 'Proposes the conflict split between two people', 'Builds the Q1 utilization forecast', 'Flags the March staffing gap'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Shortlists overnight', steps: ['Staffing agent shortlists candidates overnight', 'Scores skills, availability and cost', 'Flags roles with no clean match', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Project Operations holds requests, skills and bookings', 'Proposed bookings turn hard once the project manager accepts', 'Soft bookings reserve capacity for pursuits', 'Resource utilization view tracks actuals against targets'], footer: 'Project Operations.' },
      ],
      kpis: [
        { color: '#0e7490', big: '6 roles', label: 'Staffed, not two weeks', sub: 'Same day' },
        { color: '#06b6d4', big: '5', label: 'People staffed from the bench first', sub: 'Before hiring or subcontracting' },
        { color: '#3b82f6', big: '640 hours', label: 'Conflict solved, start date kept', sub: 'Agreed by both project managers' },
        { color: '#0f172a', big: '73%', label: 'Q1 utilization forecast, from 72%', sub: 'Known before the quarter starts' },
      ],
      askerLabel: 'Paula Fernandes asks', askPrompt: 'Who should staff Northwind, and what does it do to the bench?',
      demoLinkIcon: 'sales', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Project Operations, Contoso tenant. Starts at 8:00 AM, the bench.',
    }),
  ],
  successStories:   {
    "hero": {
      "kicker": "FROM THE FIELD · COSMO CONSULT",
      "fig": "€124 million",
      "headline": "sales pipeline, up from €30 million in three years",
      "body": "The 1,600-person Microsoft partner moved scattered CRM systems onto one Dynamics 365 platform, then added Copilot Studio agents that capture leads, check data quality and map expenses.",
      "products": [
        "Dynamics 365 Sales",
        "Dynamics 365 Project Operations",
        "Dynamics 365 Customer Insights",
        "Copilot Studio"
      ],
      "href": "https://www.microsoft.com/en/customers/story/27037-cosmo-consult-microsoft-copilot-studio",
      "photoOut": "professionalservices-ss-hero-photo.webp",
      "logoOut": "professionalservices-ss-hero-logo.png"
    },
    "cards": [
      {
        "kicker": "MARLABS",
        "fig": "60%",
        "headline": "faster HR response times with a Copilot agent",
        "body": "The AI transformation partner built Copilot Studio agents for HR, onboarding and approvals, uses Microsoft 365 Copilot across the business, and is bringing delivery operations onto Dynamics 365 Project Operations.",
        "href": "https://www.microsoft.com/en/customers/story/26644-marlabs-microsoft-365-copilot",
        "photoOut": "professionalservices-ss-card1-photo.webp",
        "logoOut": "professionalservices-ss-card1-logo.png"
      },
      {
        "kicker": "BDO USA",
        "fig": "up to 20%",
        "headline": "faster workflow creation and execution",
        "body": "The accounting and advisory firm built its tax practice platform on Dynamics 365 Project Operations with Copilot, so 4,000 tax professionals work from one consistent system.",
        "href": "https://www.microsoft.com/en/customers/story/1763806297989579042-bdo-dynamics-365-project-operations-professional-services-en-united-states",
        "photoOut": "professionalservices-ss-card2-photo.webp",
        "logoOut": "professionalservices-ss-card2-logo.png"
      }
    ]
  },
};
