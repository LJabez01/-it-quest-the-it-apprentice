import type { Lesson, Mission } from '../../types';

// ============================================================
// PHASE 7 — QA TESTING LAB (Manual QA → Playwright automation)
// The application under test is "ShopLite", a demo web store that runs in
// an iframe in your browser (src/features/qa/shopApp.ts). Builds can have
// planted defects, so bug hunts are real and automated tests can be graded
// on whether they CATCH a bug (pass on the fixed build, fail on the buggy one).
// Playwright challenges run in a browser-based, Playwright-style runner.
// ============================================================

const QA = 'qa' as const;

/** Reused in starters: log in as the test user. */
const LOGIN_HOOK = `test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('qa@shoplite.test');
  await page.getByLabel('Password').fill('Test@123');
  await page.getByRole('button', { name: 'Log in' }).click();
});`;

export const PHASE7_LESSONS: Lesson[] = [
  // ---------------- 1. What QA really does ----------------
  {
    id: 'qa-1',
    worldId: 'qa',
    order: 1,
    title: 'What QA Really Does',
    subtitle: 'QA vs QC vs testing, the testing life cycle, test levels and types, and the 7 principles',
    minutes: 18,
    xp: 120,
    coins: 30,
    skill: QA,
    scenario: {
      speaker: 'Andrea Santos',
      role: 'QA Lead, ShopLite team',
      text: '"Welcome to the QA team! We test ShopLite, our online store. The developers often say \'it works on my machine\' — our job is to find out what REAL users will experience, before they do. Bugs found here cost minutes to fix. Bugs found by customers cost money, trust, and weekends."',
    },
    explore: {
      prompt: 'A developer tells you: "I tested it — the login works." What is the QA mindset here?',
      options: [
        { id: 'a', text: 'Great — mark it as tested and move on.', reply: '"It works" usually means "the happy path worked once, on my machine." QA asks: which cases were NOT tried?' },
        { id: 'b', text: 'Ask what exactly was tested, then test the paths that were not: wrong password, empty fields, invalid email, locked account, another browser.', reply: 'Exactly. Testers think about what can go wrong, not just what should go right. You will do this a lot in this phase.', correct: true },
        { id: 'c', text: 'Repeat exactly what the developer did to double-check.', reply: 'Repeating the same steps mostly finds the same result. The value of QA is in testing what was not tried.' },
        { id: 'd', text: 'Wait for users to report problems after release.', reply: 'That is the most expensive way to find bugs — and it hurts customers.' },
      ],
    },
    understand: [
      { type: 'term', term: 'Software testing', def: 'Running the software (or reviewing its documents) to **find defects** and check that it does what it should. A **defect (bug)** is a difference between expected and actual behavior.' },
      {
        type: 'table',
        headers: ['', 'Quality Assurance (QA)', 'Quality Control (QC) / Testing'],
        rows: [
          ['Focus', 'The PROCESS — prevent defects', 'The PRODUCT — find defects'],
          ['When', 'Throughout the whole project', 'Mostly after something is built'],
          ['Examples', 'Requirement reviews, coding standards, test strategy, checklists', 'Executing test cases, exploratory testing, bug reports'],
          ['Question it answers', '"Are we building it the right way?"', '"Does what we built actually work?"'],
        ],
      },
      { type: 'p', text: 'In job titles, "QA Engineer" or "QA Tester" usually covers both: you help prevent bugs (reviewing requirements early) AND you find them (testing the product).' },
      { type: 'h', text: 'Where testing fits: SDLC and STLC' },
      { type: 'p', text: 'The **SDLC** (Software Development Life Cycle) is how software gets built: requirements → design → development → testing → deployment → maintenance. Testing has its own cycle inside it, the **STLC** (Software Testing Life Cycle):' },
      { type: 'list', ordered: true, items: ['**Requirement analysis** — read the requirements, find what is testable and what is unclear.', '**Test planning** — scope, approach, tools, people, schedule, risks.', '**Test case design** — write test scenarios, test cases, and test data.', '**Test environment setup** — the server/build/accounts where testing happens.', '**Test execution** — run the tests, log results, report bugs, retest fixes.', '**Test closure** — summary report, metrics, lessons learned.'] },
      { type: 'compare', left: { title: 'Verification — "built right?"', items: ['Checks documents and code WITHOUT running the app (static)', 'Reviews, walkthroughs, inspections', 'Example: reviewing the checkout requirements for missing rules'] }, right: { title: 'Validation — "right thing built?"', items: ['Runs the actual software (dynamic)', 'Testing the app like a user', 'Example: placing an order to see if checkout really works'] } },
      { type: 'h', text: 'Test levels' },
      { type: 'table', headers: ['Level', 'What is tested', 'Usually done by'], rows: [['Unit', 'One function or component, in isolation', 'Developers'], ['Integration', 'Parts working together (e.g. app ↔ database, app ↔ payment API)', 'Developers / QA'], ['System', 'The whole application end to end', 'QA'], ['Acceptance (UAT)', 'Does it meet the business need? Can users do their work?', 'Clients / business users, with QA support']] },
      { type: 'h', text: 'Test types you will hear every day' },
      { type: 'table', headers: ['Type', 'Meaning'], rows: [['Functional', 'Does a feature do what the requirement says? (login, search, checkout)'], ['Non-functional', 'HOW well it works: performance, security, usability, accessibility, compatibility'], ['Smoke', 'A quick check that the most important features work at all on a new build — "is it worth testing further?"'], ['Sanity', 'A quick, focused check of one area after a small fix or change'], ['Regression', 'Re-testing existing features after a change, to make sure nothing that used to work broke'], ['Exploratory', 'Learning, designing, and testing at the same time — no script, guided by curiosity and a goal'], ['Retesting (confirmation)', 'Running the failed test again to confirm a specific bug was fixed']] },
      { type: 'h', text: 'The 7 testing principles (ISTQB)' },
      { type: 'list', ordered: true, items: ['**Testing shows the presence of defects, not their absence.** "No bugs found" ≠ "no bugs."', '**Exhaustive testing is impossible.** You cannot test every input — so you choose smartly (next lessons).', '**Early testing saves time and money.** A wrong requirement caught in a review costs almost nothing to fix.', '**Defects cluster together.** A few modules usually have most of the bugs — test them harder.', '**Pesticide paradox.** Running the same tests over and over stops finding new bugs — review and add tests.', '**Testing is context dependent.** A banking app and a game need very different testing.', '**Absence-of-errors fallacy.** A bug-free app that does not meet users\' needs is still a failure.'] },
      { type: 'tip', tone: 'info', text: 'These terms come from the **ISTQB Foundation Level** syllabus — the most common entry-level QA certification. Many PH companies (BPOs, banks, software houses) list it as "an advantage" in QA job posts.' },
    ],
    experiment: {
      intro: 'Meet ShopLite, the app you will test in this phase. Before testing anything, a good tester **learns the app like a user**. Log in with the test account shown on the page, find a product, add it to the cart, and complete a checkout. (This is the stable build — it should work.)',
      widget: { id: 'shoplite' },
      goals: [
        { event: 'qa:login-success', label: 'Log in with the test account' },
        { event: 'qa:add-to-cart', label: 'Add a product to the cart' },
        { event: 'qa:order-placed', label: 'Place an order through checkout' },
      ],
    },
    challenges: [
      {
        id: 'qa1-c1',
        kind: 'classify',
        skill: QA,
        concept: 'Test types',
        prompt: 'Sort each testing activity into its **test type**.',
        categories: ['Smoke', 'Regression', 'Exploratory', 'Non-functional'],
        items: [
          { id: 'a', text: 'A new build arrived: in 10 minutes, check that login, search, and checkout open and basically work.', category: 'Smoke' },
          { id: 'b', text: 'The promo code logic changed: re-run the existing cart and checkout tests.', category: 'Regression' },
          { id: 'c', text: 'Spend 30 minutes trying unusual things on the cart page and take notes.', category: 'Exploratory' },
          { id: 'd', text: 'Check that the Products page loads in under 2 seconds with 500 users at once.', category: 'Non-functional' },
          { id: 'e', text: 'Check that the store can be used with only a keyboard and a screen reader.', category: 'Non-functional' },
          { id: 'f', text: 'After a payment fix, run all the old order tests again in case something else broke.', category: 'Regression' },
        ],
        hints: ['Smoke = quick "is it alive?" check of the main features on a new build.', 'Regression = re-running existing tests after a change. Non-functional = HOW well (speed, accessibility, security).'],
        explanation: 'Smoke tests decide whether a build is even testable. Regression protects what already worked. Exploratory testing is unscripted learning + testing. Speed and accessibility are non-functional qualities.',
      },
      {
        id: 'qa1-c2',
        kind: 'order',
        skill: QA,
        concept: 'STLC',
        prompt: 'Put the phases of the **Software Testing Life Cycle (STLC)** in order.',
        items: [
          { id: 'a', text: 'Requirement analysis' },
          { id: 'b', text: 'Test planning' },
          { id: 'c', text: 'Test case design' },
          { id: 'd', text: 'Test environment setup' },
          { id: 'e', text: 'Test execution' },
          { id: 'f', text: 'Test closure' },
        ],
        hints: ['You cannot plan what you do not understand yet.', 'Execution comes after you have test cases AND an environment to run them in.'],
        explanation: 'Understand → plan → design → prepare the environment → execute → close. In real projects some of these overlap (environment setup often runs in parallel with test design), but this is the logical order.',
      },
      {
        id: 'qa1-c3',
        kind: 'choice',
        skill: QA,
        concept: 'Verification vs validation',
        prompt: 'Before any code is written, you read the checkout requirements and notice they never say what happens when the mobile number is invalid. You raise it in the team chat. What kind of activity is this?',
        options: [
          { id: 'a', text: 'Verification (static testing) — a review that prevents a defect early.', correct: true },
          { id: 'b', text: 'Validation — you ran the app to check it.', feedback: 'Nothing was run — there is no code yet. Running the app is validation.' },
          { id: 'c', text: 'Regression testing.', feedback: 'Regression re-tests existing features after a change.' },
          { id: 'd', text: 'Not testing at all — testers only test working software.', feedback: 'Reviewing requirements is one of the most valuable testing activities (principle: early testing).' },
        ],
        hints: ['Did you run the software?'],
        explanation: 'Reviewing documents without running the software is verification (static testing). Finding a missing rule now costs a message in chat; finding it after release costs a hotfix.',
      },
    ],
    explain: {
      prompt: 'In your own words: what is the difference between **QA** and **testing (QC)**, and why should testers get involved **early** in a project?',
      rubric: [
        { concept: 'QA = process / prevention', keywords: ['process', 'prevent', 'prevention', 'avoid'], hint: 'What does QA focus on?' },
        { concept: 'Testing/QC = product / finding defects', keywords: ['product', 'find', 'detect', 'defect', 'bug', 'running the app', 'execute'], hint: 'What does testing focus on?' },
        { concept: 'Early = cheaper / easier to fix', keywords: ['early', 'cheaper', 'cost', 'less', 'requirement', 'before coding', 'easier'], hint: 'Why is it better to find problems early?' },
      ],
      minWords: 25,
      sample: 'QA focuses on the process and tries to prevent defects, for example by reviewing requirements and setting standards. Testing (QC) focuses on the product and finds defects by actually running the app. Testers should join early because a problem found in the requirements is much cheaper and easier to fix than one found after the code is written or released.',
    },
    apply: {
      intro: 'A different team, a familiar problem.',
      challenge: {
        id: 'qa1-apply',
        kind: 'choice',
        skill: QA,
        concept: 'Testing principles',
        prompt: 'A team has run the **same 40 regression tests** every sprint for a year. They always pass — yet users keep finding bugs in the cart. Which principle explains this, and what should the team do?',
        options: [
          { id: 'a', text: 'Pesticide paradox — review the tests and add new ones (new data, new paths, exploratory sessions) for the cart.', correct: true },
          { id: 'b', text: 'Exhaustive testing — run all possible inputs.', feedback: 'Exhaustive testing is impossible (principle 2).' },
          { id: 'c', text: 'Absence-of-errors fallacy — the tests are fine, users are wrong.', feedback: 'Users are finding real defects; the tests are not catching them.' },
          { id: 'd', text: 'Nothing — passing tests prove the cart has no bugs.', feedback: 'Testing shows the presence of defects, not their absence.' },
        ],
        hints: ['Like insects becoming immune to the same pesticide...'],
        explanation: 'Tests that never change stop finding new bugs. Keep the suite alive: add tests for areas with bugs (defect clustering), vary test data, and mix in exploratory testing.',
      },
    },
  },

  // ---------------- 2. Test cases ----------------
  {
    id: 'qa-2',
    worldId: 'qa',
    order: 2,
    title: 'Test Scenarios and Test Cases',
    subtitle: 'Write test cases anyone can run and get the same result',
    minutes: 20,
    xp: 130,
    coins: 30,
    skill: QA,
    scenario: {
      speaker: 'Andrea Santos',
      role: 'QA Lead',
      text: '"User story SL-12 — the login page — goes to testing this sprint. I need test cases. A good test case is one that ANY tester can run next month and get the same result — no guessing, no \'it works\'."',
    },
    explore: {
      prompt: 'Which of these is a well-written **expected result**?',
      options: [
        { id: 'a', text: 'Login works.', reply: 'How would two testers agree on "works"? It cannot clearly pass or fail.' },
        { id: 'b', text: 'The user should be able to log in successfully without problems.', reply: 'Still vague: what does the tester SEE that proves success?' },
        { id: 'c', text: 'The Products page opens and the header shows "Hi, QA Tester".', reply: 'Yes! It is observable and specific — anyone can check it the same way.', correct: true },
        { id: 'd', text: 'No bugs.', reply: 'That is a hope, not an expected result.' },
      ],
    },
    understand: [
      { type: 'compare', left: { title: 'Test scenario', items: ['WHAT to test — a one-line idea', 'e.g. "Verify login with invalid credentials"', 'Good for planning and coverage'] }, right: { title: 'Test case', items: ['HOW to test it — exact steps and data', 'e.g. steps 1–3 with qa@shoplite.test / Wrong123', 'One scenario → several test cases'] } },
      { type: 'h', text: 'Anatomy of a test case' },
      { type: 'table', headers: ['Field', 'What goes in it', 'Example'], rows: [['ID', 'Unique identifier', 'TC-LOGIN-004'], ['Title', 'What is being checked (specific)', 'Login fails with wrong password'], ['Requirement', 'Which requirement it covers (traceability)', 'SL-12 / R4'], ['Preconditions', 'What must be true before you start', 'Account qa@shoplite.test exists; user is logged out'], ['Steps', 'Numbered actions, one per line', '1. Open /login  2. Enter email and password  3. Click Log in'], ['Test data', 'Exact inputs', 'qa@shoplite.test / Wrong123'], ['Expected result', 'What the tester should SEE', '"Invalid email or password." appears; user stays on /login'], ['Actual result', 'Filled in during execution', '(what really happened)'], ['Status', 'Pass / Fail / Blocked / Not run', 'Fail → link the bug ID'], ['Priority', 'How important to run', 'High']] },
      { type: 'h', text: 'Positive and negative tests' },
      { type: 'compare', left: { title: 'Positive (happy path)', items: ['Valid input, expected use', 'Valid email + correct password → logged in', 'Proves the feature works'] }, right: { title: 'Negative', items: ['Invalid input or misuse', 'Empty password, wrong password, "abc" as email', 'Proves the feature fails SAFELY with a helpful message'] } },
      { type: 'p', text: 'Beginners write mostly positive tests. Experienced testers know that **most bugs hide in negative cases** — validation, error messages, limits, and unusual paths.' },
      { type: 'h', text: 'What makes a test case good' },
      { type: 'list', items: ['**Atomic** — checks one thing, so a failure points to one cause.', '**Repeatable** — exact steps and data; anyone gets the same result.', '**Observable expected result** — something you can see, not "works".', '**Independent** — does not depend on another test running first (set it up in preconditions).', '**Traceable** — linked to a requirement, so you can prove coverage.'] },
      { type: 'h', text: 'Traceability matrix (RTM)' },
      { type: 'table', headers: ['Requirement', 'Test cases', 'Status'], rows: [['R1 Valid login → Products', 'TC-001', 'Pass'], ['R2 Required fields', 'TC-002, TC-003', 'Pass'], ['R4 Wrong credentials message', 'TC-004', 'Fail (BUG-118)'], ['R5 Locked account', '—', 'NOT COVERED']] },
      { type: 'p', text: 'The RTM shows at a glance which requirements are tested and which are not. "R5: not covered" is a risk you must report.' },
      { type: 'tip', tone: 'tip', text: 'Test cases are usually stored in a test management tool (TestRail, Xray or Zephyr for Jira, qTest) — or in Excel/Google Sheets in smaller companies. The fields are the same everywhere.' },
    ],
    experiment: {
      intro: 'Write real test cases for the ShopLite login feature. The designer checks your steps, test data, and expected results, and tracks which requirements you have covered. Aim for a mix of positive and negative cases.',
      widget: { id: 'test-case-designer' },
      goals: [
        { event: 'tc:added', label: 'Add your first test case' },
        { event: 'tc:negative', label: 'Add a negative test case' },
        { event: 'tc:coverage:4', label: 'Cover at least 4 of the 6 requirements' },
      ],
    },
    challenges: [
      {
        id: 'qa2-c1',
        kind: 'classify',
        skill: QA,
        concept: 'Positive vs negative tests',
        prompt: 'Is each test case **positive** or **negative**?',
        categories: ['Positive', 'Negative'],
        items: [
          { id: 'a', text: 'Log in with qa@shoplite.test / Test@123 → Products page opens.', category: 'Positive' },
          { id: 'b', text: 'Leave Password empty and click Log in → "Password is required." appears.', category: 'Negative' },
          { id: 'c', text: 'Enter "juan.gmail.com" as email → "Enter a valid email address." appears.', category: 'Negative' },
          { id: 'd', text: 'Search "Mouse" → Wireless Mouse is listed.', category: 'Positive' },
          { id: 'e', text: 'Set quantity to 11 → an error appears and the quantity is not changed.', category: 'Negative' },
          { id: 'f', text: 'Apply SAVE10 once → 10% discount is shown.', category: 'Positive' },
        ],
        hints: ['Negative = invalid input or misuse, where the app must refuse safely.'],
        explanation: 'Positive tests use valid data along the normal path. Negative tests feed invalid data and check that the app rejects it with a clear message. A good suite has both.',
      },
      {
        id: 'qa2-c2',
        kind: 'choice',
        skill: QA,
        concept: 'Test case quality',
        prompt: 'What is the BIGGEST problem with this test case?\n\n```\nTC-009  Title: Checkout\nSteps: Go to checkout and enter details. Place the order.\nExpected: Order works.\n```',
        options: [
          { id: 'a', text: 'Vague: no exact steps, no test data, and an expected result that cannot clearly pass or fail.', correct: true },
          { id: 'b', text: 'It has no ID.', feedback: 'It does have an ID (TC-009).' },
          { id: 'c', text: 'Checkout should never be tested manually.', feedback: 'Checkout is the most important flow in a store — it gets both manual and automated tests.' },
          { id: 'd', text: 'It is too short — test cases must have at least 10 steps.', feedback: 'Length is not the point. Clarity and repeatability are.' },
        ],
        hints: ['Could two testers run it and agree on Pass/Fail?'],
        explanation: 'A better version: Title "Order is placed with valid details (GCash)", preconditions (logged in, 1 Wireless Mouse in cart), numbered steps, exact test data (name, address, 09171234567, GCash, terms checked), and expected "Thank you for your order!" page with an order number and "Total paid: ₱450.00".',
      },
      {
        id: 'qa2-c3',
        kind: 'input',
        skill: QA,
        concept: 'Test execution status',
        prompt: 'You want to run TC-015 (checkout with GCash), but the test environment\'s payment service is down, so you cannot even reach the step being tested. What **status** do you give the test case? (one word)',
        accept: ['Blocked'],
        placeholder: 'Pass / Fail / Blocked / Not run',
        hints: ['It did not fail — you could not run it.'],
        explanation: '**Blocked** means something outside the test stopped you from running it. It is different from Fail (the app did the wrong thing). Report the blocker so it gets fixed — blocked tests are untested risk.',
      },
    ],
    explain: {
      prompt: 'What makes a test case **good**? Name at least three qualities and why each matters.',
      rubric: [
        { concept: 'Clear, exact steps (repeatable)', keywords: ['step', 'repeat', 'repeatable', 'anyone', 'same result', 'exact'], hint: 'Could someone else run it?' },
        { concept: 'Test data', keywords: ['data', 'input', 'email', 'password'], hint: 'What inputs are used?' },
        { concept: 'Observable expected result', keywords: ['expected', 'observable', 'specific', 'see', 'message', 'pass or fail'], hint: 'How do you decide Pass/Fail?' },
        { concept: 'Traceable / atomic / independent', keywords: ['requirement', 'trace', 'one thing', 'atomic', 'independent', 'precondition', 'coverage'], hint: 'What else keeps a suite organized?' },
      ],
      minWords: 30,
      passRatio: 0.75,
      sample: 'A good test case has exact numbered steps so anyone can repeat it and get the same result, and it lists the test data (like the email and password) used. Its expected result is specific and observable — e.g. the exact error message — so it clearly passes or fails. It is also linked to a requirement for traceability and checks only one thing, so a failure points to one cause.',
    },
    apply: {
      intro: 'Now map test cases to the requirements they prove (traceability).',
      challenge: {
        id: 'qa2-apply',
        kind: 'classify',
        skill: QA,
        concept: 'Traceability',
        prompt: 'Link each test case to the requirement it covers.\n\nR2: Email and Password are required. · R3: Email must be a valid format. · R5: A locked account cannot log in.',
        categories: ['R2', 'R3', 'R5'],
        items: [
          { id: 'a', text: 'Both fields empty → "Email is required." and "Password is required."', category: 'R2' },
          { id: 'b', text: 'Email "qa@shoplite" (no domain ending) → "Enter a valid email address."', category: 'R3' },
          { id: 'c', text: 'locked@shoplite.test / Test@123 → "This account is locked..."', category: 'R5' },
          { id: 'd', text: 'Only Password empty → "Password is required." under the field', category: 'R2' },
          { id: 'e', text: 'Email "juan@@shoplite.test" → validation error', category: 'R3' },
        ],
        hints: ['Which requirement does the expected result prove?'],
        explanation: 'Each test case proves one requirement. When every requirement has at least one passing test case, you can show coverage in the traceability matrix.',
      },
    },
  },

  // ---------------- 3. Test design techniques ----------------
  {
    id: 'qa-3',
    worldId: 'qa',
    order: 3,
    title: 'Test Design Techniques',
    subtitle: 'Equivalence partitioning, boundary values, decision tables, and error guessing',
    minutes: 18,
    xp: 130,
    coins: 30,
    skill: QA,
    scenario: {
      speaker: 'Paolo Reyes',
      role: 'Frontend Developer',
      text: '"The cart quantity accepts 1 to 10. Can\'t you just test every number from -100 to 100? That\'s only 201 tests!" Andrea laughs: "Or we test 4 smart values and catch the same bugs. Let me show the apprentice how."',
    },
    explore: {
      prompt: 'Quantity must be **1 to 10**. Where do bugs in this kind of rule hide most often?',
      options: [
        { id: 'a', text: 'In the middle, like 5.', reply: 'The middle usually works — developers test it first.' },
        { id: 'b', text: 'At the edges: 0, 1, 10, 11 — where a < vs <= mistake changes the result.', reply: 'Yes! Off-by-one mistakes (using < instead of <=) live at the boundaries. That is why boundary value analysis exists.', correct: true },
        { id: 'c', text: 'At very large numbers like 999,999.', reply: 'Worth one test, but the most common bugs are right at the edges of the valid range.' },
        { id: 'd', text: 'Bugs are random — there is no pattern.', reply: 'There are clear patterns. Test design techniques use them.' },
      ],
    },
    understand: [
      { type: 'p', text: 'Exhaustive testing is impossible (principle 2), so testers use **test design techniques** to pick a small set of inputs that still finds most bugs.' },
      { type: 'term', term: 'Equivalence partitioning (EP)', def: 'Split all possible inputs into groups (**partitions**) that the system should treat the same way. Test **one value from each partition** — if 5 works, 6 will almost surely work too.' },
      { type: 'table', headers: ['Partition (quantity 1–10)', 'Example value', 'Expected'], rows: [['Valid: 1 to 10', '5', 'Accepted'], ['Invalid: below 1', '-3', 'Error'], ['Invalid: above 10', '25', 'Error'], ['Invalid: not a whole number', '2.5 or empty', 'Error']] },
      { type: 'term', term: 'Boundary value analysis (BVA)', def: 'Test the values **at and next to each edge** of a partition, because off-by-one bugs live there.' },
      { type: 'table', headers: ['Approach', 'Values for 1–10', 'Note'], rows: [['2-value BVA', '0, 1, 10, 11', 'The boundary and its nearest neighbor outside — most common in interviews'], ['3-value BVA', '0, 1, 2, 9, 10, 11', 'Adds the neighbor inside each edge — more thorough']] },
      { type: 'code', lang: 'text', code: '   invalid   |        valid         |   invalid\n  ... -1  0  |  1  2  ...  9  10    |  11  12 ...\n           ^ ^                   ^  ^\n           boundaries to test: 0, 1, 10, 11' },
      { type: 'term', term: 'Decision table', def: 'For rules that combine conditions. List each combination of conditions (yes/no) and the expected action. With N yes/no conditions there are 2^N combinations.' },
      { type: 'table', headers: ['Rule', '1', '2', '3', '4'], rows: [['Form fields valid?', 'Y', 'Y', 'N', 'N'], ['Terms checked?', 'Y', 'N', 'Y', 'N'], ['→ Place order?', 'YES', 'No — terms error', 'No — field errors', 'No — both errors']] },
      { type: 'term', term: 'State transition testing', def: 'For things that change state: an order goes Cart → Checkout → Placed; an account goes Active → (3 wrong passwords) → Locked. Test valid transitions AND invalid ones (e.g. can you open /order/confirmed without placing an order?).' },
      { type: 'term', term: 'Error guessing', def: 'Using experience to guess where bugs hide: empty input, spaces only, very long text, special characters (O\'Brien, ñ, emoji), double-clicking Submit, pressing Back after paying, uppercase vs lowercase.' },
      { type: 'tip', tone: 'tip', text: 'In interviews, a classic question is "How would you test a field that accepts ages 18 to 60?" — answer with partitions (below 18, 18–60, above 60, non-numbers) and boundaries (17, 18, 60, 61).' },
    ],
    experiment: {
      intro: 'Test the cart quantity boundaries yourself. Log in, add any product, open the **Cart**, then type each value in the quantity box and click **Update cart**. Watch what the app accepts and rejects.',
      widget: { id: 'shoplite' },
      goals: [
        { event: 'qa:qty:0', label: 'Try 0 (just below the minimum)' },
        { event: 'qa:qty:1', label: 'Try 1 (the minimum)' },
        { event: 'qa:qty:10', label: 'Try 10 (the maximum)' },
        { event: 'qa:qty:11', label: 'Try 11 (just above the maximum)' },
      ],
    },
    challenges: [
      {
        id: 'qa3-c1',
        kind: 'input',
        skill: QA,
        concept: 'Boundary value analysis',
        prompt: 'A registration form accepts ages **18 to 60**. Using **2-value BVA**, which four values do you test? Type them from smallest to largest, separated by commas.',
        accept: ['17, 18, 60, 61', '17,18,60,61', '17 18 60 61'],
        placeholder: 'e.g. 1, 2, 3, 4',
        hints: ['Each boundary + its nearest neighbor OUTSIDE the valid range.', 'Lower edge: 17 and 18. Upper edge: ...'],
        explanation: '17 (invalid, just below), 18 (valid minimum), 60 (valid maximum), 61 (invalid, just above). If the developer wrote `age > 18` instead of `age >= 18`, the test with 18 catches it.',
      },
      {
        id: 'qa3-c2',
        kind: 'classify',
        skill: QA,
        concept: 'Equivalence partitioning',
        prompt: 'The mobile number must be **11 digits starting with 09**. Put each test value in its partition.',
        categories: ['Valid', 'Invalid: wrong length', 'Invalid: wrong format'],
        items: [
          { id: 'a', text: '09171234567', category: 'Valid' },
          { id: 'b', text: '0917123456 (10 digits)', category: 'Invalid: wrong length' },
          { id: 'c', text: '091712345678 (12 digits)', category: 'Invalid: wrong length' },
          { id: 'd', text: '08171234567 (starts with 08)', category: 'Invalid: wrong format' },
          { id: 'e', text: '0917abc4567 (letters)', category: 'Invalid: wrong format' },
          { id: 'f', text: '09998887777', category: 'Valid' },
        ],
        hints: ['Count the characters first, then check the prefix and that all are digits.'],
        explanation: 'One test from each partition is usually enough: one valid number, one too short, one too long, a wrong prefix, and non-digits. Combined with boundaries (10, 11, 12 digits) you get strong coverage with only a few tests.',
      },
      {
        id: 'qa3-c3',
        kind: 'choice',
        skill: QA,
        concept: 'Decision tables',
        prompt: 'A discount rule depends on **3 yes/no conditions**: logged in? has promo code? cart over ₱5,000? How many rules (columns) does the complete decision table have?',
        options: [
          { id: 'a', text: '3', feedback: 'That is the number of conditions, not combinations.' },
          { id: 'b', text: '6', feedback: 'Each condition doubles the combinations: 2 × 2 × 2.' },
          { id: 'c', text: '8', correct: true },
          { id: 'd', text: '9', feedback: 'With yes/no conditions, it is 2 to the power of 3.' },
        ],
        hints: ['2 conditions → 4 combinations. Add one more condition...'],
        explanation: '2³ = 8 combinations. Writing them all out reveals missing rules ("what if there is a promo code but the user is not logged in?") — often before any code is tested.',
      },
    ],
    explain: {
      prompt: 'Why do testers use **equivalence partitioning and boundary values** instead of testing every possible input?',
      rubric: [
        { concept: 'Exhaustive testing is impossible / too many inputs', keywords: ['impossible', 'too many', 'every', 'all inputs', 'time', 'infinite'], hint: 'Can you test everything?' },
        { concept: 'Partitions behave the same', keywords: ['group', 'partition', 'same way', 'one value', 'represent', 'class'], hint: 'What does one value represent?' },
        { concept: 'Bugs at the edges', keywords: ['boundary', 'boundaries', 'edge', 'off-by-one', 'off by one', '<=', 'limit'], hint: 'Where do bugs hide?' },
      ],
      minWords: 25,
      sample: 'Testing every input is impossible — there are too many values and not enough time. Equivalence partitioning groups inputs that the system treats the same way, so one value represents the whole group. Boundary values test the edges, because off-by-one mistakes (like < instead of <=) happen at the limits. Together they find most bugs with few tests.',
    },
    apply: {
      intro: 'Same technique, different field.',
      challenge: {
        id: 'qa3-apply',
        kind: 'input',
        skill: QA,
        concept: 'Boundary value analysis',
        prompt: 'A password must be **8 to 20 characters** long. Using 2-value BVA, which **lengths** do you test? Smallest to largest, separated by commas.',
        accept: ['7, 8, 20, 21', '7,8,20,21', '7 8 20 21'],
        placeholder: 'e.g. 1, 2, 3, 4',
        hints: ['The valid range is 8–20. Take each edge and the first invalid value beyond it.'],
        explanation: 'Lengths 7 (rejected), 8 (accepted), 20 (accepted), 21 (rejected). For a full test, also add partitions like empty password and one far above the limit (e.g. 100 characters).',
      },
    },
  },

  // ---------------- 4. Bug hunting and bug reports ----------------
  {
    id: 'qa-4',
    worldId: 'qa',
    order: 4,
    title: 'Bug Hunting and Bug Reports',
    subtitle: 'Exploratory testing, severity vs priority, the bug life cycle, and reports developers can act on',
    minutes: 25,
    xp: 160,
    coins: 40,
    skill: QA,
    scenario: {
      speaker: 'Andrea Santos',
      role: 'QA Lead',
      text: '"ShopLite v1.5-rc just landed in the test environment. The release meeting is this afternoon. Find what is broken — and write bug reports the developers cannot argue with: exact steps, exact data, expected vs actual."',
    },
    explore: {
      prompt: 'You notice the cart total looks wrong. What do you do FIRST?',
      options: [
        { id: 'a', text: 'Post "cart is broken!!" in the team group chat.', reply: 'Developers cannot act on that. Which cart? What steps? What was wrong?' },
        { id: 'b', text: 'Reproduce it again, noting the exact steps, data, and numbers — then file a bug report.', reply: 'Yes. A bug you can reproduce reliably is a bug that gets fixed.', correct: true },
        { id: 'c', text: 'Open the code and fix it yourself.', reply: 'Testers report; developers fix (unless your team agrees otherwise). Your job is a clear, reproducible report.' },
        { id: 'd', text: 'Ignore it — maybe it was a one-time glitch.', reply: '"One-time glitches" are often real bugs with a condition you have not found yet. Try to reproduce it.' },
      ],
    },
    understand: [
      { type: 'term', term: 'Exploratory testing', def: 'Simultaneous learning, test design, and execution. You follow a **charter** (a mission, e.g. "Explore the cart with unusual quantities and promo codes to find calculation errors") in a time box (30–90 minutes) and take notes.' },
      { type: 'list', items: ['**Wrong inputs:** empty, spaces, letters in number fields, very long text, special characters.', '**Boundaries:** 0, 1, max, max+1, negative numbers.', '**Repeat actions:** double-click, apply twice, refresh after submitting, browser Back.', '**Variations:** uppercase/lowercase, another browser, another account.', '**Do the math:** does the total really equal price × quantity − discount?'] },
      { type: 'h', text: 'Anatomy of a bug report' },
      { type: 'table', headers: ['Field', 'Example'], rows: [['ID / Title', 'BUG-118 — Cart subtotal ignores quantity'], ['Environment', 'ShopLite v1.5-rc, test env, Chrome 131, Windows 11'], ['Preconditions', 'Logged in as qa@shoplite.test, cart empty'], ['Steps to reproduce', '1. Add Wireless Mouse (₱450) to the cart  2. Open Cart  3. Set quantity to 2  4. Click Update cart'], ['Expected result', 'Subtotal: ₱900.00 (₱450 × 2)'], ['Actual result', 'Subtotal: ₱450.00 — the line total shows ₱900.00 but the subtotal ignores the quantity'], ['Severity / Priority', 'Critical / High'], ['Attachments', 'Screenshot or short video, console errors if any'], ['Frequency', 'Always (5/5 attempts)']] },
      { type: 'compare', left: { title: 'Bad report', items: ['"Cart total wrong pls fix"', 'No steps, no data, no build', 'Opinion: "the cart is terrible"', 'Several problems in one report'] }, right: { title: 'Good report', items: ['Specific title: what + where', 'Exact steps and data anyone can repeat', 'Facts: expected vs actual with exact values', 'One bug per report, with evidence'] } },
      { type: 'h', text: 'Severity vs priority' },
      { type: 'compare', left: { title: 'Severity = impact', items: ['How badly does it hurt the system/user?', 'Set by QA', 'Critical, High (Major), Medium, Low (Minor)'] }, right: { title: 'Priority = urgency', items: ['How soon must it be fixed?', 'Set by the PO / lead (business decision)', 'P1, P2, P3 or High, Medium, Low'] } },
      { type: 'table', headers: ['', 'High priority', 'Low priority'], rows: [['High severity', 'Payments fail for all GCash orders', 'Crash when importing a file format only 2 customers use'], ['Low severity', 'The company name is misspelled on the homepage', 'Typo on a rarely visited settings tooltip']] },
      { type: 'h', text: 'The bug life cycle' },
      { type: 'code', lang: 'text', code: 'New → Assigned → Open / In Progress → Fixed → Retest → Verified → Closed\n                                              ↘ (still broken) → Reopened → Assigned ...\nOther outcomes: Rejected (not a bug) · Duplicate · Deferred (fix later) · Cannot Reproduce' },
      { type: 'tip', tone: 'warn', text: 'Never close a bug just because the developer says "fixed". **Retest it** on the new build with the original steps — and run a little regression around it, since fixes can break nearby features.' },
      { type: 'tip', tone: 'info', text: 'Most PH companies track bugs in **Jira** (also Azure DevOps, ClickUp, Redmine). Learn its words: Issue, Bug, Story, Epic, Sprint, Assignee, Status, Fix Version.' },
    ],
    experiment: {
      intro: 'This is ShopLite **v1.5-rc** — a build with **planted defects**. Explore it like a curious (and slightly evil) user. When something is wrong, reproduce it, then fill in the bug report on the right. Reports are verified: you must actually reproduce the bug in this session and describe it clearly.',
      widget: { id: 'bug-hunt' },
      goals: [
        { event: 'bugs-found:1', label: 'File your first verified bug report' },
        { event: 'bugs-found:2', label: 'Find a second bug' },
        { event: 'bugs-found:3', label: 'Find a third bug' },
      ],
    },
    challenges: [
      {
        id: 'qa4-c1',
        kind: 'order',
        skill: QA,
        concept: 'Bug life cycle',
        prompt: 'Order the **normal life cycle** of a bug that gets fixed.',
        items: [
          { id: 'a', text: 'New — the tester files it' },
          { id: 'b', text: 'Assigned — a developer is assigned' },
          { id: 'c', text: 'In Progress — the developer works on it' },
          { id: 'd', text: 'Fixed — the fix is in a new build' },
          { id: 'e', text: 'Retest — the tester repeats the original steps' },
          { id: 'f', text: 'Closed — verified as fixed' },
        ],
        hints: ['Who touches it first: tester or developer?', 'The tester gets it back after the fix.'],
        explanation: 'The tester opens and closes the loop: files the bug and confirms the fix. If the retest fails, the bug is Reopened.',
      },
      {
        id: 'qa4-c2',
        kind: 'classify',
        skill: QA,
        concept: 'Severity vs priority',
        prompt: 'Classify each bug by **severity** and **priority**.',
        categories: ['High sev, High prio', 'High sev, Low prio', 'Low sev, High prio', 'Low sev, Low prio'],
        items: [
          { id: 'a', text: 'Every GCash payment fails during checkout.', category: 'High sev, High prio' },
          { id: 'b', text: 'The app crashes when exporting a report to an old .xls format that almost nobody uses.', category: 'High sev, Low prio' },
          { id: 'c', text: 'The store name "ShopLite" is misspelled "ShopLight" in the header on every page.', category: 'Low sev, High prio' },
          { id: 'd', text: 'A tooltip on a rarely used settings page has a typo.', category: 'Low sev, Low prio' },
        ],
        hints: ['Severity = how much damage. Priority = how urgently the business wants it fixed.', 'A brand-name typo hurts nothing technically — but everyone sees it.'],
        explanation: 'Severity is technical impact; priority is business urgency. A misspelled brand is harmless technically (low severity) but embarrassing and visible (high priority). A crash in a rare feature is severe but can wait.',
      },
      {
        id: 'qa4-c3',
        kind: 'choice',
        skill: QA,
        concept: 'Bug reports',
        prompt: 'Which is the **best bug title**?',
        options: [
          { id: 'a', text: 'Checkout broken!!!', feedback: 'Emotional and vague. Broken how?' },
          { id: 'b', text: 'Order is placed even when "I agree to the terms" is unchecked', correct: true },
          { id: 'c', text: 'Problem found while testing v1.5', feedback: 'Says nothing about WHAT the problem is.' },
          { id: 'd', text: 'Paolo\'s checkout code has a bug', feedback: 'Never blame a person in a bug report. Describe the behavior.' },
        ],
        hints: ['A good title = what is wrong + where, without blame or emotion.'],
        explanation: 'A good title states the wrong behavior and where it happens, so the team understands the bug from the list view alone. It stays neutral and factual.',
      },
    ],
    explain: {
      prompt: 'Explain the difference between **severity** and **priority**, with an example where they are different.',
      rubric: [
        { concept: 'Severity = impact', keywords: ['impact', 'damage', 'how bad', 'serious', 'affects', 'effect'], hint: 'What does severity measure?' },
        { concept: 'Priority = urgency / business', keywords: ['urgent', 'urgency', 'how soon', 'order', 'business', 'fix first', 'quickly'], hint: 'What does priority measure?' },
        { concept: 'An example where they differ', keywords: ['typo', 'logo', 'misspelled', 'crash', 'rare', 'example', 'homepage', 'name'], hint: 'Give a high/low example.' },
      ],
      minWords: 25,
      sample: 'Severity is how big the impact of the bug is on the system or the user, while priority is how urgently the business wants it fixed. They can differ: a misspelled company name on the homepage has low severity because nothing breaks, but high priority because every customer sees it. A crash in a rarely used export is high severity but can have low priority.',
    },
    apply: {
      intro: 'Your bug comes back from the developer.',
      challenge: {
        id: 'qa4-apply',
        kind: 'choice',
        skill: QA,
        concept: 'Bug reports',
        prompt: 'A developer marks your bug **"Cannot reproduce — works on my machine."** What do you do?',
        options: [
          { id: 'a', text: 'Close the bug — the developer knows the code best.', feedback: 'If it happened to you, it can happen to a customer.' },
          { id: 'b', text: 'Retest on the same build and environment, add what might differ (exact data, browser, account, build number), attach a screen recording, and talk to the developer.', correct: true },
          { id: 'c', text: 'Reopen it again without changes until they fix it.', feedback: 'Same report = same result. Add information instead.' },
          { id: 'd', text: 'Escalate to the manager immediately.', feedback: 'Try to resolve it with facts first; escalate only if needed.' },
        ],
        hints: ['What could be different between your environment and theirs?'],
        explanation: '"Cannot reproduce" usually means something differs: build, browser, data, account, or a step that seemed too obvious to write down. Find the difference and add it. A short video often ends the debate.',
      },
    },
  },

  // ---------------- 5. Planning, regression, Agile ----------------
  {
    id: 'qa-5',
    worldId: 'qa',
    order: 5,
    title: 'Test Plans, Regression, and Agile QA',
    subtitle: 'Test plans, entry/exit criteria, smoke vs regression, user stories, and the go/no-go decision',
    minutes: 20,
    xp: 140,
    coins: 35,
    skill: QA,
    scenario: {
      speaker: 'Mika Villanueva',
      role: 'Product Owner, ShopLite',
      text: '"We now release every two weeks. Every sprint we add features — and every sprint I worry that something old broke. How does QA keep up without testing EVERYTHING by hand each time?"',
    },
    explore: {
      prompt: 'The day before release, a developer fixes the promo code bug. What should QA do?',
      options: [
        { id: 'a', text: 'Nothing — the developer already tested the fix.', reply: 'Fixes need independent confirmation, and fixes can break nearby features.' },
        { id: 'b', text: 'Retest the promo bug with the original steps, then run regression tests on the cart and checkout around it.', reply: 'Exactly: confirmation testing + targeted regression on the risky area.', correct: true },
        { id: 'c', text: 'Re-run every test case of the whole app by hand.', reply: 'Ideal but usually impossible in one day. Use risk to choose — and automate regression so it CAN run every time.' },
        { id: 'd', text: 'Delay the release by a month.', reply: 'Too extreme for a small, testable fix.' },
      ],
    },
    understand: [
      { type: 'h', text: 'The test plan' },
      { type: 'p', text: 'A **test plan** answers: what will we test, how, with what, by whom, and when are we done? It does not need to be long — but it must exist, even as one page.' },
      { type: 'table', headers: ['Section', 'Example for ShopLite v1.5'], rows: [['Scope (in / out)', 'In: login, search, cart, promo, checkout. Out: admin panel, mobile app.'], ['Approach', 'Manual exploratory + test cases for new features; automated Playwright regression for login/cart/checkout.'], ['Environments', 'Test env with build v1.5-rc; Chrome and Firefox; test accounts.'], ['Entry criteria', 'Build deployed, smoke test passed, test cases reviewed.'], ['Exit criteria', 'All planned tests run, no open Critical/High bugs, test summary signed off.'], ['Risks', 'Payment provider sandbox may be unstable; only 2 testers.'], ['Schedule and roles', 'Testing Mon–Wed, release Thu. Andrea: checkout; Apprentice: cart.'], ['Deliverables', 'Test cases, bug reports, test summary report.']] },
      { type: 'h', text: 'Smoke, sanity, regression, retest' },
      { type: 'table', headers: ['Type', 'When', 'How much'], rows: [['Smoke', 'Every new build', 'Wide but shallow: do the main features open and basically work?'], ['Sanity', 'After a small fix/change', 'Narrow and quick: does that one area make sense now?'], ['Retest (confirmation)', 'A bug is marked Fixed', 'Exactly the failed test case again'], ['Regression', 'Before every release / after changes', 'Broad: everything that used to work still works']] },
      { type: 'tip', tone: 'tip', text: 'Regression suites grow every sprint and are run again and again with the same steps — that is exactly why they are the **first thing teams automate** (next lessons).' },
      { type: 'h', text: 'QA in Agile / Scrum' },
      { type: 'list', items: ['Work is split into **sprints** (usually 2 weeks). QA is part of the team, not a separate phase at the end.', 'Features are written as **user stories**: "As a shopper, I want to apply a promo code so that I pay less."', 'Each story has **acceptance criteria** — often in **Given / When / Then** (Gherkin) format. QA helps write them during refinement.', 'A story is only "done" when it meets the **Definition of Done** (e.g. code reviewed, tests written and passing, no open High bugs).', 'Ceremonies: sprint planning, daily stand-up, refinement, sprint review (demo), retrospective.', '**Shift-left testing:** test as early as possible — review stories, ask questions, write tests before the code is finished.'] },
      { type: 'code', lang: 'text', code: 'Scenario: Apply a valid promo code\n  Given I am logged in and my cart has 1 Wireless Mouse (₱450)\n  When I apply the promo code "SAVE10"\n  Then I see "Promo code SAVE10 applied: 10% off."\n  And the total is ₱405.00' },
      { type: 'h', text: 'Risk-based testing' },
      { type: 'p', text: 'When time is short (always), test where **likelihood × impact** is highest first: areas that changed, areas with a bug history, and features that touch money, security, or legal requirements.' },
      { type: 'h', text: 'Metrics and the release decision' },
      { type: 'list', items: ['**Test execution:** planned vs executed vs passed vs failed vs blocked.', '**Open defects by severity:** e.g. 0 Critical, 1 High, 3 Medium.', '**Defect leakage:** bugs found by customers after release ÷ all bugs — lower is better.', '**Go / no-go:** QA gives the facts and a recommendation. The product owner / team makes the business decision.'] },
    ],
    experiment: {
      intro: 'Build v1.4 was just deployed. Run a **smoke test** — the minimum check that the main flows work before deeper testing starts: log in, search, add to cart, check out.',
      widget: { id: 'shoplite' },
      goals: [
        { event: 'qa:login-success', label: 'Smoke: login works' },
        { event: 'qa:search', label: 'Smoke: search works' },
        { event: 'qa:add-to-cart', label: 'Smoke: add to cart works' },
        { event: 'qa:order-placed', label: 'Smoke: an order can be placed' },
      ],
    },
    challenges: [
      {
        id: 'qa5-c1',
        kind: 'classify',
        skill: QA,
        concept: 'Entry and exit criteria',
        prompt: 'Sort each condition: is it an **entry** criterion (testing can start) or an **exit** criterion (testing is done)?',
        categories: ['Entry', 'Exit'],
        items: [
          { id: 'a', text: 'The build is deployed to the test environment.', category: 'Entry' },
          { id: 'b', text: 'The smoke test on the new build passed.', category: 'Entry' },
          { id: 'c', text: 'Test cases are written and reviewed.', category: 'Entry' },
          { id: 'd', text: 'All Critical and High bugs are fixed and verified.', category: 'Exit' },
          { id: 'e', text: '95% of planned test cases were executed.', category: 'Exit' },
          { id: 'f', text: 'The test summary report is signed off.', category: 'Exit' },
        ],
        hints: ['Entry = what you need BEFORE you can test. Exit = proof that you are DONE.'],
        explanation: 'Entry criteria protect testers from wasting time on a broken or missing build. Exit criteria make "done" measurable instead of a feeling.',
      },
      {
        id: 'qa5-c2',
        kind: 'order',
        skill: QA,
        concept: 'Acceptance criteria (Gherkin)',
        prompt: 'Put this acceptance criterion in the correct **Given / When / Then** order.',
        items: [
          { id: 'a', text: 'Scenario: Promo code cannot be applied twice' },
          { id: 'b', text: 'Given I am logged in with 1 Wireless Mouse in my cart' },
          { id: 'c', text: 'And I have already applied "SAVE10"' },
          { id: 'd', text: 'When I apply "SAVE10" again' },
          { id: 'e', text: 'Then I see "Promo code already applied."' },
          { id: 'f', text: 'And the discount stays at 10%' },
        ],
        hints: ['Given = starting state (and its "And"), When = the action, Then = the observable result (and its "And").'],
        explanation: 'Given sets up the context, When is the single action under test, Then is the expected observable outcome. Criteria in this format become test cases almost directly — and automated tests later.',
      },
      {
        id: 'qa5-c3',
        kind: 'choice',
        skill: QA,
        concept: 'Go / no-go',
        prompt: 'Release is tomorrow. Status: 98% of tests executed, **1 open Critical bug** (cart subtotal ignores quantity), 2 Medium bugs. What does QA say in the release meeting?',
        options: [
          { id: 'a', text: 'Recommend NO-GO: a Critical bug miscalculates money on every multi-item order. Share the facts (test results, open bugs, risk) — the product owner makes the final call.', correct: true },
          { id: 'b', text: '"We tested 98% — it is fine, release it."', feedback: 'Coverage is high, but a known Critical bug in payments is a release blocker.' },
          { id: 'c', text: 'Say nothing; the PO can read Jira.', feedback: 'QA must clearly communicate risk.' },
          { id: 'd', text: 'Block the release yourself by removing the build.', feedback: 'QA informs and recommends; the decision belongs to the product owner/team.' },
        ],
        hints: ['Who owns the business decision — and what does QA provide?'],
        explanation: 'QA\'s job is to make the risk visible with facts and give a clear recommendation. A Critical bug that loses money on every multi-quantity order normally blocks a release. The product owner decides — but never without hearing it from QA.',
      },
    ],
    explain: {
      prompt: 'Why is **regression testing** needed in every sprint — and why is it the best candidate for **automation**?',
      rubric: [
        { concept: 'Changes can break existing features', keywords: ['break', 'broke', 'side effect', 'old feature', 'existing', 'used to work', 'changes'], hint: 'What can a change do to old features?' },
        { concept: 'Repeated every sprint / release', keywords: ['every sprint', 'repeat', 'again', 'every release', 'often', 'same tests', 'each'], hint: 'How often is it run?' },
        { concept: 'Automation is faster / consistent', keywords: ['automate', 'automation', 'faster', 'time', 'consistent', 'machine', 'script', 'playwright'], hint: 'Why let a machine do it?' },
      ],
      minWords: 25,
      sample: 'Every change can break something that used to work, so regression testing checks that existing features still work after each sprint. The same tests are repeated again and again every release, which is slow and boring by hand. That makes regression ideal for automation: a script runs the same checks faster and more consistently, so testers have more time for exploratory testing of new features.',
    },
    apply: {
      intro: 'Only one hour left before release — choose wisely.',
      challenge: {
        id: 'qa5-apply',
        kind: 'choice',
        skill: QA,
        concept: 'Risk-based testing',
        prompt: 'This release changed the **promo code and checkout** code. You have **one hour** for final checks. What do you test first?',
        options: [
          { id: 'a', text: 'Checkout and promo codes (they changed and involve money), then a quick smoke of login and search.', correct: true },
          { id: 'b', text: 'The About page, because it has not been tested in a while.', feedback: 'Low risk: it did not change and does not involve money.' },
          { id: 'c', text: 'Every test case in alphabetical order until time runs out.', feedback: 'That ignores risk — the riskiest areas may never be reached.' },
          { id: 'd', text: 'Only the login page, since everyone uses it.', feedback: 'Important, but it did not change in this release. Start where the change and the risk are.' },
        ],
        hints: ['Risk = likelihood of a bug × impact. Where is each highest?'],
        explanation: 'Changed code is where new bugs are most likely; money is where impact is highest. Test that first, then do a quick smoke of the rest.',
      },
    },
  },

  // ---------------- 6. Meet Playwright ----------------
  {
    id: 'qa-6',
    worldId: 'qa',
    order: 6,
    title: 'From Manual to Automation: Meet Playwright',
    subtitle: 'What to automate, the test pyramid, JavaScript basics for testers, and your first Playwright test',
    minutes: 25,
    xp: 160,
    coins: 40,
    skill: QA,
    scenario: {
      speaker: 'Andrea Santos',
      role: 'QA Lead',
      text: '"Our manual regression suite has 120 test cases and takes two people two days every sprint. Meanwhile, nobody has time to explore new features. We are moving the repetitive checks to Playwright — and you are going to write them."',
    },
    explore: {
      prompt: 'Which test should you automate FIRST?',
      options: [
        { id: 'a', text: 'The login + checkout regression that is run by hand every sprint.', reply: 'Yes: stable, repetitive, high-value, run often — the perfect first candidate.', correct: true },
        { id: 'b', text: 'A one-time check of a Christmas banner that is removed next week.', reply: 'It runs once. Writing and maintaining the script costs more than checking it by hand.' },
        { id: 'c', text: '"Does the new checkout design feel easy to use?"', reply: 'That needs human judgment — usability is tested by people.' },
        { id: 'd', text: 'A feature whose design changes every day.', reply: 'Tests of unstable features break constantly. Automate when it settles.' },
      ],
    },
    understand: [
      { type: 'compare', left: { title: 'Automate', items: ['Regression suites run every sprint', 'Smoke tests on every deploy', 'Same flow with many data sets', 'Critical paths: login, checkout, payment', 'Stable features'] }, right: { title: 'Keep manual', items: ['Exploratory testing', 'Usability and look-and-feel', 'One-time checks', 'Brand-new, still-changing features', 'Things needing human judgment'] } },
      { type: 'h', text: 'The test automation pyramid' },
      { type: 'table', headers: ['Layer', 'Speed / cost', 'How many', 'Example'], rows: [['UI / end-to-end (top)', 'Slowest, most fragile', 'Few — key user journeys', 'Playwright: log in → add to cart → checkout'], ['API / integration (middle)', 'Fast', 'More', 'POST /orders returns 201 with the right total'], ['Unit (base)', 'Fastest, cheapest', 'Most', 'calculateTotal(450, 2) returns 900']] },
      { type: 'p', text: 'QA automation engineers usually own the UI and API layers. A test suite that is ALL UI tests becomes slow and flaky (the "ice-cream cone" anti-pattern).' },
      { type: 'h', text: 'Meet Playwright' },
      { type: 'list', items: ['Open-source end-to-end testing framework by **Microsoft**.', 'One API for **Chromium (Chrome/Edge), Firefox, and WebKit (Safari)**.', 'Tests in **TypeScript/JavaScript** (most common), also Python, Java, and .NET.', '**Auto-waiting:** waits for elements to be visible and enabled before acting — fewer flaky tests.', 'Tools: **Codegen** (records your clicks into code), **UI mode**, **Trace Viewer** (replay a failed test step by step), HTML report.', 'Alternatives you will see in job posts: Selenium WebDriver (older, very widespread) and Cypress.'] },
      { type: 'h', text: 'Setting it up on a real PC' },
      { type: 'code', lang: 'text', code: '# requires Node.js (LTS)\nnpm init playwright@latest      # creates playwright.config.ts, tests/, an example test\nnpx playwright test             # run all tests (headless)\nnpx playwright test --headed    # watch the browser\nnpx playwright test --ui        # interactive UI mode\nnpx playwright show-report      # open the HTML report\nnpx playwright codegen https://example.com   # record actions into code' },
      { type: 'h', text: 'Just enough JavaScript / TypeScript' },
      { type: 'code', lang: 'playwright', code: "import { test, expect } from '@playwright/test';\n\nconst email = 'qa@shoplite.test';      // const = a value that will not be reassigned\nlet attempts = 0;                       // let = a value that can change\n\n// An arrow function: (input) => result\nconst greet = (name: string) => `Hi, ${name}`;   // template string with ${...}\n\ntest('JS basics inside a test', async ({ page }) => {\n  attempts = attempts + 1;\n  console.log(greet('QA Tester'), attempts);\n  // async/await: page actions take time, so we AWAIT them in order\n  await page.goto('/login');\n  await expect(page.getByLabel('Email')).toBeVisible();\n  console.log('using', email);\n});" },
      { type: 'h', text: 'Anatomy of a Playwright test' },
      { type: 'code', lang: 'playwright', code: "import { test, expect } from '@playwright/test';   // 1. import test + expect\n\ntest('login page shows the heading', async ({ page }) => {   // 2. a name + an async function that gets a fresh page\n  await page.goto('/login');                                   // 3. ACT: navigate\n  await expect(                                                // 4. ASSERT: web-first assertion\n    page.getByRole('heading', { name: 'Log in to ShopLite' })\n  ).toBeVisible();\n});" },
      { type: 'list', items: ['Every test gets a **fresh, isolated browser context** — no cookies or cart from other tests.', '`await` every action and every `expect(locator)` — they are asynchronous.', 'Arrange → Act → Assert: set up, do the action, check the result.'] },
      { type: 'tip', tone: 'info', text: 'In IT Quest, your tests run in a **Playwright-style runner** inside this browser, against the ShopLite demo page. It uses the same API names and behavior for the beginner essentials, but it is not the real Playwright. The same test code works in a real Playwright project once `baseURL` points to your app.' },
    ],
    experiment: {
      intro: 'Run your first test. Then break it on purpose: change the expected heading text to something wrong and run again — read the failure message carefully. Turn on **Watch mode** to see each step happen in the preview.',
      widget: { id: 'pw-runner', buildPicker: false },
      goals: [
        { event: 'pw:pass', label: 'Run the test and see it pass (green)' },
        { event: 'pw:fail', label: 'Break it on purpose and read the failure (red)' },
      ],
    },
    challenges: [
      {
        id: 'qa6-c1',
        kind: 'classify',
        skill: QA,
        concept: 'What to automate',
        prompt: 'Should each test be **automated** or kept **manual**?',
        categories: ['Automate', 'Keep manual'],
        items: [
          { id: 'a', text: 'Login + checkout regression, run every sprint', category: 'Automate' },
          { id: 'b', text: 'First look at a brand-new feature whose design changes daily', category: 'Keep manual' },
          { id: 'c', text: 'The same registration form with 50 different input combinations', category: 'Automate' },
          { id: 'd', text: '"Is the new checkout page easy to understand?"', category: 'Keep manual' },
          { id: 'e', text: 'Smoke test after every deployment', category: 'Automate' },
          { id: 'f', text: 'A one-time check of a holiday banner removed tomorrow', category: 'Keep manual' },
        ],
        hints: ['Automation pays off when a test is stable and runs many times.'],
        explanation: 'Automate what is repeated, stable, and data-heavy. Keep human judgment (usability, exploration) and one-time checks manual.',
      },
      {
        id: 'qa6-c2',
        kind: 'playwright',
        skill: QA,
        concept: 'First Playwright test',
        prompt: 'Write a test that opens `/login` and checks **two things**: the heading **"Log in to ShopLite"** is visible, and the page title is **"Log in | ShopLite"**.',
        starter: "import { test, expect } from '@playwright/test';\n\ntest('login page has the right heading and title', async ({ page }) => {\n  await page.goto('/login');\n\n  // TODO 1: check that the heading \"Log in to ShopLite\" is visible\n\n  // TODO 2: check that the page title is \"Log in | ShopLite\"\n\n});\n",
        mustUse: [
          { pattern: 'getByRole\\(\\s*[\'"]heading', label: "page.getByRole('heading', ...)" },
          { pattern: 'toHaveTitle', label: 'expect(page).toHaveTitle(...)' },
        ],
        hints: ["await expect(page.getByRole('heading', { name: 'Log in to ShopLite' })).toBeVisible();", "await expect(page).toHaveTitle('Log in | ShopLite');"],
        explanation: 'Two web-first assertions: one on a locator (`toBeVisible`) and one on the page (`toHaveTitle`). Both retry until they pass or time out, so you never need manual waits.',
      },
      {
        id: 'qa6-c3',
        kind: 'choice',
        skill: QA,
        concept: 'async / await',
        prompt: "What goes wrong here?\n\n```\ntest('login', async ({ page }) => {\n  page.goto('/login');\n  page.getByLabel('Email').fill('qa@shoplite.test');\n});\n```",
        options: [
          { id: 'a', text: 'Nothing, it works fine.', feedback: 'Without await, the test does not wait for the steps to finish.' },
          { id: 'b', text: 'The steps are not awaited, so the test does not wait for them — it may finish (or fail) before the page loads.', correct: true },
          { id: 'c', text: 'getByLabel does not exist in Playwright.', feedback: 'It does — it finds inputs by their label text.' },
          { id: 'd', text: 'Tests cannot use arrow functions.', feedback: 'Arrow functions are the normal style.' },
        ],
        hints: ['What keyword is missing in front of each page action?'],
        explanation: 'Playwright actions return Promises. `await` makes each step finish before the next one starts. A missing await is the #1 beginner bug — this runner even warns you about it.',
      },
    ],
    explain: {
      prompt: "Why don't teams **automate everything**? Which tests do you automate first, and which stay manual?",
      rubric: [
        { concept: 'Cost / maintenance of automation', keywords: ['maintain', 'maintenance', 'cost', 'time to write', 'effort', 'breaks', 'expensive'], hint: 'What does automation cost?' },
        { concept: 'Automate repeated, stable tests first', keywords: ['regression', 'repeat', 'every sprint', 'stable', 'often', 'smoke', 'critical'], hint: 'What gives the best return?' },
        { concept: 'Keep human-judgment tests manual', keywords: ['exploratory', 'usability', 'human', 'judgment', 'one-time', 'once', 'new feature', 'look'], hint: 'What can a script not judge?' },
      ],
      minWords: 25,
      sample: 'Automated tests cost time to write and to maintain whenever the app changes, so automating everything does not pay off. Teams first automate stable tests that are repeated often, like the smoke test and the login and checkout regression. Exploratory testing, usability, one-time checks, and brand-new features that still change stay manual because they need human judgment.',
    },
    apply: {
      intro: 'A security-flavored check: pages that need a login must not open without one.',
      challenge: {
        id: 'qa6-apply',
        kind: 'playwright',
        skill: QA,
        concept: 'First Playwright test',
        prompt: 'Write a test proving that opening **`/cart` without logging in** sends the user to the login page **and** shows the message **"Please log in first."**',
        starter: "import { test, expect } from '@playwright/test';\n\ntest('cart requires login', async ({ page }) => {\n  // TODO: open /cart WITHOUT logging in\n\n  // TODO: check the URL is now the login page\n\n  // TODO: check the message \"Please log in first.\" is visible\n\n});\n",
        mustUse: [{ pattern: 'toHaveURL', label: 'expect(page).toHaveURL(...)' }],
        hints: ["await page.goto('/cart');", 'await expect(page).toHaveURL(/login/);', "await expect(page.getByText('Please log in first.')).toBeVisible();"],
        explanation: 'Each test starts logged out (a fresh browser context), so going straight to /cart checks the redirect. `toHaveURL(/login/)` uses a regular expression, so it matches the full URL https://shoplite.test/login.',
      },
    },
  },

  // ---------------- 7. Locators and actions ----------------
  {
    id: 'qa-7',
    worldId: 'qa',
    order: 7,
    title: 'Locators and Actions',
    subtitle: 'getByRole and friends, strict mode, filtering, and filling real forms',
    minutes: 25,
    xp: 170,
    coins: 40,
    skill: QA,
    scenario: {
      speaker: 'Paolo Reyes',
      role: 'Frontend Developer',
      text: '"Your tests broke last night because I renamed a CSS class from btn-primary to button-main. The page looked exactly the same to users! Can your tests find things the way users do, instead of using my class names?"',
    },
    explore: {
      prompt: 'Which locator for the Log in button survives a redesign best?',
      options: [
        { id: 'a', text: "page.locator('#app > main > form > div.row > button.btn-primary')", reply: 'Breaks when any wrapper, id, or class changes — even if users see no difference.' },
        { id: 'b', text: "page.getByRole('button', { name: 'Log in' })", reply: 'Yes — it finds the element the way a user (and a screen reader) does: a button called "Log in". It only breaks if what users see changes.', correct: true },
        { id: 'c', text: "page.locator('//div[2]/form/button[1]')", reply: 'Position-based XPath breaks as soon as the layout changes.' },
        { id: 'd', text: "page.locator('button').nth(3)", reply: 'Depends on the number and order of buttons on the page. Fragile.' },
      ],
    },
    understand: [
      { type: 'term', term: 'Locator', def: 'A way to find element(s) on the page. Locators are **lazy**: they search the page every time you use them, so they always see the current page.' },
      { type: 'table', headers: ['Priority', 'Locator', 'Finds', 'Example'], rows: [['1', 'getByRole', 'Element by its role + accessible name — how users and screen readers see it', "getByRole('button', { name: 'Log in' })"], ['2', 'getByLabel', 'Form fields by their label text', "getByLabel('Email')"], ['3', 'getByPlaceholder', 'Inputs by placeholder', "getByPlaceholder('Search products')"], ['4', 'getByText', 'Non-interactive elements by text', "getByText('Your cart is empty.')"], ['5', 'getByTestId', 'data-testid attribute (agreed with devs)', "getByTestId('subtotal')"], ['Last resort', 'locator(css / xpath)', 'CSS or XPath selector', "locator('#promo')"]] },
      { type: 'table', headers: ['Common role', 'HTML'], rows: [['button', '<button>, <input type="submit">'], ['link', '<a href="...">'], ['textbox', '<input type="text|email|password">, <textarea>'], ['searchbox', '<input type="search">'], ['checkbox / radio', '<input type="checkbox|radio">'], ['combobox', '<select>'], ['heading', '<h1> ... <h6> (option: level)'], ['listitem / list', '<li> / <ul>, <ol>'], ['row / cell', '<tr> / <td>'], ['alert / status', 'role="alert" / role="status" messages']] },
      { type: 'p', text: 'Text matching: by default a `name` or text matches as a **case-insensitive substring** ("log in" matches "Log in to ShopLite"). Use `{ exact: true }` for an exact, case-sensitive match, or a regular expression such as `/Cart/`.' },
      { type: 'h', text: 'Strict mode' },
      { type: 'p', text: 'An action (click, fill, ...) must target **exactly one** element. If your locator matches several, Playwright throws a **strict mode violation** instead of guessing. ShopLite has 7 "Add to cart" buttons, so you must narrow it down:' },
      { type: 'code', lang: 'playwright', code: "import { test, expect } from '@playwright/test';\n\ntest.beforeEach(async ({ page }) => {\n  await page.goto('/login');\n  await page.getByLabel('Email').fill('qa@shoplite.test');\n  await page.getByLabel('Password').fill('Test@123');\n  await page.getByRole('button', { name: 'Log in' }).click();\n});\n\ntest('add a specific product', async ({ page }) => {\n  // ✘ ambiguous: 7 buttons\n  // await page.getByRole('button', { name: 'Add to cart' }).click();\n\n  // ✓ narrow it down: the product card that contains the text, then its button\n  const card = page.getByRole('listitem').filter({ hasText: 'Laptop Stand' });\n  await card.getByRole('button', { name: 'Add to cart' }).click();\n\n  await expect(page.getByRole('link', { name: 'Cart (1)' })).toBeVisible();\n});" },
      { type: 'list', items: ["`.filter({ hasText: 'x' })` — keep only elements containing the text.", '`.filter({ has: page.getByRole(...) })` — keep elements that contain another element.', '`.first()`, `.last()`, `.nth(2)` — pick by position (only when any match is fine).', 'Chaining: `a.getByRole(...)` searches INSIDE the elements found by `a`.'] },
      { type: 'h', text: 'Actions' },
      { type: 'table', headers: ['Action', 'Use for'], rows: [['click()', 'Buttons, links, anything clickable'], ["fill('text')", 'Type into an input/textarea (clears it first)'], ['check() / uncheck()', 'Checkboxes and radio buttons'], ["selectOption('GCash')", 'Dropdowns (<select>) — by value or label'], ["press('Enter')", 'Keyboard keys'], ['hover()', 'Mouse over (menus, tooltips)']] },
      { type: 'tip', tone: 'tip', text: '**Auto-waiting:** before acting, Playwright waits until the element is attached, visible, stable, enabled, and (for fill) editable. That is why good Playwright tests almost never need sleeps.' },
      { type: 'tip', tone: 'info', text: 'On a real project, run `npx playwright codegen <url>`, click around, and Playwright writes the locators for you — usually getByRole. Then clean them up and add assertions.' },
    ],
    experiment: {
      intro: 'This test has a classic strict mode problem. Run it as-is and read the error. Then fix the locator so it adds exactly the **Wireless Mouse** (the fix is in the comments) and run again until it is green.',
      widget: {
        id: 'pw-runner',
        buildPicker: false,
        starter: `import { test, expect } from '@playwright/test';

${LOGIN_HOOK}

test('add the mouse to the cart', async ({ page }) => {
  // Run me as-is first: this matches 7 buttons -> strict mode violation
  await page.getByRole('button', { name: 'Add to cart' }).click();

  // Fix: find the product card first, then the button inside it:
  // await page.getByRole('listitem').filter({ hasText: 'Wireless Mouse' })
  //   .getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByRole('status')).toHaveText('Wireless Mouse added to cart.');
});
`,
      },
      goals: [
        { event: 'pw:strict', label: 'Trigger a strict mode violation and read it' },
        { event: 'pw:pass', label: 'Fix the locator and get a green run' },
      ],
    },
    challenges: [
      {
        id: 'qa7-c1',
        kind: 'playwright',
        skill: QA,
        concept: 'Locators',
        prompt: 'Automate **TC-001: valid login**. Log in as `qa@shoplite.test` / `Test@123` using **getByLabel** for the fields and **getByRole** for the button. Then assert that the URL contains `/products` **and** that the greeting **"Hi, QA Tester"** is visible.',
        starter: "import { test, expect } from '@playwright/test';\n\ntest('valid user can log in', async ({ page }) => {\n  await page.goto('/login');\n\n  // TODO: fill Email and Password (getByLabel)\n\n  // TODO: click the \"Log in\" button (getByRole)\n\n  // TODO: assert the URL contains /products\n\n  // TODO: assert \"Hi, QA Tester\" is visible\n\n});\n",
        mustUse: [
          { pattern: 'getByLabel', label: 'getByLabel(...) for the fields' },
          { pattern: 'getByRole\\(\\s*[\'"]button', label: "getByRole('button', ...) for Log in" },
          { pattern: 'toHaveURL', label: 'expect(page).toHaveURL(...)' },
        ],
        hints: ["await page.getByLabel('Email').fill('qa@shoplite.test');", "await page.getByRole('button', { name: 'Log in' }).click();", "await expect(page).toHaveURL(/products/);\nawait expect(page.getByText('Hi, QA Tester')).toBeVisible();"],
        explanation: 'This is the shape of most UI tests: navigate, interact through user-facing locators, then assert on what the user sees (URL and greeting). No CSS classes, no waits.',
      },
      {
        id: 'qa7-c2',
        kind: 'choice',
        skill: QA,
        concept: 'Strict mode and filtering',
        prompt: 'On the Products page, how do you click **Add to cart for the Laptop Stand** only?',
        options: [
          { id: 'a', text: "page.getByRole('button', { name: 'Add to cart' }).click()", feedback: 'That matches all 7 buttons → strict mode violation.' },
          { id: 'b', text: "page.getByRole('listitem').filter({ hasText: 'Laptop Stand' }).getByRole('button', { name: 'Add to cart' }).click()", correct: true },
          { id: 'c', text: "page.getByRole('button', { name: 'Add to cart' }).nth(4).click()", feedback: 'It works today, but breaks as soon as a product is added or the order changes.' },
          { id: 'd', text: "page.getByText('Laptop Stand').click()", feedback: 'That clicks the product name, not its button.' },
        ],
        hints: ['First find the card that contains "Laptop Stand", then the button INSIDE it.'],
        explanation: 'Filter the list item by its text, then chain to the button inside. The test now says exactly what a person would: "in the Laptop Stand card, click Add to cart."',
      },
      {
        id: 'qa7-c3',
        kind: 'playwright',
        skill: QA,
        concept: 'Strict mode and filtering',
        prompt: 'The test already logs in (beforeEach). Add the **HDMI Cable** to the cart, then assert that the header link shows **"Cart (1)"** and the status message says **"HDMI Cable added to cart."**',
        starter: `import { test, expect } from '@playwright/test';

${LOGIN_HOOK}

test('add the HDMI Cable to the cart', async ({ page }) => {
  // TODO: click "Add to cart" for the HDMI Cable only (use filter)

  // TODO: assert the link "Cart (1)" is visible

  // TODO: assert the status message text

});
`,
        mustUse: [{ pattern: '\\.filter\\(', label: '.filter({ hasText: ... })' }],
        hints: ["page.getByRole('listitem').filter({ hasText: 'HDMI Cable' })", "await expect(page.getByRole('link', { name: 'Cart (1)' })).toBeVisible();", "await expect(page.getByRole('status')).toHaveText('HDMI Cable added to cart.');"],
        explanation: 'Filtering a list item by its text and chaining to its button is the standard way to act on one item in a list, table, or grid.',
      },
    ],
    explain: {
      prompt: 'Why are **role-based locators** (getByRole, getByLabel) better than CSS selectors based on classes or positions?',
      rubric: [
        { concept: 'Matches what users see', keywords: ['user', 'see', 'visible', 'accessible', 'screen reader', 'name', 'label'], hint: 'Whose point of view does getByRole use?' },
        { concept: 'Survives code/design changes', keywords: ['class', 'change', 'redesign', 'refactor', 'resilient', 'robust', 'break', 'brittle', 'fragile'], hint: 'What happens when a developer renames a class?' },
        { concept: 'Readable / accessibility check', keywords: ['readable', 'read', 'understand', 'accessibility', 'a11y', 'clear'], hint: 'What else do you get for free?' },
      ],
      minWords: 25,
      sample: 'Role-based locators find elements the way users and screen readers see them — a button named "Log in" or a field labeled "Email". CSS classes and positions are implementation details that change during redesigns, so those tests break even when nothing changed for the user. Role locators are also easier to read and indirectly check accessibility.',
    },
    apply: {
      intro: 'Fill a whole form: text fields, a dropdown, and a checkbox.',
      challenge: {
        id: 'qa7-apply',
        kind: 'playwright',
        skill: QA,
        concept: 'Actions',
        prompt: 'The setup logs in, adds a Wireless Mouse, and opens Checkout. Fill in the form (any name and address, mobile **09171234567**), choose **GCash**, tick the **terms** checkbox, place the order, and assert that the heading **"Thank you for your order!"** is visible.',
        starter: `import { test, expect } from '@playwright/test';

${LOGIN_HOOK}

test.beforeEach(async ({ page }) => {
  await page.getByRole('listitem').filter({ hasText: 'Wireless Mouse' })
    .getByRole('button', { name: 'Add to cart' }).click();
  await page.goto('/checkout');
});

test('place an order with GCash', async ({ page }) => {
  // TODO: fill Full name, Delivery address, and Mobile number

  // TODO: choose "GCash" as the Payment method

  // TODO: tick "I agree to the terms and conditions"

  // TODO: click "Place order"

  // TODO: assert the heading "Thank you for your order!" is visible

});
`,
        mustUse: [
          { pattern: 'selectOption', label: 'selectOption(...) for the payment method' },
          { pattern: '\\.check\\(', label: '.check() for the terms checkbox' },
        ],
        hints: ["await page.getByLabel('Full name').fill('Juan Dela Cruz');", "await page.getByLabel('Payment method').selectOption('GCash');\nawait page.getByLabel('I agree to the terms and conditions').check();", "await page.getByRole('button', { name: 'Place order' }).click();\nawait expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();"],
        explanation: 'fill() for text, selectOption() for dropdowns (by label or value), check() for checkboxes. Notice the two beforeEach hooks run in order: first login, then add to cart.',
      },
    },
  },

  // ---------------- 8. Assertions, hooks, POM ----------------
  {
    id: 'qa-8',
    worldId: 'qa',
    order: 8,
    title: 'Assertions, Hooks, and Page Objects: Catching Real Bugs',
    subtitle: 'Web-first assertions, flaky tests, beforeEach, the Page Object Model, CI — and tests that go red when the app breaks',
    minutes: 30,
    xp: 190,
    coins: 45,
    skill: QA,
    scenario: {
      speaker: 'Andrea Santos',
      role: 'QA Lead',
      text: '"A test that never fails is decoration. Today your tests are graded twice: they must PASS on the fixed build, and they must FAIL on v1.5-rc, where we know the bugs are. If your test stays green on a broken app, it is not testing anything."',
    },
    explore: {
      prompt: 'Which is the best way to check the wrong-password error message?',
      options: [
        { id: 'a', text: 'await page.waitForTimeout(3000); then check the text', reply: 'Fixed sleeps are slow AND flaky: too short on a slow day, wasted time on a fast one.' },
        { id: 'b', text: "await expect(page.getByRole('alert')).toHaveText('Invalid email or password.');", reply: 'Yes: a web-first assertion. It retries until the text appears (or times out) and checks the exact message.', correct: true },
        { id: 'c', text: "expect(await page.getByRole('alert').isVisible()).toBe(true);", reply: 'isVisible() checks ONCE, right now, without waiting — if the message appears 100 ms later, the test fails randomly.' },
        { id: 'd', text: "expect(page.getByRole('alert')).toBeTruthy();", reply: 'A Locator object is always truthy — this passes even when there is no alert at all!' },
      ],
    },
    understand: [
      { type: 'h', text: 'Web-first assertions' },
      { type: 'p', text: '`await expect(locator).toX()` **retries** until the condition is true or the timeout (5 s by default) runs out. That one feature removes most flakiness.' },
      { type: 'table', headers: ['Assertion', 'Checks'], rows: [['toBeVisible() / toBeHidden()', 'Shown / not shown'], ["toHaveText('...')", 'Full text (whitespace-normalized); string or /regex/'], ["toContainText('...')", 'Part of the text'], ["toHaveValue('...')", 'Value of an input'], ['toHaveCount(3)', 'How many elements match'], ['toBeEnabled() / toBeDisabled()', 'Can it be used?'], ['toBeChecked()', 'Checkbox state'], ["toHaveAttribute('type', 'password')", 'An attribute value'], ['expect(page).toHaveURL(/cart/)', 'Current URL'], ["expect(page).toHaveTitle('...')", 'Tab title']] },
      { type: 'p', text: "Negate with `.not`: `await expect(page.getByRole('alert')).not.toBeVisible();`. Plain values use generic matchers like `expect(total).toBe(900)` — these do **not** retry." },
      { type: 'h', text: 'Flaky tests' },
      { type: 'p', text: 'A **flaky test** passes sometimes and fails sometimes with no code change. Teams stop trusting the suite. Common causes and fixes:' },
      { type: 'table', headers: ['Cause', 'Fix'], rows: [['Fixed sleeps (waitForTimeout)', 'Web-first assertions and auto-waiting actions'], ["Tests depend on each other (test 2 needs test 1's cart)", 'Each test sets up its own state (beforeEach, API setup)'], ['Shared or changing test data', 'Unique data per test; reset data'], ['Fragile locators (CSS classes, nth)', 'getByRole / getByLabel / getByTestId'], ['Checking once (isVisible) instead of waiting', 'await expect(...).toBeVisible()']] },
      { type: 'h', text: 'Hooks and grouping' },
      { type: 'code', lang: 'playwright', code: "import { test, expect } from '@playwright/test';\n\ntest.describe('Cart', () => {\n  test.beforeEach(async ({ page }) => {        // runs before EVERY test in this describe\n    await page.goto('/login');\n    await page.getByLabel('Email').fill('qa@shoplite.test');\n    await page.getByLabel('Password').fill('Test@123');\n    await page.getByRole('button', { name: 'Log in' }).click();\n  });\n\n  test('empty cart message', async ({ page }) => {\n    await page.getByRole('link', { name: /Cart/ }).click();\n    await expect(page.getByText('Your cart is empty.')).toBeVisible();\n  });\n\n  test('invalid promo code', async ({ page }) => {\n    await page.getByRole('listitem').filter({ hasText: 'HDMI Cable' })\n      .getByRole('button', { name: 'Add to cart' }).click();\n    await page.goto('/cart');\n    await page.getByLabel('Promo code').fill('FREE100');\n    await page.getByRole('button', { name: 'Apply' }).click();\n    await expect(page.getByText('Invalid promo code.')).toBeVisible();\n  });\n});" },
      { type: 'h', text: 'Page Object Model (POM)' },
      { type: 'p', text: "When 30 tests all fill the login form, one label change breaks 30 tests. A **page object** puts a page's locators and actions in one class; tests call its methods. Change the page → fix one place." },
      { type: 'code', lang: 'playwright', code: "import { test, expect, type Page } from '@playwright/test';\n\nclass LoginPage {\n  constructor(private readonly page: Page) {}\n  async goto() {\n    await this.page.goto('/login');\n  }\n  async login(email: string, password: string) {\n    await this.page.getByLabel('Email').fill(email);\n    await this.page.getByLabel('Password').fill(password);\n    await this.page.getByRole('button', { name: 'Log in' }).click();\n  }\n}\n\ntest('locked account cannot log in', async ({ page }) => {\n  const loginPage = new LoginPage(page);\n  await loginPage.goto();\n  await loginPage.login('locked@shoplite.test', 'Test@123');\n  await expect(page.getByRole('alert')).toContainText('locked');\n});" },
      { type: 'h', text: 'Beyond writing tests' },
      { type: 'list', items: ['**Reports:** `npx playwright show-report` — an HTML report with every step.', "**Trace Viewer:** `trace: 'on-first-retry'` in the config records a timeline of a failed test (DOM snapshots, network, console) that you can replay.", '**Screenshots / video on failure** — configured in playwright.config.ts.', '**Retries** in CI hide flakiness — use them, but still fix flaky tests.', '**CI:** run the suite on every pull request (GitHub Actions, GitLab CI, Jenkins, Azure Pipelines). `npm init playwright` can generate a GitHub Actions workflow for you.', '**Parallel workers** and **projects** (Chromium, Firefox, WebKit, mobile viewports) in the config.'] },
      { type: 'tip', tone: 'warn', text: 'The real test of a test: **does it fail when the feature is broken?** Before trusting a new test, break the app on purpose (or point it at a buggy build) and watch it go red. Advanced teams automate this idea as *mutation testing*.' },
    ],
    experiment: {
      intro: 'Run this cart test on the **Stable** build — it should pass. Then switch the Build to **Release candidate** and run it again: it should FAIL, because that build has the subtotal bug. That is a test doing its job.',
      widget: {
        id: 'pw-runner',
        starter: `import { test, expect } from '@playwright/test';

${LOGIN_HOOK}

test('subtotal uses price x quantity', async ({ page }) => {
  await page.getByRole('listitem').filter({ hasText: 'Wireless Mouse' })
    .getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('link', { name: /Cart/ }).click();

  await page.getByLabel('Quantity for Wireless Mouse').fill('2');
  await page.getByRole('button', { name: 'Update cart' }).click();

  await expect(page.getByTestId('subtotal')).toHaveText('Subtotal: ₱900.00');
});
`,
      },
      goals: [
        { event: 'pw:pass', label: 'Green on the Stable build' },
        { event: 'pw:fail', label: 'Red on the Release candidate (the bug is caught)' },
      ],
    },
    challenges: [
      {
        id: 'qa8-c1',
        kind: 'playwright',
        skill: QA,
        concept: 'Assertions that catch bugs',
        prompt: 'Automate the regression test for **R4**: logging in with the **wrong password** (`Wrong123`) must show **"Invalid email or password."**\n\nYour test is graded on the fixed build (it must pass) **and** on a build where the error message is missing (it must fail).',
        starter: "import { test, expect } from '@playwright/test';\n\ntest('wrong password shows an error message', async ({ page }) => {\n  await page.goto('/login');\n\n  // TODO: log in with qa@shoplite.test and the WRONG password \"Wrong123\"\n\n  // TODO: assert the alert shows \"Invalid email or password.\"\n\n});\n",
        catchBugs: [{ bugs: ['login-no-error'], label: 'Wrong password shows no error message', hint: "Assert on the error message itself (e.g. the alert's text). Checking only that you stayed on /login is not enough — that is also true on the buggy build." }],
        hints: ['Fill the fields with getByLabel, then click the Log in button.', "await expect(page.getByRole('alert')).toHaveText('Invalid email or password.');"],
        explanation: 'The buggy build still keeps you on the login page — so a URL check alone stays green. Only an assertion on the message itself catches the missing error. Always assert the thing the requirement promises.',
      },
      {
        id: 'qa8-c2',
        kind: 'playwright',
        skill: QA,
        concept: 'Assertions that catch bugs',
        prompt: 'Catch the **cart subtotal bug**. The setup logs in, adds a Wireless Mouse (₱450), and opens the cart. Set the quantity to **3**, update the cart, and assert that the **subtotal** is correct.\n\nCareful: in the buggy build the *line total* is still right — only the *subtotal* is wrong.',
        starter: `import { test, expect } from '@playwright/test';

${LOGIN_HOOK}

test.beforeEach(async ({ page }) => {
  await page.getByRole('listitem').filter({ hasText: 'Wireless Mouse' })
    .getByRole('button', { name: 'Add to cart' }).click();
  await page.goto('/cart');
});

test('subtotal = price x quantity', async ({ page }) => {
  // TODO: set "Quantity for Wireless Mouse" to 3 and click "Update cart"

  // TODO: assert the subtotal (data-testid "subtotal") is "Subtotal: ₱1,350.00"

});
`,
        catchBugs: [{ bugs: ['cart-total'], label: 'Cart subtotal ignores the quantity', hint: "Assert on the SUBTOTAL (getByTestId('subtotal')), not the line total in the table." }],
        hints: ["await page.getByLabel('Quantity for Wireless Mouse').fill('3');", "await page.getByRole('button', { name: 'Update cart' }).click();", "await expect(page.getByTestId('subtotal')).toHaveText('Subtotal: ₱1,350.00');"],
        explanation: '₱450 × 3 = ₱1,350.00. getByTestId targets the exact value the business cares about. A test that only checked the line total would pass on the broken build — and the bug would reach customers.',
      },
      {
        id: 'qa8-c3',
        kind: 'choice',
        skill: QA,
        concept: 'Flaky tests',
        prompt: 'A test passes on your laptop but fails about 1 in 5 runs in CI. It contains `await page.waitForTimeout(1000)` before checking the order confirmation. What is the best fix?',
        options: [
          { id: 'a', text: 'Increase it to waitForTimeout(5000).', feedback: 'Slower and still flaky — CI might sometimes need 5.1 seconds.' },
          { id: 'b', text: "Remove the sleep and use a web-first assertion: await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();", correct: true },
          { id: 'c', text: 'Set retries to 5 so it eventually passes.', feedback: 'Retries hide the flakiness instead of fixing it.' },
          { id: 'd', text: 'Delete the test.', feedback: 'You would lose coverage of the most important flow.' },
        ],
        hints: ['What waits exactly as long as needed — no more, no less?'],
        explanation: 'Web-first assertions wait until the condition is true (up to the timeout) and continue immediately when it is. Fixed sleeps are the most common cause of flaky UI tests.',
      },
    ],
    explain: {
      prompt: 'How do you know an automated test is actually **useful**? Describe what it should do on a **working** app and on a **broken** one, and what kind of assertion makes that happen.',
      rubric: [
        { concept: 'Passes on a working app', keywords: ['pass', 'green', 'working', 'fixed build', 'correct app'], hint: 'What should happen when the app is fine?' },
        { concept: 'Fails when the feature is broken', keywords: ['fail', 'red', 'broken', 'bug', 'catch', 'detect'], hint: 'And when there is a bug?' },
        { concept: 'Assert the specific expected result', keywords: ['assert', 'assertion', 'expect', 'specific', 'exact', 'message', 'subtotal', 'value', 'requirement'], hint: 'What must the test check?' },
      ],
      minWords: 25,
      sample: 'A useful test passes (green) when the app works and fails (red) when the feature is broken, so it actually catches bugs. To do that it must assert the specific expected result from the requirement — like the exact error message or the subtotal value — not just that a page loaded. I can prove it by running it against a buggy build and seeing it fail.',
    },
    apply: {
      intro: 'Use a page object to catch a compliance bug.',
      challenge: {
        id: 'qa8-apply',
        kind: 'playwright',
        skill: QA,
        concept: 'Page Object Model',
        prompt: 'Using the `CheckoutPage` page object, write a test proving that an order **cannot be placed without agreeing to the terms**: fill valid details, do **not** tick the checkbox, place the order, and assert that the error **"You must agree to the terms and conditions."** is visible.\n\nGraded against a build where the terms checkbox is ignored — your test must fail there.',
        starter: `import { test, expect, type Page } from '@playwright/test';

class CheckoutPage {
  constructor(private readonly page: Page) {}

  async fillValidDetails() {
    await this.page.getByLabel('Full name').fill('Juan Dela Cruz');
    await this.page.getByLabel('Delivery address').fill('123 Rizal St, Manila');
    await this.page.getByLabel('Mobile number').fill('09171234567');
    await this.page.getByLabel('Payment method').selectOption('Cash on delivery');
  }

  async placeOrder() {
    await this.page.getByRole('button', { name: 'Place order' }).click();
  }
}

${LOGIN_HOOK}

test.beforeEach(async ({ page }) => {
  await page.getByRole('listitem').filter({ hasText: 'USB-C Hub' })
    .getByRole('button', { name: 'Add to cart' }).click();
  await page.goto('/checkout');
});

test('order needs the terms checkbox', async ({ page }) => {
  const checkout = new CheckoutPage(page);
  // TODO: fill valid details (but do NOT tick the terms), then place the order

  // TODO: assert the terms error message is visible

});
`,
        mustUse: [{ pattern: 'new CheckoutPage', label: 'the CheckoutPage page object' }],
        catchBugs: [{ bugs: ['terms-ignored'], label: 'Order can be placed without agreeing to the terms', hint: 'Assert that the terms error message is visible (and optionally that the URL is still /checkout).' }],
        hints: ['await checkout.fillValidDetails();\nawait checkout.placeOrder();', "await expect(page.getByText('You must agree to the terms and conditions.')).toBeVisible();"],
        explanation: 'The page object hides HOW to fill the form; the test reads like the requirement. On the buggy build the order goes through, the error never appears, and your test goes red — exactly what you want.',
      },
    },
  },
];

export const PHASE7_MISSION: Mission = {
  id: 'mission-qa',
  worldId: 'qa',
  title: 'Release Day: ShopLite v1.5',
  subtitle: 'Hunt bugs, triage them, give a go/no-go, and automate the regression suite',
  briefing:
    'ShopLite v1.5-rc is in the test environment and the release meeting is at 4 PM. Four tickets are waiting for you: explore the build and report bugs, triage them for the product owner, then automate the login and cart/checkout regression tests. Your automated tests are graded for real: they must pass on the fixed build AND fail on the builds that contain the bugs.',
  xp: 420,
  coins: 110,
  tickets: [
    {
      id: 'qa-t1',
      number: 'QA-301',
      from: { name: 'Andrea Santos', dept: 'QA Lead', initials: 'AS' },
      subject: 'Exploratory testing of v1.5-rc before the release meeting',
      report: 'v1.5-rc is deployed. Before you start clicking around, read what changed and where the risks are — then explore the build and report every bug you can reproduce. I need at least four verified bug reports before 4 PM.',
      priority: 'High',
      skill: QA,
      stages: [
        {
          type: 'investigate',
          title: 'Prepare: what changed and where are the risks?',
          prompt: 'Good testers read before they click. Check the information that helps you decide **where to focus**. You need at least **3 relevant findings**.',
          minRelevant: 3,
          questions: [
            { id: 'q1', q: 'Paolo, which parts of the code did you change for v1.5?', answer: 'The cart calculation was refactored, promo codes are new, and checkout validation was rewritten. Login and search only got small cleanups.', relevant: true },
            { id: 'q2', q: 'Which IDE do the developers use?', answer: 'VS Code. Why?', relevant: false },
            { id: 'q3', q: 'Are there test accounts I can use?', answer: 'qa@shoplite.test / Test@123 for normal testing, and locked@shoplite.test for the locked-account case.', relevant: true },
          ],
          evidence: [
            { id: 'e1', label: 'Release notes v1.5-rc', icon: 'ScrollText', relevant: true, note: 'Changed: cart totals refactor, NEW promo code SAVE10 (10% off, once per order), checkout validation rewrite, out-of-stock handling.', blocks: [{ type: 'list', items: ['Cart: subtotal/total calculation refactored', 'NEW: promo code SAVE10 — 10% off, can be applied once per order', 'Checkout: mobile number and terms validation rewritten', 'Products: out-of-stock items cannot be added', 'Login: minor code cleanup'] }] },
            { id: 'e2', label: 'Requirements: cart and checkout', icon: 'ClipboardList', relevant: true, note: 'Quantity must be 1–10. Subtotal = price × quantity. Mobile must be 11 digits starting with 09. Terms must be accepted before placing an order.', blocks: [{ type: 'list', items: ['Quantity: whole number from 1 to 10', 'Subtotal = sum of price × quantity; promo SAVE10 = 10% once', 'Mobile number: 11 digits starting with 09', 'The order cannot be placed unless the terms are accepted', 'Wrong credentials show "Invalid email or password."', 'Search is not case-sensitive'] }] },
            { id: 'e3', label: 'Bug history (last 3 releases)', icon: 'BarChart3', relevant: true, note: '62% of past bugs were in the cart and checkout modules — defect clustering. Focus there first.', blocks: [{ type: 'table', headers: ['Module', 'Bugs (last 3 releases)'], rows: [['Cart', '14'], ['Checkout', '9'], ['Login', '5'], ['Products/search', '6'], ['Other', '3']] }] },
            { id: 'e4', label: 'ShopLite v1.5-rc (quick look)', icon: 'Globe', relevant: true, widget: { id: 'shoplite', bugs: ['login-no-error', 'search-case', 'oos-addable', 'cart-total', 'qty-range', 'promo-stack', 'remove-wrong', 'terms-ignored', 'mobile-validation'] }, inspectEvents: ['qa:login-success'], note: 'The build is up: login works and the main pages open (smoke test passed), so testing can start.' },
            { id: 'e5', label: 'Marketing banner text for December', icon: 'Image', relevant: false, note: 'Not related to this release.', blocks: [{ type: 'p', text: '"Holiday Sale — up to 20% off accessories!" (scheduled for Dec 15, separate deployment)' }] },
          ],
        },
        {
          type: 'challenge',
          title: 'Explore the build and report bugs',
          challenge: {
            id: 'qa-t1-hunt',
            kind: 'sim',
            skill: QA,
            concept: 'Exploratory testing',
            prompt: 'Explore v1.5-rc and file **4 verified bug reports**. Start where the risk is highest (what changed + where bugs cluster).',
            widget: { id: 'bug-hunt' },
            goalEvent: 'bugs-found:4',
            instructions: 'Reproduce a problem in the app first, then describe it precisely in the report. Each verified report counts.',
            hints: ['Do the math in the cart: price × quantity.', 'Try the boundaries of the quantity field, and apply the promo code twice.', 'At checkout, try an invalid mobile number and leave the terms unchecked.'],
            explanation: 'Reading the release notes and bug history first told you where to look: the cart and checkout changed and historically have the most bugs. Risk-based exploration finds the important bugs fastest.',
          },
        },
      ],
      resolution: 'Your bug reports were reproduced by the developers and are now in the sprint board, linked to the release.',
    },
    {
      id: 'qa-t2',
      number: 'QA-302',
      from: { name: 'Mika Villanueva', dept: 'Product Owner', initials: 'MV' },
      subject: 'Triage the bug list and give me a go/no-go recommendation',
      report: 'I see a lot of new bugs in Jira. I do not have time to read them all before 4 PM. Which ones are serious? Can we release today or not?',
      priority: 'High',
      skill: QA,
      stages: [
        {
          type: 'challenge',
          title: 'Set the severity of each bug',
          challenge: {
            id: 'qa-t2-sev',
            kind: 'classify',
            skill: QA,
            concept: 'Severity vs priority',
            prompt: 'Set the **severity** of each bug from v1.5-rc.',
            categories: ['Critical', 'High', 'Medium'],
            items: [
              { id: 'a', text: 'Cart subtotal ignores the quantity (every multi-quantity order is charged too little)', category: 'Critical' },
              { id: 'b', text: 'Promo code SAVE10 can be applied repeatedly (20%, 30%, ... off)', category: 'High' },
              { id: 'c', text: 'An order can be placed without accepting the terms', category: 'High' },
              { id: 'd', text: 'Out-of-stock Webcam HD can be added and ordered', category: 'High' },
              { id: 'e', text: 'Search is case-sensitive ("mouse" finds nothing)', category: 'Medium' },
              { id: 'f', text: 'Wrong password shows no error message', category: 'Medium' },
            ],
            hints: ['Critical = core business function broken with no workaround (money!).', 'Medium = annoying or confusing, but there is a workaround and no money/legal impact.'],
            explanation: 'The subtotal bug loses money on every multi-item order: Critical. Repeated discounts, skipped terms (legal), and selling unavailable stock cause real losses or compliance problems: High. Case-sensitive search and the missing error message hurt usability but have workarounds: Medium.',
          },
        },
        {
          type: 'challenge',
          title: 'Go / no-go',
          challenge: {
            id: 'qa-t2-go',
            kind: 'choice',
            skill: QA,
            concept: 'Go / no-go',
            prompt: 'What is your recommendation to Mika?',
            options: [
              { id: 'a', text: 'NO-GO for today: 1 Critical (money) and several High bugs in checkout. Recommend fixing the Critical/High bugs, then a retest + regression run before releasing. Medium bugs can be scheduled for the next sprint.', correct: true },
              { id: 'b', text: 'GO: most features work and customers can still buy things.', feedback: 'Customers would be charged the wrong amount and could skip the terms — not acceptable.' },
              { id: 'c', text: 'NO-GO until every bug, including the Medium ones, is fixed.', feedback: 'Too strict: Medium bugs with workarounds usually do not block a release. Be clear about what really blocks it.' },
              { id: 'd', text: '"It is up to you, I just test."', feedback: 'QA gives a clear recommendation with facts. The PO decides, but needs your input.' },
            ],
            hints: ['Separate what blocks the release from what can wait.'],
            explanation: 'A good recommendation is clear, based on facts, and proportional: block on Critical/High risks in the money path, and let lower-severity issues ride to the next sprint.',
          },
        },
        {
          type: 'explain',
          title: 'Write the message to the product owner',
          spec: {
            prompt: 'Write a short message to Mika with your recommendation. Include the **decision**, the **most serious bugs and their impact**, and **what must happen before release**.',
            rubric: [
              { concept: 'Clear decision', keywords: ['no-go', 'no go', 'not release', 'do not release', "don't release", 'delay', 'hold', 'recommend'], hint: 'State the recommendation.' },
              { concept: 'Most serious bug and impact', keywords: ['subtotal', 'total', 'critical', 'money', 'charged', 'quantity', 'revenue'], hint: 'Which bug matters most, and why?' },
              { concept: 'Other High bugs', keywords: ['promo', 'terms', 'out of stock', 'out-of-stock', 'high', 'discount'], hint: 'What else is serious?' },
              { concept: 'Next steps (fix, retest, regression)', keywords: ['fix', 'retest', 'regression', 're-test', 'verify', 'next build', 'rerun'], hint: 'What has to happen before it ships?' },
            ],
            minWords: 35,
            passRatio: 0.75,
            sample: 'Hi Mika — my recommendation is NO-GO for today. The most serious bug is Critical: the cart subtotal ignores the quantity, so every multi-item order is charged too little and we lose money. There are also High bugs: the SAVE10 promo can be applied repeatedly, orders can skip the terms, and out-of-stock items can be ordered. Once these are fixed, I will retest them and run the regression suite; then we can release. The Medium bugs (case-sensitive search, missing login error) can go to the next sprint.',
          },
        },
      ],
      resolution: 'Mika postponed the release by one day. The developers fixed the Critical and High bugs overnight.',
    },
    {
      id: 'qa-t3',
      number: 'QA-303',
      from: { name: 'Paolo Reyes', dept: 'Frontend Development', initials: 'PR' },
      subject: 'Automate the login regression so the error message never disappears again',
      report: 'The missing "Invalid email or password." message slipped through because nobody re-tested login. Can you add automated tests for the negative login cases? Our CI will run them on every pull request.',
      priority: 'Medium',
      skill: QA,
      stages: [
        {
          type: 'challenge',
          title: 'Write the login regression tests',
          challenge: {
            id: 'qa-t3-code',
            kind: 'playwright',
            skill: QA,
            concept: 'Assertions that catch bugs',
            prompt: 'Write **at least 2 tests** in a `test.describe(\'Login\', ...)` block:\n1. Wrong password (`Wrong123`) → the alert says **"Invalid email or password."**\n2. Locked account (`locked@shoplite.test` / `Test@123`) → the alert mentions that the account is **locked**.\n\nGraded on the fixed build (must pass) and on a build where the wrong-password message is missing (must fail).',
            starter: "import { test, expect } from '@playwright/test';\n\ntest.describe('Login', () => {\n  test.beforeEach(async ({ page }) => {\n    await page.goto('/login');\n  });\n\n  test('wrong password shows an error', async ({ page }) => {\n    // TODO\n  });\n\n  test('locked account cannot log in', async ({ page }) => {\n    // TODO\n  });\n});\n",
            minTests: 2,
            mustUse: [{ pattern: 'test\\.describe', label: "a test.describe('Login', ...) block" }],
            catchBugs: [{ bugs: ['login-no-error'], label: 'Wrong password shows no error message', hint: 'Assert the alert TEXT in the wrong-password test.' }],
            hints: ["await page.getByLabel('Email').fill('qa@shoplite.test');\nawait page.getByLabel('Password').fill('Wrong123');\nawait page.getByRole('button', { name: 'Log in' }).click();", "await expect(page.getByRole('alert')).toHaveText('Invalid email or password.');", "await expect(page.getByRole('alert')).toContainText('locked');"],
            explanation: 'Grouping related tests with describe + a shared beforeEach keeps the file short. Each test asserts the exact message the requirement promises, so the suite goes red if that message ever disappears again.',
          },
        },
      ],
      resolution: 'Your login tests were merged and now run in CI on every pull request.',
    },
    {
      id: 'qa-t4',
      number: 'QA-304',
      from: { name: 'Andrea Santos', dept: 'QA Lead', initials: 'AS' },
      subject: 'Automate the cart and checkout regression for the fixed build',
      report: 'The fixed build v1.5.1 is ready. Before we release, I want automated regression tests for the two worst bugs, so they can never come back unnoticed: the subtotal calculation and the terms checkbox.',
      priority: 'High',
      skill: QA,
      stages: [
        {
          type: 'challenge',
          title: 'Write the cart and checkout regression tests',
          challenge: {
            id: 'qa-t4-code',
            kind: 'playwright',
            skill: QA,
            concept: 'Assertions that catch bugs',
            prompt: 'Write **2 tests** (the login is already in beforeEach):\n1. **Subtotal:** add the **Laptop Stand** (₱899), set the quantity to **2**, update the cart, and assert the subtotal is **"Subtotal: ₱1,798.00"**.\n2. **Terms:** with an item in the cart, fill the checkout form with valid data but leave the terms **unchecked**, place the order, and assert the terms error **"You must agree to the terms and conditions."**\n\nYour suite must pass on v1.5.1 and fail on a build with the subtotal bug **and** on a build with the terms bug.',
            starter: `import { test, expect } from '@playwright/test';

${LOGIN_HOOK}

test('subtotal uses price x quantity', async ({ page }) => {
  // TODO
});

test('order is blocked without accepting the terms', async ({ page }) => {
  // TODO
});
`,
            minTests: 2,
            catchBugs: [
              { bugs: ['cart-total'], label: 'Cart subtotal ignores the quantity', hint: "In the subtotal test, assert getByTestId('subtotal') — not the line total." },
              { bugs: ['terms-ignored'], label: 'Order can be placed without agreeing to the terms', hint: 'In the terms test, assert that the terms error message is visible.' },
            ],
            hints: ["page.getByRole('listitem').filter({ hasText: 'Laptop Stand' }).getByRole('button', { name: 'Add to cart' })", "await page.goto('/cart');\nawait page.getByLabel('Quantity for Laptop Stand').fill('2');\nawait page.getByRole('button', { name: 'Update cart' }).click();", "await page.goto('/checkout');\nawait page.getByLabel('Full name').fill('Juan Dela Cruz');\n... fill address, mobile 09171234567, selectOption('GCash') ...\nawait page.getByRole('button', { name: 'Place order' }).click();\nawait expect(page.getByText('You must agree to the terms and conditions.')).toBeVisible();"],
            explanation: '₱899 × 2 = ₱1,798.00. Each test targets exactly one requirement and asserts the value the requirement promises, so each planted bug turns exactly one test red — which also tells the developer immediately WHERE the regression is.',
          },
        },
        {
          type: 'explain',
          title: 'Test summary for the release',
          spec: {
            prompt: 'Write the short **test summary** Andrea will paste into the release ticket: what was tested (manual and automated), what was found, the current status, and your recommendation.',
            rubric: [
              { concept: 'What was tested (scope)', keywords: ['exploratory', 'manual', 'tested', 'cart', 'checkout', 'login', 'regression'], hint: 'What did you cover?' },
              { concept: 'Automation added', keywords: ['automated', 'automation', 'playwright', 'tests', 'ci', 'suite'], hint: 'What is now automated?' },
              { concept: 'Bugs found and fixed / status', keywords: ['bug', 'bugs', 'fixed', 'verified', 'critical', 'high', 'open', 'medium'], hint: 'What is the bug status?' },
              { concept: 'Recommendation', keywords: ['go', 'release', 'recommend', 'ready', 'ship'], hint: 'Can it be released now?' },
            ],
            minWords: 35,
            passRatio: 0.75,
            sample: 'Test summary v1.5.1: I did exploratory testing of login, products, cart, and checkout on v1.5-rc and found 9 bugs (1 Critical, 5 High, 3 Medium). The Critical and High bugs were fixed and verified on v1.5.1. I added automated Playwright regression tests for login (wrong password, locked account), the cart subtotal, and the terms checkbox; they pass on v1.5.1 and fail on the buggy build, and they run in CI. The Medium bugs are scheduled for the next sprint. Recommendation: GO for release.',
          },
        },
      ],
      resolution: 'v1.5.1 was released with your automated regression suite guarding the cart and checkout. Welcome to QA automation!',
    },
  ],
};
