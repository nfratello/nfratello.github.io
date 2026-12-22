/* tools/fh150-gen/data/health.js — FH150, Health & Life Sciences.
 * Hero: Rev8 deck, word for word (persona Angela Ruiz, medical supply
 * recall -- the lead outcome).
 * Outcomes table / outcome pages / Success stories / Why Microsoft / Demo:
 * condensed from the LIVE Health page content (index.html +
 * Outcomes/index.html), never invented. The live page has 3 outcomes,
 * matching the prompt's own count for this industry.
 */
'use strict';
const accentFor = { h1: '#0e7490', h2: '#7c3aed', h3: '#0e7490' };

function outcome(cfg) { return cfg; }

module.exports = {
  folderName: 'Health',
  displayName: 'Health &amp; Life Sciences',
  liveFolder: 'Health',
  accent: '#0e7490',
  heroPhoto: 'health-hero-wide.png', // FH154 fix (Dec 20): the FH150 wide-letterbox crop kept both colleagues, so at 1440 the real named persona (Angela Ruiz, Director of Supply Chain, dark hair + badge) sat partly behind the demo card while her blonde colleague showed fully clear -- backwards per the "keep the person who matches the role label" rule. Re-cropped the SAME approved source (FH150_Hero_Health.png) to Angela alone, colleague cropped out cleanly, no half face, at a wider letterbox aspect (2.26) so pan room holds through 1920 (this page's shorter hd needs more pan room than most, since its own box is proportionally wider). No new photo generated.
  heroPhotoPos: '45% 20%',
  headline: 'Every recalled unit found and pulled the same day',
  heroBody: 'Copilot plans the recall, an agent finds and pulls every unit, and Dynamics\u00a0365 keeps the record.',
  personaRole: 'Director of Supply Chain',
  personaCompany: 'Contoso Health',
  visionPoster: 'health-vision-poster.jpg',
  visionPosterPos: '55% 30%',
  visionLen: '1:30',
  demoEyebrow: 'A Monday at Contoso Health',
  demoHeadline: 'Walk one Monday with Angela Ruiz',
  demoBody: 'One supply chain director, one Monday, nine moments from the 7:05 AM brief to the morning view.',
  demoPoster: 'health-demo-poster.jpg',
  demoMoments: [
    { id: 'teams', time: '7:05 AM', label: 'Brief' },
    { id: 'command', time: '7:10 AM', label: 'Command' },
    { id: 'plan', time: '7:15 AM', label: 'Plan' },
    { id: 'sites', time: '9:00 AM', label: 'Sites' },
    { id: 'patients', time: '11:30 AM', label: 'Patients' },
    { id: 'agent', time: '11:35 AM', label: 'Agent' },
    { id: 'exceptions', time: '12:10 PM', label: 'Exceptions' },
    { id: 'govern', time: '2:30 PM', label: 'Govern' },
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
  var HOME = 'https://nfratello.github.io/Intelligent_Business_Process_Hub/Demo/Health/';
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
  successStoryImg: 'health-success-stories.webp', // placeholder: real photo (HealthEquity story), same pre-composite gap as other industries -- Needs Nick
  whyMicrosoftNoun: 'health and life sciences',
  whyMicrosoftHeadline: 'Copilot is the UI for AI. Here is how it runs a health system.',
  whyMicrosoftBody: 'People first, agents on the busywork, one secure platform underneath. Three moves leading health and life sciences teams are making.',
  vizPeople: ['Supply chain', 'Patient access', 'Research finance', 'Clinical leadership'],
  vizCopilotBody: 'One place to ask, plan and approve. Cowork carries out the multi-step work.',
  vizAgents: ['Recall agent', 'Intake agent', 'Visit agent'],
  vizDyn365: [
    { icon: null, label: 'Supply\u00a0Chain\u00a0Management' },
    { icon: null, label: 'Customer\u00a0Service' },
    { icon: null, label: 'Project Operations' },
    { icon: null, label: 'Finance' },
  ],
  vizFooter: 'Connects to the systems the health system already runs.',
  mvCards: [
    { color: '#0e7490', color2: '#67e8f9', title: 'Copilot for every supply, access and research team', body: 'Faster answers for recalls, referrals and trial billing, in Copilot and Cowork.', link: 'See Microsoft\u00a0365 Copilot' },
    { color: '#6d28d9', color2: '#c4b5fd', title: 'Agents across supply, referrals and billing', body: 'Outreach and exception agents on top of the supply chain and finance systems you already run.', link: 'See Copilot\u00a0Studio and Agent\u00a0365' },
    { color: '#002050', color2: '#93c5fd', title: 'Patient and research data you can trust', body: 'Know which agents can reach supply, referral and billing data, and control it.', link: 'See Dynamics\u00a0365 and Microsoft Security' },
  ],
  runsOnFooter: 'Runs on: Cowork in Copilot plans the work. Agents are built in Copilot\u00a0Studio. Supply\u00a0Chain\u00a0Management, Customer\u00a0Service, Project Operations and Finance are Dynamics\u00a0365 apps. No clinical decisions are made by Copilot or agents.',

  outcomes: [
    outcome({
      slug: 'medical-supply-recall',
      title: 'Medical supply recall',
      subtitle: 'A supplier recall traced to every storeroom, cart and clinic, and replaced before anyone runs short',
      role: 'Director of Supply Chain', roleGroup: 'Health system supply chain',
      accent: accentFor.h1, cardImg: 'health-outcome1-card.jpg', faceImg: 'health-outcome1-face.jpg', filmLen: '0:53',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'supplychain', label: 'Supply chain' }, { key: 'agents', label: 'Agents' }],
      hgroup1: 'Medical supply', hgroup2: 'recall',
      problem: 'Recall notices arrive by email and fax. Supply teams search storerooms, carts and clinics by hand, units are missed, and the health system cannot easily prove the recall is complete.',
      kpiHeadline: '1,240 of 1,240 units found', kpiSub: 'Also moves: 8 hours to close the recall, 0 recalled units issued after the notice, 0 locations below par',
      role2: 'Director of Supply Chain', company: 'Contoso Health',
      momentsHeadline: "Angela's day, in five moments", momentsSub: 'From the recall notice to the closed-with-proof report. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: '7:05 AM', title: 'The notice', body: 'A supplier recalls a lot of IV catheters; the recall agent already matched the notice to the item and lot.', tag: 'Agents', icon: 'agents', photo: 'health-medical-supply-recall-moment1.jpg' },
        { color: '#6d28d9', time: '7:15 AM', title: 'The trace', body: 'Angela asks Cowork where the lot is: 1,240 units across 6 hospitals and 14 clinics, in one view.', tag: 'Copilot', icon: 'copilot', photo: 'health-medical-supply-recall-moment2.jpg' },
        { color: '#0e7490', time: '7:30 AM', title: 'The quarantine', body: 'The lot is blocked so it cannot be issued, and 38 pick-up tasks go to every site with the exact locations.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'health-medical-supply-recall-moment3.jpg' },
        { color: '#3b82f6', time: '9:00 AM', title: 'The substitute', body: 'All 20 locations are refilled with the substitute in the same delivery; no unit ever runs short.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'health-medical-supply-recall-moment4.jpg' },
        { color: '#0e7490', time: '3:00 PM', title: 'The proof', body: 'The recall closes in 8 hours with a report: units found, units returned, none issued after the notice.', tag: 'Copilot', icon: 'copilot', photo: 'health-medical-supply-recall-moment5.jpg' },
      ],
      today: ['Recall notices read by hand', 'Floors searched for the lot', 'Units missed in carts and clinics', 'Completion proven with spreadsheets'],
      after: ['Notice matched to items <b>in minutes</b>', 'Every unit and location <span class="ev">in one view</span>', 'Lot blocked <b>everywhere at once</b>', 'Recall closed the same day, with proof'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Traces and proves', steps: ['Shows every unit and location in one view', 'Builds the recall-closed report with evidence', 'Combines blocked stock and returns', 'Flags the quality committee review'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Matches the notice', steps: ['Recall agent reads the supplier notice', 'Matches it to the right item and lot', 'Opens the recall against Contoso Health inventory', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Supply\u00a0Chain\u00a0Management holds items, lots and locations', 'Inventory blocking stops the lot from being issued', 'Transfer orders move the substitute to every site', 'Returns recorded against the supplier'], footer: 'Supply\u00a0Chain\u00a0Management.' },
      ],
      kpis: [
        { color: '#0e7490', big: '1,240 of 1,240', label: 'Units found', sub: 'Every storeroom, cart and clinic' },
        { color: '#8b5cf6', big: '8 hours', label: 'To close the recall', sub: 'With proof' },
        { color: '#3b82f6', big: '0', label: 'Recalled units issued after the notice', sub: 'Blocked everywhere at once' },
        { color: '#0f172a', big: '0', label: 'Locations below par', sub: 'Substitute delivered with the pick-up' },
      ],
      askerLabel: 'Angela Ruiz asks', askPrompt: 'A supplier recalled a lot we stock. Find every unit and pull it today.',
      demoLinkIcon: 'supplychain', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Supply\u00a0Chain\u00a0Management, Contoso tenant. Starts at 7:15 AM, the trace.',
    }),
    outcome({
      slug: 'referral-to-appointment',
      title: 'Referral to appointment',
      subtitle: 'Every referral tracked, missing information requested on day one, and the patient booked without phone tag',
      role: 'Patient Access Manager', roleGroup: 'Patient access',
      accent: accentFor.h2, cardImg: 'health-outcome2-card.jpg', faceImg: 'health-outcome2-face.jpg', filmLen: '0:52',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'service', label: 'Customer service' }, { key: 'agents', label: 'Agents' }],
      hgroup1: 'Referral to', hgroup2: 'appointment',
      problem: 'A clinic sends a referral. It sits in a fax queue, a form is missing, the patient is hard to reach, and the appointment happens weeks later, if it happens at all.',
      kpiHeadline: '6 days referral to booked, not weeks', kpiSub: 'Also moves: day one missing forms requested, 184 of 212 booked this week, 0 referrals lost',
      role2: 'Patient Access Manager', company: 'Contoso Health',
      momentsHeadline: "Lauren's week, in five moments", momentsSub: 'From the overnight referrals to the Friday review. Each moment shows what does the work.',
      moments: [
        { color: '#7c3aed', time: '8:00 AM', title: 'The referrals', body: '38 referrals arrived overnight; the intake agent already read and filed each one as a case.', tag: 'Agents', icon: 'agents', photo: 'health-referral-to-appointment-moment1.jpg' },
        { color: '#a78bfa', time: '8:15 AM', title: 'The gaps', body: 'Cowork shows 9 referrals missing a form and drafts each request to the referring clinic.', tag: 'Copilot', icon: 'copilot', photo: 'health-referral-to-appointment-moment2.jpg' },
        { color: '#7c3aed', time: '10:00 AM', title: 'The outreach', body: '29 patients are reached by text first, then by phone; only 3 ask for a person.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'health-referral-to-appointment-moment3.jpg' },
        { color: '#3b82f6', time: '11:30 AM', title: 'The booking', body: 'A patient picks a time in one text reply, and the appointment books in the scheduling system.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'health-referral-to-appointment-moment4.jpg' },
        { color: '#a78bfa', time: 'Friday', title: 'The review', body: '212 referrals received, 184 booked, 0 lost; the slowest specialty gets help next week.', tag: 'Copilot', icon: 'copilot', photo: 'health-referral-to-appointment-moment5.jpg' },
      ],
      today: ['Referrals sit in fax queues', 'Missing information found days later', 'Phone tag to reach patients', 'Referrals lost'],
      after: ['Every referral <b>a case by morning</b>', 'Missing forms requested <span class="ev">on day one</span>', 'Patients book by text in one reply', 'None lost'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Finds the gaps', steps: ['Shows what is holding up today\u2019s referrals', 'Drafts the missing-information requests', 'Reviews the calls that need a person', 'Builds the weekly review'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Reads and reaches', steps: ['Intake agent reads every referral and creates a case', 'Outreach agent offers patients times by text', 'Routes calls that need a person to a coordinator', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Customer\u00a0Service holds every referral as a case', 'Contact\u00a0Center runs text and phone outreach', 'Scheduling system books the appointment', 'Weekly review built from cases and outreach'], footer: 'Customer\u00a0Service and Contact\u00a0Center.' },
      ],
      kpis: [
        { color: '#7c3aed', big: '6 days', label: 'Referral to booked', sub: 'Not weeks' },
        { color: '#8b5cf6', big: 'Day one', label: 'Missing forms requested', sub: 'Not day seven' },
        { color: '#3b82f6', big: '184 of 212', label: 'Booked this week', sub: 'Up from phone tag' },
        { color: '#0f172a', big: '0', label: 'Referrals lost', sub: 'Every one tracked' },
      ],
      askerLabel: 'Rachel Adams asks', askPrompt: 'What is holding up today\u2019s referrals?',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Customer\u00a0Service and Contact\u00a0Center, Contoso tenant. Starts at 8:15 AM, the gaps.',
    }),
    outcome({
      slug: 'clinical-trial-billing',
      title: 'Clinical trial billing',
      subtitle: 'Completed study visits become sponsor invoices, checked against the contract, and paid sooner',
      role: 'Research Finance Manager', roleGroup: 'Clinical research finance',
      accent: accentFor.h3, cardImg: 'health-outcome3-card.jpg', faceImg: 'health-outcome3-face.jpg', filmLen: '0:53',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'sales', label: 'Project Operations' }, { key: 'finance', label: 'Finance' }],
      hgroup1: 'Clinical trial', hgroup2: 'billing',
      problem: 'Study teams complete visits and procedures every day. Billing waits for a quarterly reconciliation against long contract budgets, items are missed, and sponsors dispute what is sent.',
      kpiHeadline: 'Weekly invoices, not quarterly', kpiSub: 'Also moves: 92% less unbilled work, 0.4% lines disputed, 38 days to cash, was 96',
      role2: 'Research Finance Manager', company: 'Contoso Health',
      momentsHeadline: "Michael's week, in five moments", momentsSub: 'From logged study visits to the quarterly review. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: 'Mon 8:00 AM', title: 'The visits', body: 'A visit agent logs 46 completed study visits and 9 procedures by visit code, with no patient details.', tag: 'Agents', icon: 'agents', photo: 'health-clinical-trial-billing-moment1.jpg' },
        { color: '#60a5fa', time: 'Mon 9:00 AM', title: 'The check', body: 'Cowork prepares the sponsor invoice and flags one procedure that needs sponsor approval.', tag: 'Copilot', icon: 'copilot', photo: 'health-clinical-trial-billing-moment2.jpg' },
        { color: '#0e7490', time: 'Mon 11:00 AM', title: 'The approval', body: 'The sponsor approves the unscheduled MRI the same morning, with the protocol reference attached.', tag: 'Copilot', icon: 'copilot', photo: 'health-clinical-trial-billing-moment3.jpg' },
        { color: '#3b82f6', time: 'Mon 2:00 PM', title: 'The invoice', body: 'The $171,700 invoice posts the same afternoon, every line matched to the contract budget.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'health-clinical-trial-billing-moment4.jpg' },
        { color: '#60a5fa', time: 'Quarter end', title: 'The review', body: '31 of 34 studies billed weekly; unbilled work down 92%, cash arrives in 38 days, was 96.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'health-clinical-trial-billing-moment5.jpg' },
      ],
      today: ['Invoices built quarterly by hand', 'Visits and procedures missed', 'Contract terms checked in PDFs', 'Sponsors dispute charges'],
      after: ['Visits logged <b>as they happen</b>', 'Every line <span class="ev">checked against the contract</span>', 'Invoices sent weekly', 'Cash two months sooner'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Checks and reviews', steps: ['Prepares the invoice against the contract budget', 'Flags items needing sponsor approval', 'Drafts the sponsor approval request', 'Builds the quarterly billing review'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Logs the visits', steps: ['Visit agent logs completed visits by visit code', 'No patient details recorded', 'Flags unscheduled procedures for approval', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Project Operations holds the contract, budget and billable events', 'Finance posts the invoice and tracks payment', 'Approval evidence attached to the billable event', 'Quarterly review combines invoices and budgets'], footer: 'Project Operations and Finance.' },
      ],
      kpis: [
        { color: '#0e7490', big: 'Weekly', label: 'Invoices, not quarterly', sub: 'Posted the same afternoon' },
        { color: '#06b6d4', big: '92%', label: 'Less unbilled work', sub: 'Near zero' },
        { color: '#3b82f6', big: '0.4%', label: 'Lines disputed', sub: 'Matched to the contract' },
        { color: '#0f172a', big: '38 days', label: 'To cash, was 96', sub: 'Two months sooner' },
      ],
      askerLabel: 'Michael Grant asks', askPrompt: 'Prepare this week\u2019s sponsor invoice for CT-4410.',
      demoLinkIcon: 'finance', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Project Operations and Finance, Contoso tenant. Starts at 9:00 AM, the check.',
    }),
  ],
  successStories:   {
    "hero": {
      "kicker": "FROM THE FIELD · HEALTHEQUITY",
      "fig": "more than 220,000",
      "headline": "monthly Copilot actions, up from about 50,000",
      "body": "Microsoft 365 Copilot as the central AI layer; non-technical employees build agents, one cutting marketing compliance reviews from days to minutes.",
      "products": [
        "Microsoft 365 Copilot"
      ],
      "href": "https://www.microsoft.com/en/customers/story/26568-healthequity-microsoft-365-copilot",
      "photoOut": "health-ss-hero-photo.webp",
      "logoOut": "health-ss-hero-logo.png"
    },
    "cards": [
      {
        "kicker": "BROWN UNIVERSITY HEALTH",
        "fig": "24+",
        "headline": "AI agents built with Copilot Studio",
        "body": "Dragon Copilot for clinical documentation, Microsoft 365 Copilot across departments and Copilot Studio agents for ED guidance, routing, translation, scheduling and operations.",
        "href": "https://www.microsoft.com/en/customers/story/26765-brown-university-health-microsoft-365-copilot",
        "photoOut": "health-ss-card1-photo.webp",
        "logoOut": "health-ss-card1-logo.png"
      },
      {
        "kicker": "BRISTOL MYERS SQUIBB",
        "fig": "20%",
        "headline": "of project manager time saved (estimated, up to)",
        "body": "Microsoft 365 Copilot for a 30,000-person workforce, and a Copilot Studio agent that turns meeting transcripts into risks and actions for project managers.",
        "href": "https://www.microsoft.com/en/customers/story/27424-bristol-myers-squibb-microsoft-365-copilot",
        "photoOut": "health-ss-card2-photo.webp",
        "logoOut": "health-ss-card2-logo.png"
      }
    ]
  },
};
