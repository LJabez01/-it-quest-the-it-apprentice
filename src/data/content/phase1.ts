import type { Lesson, Mission } from '../../types';

// ============================================================
// PHASE 1 — IT QUEST HQ (Orientation + professional mindset)
// ============================================================

export const PHASE1_LESSONS: Lesson[] = [
  {
    id: 'hq-1',
    worldId: 'hq',
    order: 1,
    title: 'Welcome to IT Quest, Apprentice!',
    subtitle: 'The IT technician mindset: ask before you fix',
    minutes: 10,
    xp: 80,
    coins: 20,
    skill: 'professional',
    scenario: {
      speaker: 'Migs',
      role: 'Senior IT Technician and your mentor',
      text:
        "Hey, welcome to the team! I'm Migs, and I'll be your mentor during your OJT here at Bayanihan Corp. It's only your first day, but we already have a call: Liza from HR says \"The printer isn't working!\" and she sounds pretty stressed. Before we move, I want to see how you think.",
    },
    explore: {
      prompt: 'If you were the one walking over to Liza right now, what would you do first?',
      options: [
        { id: 'a', text: 'Restart the printer and her computer right away.', reply: "A restart might help, but we don't know the problem yet. You could waste time, or even lose her print jobs." },
        { id: 'b', text: 'Stay calm, listen, and ask questions about the problem first.', reply: 'Nice! That is the mindset of a great technician. Information before action.', correct: true },
        { id: 'c', text: 'Install a new printer driver just to be sure.', reply: "That's too early. The driver may not be the problem at all — maybe the printer is just turned off." },
        { id: 'd', text: 'Tell her to call the printer supplier instead.', reply: "Hmm, our job is to help first. We only escalate when it's really needed." },
      ],
    },
    understand: [
      { type: 'p', text: 'An **IT technician\'s** job isn\'t just "fixing computers." Your real job is **helping people get back to work** using technology.' },
      { type: 'h', text: 'The 3 core habits of a great IT technician' },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Listen and ask.** The user has the most information about the problem. Ask *when it started*, *what the error message says*, and *whether anything changed* before it happened.',
          "**Think systematically.** Don't guess. Gather evidence, test one solution at a time, and verify that it's fixed.",
          '**Document what you did.** Write the problem, cause, and solution in the ticket. It helps a lot the next time the issue happens.',
        ],
      },
      { type: 'tip', tone: 'tip', text: "A stressed user is not your enemy. When you stay calm and speak clearly, it's easier for them to give you the right information." },
      { type: 'h', text: 'How IT Quest works' },
      { type: 'p', text: "Every lesson here follows a **learning cycle**: *Scenario → Explore → Understand → Experiment → Challenge → Explain → Feedback → Apply*. You won't just memorize — you'll use simulations, type real SQL and Python, and explain things in your own words." },
      { type: 'tip', tone: 'info', text: "XP is based on your **performance**. If you replay a lesson, you only earn XP for *improving* your best score — so there's no XP farming here. Hints cost a little score, but it's fine to use them — learning matters more." },
      { type: 'compare', left: { title: 'Good questions for the user', items: ['"When did this start?"', '"Did you see an error message?"', '"Did anything change before it happened?"', '"Is it just you, or others too?"'] }, right: { title: 'Not very helpful', items: ['"What did you do to it?" (sounds like blaming)', '"What brand is your mouse?" (irrelevant)', '"Why can\'t you just fix it?"', '"Do you know your IP?" (too technical)'] } },
    ],
    experiment: {
      intro: 'Talk to Liza in the **simulated chat**. Choose questions that help diagnose the printer problem. Notice what information you get from each question.',
      widget: { id: 'support-chat', scenario: 'printer' },
      goals: [
        { event: 'chat:relevant-3', label: 'Ask at least 3 relevant questions' },
        { event: 'chat:summary', label: 'Read the summary of the information you gathered' },
      ],
    },
    challenges: [
      {
        id: 'hq1-c1',
        kind: 'choice',
        skill: 'professional',
        concept: 'User communication',
        prompt: 'An angry user says: "I\'ve been waiting forever! You\'re so slow!" What is the best first response?',
        options: [
          { id: 'a', text: '"Well, you\'re not the only one with a problem here."', feedback: "Even if it's true, it only makes the situation worse. It doesn't address their concern." },
          { id: 'b', text: '"I\'m sorry for the wait. Let me help you right now — can you tell me what happened?"', correct: true },
          { id: 'c', text: '"Just restart it first."', feedback: "Too quick and dismissive. You don't know the problem yet." },
          { id: 'd', text: 'Ignore the complaint and go straight to the computer.', feedback: "It's important to acknowledge how the user feels so they'll cooperate with the troubleshooting." },
        ],
        hints: ['Think: what does a stressed person need before they can give clear information?', 'A good response has *acknowledgement* + *action* + *a question*.'],
        explanation: 'Acknowledging the user ("I\'m sorry for the wait") calms them down, and an open-ended question gives you the information you need to troubleshoot.',
      },
      {
        id: 'hq1-c2',
        kind: 'classify',
        skill: 'professional',
        concept: 'Asking diagnostic questions',
        prompt: 'Classify the questions: which ones **help** diagnose the problem and which ones **don\'t**?',
        categories: ['Helpful', 'Not helpful'],
        items: [
          { id: '1', text: '"When did it last work properly?"', category: 'Helpful' },
          { id: '2', text: '"What exact error message did you see?"', category: 'Helpful' },
          { id: '3', text: '"What\'s your favorite printer color?"', category: 'Not helpful' },
          { id: '4', text: '"Is anyone else in your department unable to print?"', category: 'Helpful' },
          { id: '5', text: '"Why did you print so many pages?"', category: 'Not helpful' },
          { id: '6', text: '"Did anything change in the setup before this happened?"', category: 'Helpful' },
        ],
        hints: ['A good diagnostic question helps you learn the *timeline*, *scope*, or *evidence* of the problem.', "Questions that blame the user or have nothing to do with the symptoms don't help."],
        explanation: 'Timeline ("when"), evidence ("error message"), scope ("anyone else?") and recent changes ("did anything change?") are the most useful information for narrowing down possible causes.',
      },
    ],
    explain: {
      prompt: 'In your own words: Why is it important to **ask the user questions first** before fixing anything? Give an example of a good question.',
      rubric: [
        { concept: 'Gathering information', keywords: ['info', 'information', 'learn', 'find out', 'understand', 'details', 'evidence', 'clue', 'know'], hint: 'What do you get from asking questions?' },
        { concept: 'Avoiding guesses / wrong fixes', keywords: ['guess', 'wrong', 'waste', 'time', 'right solution', 'correct', 'root cause', 'cause', 'assume'], hint: 'What happens if you just guess?' },
        { concept: 'Example question', keywords: ['when', 'error', 'changed', 'start', 'started', 'anyone else', 'others', 'message', '?'], hint: 'Give one concrete question you would ask.' },
      ],
      minWords: 15,
      sample: 'It is important to ask first because the user has the most information about what happened. If I don\'t ask, I might guess and waste time on the wrong solution. An example of a good question: "When did this start, and did you see any error message?"',
    },
    apply: {
      intro: 'A different scenario: Ben from Accounting is calling.',
      challenge: {
        id: 'hq1-apply',
        kind: 'choice',
        skill: 'professional',
        concept: 'Asking diagnostic questions',
        prompt: 'Ben says: "I can\'t open the Accounting shared folder." Which is the **best first set of questions**?',
        options: [
          { id: 'a', text: '"What OS do you have? Which Windows version? How many GB of RAM?"', feedback: "Might be relevant later, but it's too technical and doesn't address the symptoms yet." },
          { id: 'b', text: '"When did you last open it? What error do you see? Can your coworkers get in?"', correct: true },
          { id: 'c', text: '"Are you sure you\'re clicking the right thing?"', feedback: "Sounds like you're blaming the user. Better to ask about the symptoms." },
          { id: 'd', text: '"Do you want us to just replace your computer?"', feedback: 'A very drastic solution with no basis yet.' },
        ],
        hints: ['Look for the set of questions that covers *timeline*, *error*, and *scope*.'],
        explanation: "Timeline + error message + scope is the fastest way to tell whether it's a single-user problem (e.g. permissions) or a whole-department problem (e.g. server or network).",
      },
    },
  },
  {
    id: 'hq-2',
    worldId: 'hq',
    order: 2,
    title: 'Support Tickets and Priority',
    subtitle: 'How to triage tickets and document properly',
    minutes: 10,
    xp: 80,
    coins: 20,
    skill: 'professional',
    scenario: {
      speaker: 'Migs',
      role: 'Senior IT Technician',
      text:
        "It's only 9 AM and we already have five tickets in the queue! Someone can't log in, someone's mouse is broken, and someone says the whole billing system is down. There's only one of us, so we need to decide: which one comes first?",
    },
    explore: {
      prompt: 'How do you think tickets should be prioritized?',
      options: [
        { id: 'a', text: 'First come, first served — whoever reported first.', reply: 'Sounds fair at first, but what if the last ticket is the entire company system being down?' },
        { id: 'b', text: 'Based on impact (how many are affected) and urgency (how soon it\'s needed).', reply: 'Your instinct is right! Impact + urgency is the basis of priority in real IT support.', correct: true },
        { id: 'c', text: 'Do the easiest ones first so more tickets get closed.', reply: 'Looks productive, but a critical problem could be left waiting. Not the best approach.' },
        { id: 'd', text: "Do the boss's ticket first.", reply: "Management matters, but the basis is still business impact — not who reported it." },
      ],
    },
    understand: [
      { type: 'term', term: 'Support Ticket', def: 'A record of a request or problem. It shows who reported it, what the issue is, how urgent it is, and what was done to resolve it.' },
      { type: 'p', text: 'Real IT offices use a **ticketing system** (e.g. Jira Service Management, Freshdesk, osTicket, or ServiceNow) so requests don\'t get lost and there\'s a history of problems.' },
      { type: 'h', text: 'Priority = Impact + Urgency' },
      {
        type: 'table',
        headers: ['Priority', 'Meaning', 'Example'],
        rows: [
          ['Critical', 'Many people or the whole business cannot work', 'The company-wide billing system is down'],
          ['High', 'An important function or group is affected', 'Payroll cannot print on payday'],
          ['Medium', 'One user is affected but has a workaround', "One employee's PC is slow"],
          ['Low', 'Minor inconvenience or request', 'Wants a new mouse pad / change the wallpaper'],
        ],
      },
      { type: 'h', text: 'What goes into good ticket documentation?' },
      { type: 'list', items: ['**Problem** — the symptoms according to the user', '**Investigation** — what you checked and what you found', '**Cause** — the root cause', '**Solution** — what you did', '**Verification** — how you confirmed it\'s fixed'] },
      { type: 'tip', tone: 'warn', text: '"Fixed." is NOT good documentation. If the problem comes back, the next technician learns nothing.' },
    ],
    experiment: {
      intro: "Try triaging this morning's ticket queue. Choose a priority for each ticket and read Migs's feedback.",
      widget: { id: 'ticket-triage' },
      goals: [{ event: 'triage:done', label: 'Set a priority for all 5 tickets' }],
    },
    challenges: [
      {
        id: 'hq2-c1',
        kind: 'order',
        skill: 'professional',
        concept: 'Ticket triage',
        prompt: 'Arrange the tickets from **most urgent** (top) to **least urgent** (bottom).',
        items: [
          { id: 'a', text: 'The whole Sales team cannot access the customer database before a deadline' },
          { id: 'b', text: 'A new HR staff member cannot log in and has a meeting in 30 minutes' },
          { id: 'c', text: "One employee's email loads slowly, but it still works" },
          { id: 'd', text: 'Request for a new wallpaper on the reception PC' },
        ],
        hints: ['How many people are affected by each ticket?', "A ticket that still has a workaround isn't as urgent as one where the user can't do anything."],
        explanation: 'A whole team with no access > one user who can\'t work and has a deadline > one user who is slow but working > a cosmetic request.',
      },
      {
        id: 'hq2-c2',
        kind: 'choice',
        skill: 'professional',
        concept: 'Documentation',
        prompt: 'Which is the **best** ticket documentation?',
        options: [
          { id: 'a', text: '"OK now."', feedback: 'No information about the problem, cause, or solution.' },
          { id: 'b', text: '"Printer issue. Fixed it."', feedback: 'Incomplete — how was it fixed? What was the cause?' },
          { id: 'c', text: '"User reported printer offline. Found the network cable unplugged at the back of the printer after it was moved to another desk. Reconnected it, printer came online, test print successful. Informed the user."', correct: true },
          { id: 'd', text: '"The printer again! That printer is always broken."', feedback: 'Emotional and has no technical value.' },
        ],
        hints: ['Look for the one with the problem, cause, solution, AND verification.'],
        explanation: 'The complete option has the symptoms, cause (unplugged cable), solution (reconnected it), and verification (test print). This is the standard for good ticket notes.',
      },
    ],
    explain: {
      prompt: 'Explain: How do you decide the **priority** of a ticket? Use an example.',
      rubric: [
        { concept: 'Impact (how many are affected)', keywords: ['impact', 'how many', 'affected', 'many', 'whole', 'entire', 'team', 'users', 'people', 'everyone'], hint: 'Mention how the number of affected people matters.' },
        { concept: 'Urgency (how soon)', keywords: ['urgency', 'urgent', 'deadline', 'immediately', 'quickly', 'soon', 'time', 'asap', 'critical'], hint: 'How does time or a deadline affect it?' },
        { concept: 'Workaround / business effect', keywords: ['workaround', 'work', 'business', 'company', 'still works', "can't use", 'cannot', 'productivity'], hint: 'What is the effect on work or the business?' },
      ],
      minWords: 15,
      sample: "I look at the impact — how many people are affected — and the urgency, meaning how soon it has to be fixed. For example, if the whole Sales team's system is down before a deadline, that's Critical because nobody can work. But if it's only one user and they have a workaround, it's just Medium or Low.",
    },
    apply: {
      intro: "A new ticket comes in while you're working on something else.",
      challenge: {
        id: 'hq2-apply',
        kind: 'choice',
        skill: 'professional',
        concept: 'Ticket triage',
        prompt: "You're fixing an intern's slow PC (Medium). Suddenly a ticket arrives: **\"The internet is down for the whole 3rd floor.\"** What should you do?",
        options: [
          { id: 'a', text: "Finish the intern's PC before looking at the new ticket.", feedback: 'A whole floor without internet has a much bigger impact than one slow PC.' },
          { id: 'b', text: 'Pause the Medium ticket (note where you left off), let the intern know, and prioritize the 3rd floor outage.', correct: true },
          { id: 'c', text: 'Tell the 3rd floor to wait until the afternoon.', feedback: "Many people can't work — they can't be made to wait that long." },
          { id: 'd', text: 'Ignore it because another technician might handle it.', feedback: "The ticket has to be acknowledged and handled or escalated — you can't assume." },
        ],
        hints: ['How many people are affected by each ticket?', 'Can the Medium ticket be continued later?'],
        explanation: "The whole-floor outage has higher priority. But stay professional: document where you left off on the first ticket and tell the user so they aren't left wondering.",
      },
    },
  },
];

export const PHASE1_MISSION: Mission = {
  id: 'mission-hq',
  worldId: 'hq',
  title: 'Your First Ticket',
  subtitle: 'A printer problem in HR — use the right troubleshooting mindset',
  briefing:
    "This is your first real ticket! Investigate the problem, talk to the user, find the cause, and resolve it. Remember: you can't unlock the diagnosis until you've gathered enough evidence.",
  xp: 150,
  coins: 40,
  tickets: [
    {
      id: 'hq-t1',
      number: 'INC-0001',
      from: { name: 'Liza Mercado', dept: 'Human Resources', initials: 'LM' },
      subject: "Can't print to the HR printer",
      report: "Hi IT! I've been trying to print contracts for our new hires but nothing comes out of the printer. I need them before 11 AM. Please help!",
      priority: 'High',
      skill: 'professional',
      stages: [
        {
          type: 'investigate',
          title: 'Investigate',
          prompt: 'Ask Liza questions and check the available evidence. You need at least **3 relevant findings** before you can diagnose.',
          minRelevant: 3,
          questions: [
            { id: 'q1', q: 'When did it last work?', answer: 'It was fine yesterday afternoon. It only started this morning.', relevant: true },
            { id: 'q2', q: 'Did anything change in the office yesterday or this morning?', answer: 'Oh yes, maintenance moved the printer to the next desk this morning to make room for a new cabinet.', relevant: true },
            { id: 'q3', q: "Can the other HR staff print?", answer: "No, Joy and Mark can't either. Nothing comes out for any of us.", relevant: true },
            { id: 'q4', q: 'What brand is your ballpen?', answer: 'Huh? Why? ...Pilot, I think.', relevant: false },
            { id: 'q5', q: 'Have you tried buying a new printer?', answer: 'Not yet... do we really need to?', relevant: false },
          ],
          evidence: [
            { id: 'e1', label: "Print queue on Liza's PC", icon: 'ListOrdered', relevant: true, note: 'Print queue: 6 jobs stuck, status "Printer offline".', blocks: [{ type: 'table', headers: ['Document', 'Status', 'Submitted'], rows: [['Contract_Reyes.pdf', 'Error - Printer offline', '8:42 AM'], ['Contract_Santos.pdf', 'Waiting', '8:44 AM'], ['Contract_Lim.pdf', 'Waiting', '8:45 AM'], ['(3 more)', 'Waiting', '8:47 AM']] }, { type: 'tip', tone: 'info', text: 'Printer status in Windows: **Offline** — the PC cannot reach the printer.' }] },
            { id: 'e2', label: 'Physical check of the printer', icon: 'Printer', relevant: true, note: 'The printer is ON and has paper, but the network (LAN) cable is hanging loose and not plugged into the wall port.', blocks: [{ type: 'p', text: 'The printer is **ON**, the power light is green, and there is paper in the tray. At the back: the **network (LAN) cable** is hanging loose — it was not plugged back into the wall port after the printer was moved. The printer\'s network light is **off**.' }] },
            { id: 'e3', label: 'Ink/Toner level', icon: 'Droplet', relevant: false, note: 'Toner 64% — still fine.', blocks: [{ type: 'p', text: 'Toner level: **64%**. No low-toner warning.' }] },
            { id: 'e4', label: 'PC wallpaper settings', icon: 'Image', relevant: false, note: 'The wallpaper has nothing to do with printing.', blocks: [{ type: 'p', text: 'Default Windows wallpaper. This has nothing to do with printing.' }] },
          ],
        },
        {
          type: 'challenge',
          title: 'Diagnosis',
          challenge: {
            id: 'hq-t1-diag',
            kind: 'choice',
            skill: 'professional',
            concept: 'Root cause analysis',
            prompt: 'Based on the evidence, what is the **most likely cause** of the problem?',
            options: [
              { id: 'a', text: 'The printer is out of toner.', feedback: 'According to the evidence, the toner is still at 64%. This is not the cause.' },
              { id: 'b', text: "Liza's computer is broken.", feedback: "The other HR staff can't print either, so it's not just one PC's problem." },
              { id: 'c', text: 'The printer\'s network cable came unplugged when it was moved, so it is offline on the network.', correct: true },
              { id: 'd', text: 'A new printer driver is needed.', feedback: 'It worked yesterday and no driver changed. The "offline" status + the loose cable are much stronger evidence.' },
            ],
            hints: ['What changed between yesterday (working) and today (broken)?', "Look at the physical check: what isn't connected?"],
            explanation: 'All the clues point to one cause: the printer was moved → the LAN cable came unplugged → the printer is offline for every PC.',
          },
        },
        {
          type: 'challenge',
          title: 'Solution',
          challenge: {
            id: 'hq-t1-sol',
            kind: 'order',
            skill: 'professional',
            concept: 'Resolution steps',
            prompt: 'Arrange the correct steps to resolve and close the ticket.',
            items: [
              { id: '1', text: "Plug the printer's LAN cable back into the wall port" },
              { id: '2', text: 'Wait for the printer to come online (network light, Windows status)' },
              { id: '3', text: 'Check the print queue — resume or restart the stuck jobs' },
              { id: '4', text: 'Do a test print with Liza to verify' },
              { id: '5', text: 'Document the cause and solution in the ticket, then close it' },
            ],
            hints: ['Fix the cause before verifying.', 'Documentation always comes last, after verification.'],
            explanation: 'Fix the cause → wait for the system to recover → clean up side effects (stuck jobs) → verify with the user → document.',
          },
        },
        {
          type: 'explain',
          title: 'Ticket notes',
          spec: {
            prompt: 'Write your **ticket resolution notes** for INC-0001 (problem, cause, solution, verification).',
            rubric: [
              { concept: 'Problem', keywords: ['print', 'offline', "can't print", 'cannot print', 'nothing comes out', 'stuck'], hint: 'What problem was reported?' },
              { concept: 'Cause', keywords: ['cable', 'lan', 'unplugged', 'disconnected', 'moved', 'loose', 'network'], hint: 'What was the root cause?' },
              { concept: 'Solution', keywords: ['plugged', 'plug', 'reconnect', 'reconnected', 'connected', 'connect', 'reattached'], hint: 'What did you do?' },
              { concept: 'Verification', keywords: ['test print', 'test', 'verify', 'verified', 'worked', 'works', 'successful', 'confirmed'], hint: 'How did you confirm it was fixed?' },
            ],
            minWords: 20,
            passRatio: 0.75,
            sample: "Problem: The whole HR team couldn't print; the printer showed offline in the print queue. Cause: The printer's LAN cable came unplugged when maintenance moved it. Solution: Plugged the LAN cable back in, the printer came online, and the stuck print jobs were resumed. Verification: Test print with Liza was successful.",
          },
        },
      ],
      resolution: 'INC-0001 resolved: the whole HR team can print again. Nice first ticket, apprentice!',
    },
  ],
};
