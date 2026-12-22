/* tools/fh150-gen/data/financialservices.js — FH150, Financial Services.
 * Hero: Rev8 deck, word for word (persona James Whitfield, commercial
 * lending -- the lead outcome).
 * Outcomes table / outcome pages / Success stories / Why Microsoft / Demo:
 * condensed from the LIVE FinancialServices page content (index.html +
 * Outcomes/index.html), never invented. The live page has 3 outcomes,
 * matching the prompt's own count for this industry.
 */
'use strict';
const accentFor = { f1: '#0e7490', f2: '#7c3aed', f3: '#0e7490' };

function outcome(cfg) { return cfg; }

module.exports = {
  folderName: 'FinancialServices',
  displayName: 'Financial Services',
  liveFolder: 'FinancialServices',
  accent: '#0e7490',
  heroPhoto: 'financialservices-hero-wide.png', // wide letterbox crop up front (FH150 correction pattern) -- original near-square crop had zero horizontal pan room under background-size:cover
  heroPhotoPos: '100% 30%',
  headline: 'A $4 million line funded in 14 days, not six weeks',
  heroBody: 'Copilot drafts the credit memo, an agent collects the missing documents, and Dynamics\u00a0365 keeps the record.',
  personaRole: 'Commercial Relationship Manager',
  personaCompany: 'Contoso Financial Group',
  visionPoster: 'financialservices-vision-poster.jpg',
  visionPosterPos: '55% 30%',
  visionLen: '1:40',
  demoEyebrow: 'A Monday at Contoso Financial Group',
  demoHeadline: 'Walk a Monday at Contoso Financial Group with James Whitfield',
  demoBody: 'One relationship manager, one Monday, nine moments from the 8:00 AM brief to the morning view.',
  demoPoster: 'financialservices-demo-poster.jpg',
  demoMoments: [
    { id: 'teams', time: '8:00 AM', label: 'Brief' },
    { id: 'command', time: '8:30 AM', label: 'Command' },
    { id: 'plan', time: '9:10 AM', label: 'Plan' },
    { id: 'claims', time: '11:30 AM', label: 'Claims' },
    { id: 'customer', time: '1:40 PM', label: 'Customer' },
    { id: 'agent', time: '1:45 PM', label: 'Agent' },
    { id: 'exceptions', time: '2:30 PM', label: 'Exceptions' },
    { id: 'govern', time: '5:30 PM', label: 'Govern' },
    { id: 'morning', time: '8:00 AM', label: 'Morning' },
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
  var HOME = 'https://nfratello.github.io/Intelligent_Business_Process_Hub/Demo/FinancialServices/';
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
  successStoryImg: 'financialservices-success-stories.webp', // placeholder: real photo (Zurich Insurance Group story), same pre-composite gap as other industries -- Needs Nick
  whyMicrosoftNoun: 'financial services',
  whyMicrosoftHeadline: 'Copilot is the UI for AI. Here is how it runs a financial group.',
  whyMicrosoftBody: 'People first, agents on the busywork, one secure platform underneath. Three moves leading financial services teams are making.',
  vizPeople: ['Commercial banking', 'Claims', 'Onboarding', 'Compliance'],
  vizCopilotBody: 'One place to ask, plan and approve. Cowork carries out the multi-step work.',
  vizAgents: ['Document agent', 'Claims agent', 'Intake agent'],
  vizDyn365: [
    { icon: null, label: 'Sales' },
    { icon: null, label: 'Customer\u00a0Service' },
    { icon: null, label: 'Contact\u00a0Center' },
    { icon: null, label: 'Finance' },
  ],
  vizFooter: 'Connects to the systems the bank already runs.',
  mvCards: [
    { color: '#0e7490', color2: '#67e8f9', title: 'Copilot for every banker, adjuster and specialist', body: 'Faster answers for lending, claims and onboarding, in Copilot and Cowork.', link: 'See Microsoft\u00a0365 Copilot' },
    { color: '#6d28d9', color2: '#c4b5fd', title: 'Agents across documents, claims and checks', body: 'Document and exception agents on top of the CRM and core systems you already run.', link: 'See Copilot\u00a0Studio and Agent\u00a0365' },
    { color: '#002050', color2: '#93c5fd', title: 'Client and policy data you can trust', body: 'Know which agents can reach client, loan and claim data, and control it.', link: 'See Dynamics\u00a0365 and Microsoft Security' },
  ],
  runsOnFooter: 'Runs on: Cowork in Copilot plans the work. Agents are built in Copilot\u00a0Studio. Sales, Customer\u00a0Service, Contact\u00a0Center and Finance are Dynamics\u00a0365 apps. Credit, claim and compliance decisions stay with people.',

  outcomes: [
    outcome({
      slug: 'commercial-lending',
      title: 'Commercial lending',
      subtitle: 'Documents gathered, the credit memo drafted and conditions tracked, so bankers spend time with clients',
      role: 'Commercial Relationship Manager', roleGroup: 'Commercial banking',
      accent: accentFor.f1, cardImg: 'financialservices-outcome1-card.jpg', faceImg: 'financialservices-outcome1-face.jpg', filmLen: '0:58',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'sales', label: 'Sales' }, { key: 'service', label: 'Customer service' }],
      hgroup1: 'Commercial', hgroup2: 'lending',
      problem: 'A business asks for a loan. Documents arrive in pieces, analysts rebuild memos by hand, conditions are tracked in spreadsheets, and the client waits weeks for an answer.',
      kpiHeadline: '14 days request to funded, was 6 weeks', kpiSub: 'Also moves: same day missing documents requested, hours to a first memo draft, 1 next opportunity from the deal',
      role2: 'Commercial Relationship Manager', company: 'Contoso Financial Group',
      momentsHeadline: "James's two weeks, in five moments", momentsSub: 'From the client request to the funded line. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: 'Day 1', title: 'The request', body: 'A client asks for a $4 million line; Cowork opens the opportunity and sends the document checklist before the call ends.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'financialservices-commercial-lending-moment1.jpg' },
        { color: '#6d28d9', time: 'Day 3', title: 'The documents', body: 'The client uploads once; a document agent checks all 11 items and asks for a missing schedule the same day.', tag: 'Agents', icon: 'agents', photo: 'financialservices-commercial-lending-moment2.jpg' },
        { color: '#0e7490', time: 'Day 5', title: 'The memo', body: 'Cowork drafts the credit memo from the package, not from scratch; the analyst checks every number.', tag: 'Copilot', icon: 'copilot', photo: 'financialservices-commercial-lending-moment3.jpg' },
        { color: '#3b82f6', time: 'Day 8', title: 'The decision', body: 'A credit officer reviews the summarized file and approves the line with two conditions.', tag: 'Copilot', icon: 'copilot', photo: 'financialservices-commercial-lending-moment4.jpg' },
        { color: '#0e7490', time: 'Day 14', title: 'The funding', body: 'Both conditions clear, the line is funded, and a treasury-services opportunity is already drafted.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'financialservices-commercial-lending-moment5.jpg' },
      ],
      today: ['Documents chased by email', 'Credit memos written from scratch', 'Conditions in spreadsheets', 'Six weeks to fund'],
      after: ['Checklist sent <b>before the call ends</b>', 'Documents checked <span class="ev">as they arrive</span>', 'Memo drafted from the package', 'Funded in two weeks'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Drafts and summarizes', steps: ['Opens the opportunity and sends the checklist', 'Drafts the first credit memo from the package', 'Summarizes the file for credit review', 'Drafts the next-opportunity note'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Collects documents', steps: ['Document agent requests and checks every item', 'Flags missing schedules the same day', 'Tracks closing conditions as tasks', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Sales holds the client and the loan opportunity', 'Customer\u00a0Service tracks documents and conditions', 'The loan system holds the credit decision', 'Won deal and next opportunity recorded'], footer: 'Sales and Customer\u00a0Service.' },
      ],
      kpis: [
        { color: '#0e7490', big: '14 days', label: 'Request to funded', sub: 'Was 6 weeks' },
        { color: '#8b5cf6', big: 'Same day', label: 'Missing documents requested', sub: 'Not weeks later' },
        { color: '#3b82f6', big: 'Hours', label: 'To a first memo draft', sub: 'Not days' },
        { color: '#0f172a', big: '1', label: 'Next opportunity from the deal', sub: 'Treasury services' },
      ],
      askerLabel: 'Sophie Laurent asks', askPrompt: 'Draft the credit memo for Northwind Logistics.',
      demoLinkIcon: 'sales', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Sales and Customer\u00a0Service, Contoso tenant. Starts at 9:10 AM, the plan.',
    }),
    outcome({
      slug: 'insurance-claims',
      title: 'Insurance claims',
      subtitle: 'A claim reported once, documented by the customer, and settled by an adjuster with the full picture',
      role: 'Claims Adjuster', roleGroup: 'Insurance',
      accent: accentFor.f2, cardImg: 'financialservices-outcome2-card.jpg', faceImg: 'financialservices-outcome2-face.jpg', filmLen: '0:53',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'service', label: 'Contact center' }, { key: 'finance', label: 'Finance' }],
      hgroup1: 'Insurance', hgroup2: 'claims',
      problem: 'A customer reports a claim by phone, then emails photos and estimates. The adjuster rebuilds the story, the customer calls for updates, and simple claims take weeks to pay.',
      kpiHeadline: '2.1 days average to pay', kpiSub: 'Also moves: 1 chat to report a claim, 70% fewer status calls, 1,012 of 1,240 storm claims paid in a week',
      role2: 'Claims Adjuster', company: 'Contoso Financial Group',
      momentsHeadline: "Natalie's week, in five moments", momentsSub: 'From the hailstorm report to the leadership view. Each moment shows what does the work.',
      moments: [
        { color: '#7c3aed', time: 'Sun 4:10 PM', title: 'The report', body: 'Hail damages a customer\u2019s car; a claims agent takes the report, photos and shop preference in one chat.', tag: 'Agents', icon: 'agents', photo: 'financialservices-insurance-claims-moment1.jpg' },
        { color: '#c026d3', time: 'Mon 8:30 AM', title: 'The file', body: 'Natalie opens the claim to find coverage, the shop estimate and the waived glass deductible already summarized.', tag: 'Copilot', icon: 'copilot', photo: 'financialservices-insurance-claims-moment2.jpg' },
        { color: '#7c3aed', time: 'Mon 9:00 AM', title: 'The decision', body: 'Natalie approves a $3,610 settlement; Cowork drafts and sends the settlement letter.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'financialservices-insurance-claims-moment3.jpg' },
        { color: '#3b82f6', time: 'Mon 2:00 PM', title: 'The payment', body: 'The repair shop is paid that afternoon; 186 storm claims clear the same day, one held for a second approval.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'financialservices-insurance-claims-moment4.jpg' },
        { color: '#c026d3', time: 'Friday', title: 'The storm view', body: 'Leadership sees the whole hailstorm: 1,240 reported, 1,012 paid, average 2.1 days, status calls down 70%.', tag: 'Copilot', icon: 'copilot', photo: 'financialservices-insurance-claims-moment5.jpg' },
      ],
      today: ['Claims reported by phone', 'Photos by email', 'Customers call for status', 'Weeks to pay'],
      after: ['Reported <b>in one chat</b> with photos', 'The whole claim <span class="ev">in one summary</span>', 'Updates sent automatically', 'Paid in days'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Summarizes and reviews', steps: ['Summarizes coverage, estimate and deductible', 'Drafts the settlement letter', 'Builds the weekly storm view', 'Flags the claim needing a second approval'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Reports and informs', steps: ['Claims agent takes the first report with photos', 'Opens the claim case automatically', 'Keeps the customer updated at every step', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Customer\u00a0Service holds the claim, coverage and settlement', 'Contact\u00a0Center runs the conversations', 'Finance pays the claim as a vendor payment', 'Payment linked to the claim case'], footer: 'Customer\u00a0Service and Finance.' },
      ],
      kpis: [
        { color: '#7c3aed', big: '2.1 days', label: 'Average to pay', sub: 'Not weeks' },
        { color: '#8b5cf6', big: '1 chat', label: 'To report a claim', sub: 'Not phone then email' },
        { color: '#3b82f6', big: '70%', label: 'Fewer status calls', sub: 'Updates sent automatically' },
        { color: '#0f172a', big: '1,012 of 1,240', label: 'Storm claims paid in a week', sub: 'Catastrophe-scale' },
      ],
      askerLabel: 'Natalie Cruz asks', askPrompt: 'Summarize claim CL-90412.',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Contact\u00a0Center and Finance, Contoso tenant. Starts at 11:30 AM, the claims.',
    }),
    outcome({
      slug: 'client-onboarding',
      title: 'Client onboarding',
      subtitle: 'Documents collected once, checks done in order, and the client banking by day two',
      role: 'Client Onboarding Specialist', roleGroup: 'Business onboarding',
      accent: accentFor.f3, cardImg: 'financialservices-outcome3-card.jpg', faceImg: 'financialservices-outcome3-face.jpg', filmLen: '0:56',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'sales', label: 'Sales' }, { key: 'service', label: 'Customer service' }],
      hgroup1: 'Client', hgroup2: 'onboarding',
      problem: 'A new business client signs up. Ownership forms, IDs and documents arrive in pieces, compliance checks wait for the last one, and the client cannot use the account for weeks.',
      kpiHeadline: '2 days to open, was 14', kpiSub: 'Also moves: same hour onboarding started, 0 documents asked for twice, complete audit trail on the case',
      role2: 'Client Onboarding Specialist', company: 'Contoso Financial Group',
      momentsHeadline: "Elena's two days, in five moments", momentsSub: 'From the won deal to the welcome note. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: 'Day 1, 9:00 AM', title: 'The win', body: 'A new client says yes; the onboarding case opens the same hour with the right checklist.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'financialservices-client-onboarding-moment1.jpg' },
        { color: '#60a5fa', time: 'Day 1, 9:30 AM', title: 'The documents', body: 'The client gets one list and uploads once; an onboarding agent checks 7 of 8 items and requests the missing ID.', tag: 'Agents', icon: 'agents', photo: 'financialservices-client-onboarding-moment2.jpg' },
        { color: '#0e7490', time: 'Day 1, 2:00 PM', title: 'The check', body: 'Elena confirms a complete, consistent file before compliance ever sees it.', tag: 'Copilot', icon: 'copilot', photo: 'financialservices-client-onboarding-moment3.jpg' },
        { color: '#3b82f6', time: 'Day 2, 10:00 AM', title: 'The approval', body: 'A compliance officer approves with the summary, documents and screening results in one place.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'financialservices-client-onboarding-moment4.jpg' },
        { color: '#60a5fa', time: 'Day 2, 3:00 PM', title: 'The welcome', body: 'Accounts open and the client is banking the same afternoon; a next opportunity is already noted.', tag: 'Copilot', icon: 'copilot', photo: 'financialservices-client-onboarding-moment5.jpg' },
      ],
      today: ['Checklists in spreadsheets', 'Missing forms found late', 'Clients asked twice', 'Two weeks to open'],
      after: ['Checklist starts <b>when the deal is won</b>', 'Documents checked <span class="ev">as they arrive</span>', 'Complete file before compliance', 'Banking on day two'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Checks and wraps up', steps: ['Confirms the file is ready for compliance', 'Checks owner names match across forms', 'Drafts the welcome note', 'Shows the next opportunity'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Collects documents', steps: ['Onboarding agent requests every document', 'Checks each upload against the checklist', 'Requests missing items right away', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Sales holds the won deal and next opportunity', 'Customer\u00a0Service holds the onboarding case', 'Compliance approval recorded for audit', 'Core banking opens the accounts'], footer: 'Sales and Customer\u00a0Service.' },
      ],
      kpis: [
        { color: '#0e7490', big: '2 days', label: 'To open, was 14', sub: 'Same hour onboarding started' },
        { color: '#06b6d4', big: '0', label: 'Documents asked for twice', sub: 'One list, one upload' },
        { color: '#3b82f6', big: '8 of 8', label: 'Documents checked and matched', sub: 'Before compliance review' },
        { color: '#0f172a', big: 'Complete', label: 'Audit trail on the case', sub: 'Every decision recorded' },
      ],
      askerLabel: 'Elena Vargas asks', askPrompt: 'Is Woodgrove Bakery ready for compliance review?',
      demoLinkIcon: 'sales', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Sales and Customer\u00a0Service, Contoso tenant. Starts at 2:00 PM, the check.',
    }),
  ],
  successStories:   {
    "hero": {
      "kicker": "FROM THE FIELD · GENERALI FRANCE",
      "fig": "1.3 million",
      "headline": "calls resolved with no human intervention",
      "body": "3,700 employees use Microsoft 365 Copilot and about fifty Copilot Studio agents run, including a 24/7 voice assistant for claims calls.",
      "products": [
        "Microsoft 365 Copilot",
        "Copilot Studio"
      ],
      "href": "https://www.microsoft.com/en/customers/story/25382-generali-microsoft-365-copilot",
      "photoOut": "financialservices-ss-hero-photo.webp",
      "logoOut": "financialservices-ss-hero-logo.png"
    },
    "cards": [
      {
        "kicker": "ZURICH INSURANCE GROUP",
        "fig": "14,000 hours",
        "headline": "estimated saved over the next year",
        "body": "Commercial insurance teams use Copilot for Sales on Dynamics 365 Sales to keep CRM current and see relationship insights in Outlook and Teams.",
        "href": "https://www.microsoft.com/en/customers/story/23452-zurich-schweiz-microsoft-365-copilot-for-sales",
        "photoOut": "financialservices-ss-card1-photo.webp",
        "logoOut": "financialservices-ss-card1-logo.png"
      },
      {
        "kicker": "VIRGIN MONEY",
        "fig": "over 90%",
        "headline": "of customers get what they want from Redi",
        "body": "Redi, built in Copilot Studio, draws on the Dynamics 365 knowledge base and hands customers to live agents in Dynamics 365 Customer Service with the conversation attached.",
        "href": "https://www.microsoft.com/en/customers/story/1795836141096013038-virgin-money-dynamics-365-customer-service-banking-and-capital-markets-en-united-kingdom",
        "photoOut": "financialservices-ss-card2-photo.webp",
        "logoOut": "financialservices-ss-card2-logo.png"
      }
    ]
  },
};
