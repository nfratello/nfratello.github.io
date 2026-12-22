/* tools/fh150-gen/data/education.js — FH150, State, Local & Education.
 * Hero: Rev8 deck, word for word (persona Sunita Raghavan, research grant
 * to spend -- the lead outcome, matching outcome 1 of 3 on the live page).
 * Outcomes table / outcome pages / Success stories / Why Microsoft:
 * condensed from the LIVE Education page content (index.html +
 * Outcomes/index.html), never invented. The live page has 3 outcomes, not
 * 6 as this prompt's own count said for this industry -- same discrepancy
 * already found and flagged for Manufacturing; left at 3/3, flagged under
 * Needs Nick rather than inventing 3 more.
 * NEEDS NICK: unlike every other industry, the live Education page has no
 * Vision/90-second-story film (no Industry_Film_* or Vision_Poster asset
 * anywhere in Intelligent_Business_Process_Hub/Education/) and no Demo
 * day-in-the-life experience (no Demo/Education/ or Education/Day/
 * folder). Per FH150 rule 6, both are dropped rather than invented;
 * build.js was made to conditionally render the Vision card and the Demo
 * section only when visionPoster/demoPoster are supplied, verified not to
 * change output for the 8 industries already built.
 */
'use strict';
const accentFor = { ed1: '#0e7490', ed2: '#7c3aed', ed3: '#0e7490' };

function outcome(cfg) { return cfg; }

module.exports = {
  folderName: 'Education',
  displayName: 'State, Local &amp; Education',
  liveFolder: 'Education',
  accent: '#4338ca',
  heroPhoto: 'education-hero-wide.png', // wide letterbox crop up front (FH150 correction pattern) -- original near-square crop had zero horizontal pan room under background-size:cover
  heroPhotoPos: '100% 25%',
  headline: 'A new research award set up the day it arrives',
  heroBody: 'Copilot sets up the award, an agent watches every charge against the limit, and Dynamics\u00a0365 keeps the record.',
  personaRole: 'Director of Research Finance',
  personaCompany: 'Contoso University',
  // No Vision film exists for this industry on the live site (Needs Nick) -- omit visionPoster/visionLen so build.js drops the Vision card.
  // No Demo day-in-the-life exists for this industry either (Needs Nick) -- omit demoPoster/demoMoments so build.js drops the Demo section.
  demoScript: '',
  successStoryImg: 'education-success-stories.webp', // placeholder: real photo (University of South Carolina story), same pre-composite gap as other industries -- Needs Nick
  whyMicrosoftNoun: 'state, local and education',
  whyMicrosoftHeadline: 'Copilot is the UI for AI. Here is how it runs a campus.',
  whyMicrosoftBody: 'People first, agents on the busywork, one secure platform underneath. Three moves leading teams are making.',
  vizPeople: ['Research finance', 'Facilities', 'Student services', 'Leadership'],
  vizCopilotBody: 'One place to ask, plan and approve. Cowork carries out the multi-step work.',
  vizAgents: ['Award agent', 'Case agent', 'Schedule agent'],
  vizDyn365: [
    { icon: null, label: 'Finance' },
    { icon: null, label: 'Field\u00a0Service' },
    { icon: null, label: 'Customer\u00a0Service' },
    { icon: null, label: 'Contact\u00a0Center' },
  ],
  vizFooter: 'Connects to the systems the campus already runs.',
  mvCards: [
    { color: '#0e7490', color2: '#67e8f9', title: 'Copilot for every faculty and staff member', body: 'Faster answers for research finance, facilities and student services, in Copilot and Cowork.', link: 'See Microsoft\u00a0365 Copilot' },
    { color: '#6d28d9', color2: '#c4b5fd', title: 'Agents across awards, work orders and cases', body: 'Exception and service agents on top of the finance and student systems you already run.', link: 'See Copilot\u00a0Studio and Agent\u00a0365' },
    { color: '#002050', color2: '#93c5fd', title: 'Student and research data you can trust', body: 'Know which agents can reach student, award and campus data, and control it.', link: 'See Dynamics\u00a0365 and Microsoft Security' },
  ],
  runsOnFooter: 'Runs on: Cowork in Copilot plans the work. Agents are built in Copilot\u00a0Studio. Finance, Field\u00a0Service, Customer\u00a0Service and Contact\u00a0Center are Dynamics\u00a0365 apps.',

  outcomes: [
    outcome({
      slug: 'research-grant-to-spend',
      title: 'Research grant to spend',
      subtitle: 'A sponsored award set up as a project by noon, spent within its terms, and invoiced early',
      role: 'Director of Research Finance', roleGroup: 'Research finance',
      accent: accentFor.ed1, cardImg: 'education-outcome1-card.jpg', faceImg: 'education-outcome1-face.jpg', filmLen: '1:14',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'finance', label: 'Finance' }, { key: 'agents', label: 'Agents' }],
      hgroup1: 'Research grant', hgroup2: 'to spend',
      problem: 'Award notices sit in inboxes while researchers wait for a project number. Terms are retyped, unusual conditions are missed, and principal investigators cannot see what they are allowed to spend.',
      kpiHeadline: 'Same day award set up and checked against the terms', kpiSub: 'Also moves: $862,500 funding limit so no invoice goes over, 3 weeks early first quarterly invoice and report, 3 of 3 effort statements confirmed by the PI',
      role2: 'Director of Research Finance', company: 'Contoso University',
      momentsHeadline: "Sunita's day, in five moments", momentsSub: 'From the overnight award notice to the early invoice. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: '7:40 AM', title: 'The award', body: 'An $862,500 award notice lands overnight; an award setup agent drafts the grant, contract and project, holding one term for review.', tag: 'Agents', icon: 'agents', photo: 'education-research-grant-to-spend-moment1.jpg' },
        { color: '#6d28d9', time: '8:20 AM', title: 'The terms', body: 'Cowork compares the sponsor\u2019s terms with the standard setup and finds 4 differences, including a 15% indirect cost cap.', tag: 'Copilot', icon: 'copilot', photo: 'education-research-grant-to-spend-moment2.jpg' },
        { color: '#0e7490', time: '9:30 AM', title: 'The setup', body: 'The funding limit, cost share and year-1 budget are in place before the first charge; Sunita approves the budget.', tag: 'Agents', icon: 'agents', photo: 'education-research-grant-to-spend-moment3.jpg' },
        { color: '#3b82f6', time: '3:40 PM', title: 'The spend', body: 'The first equipment purchase is checked against the grant\u2019s budget line before it is ordered, with sponsor approval attached.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'education-research-grant-to-spend-moment4.jpg' },
        { color: '#0e7490', time: 'April 9', title: 'The invoice', body: 'The first quarterly invoice and report go out three weeks early, with effort statements confirmed by the PI.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'education-research-grant-to-spend-moment5.jpg' },
      ],
      today: ['Award notices retyped into the system', 'Unusual terms caught from memory', 'Researchers wait weeks for a project number', 'Invoices and effort rebuilt in spreadsheets'],
      after: ['Award notice becomes <b>a draft setup overnight</b>', 'Every term <span class="ev">compared with the setup</span>', 'Purchases checked against the grant budget', 'Invoice, report and effort in one view'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Checks and closes', steps: ['Compares sponsor terms with the standard setup', 'Shows the principal investigator what they can spend', 'Checks the quarter close in one view', 'Flags charges that do not belong'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Drafts the setup', steps: ['Award setup agent reads the notice overnight', 'Drafts the grant, contract and project', 'Holds unusual terms for review', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Finance holds the grant, funding limit and budget', 'Purchases checked against the grant budget', 'Timesheets and effort statements recorded', 'Sponsor invoice and report posted on time'], footer: 'Finance.' },
      ],
      kpis: [
        { color: '#0e7490', big: 'Same day', label: 'Award set up and checked against terms', sub: 'Not weeks' },
        { color: '#8b5cf6', big: '$862,500', label: 'Funding limit, so no invoice goes over', sub: 'Stops invoicing above the award' },
        { color: '#3b82f6', big: '3 weeks early', label: 'First quarterly invoice and report', sub: 'Not the last days' },
        { color: '#0f172a', big: '3 of 3', label: 'Effort statements confirmed by the PI', sub: 'Not rebuilt from spreadsheets' },
      ],
      askerLabel: 'Sunita Raghavan asks', askPrompt: 'A new research award just arrived. Set it up and check it against the terms.',
      demoLinkIcon: 'finance', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Finance, Contoso tenant. Starts at 9:30 AM, the setup.',
    }),
    outcome({
      slug: 'campus-facilities-work-orders',
      title: 'Campus facilities work orders',
      subtitle: 'From the first report of a cold exam hall to a first-visit fix, on the Friday before exams',
      role: 'Director of Facilities Operations', roleGroup: 'Facilities',
      accent: accentFor.ed2, cardImg: 'education-outcome2-card.jpg', faceImg: 'education-outcome2-face.jpg', filmLen: '1:11',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'service', label: 'Field service' }, { key: 'agents', label: 'Agents' }],
      hgroup1: 'Campus facilities', hgroup2: 'work orders',
      problem: 'Requests arrive by email, phone and hallway conversation. Dispatch cannot see which rooms host exams, technicians make a second trip for parts, and the same equipment fails again because nobody connects its history.',
      kpiHeadline: 'Before 11 AM heat back in the exam hall', kpiSub: 'Also moves: first-visit fix with the motor on the van, 0 sessions moved for building problems in exam week, 2 buildings with the same pump checked before Monday',
      role2: 'Director of Facilities Operations', company: 'Contoso University',
      momentsHeadline: "Odette's Friday, in five moments", momentsSub: 'From the 6 AM cold call to the exam-week review. Each moment shows what does the work.',
      moments: [
        { color: '#7c3aed', time: '6:20 AM', title: 'The request', body: 'Four exam rooms are cold; the Case Management Agent turns the coordinator\u2019s email into a high-priority case.', tag: 'Agents', icon: 'agents', photo: 'education-campus-facilities-work-orders-moment1.jpg' },
        { color: '#a78bfa', time: '6:35 AM', title: 'The impact', body: 'Cowork finds 38 exam sessions at risk, the likely cause and a spare motor in central stores, all in one brief.', tag: 'Copilot', icon: 'copilot', photo: 'education-campus-facilities-work-orders-moment2.jpg' },
        { color: '#7c3aed', time: '6:50 AM', title: 'The schedule', body: 'The certified technician is booked with the motor already on his van before 8 AM.', tag: 'Agents', icon: 'agents', photo: 'education-campus-facilities-work-orders-moment3.jpg' },
        { color: '#3b82f6', time: '8:10 AM', title: 'The fix', body: 'The technician arrives with the part and the pump\u2019s history; heat is back before 11 AM, fixed on the first visit.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'education-campus-facilities-work-orders-moment4.jpg' },
        { color: '#a78bfa', time: 'Day 7', title: 'The review', body: 'Exam week closes with 0 sessions moved for building problems, and a summer replacement plan for the pump model.', tag: 'Copilot', icon: 'copilot', photo: 'education-campus-facilities-work-orders-moment5.jpg' },
      ],
      today: ['Requests by email and phone, retyped', 'Exam rooms not visible to dispatch', 'Second trips for parts', 'Same equipment fails again'],
      after: ['Every request <b>becomes a case with a priority</b>', 'Exam impact known <span class="ev">in minutes</span>', 'Part on the van before the visit', 'Same equipment checked across campus'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Assesses the impact', steps: ['Shows exam impact, asset history and parts in one brief', 'Reviews the exam-week results', 'Drafts the follow-up checks across campus', 'Suggests the summer replacement plan'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Creates and schedules', steps: ['Case Management Agent fills in the case from the email', 'Scheduling agent proposes the right technician and part', 'Moves routine inspections to make room', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Customer\u00a0Service holds the request as a case', 'Field\u00a0Service holds the work order, assets and van stock', 'Inventory transfer moves the part to the van', 'Purchase orders cover the replacement motors'], footer: 'Customer\u00a0Service and Field\u00a0Service.' },
      ],
      kpis: [
        { color: '#7c3aed', big: 'Before 11 AM', label: 'Heat back in the exam hall', sub: 'Reported at 6:12 AM' },
        { color: '#8b5cf6', big: 'First visit', label: 'Fix, with the motor on the van', sub: 'No second trip' },
        { color: '#3b82f6', big: '0', label: 'Exam sessions moved for building problems', sub: 'Through all of exam week' },
        { color: '#0f172a', big: '2', label: 'Buildings with the same pump checked', sub: 'Before Monday' },
      ],
      askerLabel: 'Odette Fournier asks', askPrompt: 'What does the Harrow Hall heating failure mean for exams?',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Field\u00a0Service, Contoso tenant. Starts at 6:35 AM, the impact.',
    }),
    outcome({
      slug: 'student-services-case-to-resolution',
      title: 'Student services case to resolution',
      subtitle: 'A financial aid problem that blocked spring registration, cleared across three offices before 10 AM',
      role: 'Director of Student Services', roleGroup: 'Student services',
      accent: accentFor.ed3, cardImg: 'education-outcome3-card.jpg', faceImg: 'education-outcome3-face.jpg', filmLen: '1:14',
      runsOn: [{ key: 'cowork', label: 'Cowork' }, { key: 'service', label: 'Contact center' }, { key: 'agents', label: 'Agents' }],
      hgroup1: 'Student services', hgroup2: 'case to resolution',
      problem: 'A registration hold is often a financial aid or billing problem in disguise. The student calls one office, is sent to another, and waits while each looks at its own screen. Classes fill while the offices email each other.',
      kpiHeadline: '1 hr 56 min from first chat to a resolved case', kpiSub: 'Also moves: 3 offices, one case, one answer, 4 seats left in her class when she registered, 63 students with the same problem found the next morning',
      role2: 'Director of Student Services', company: 'Contoso University',
      momentsHeadline: "Amani's morning, in five moments", momentsSub: 'From the student\u2019s first chat to the next-morning pattern. Each moment shows what does the work.',
      moments: [
        { color: '#0e7490', time: '7:45 AM', title: 'The question', body: 'A nursing student asks why she cannot register; the AI agent explains her hold and hands her to a person with the transcript.', tag: 'Agents', icon: 'agents', photo: 'education-student-services-case-to-resolution-moment1.jpg' },
        { color: '#60a5fa', time: '8:05 AM', title: 'The cause', body: 'Cowork finds the real cause in another office\u2019s queue: a tax form uploaded six days ago, still unreviewed.', tag: 'Copilot', icon: 'copilot', photo: 'education-student-services-case-to-resolution-moment2.jpg' },
        { color: '#0e7490', time: '8:30 AM', title: 'The offices', body: 'Financial Aid and Student Accounts act in one connected Teams chat, each in its own system, without passing the student along.', tag: 'Dynamics\u00a0365', icon: 'dynamics365', photo: 'education-student-services-case-to-resolution-moment3.jpg' },
        { color: '#3b82f6', time: '9:20 AM', title: 'The answer', body: 'Cowork drafts one plain reply with what changed and a link to register; the student registers with 4 seats left.', tag: 'Copilot', icon: 'copilot', photo: 'education-student-services-case-to-resolution-moment4.jpg' },
        { color: '#60a5fa', time: 'Next morning', title: 'The pattern', body: '63 students are found stuck the same way; the 27 with closing classes go to Financial Aid first.', tag: 'Copilot', icon: 'copilot', photo: 'education-student-services-case-to-resolution-moment5.jpg' },
      ],
      today: ['Students sent between offices', 'Each office sees only its own system', 'Questions passed along by email', 'Stuck students found when they complain'],
      after: ['One case, <b>shared by every office</b>', 'Root cause found <span class="ev">in minutes</span>', 'Each office acts in its own system, in one chat', 'Students with the same problem found first'],
      lanes: [
        { color: '#e879f9', icon: 'copilot', label: 'Copilot \u00b7 Cowork', title: 'Finds the cause', steps: ['Finds the real cause across aid and billing', 'Drafts the plain-words reply to the student', 'Finds other students stuck the same way', 'Reviews the outreach plan'], footer: 'Approved in one step.' },
        { color: '#a78bfa', icon: 'agents', label: 'Agents', title: 'Answers and hands off', steps: ['Customer Assist Agent explains the hold and hands off', 'Case Management Agent creates the case', 'Knowledge Management Agent drafts the article', 'Hands exceptions to a person'], footer: 'Built in Copilot\u00a0Studio, governed in Agent\u00a0365.' },
        { color: '#60a5fa', icon: 'dynamics365', label: 'Dynamics\u00a0365', title: 'Keeps the record', steps: ['Contact\u00a0Center runs the chat and the texts', 'Customer\u00a0Service holds the case and connected Teams chat', 'Security roles mask sensitive columns like aid amounts', 'Knowledge base keeps the answer for next time'], footer: 'Contact\u00a0Center and Customer\u00a0Service.' },
      ],
      kpis: [
        { color: '#0e7490', big: '1 hr 56 min', label: 'First chat to resolved case', sub: 'Not days' },
        { color: '#06b6d4', big: '3 offices', label: 'One case, one answer', sub: 'Not three retellings' },
        { color: '#3b82f6', big: '4 seats', label: 'Left in her class when she registered', sub: 'Before it filled' },
        { color: '#0f172a', big: '63', label: 'Students with the same problem found next morning', sub: 'Before they call' },
      ],
      askerLabel: 'Amani Kariuki asks', askPrompt: 'What is really blocking Yuki\u2019s spring registration?',
      demoLinkIcon: 'service', demoLinkTitle: 'Try the Dynamics\u00a0365 demo', demoLinkBody: 'Contact\u00a0Center and Customer\u00a0Service, Contoso tenant. Starts at 8:05 AM, the cause.',
    }),
  ],
  successStories:   {
    "hero": {
      "kicker": "FROM THE FIELD · UNIVERSITY OF SOUTH CAROLINA",
      "fig": "84%",
      "headline": "of users save one to five hours a week",
      "body": "Faculty, staff and students across many departments use Microsoft 365 Copilot, reporting weekly time savings and higher-quality work.",
      "products": [
        "Microsoft 365 Copilot"
      ],
      "href": "https://www.microsoft.com/en/customers/story/25399-university-of-south-carolina-microsoft-365-copilot/",
      "photoOut": "education-ss-hero-photo.webp",
      "logoOut": "education-ss-hero-logo.png"
    },
    "cards": [
      {
        "kicker": "CALIFORNIA STATE UNIVERSITY SAN MARCOS",
        "fig": "50%",
        "headline": "faster email response times",
        "body": "CSUSM brought student conversations on every channel into one profile with Dynamics 365 Contact Center, Customer Service, Customer Insights and Copilot Studio.",
        "href": "https://www.microsoft.com/en/customers/story/26714-california-state-university-san-marcos-dynamics-365-contact-center",
        "photoOut": "education-ss-card1-photo.webp",
        "logoOut": "education-ss-card1-logo.png"
      },
      {
        "kicker": "UNIVERSITY OF LEICESTER",
        "fig": "312 hours",
        "headline": "saved per year on enquiry handling",
        "body": "Admissions enquiries run on Dynamics 365, halving processing time, and Citizen, a Copilot Studio agent, answers student questions around the clock.",
        "href": "https://www.microsoft.com/en/customers/story/23345-university-of-leicester-dynamics-365",
        "photoOut": "education-ss-card2-photo.webp",
        "logoOut": "education-ss-card2-logo.png"
      }
    ]
  },
};
