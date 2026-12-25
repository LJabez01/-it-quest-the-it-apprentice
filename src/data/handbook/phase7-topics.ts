// Phase 7 — QA Testing Lab: handbook topics (reference reading).
// Every `code('playwright', …)` example must run in the Playwright-style runner against ShopLite.
import type { HandbookTopic } from '../../types';
import { code, compare, h, note, ol, p, table, tip, ul, warn } from './blocks';

const LOGIN = `test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('qa@shoplite.test');
  await page.getByLabel('Password').fill('Test@123');
  await page.getByRole('button', { name: 'Log in' }).click();
});`;

export const TOPICS_P7: HandbookTopic[] = [
  {
    id: 'hb-qa-career',
    worldId: 'qa',
    title: 'QA Careers: Roles, Skills, and Your Path from Manual to Automation',
    summary: 'The QA job titles you will see, what each one does, the skills to build in order, certifications, and a portfolio plan.',
    icon: 'GraduationCap',
    minutes: 8,
    blocks: [
      h('Common QA job titles'),
      table(
        ['Title', 'What you do', 'Typical skills'],
        ['QA Tester / Software Tester', 'Execute test cases, explore, report bugs', 'Test cases, bug reports, attention to detail'],
        ['QA Analyst', 'Analyze requirements, design tests, own test plans', 'Test design techniques, documentation, domain knowledge'],
        ['QA Engineer', 'Manual + some automation, API testing, CI', 'Playwright/Selenium/Cypress, Postman, SQL, Git'],
        ['QA Automation Engineer / SDET', 'Build and maintain automation frameworks', 'Strong programming, framework design, CI/CD'],
        ['QA Lead / Test Manager', 'Strategy, planning, people, release decisions', 'Planning, metrics, communication, risk management'],
      ),
      h('A realistic learning path'),
      ol(
        '**Manual foundations:** STLC, test cases, test design techniques, bug reports, Jira, Agile.',
        '**Technical basics:** HTML/CSS (to understand pages), browser DevTools, SQL for checking data, HTTP and APIs (Postman).',
        '**One programming language:** JavaScript/TypeScript (for Playwright/Cypress) or Python/Java (for Selenium).',
        '**One UI automation tool deeply:** Playwright — locators, assertions, page objects, fixtures, config.',
        '**Engineering habits:** Git and pull requests, running tests in CI (GitHub Actions), reading reports and traces.',
        '**Extras that stand out:** API automation, basic performance testing (k6/JMeter), accessibility checks.',
      ),
      h('Certifications'),
      ul(
        '**ISTQB Certified Tester Foundation Level (CTFL)** — the most recognized entry-level QA certification worldwide. Many employers list it as an advantage.',
        'Later: ISTQB Agile Tester, Test Automation Engineer, or Advanced level.',
        'Certifications open doors, but a **portfolio of real tests** is what convinces interviewers you can do the work.',
      ),
      h('Portfolio project ideas (GitHub)'),
      ul(
        'Test plan + 20 test cases + 5 bug reports for a public demo site (e.g. practice e-commerce sites made for testers).',
        'A Playwright project with page objects, 10–15 tests, an HTML report, and a GitHub Actions workflow that runs on every push.',
        'A Postman collection with tests for a public API, plus a short README of what you checked.',
        'Write a README for each: what is tested, how to run it, and what you learned.',
      ),
      tip('In your OJT, ask to shadow the QA team even if your role is IT support or development. Testing knowledge makes you a better developer and a stronger support technician.'),
    ],
    check: [
      { q: 'What is the difference between a QA Tester and an SDET?', a: 'A QA Tester mainly designs and executes tests and reports bugs (often manually). An SDET (Software Development Engineer in Test) is a developer focused on testing: building automation frameworks, tools, and CI pipelines.' },
      { q: 'Which certification is most common for entry-level testers?', a: 'ISTQB Certified Tester Foundation Level (CTFL).' },
      { q: 'What should an automation portfolio project contain?', a: 'A real test project (e.g. Playwright with page objects), meaningful tests with assertions, a README explaining how to run it, and ideally a CI workflow that runs the tests automatically.' },
    ],
  },
  {
    id: 'hb-pw-setup',
    worldId: 'qa',
    title: 'Setting Up Playwright on Your PC',
    summary: 'Install Node.js and Playwright, understand the project files and playwright.config.ts, and run, debug, and record tests.',
    icon: 'Laptop',
    minutes: 10,
    blocks: [
      h('1. Install'),
      ol(
        'Install **Node.js LTS** from nodejs.org (check with `node -v` in a terminal).',
        'Create an empty folder and open it in **VS Code**.',
        'In the terminal: `npm init playwright@latest` — choose TypeScript, the `tests` folder, and yes to installing browsers. Optionally add a GitHub Actions workflow.',
        'Install the **Playwright Test for VS Code** extension (by Microsoft) to run and debug tests from the editor.',
      ),
      h('2. Configure: playwright.config.ts'),
      code('text', "import { defineConfig, devices } from '@playwright/test';\n\nexport default defineConfig({\n  testDir: './tests',\n  fullyParallel: true,\n  retries: process.env.CI ? 2 : 0,          // retry only in CI\n  reporter: 'html',\n  use: {\n    baseURL: 'http://localhost:3000',        // lets tests use page.goto('/login')\n    trace: 'on-first-retry',                 // record a trace when a retry happens\n    screenshot: 'only-on-failure',\n  },\n  projects: [\n    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },\n    { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },\n    { name: 'webkit',   use: { ...devices['Desktop Safari'] } },\n    { name: 'mobile',   use: { ...devices['Pixel 7'] } },\n  ],\n});"),
      h('3. Run'),
      table(
        ['Command', 'What it does'],
        ['npx playwright test', 'Run all tests, all projects (headless)'],
        ['npx playwright test login.spec.ts', 'Run one file'],
        ['npx playwright test -g "wrong password"', 'Run tests whose title matches'],
        ['npx playwright test --project=chromium', 'Run in one browser'],
        ['npx playwright test --headed', 'Show the browser window'],
        ['npx playwright test --ui', 'UI mode: pick tests, watch, time-travel through steps'],
        ['npx playwright test --debug', 'Step through with the Inspector'],
        ['npx playwright show-report', 'Open the last HTML report'],
        ['npx playwright show-trace trace.zip', 'Open a recorded trace'],
        ['npx playwright codegen http://localhost:3000', 'Record your clicks into test code'],
      ),
      h('4. Run in CI (GitHub Actions)'),
      code('text', "# .github/workflows/playwright.yml\nname: Playwright Tests\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: lts/*\n      - run: npm ci\n      - run: npx playwright install --with-deps\n      - run: npx playwright test\n      - uses: actions/upload-artifact@v4\n        if: always()\n        with:\n          name: playwright-report\n          path: playwright-report/"),
      h('Moving a test from IT Quest to a real project'),
      ul(
        'Set `baseURL` in the config to your app, so `page.goto(\'/login\')` keeps working.',
        'Real timeouts are longer (5 s per assertion by default) — you do not need to change your tests.',
        'Put page objects in their own files and `import` them — the IT Quest runner only allows one file.',
        'You also get things the IT Quest runner does not have: real browsers, network mocking (`page.route`), API testing (`request`), screenshots, video, traces, parallel workers.',
      ),
      warn('Never put real passwords in test files you push to GitHub. Use environment variables (`process.env.TEST_PASSWORD`) and GitHub Secrets.'),
    ],
    check: [
      { q: 'Which command creates a new Playwright project?', a: '`npm init playwright@latest`' },
      { q: 'What does baseURL in the config do?', a: 'It is the base address for relative URLs, so tests can call page.goto(\'/login\') instead of a full URL — and you can point the same tests at another environment.' },
      { q: 'How do you investigate a test that failed only in CI?', a: 'Open the HTML report and the trace (trace: \'on-first-retry\' records one) to see each step, DOM snapshot, console, and network — then reproduce locally.' },
    ],
  },
  {
    id: 'hb-pw-cheatsheet',
    worldId: 'qa',
    title: 'Playwright Cheat Sheet',
    summary: 'Locators, actions, assertions, hooks, and test organization on one page — with examples you can run against ShopLite.',
    icon: 'ScrollText',
    minutes: 7,
    blocks: [
      h('Locators'),
      table(
        ['Locator', 'Example'],
        ['getByRole', "page.getByRole('button', { name: 'Log in' })"],
        ['getByLabel', "page.getByLabel('Email')"],
        ['getByPlaceholder', "page.getByPlaceholder('Search products')"],
        ['getByText', "page.getByText('Your cart is empty.')"],
        ['getByTestId', "page.getByTestId('subtotal')"],
        ['locator (CSS/XPath)', "page.locator('#promo')"],
        ['filter / chain', "page.getByRole('listitem').filter({ hasText: 'Mouse' }).getByRole('button')"],
        ['pick one', '.first() · .last() · .nth(2)'],
        ['exact / regex', "{ name: 'Log in', exact: true } · { name: /cart/i }"],
      ),
      h('Actions'),
      table(
        ['Action', 'Example'],
        ['Navigate', "await page.goto('/login')"],
        ['Click', "await page.getByRole('button', { name: 'Apply' }).click()"],
        ['Type', "await page.getByLabel('Promo code').fill('SAVE10')"],
        ['Key', "await page.getByRole('searchbox').press('Enter')"],
        ['Checkbox', "await page.getByLabel('I agree to the terms and conditions').check()"],
        ['Dropdown', "await page.getByLabel('Payment method').selectOption('GCash')"],
        ['Read text', "const t = await page.getByTestId('total').textContent()"],
      ),
      h('Assertions (always awaited)'),
      table(
        ['Assertion', 'Example'],
        ['Visible / hidden', 'await expect(loc).toBeVisible() · .toBeHidden()'],
        ['Text', "await expect(loc).toHaveText('Total: ₱405.00') · .toContainText('405')"],
        ['Count', 'await expect(page.getByRole(\'listitem\')).toHaveCount(7)'],
        ['Input value', "await expect(loc).toHaveValue('SAVE10')"],
        ['State', 'toBeEnabled() · toBeDisabled() · toBeChecked()'],
        ['Page', "await expect(page).toHaveURL(/cart/) · toHaveTitle('Cart | ShopLite')"],
        ['Negation', 'await expect(loc).not.toBeVisible()'],
        ['Plain values (no retry)', 'expect(count).toBe(3) · expect(list).toContain(\'Mouse\')'],
      ),
      h('A complete example'),
      code('playwright', `import { test, expect } from '@playwright/test';

test.describe('Promo codes', () => {
  ${LOGIN.split('\n').join('\n  ')}

  test.beforeEach(async ({ page }) => {
    await page.getByRole('listitem').filter({ hasText: 'Wireless Mouse' })
      .getByRole('button', { name: 'Add to cart' }).click();
    await page.goto('/cart');
  });

  test('SAVE10 gives 10% off', async ({ page }) => {
    await page.getByLabel('Promo code').fill('save10');           // lowercase works too
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByText('Promo code SAVE10 applied: 10% off.')).toBeVisible();
    await expect(page.getByTestId('discount')).toHaveText('Discount: -₱45.00');
    await expect(page.getByTestId('total')).toHaveText('Total: ₱405.00');
  });

  test('unknown codes are rejected', async ({ page }) => {
    await page.getByLabel('Promo code').fill('FREE100');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByText('Invalid promo code.')).toBeVisible();
    await expect(page.getByTestId('total')).toHaveText('Total: ₱450.00');
  });
});`),
      h('Organizing tests'),
      ul("`test.describe('Group', () => {...})` — group related tests.", '`test.beforeEach` / `test.afterEach` — setup/cleanup for every test in the group.', "`test.step('Add to cart', async () => {...})` — named steps in the report.", '`test.skip(...)`, `test.only(...)` — temporarily skip or focus (never commit `.only`!).'),
      note('Supported in the IT Quest runner: everything on this page. Not supported (real Playwright only): page.route, request (API testing), screenshots/visual comparisons, multiple tabs, downloads, fixtures you define with test.extend.'),
    ],
    check: [
      { q: 'Why await expect(locator).toHaveText() instead of expect(await locator.textContent()).toBe()?', a: 'The web-first version retries until the text matches (or times out). The second reads the text once — if the page updates a moment later, the test fails randomly (flaky).' },
      { q: 'What is wrong with committing test.only?', a: 'Only that test runs — the whole rest of the suite is silently skipped in CI.' },
      { q: 'How do you click one button among many with the same name?', a: 'Narrow the locator: filter the parent (e.g. the list item) by its text and chain to the button inside, or use a more specific accessible name.' },
    ],
  },
  {
    id: 'hb-api-testing',
    worldId: 'qa',
    title: 'API Testing Basics (Postman and Playwright)',
    summary: 'HTTP methods, status codes, JSON, what to check in an API response, and how API tests fit next to UI tests.',
    icon: 'Server',
    minutes: 9,
    blocks: [
      p('Most apps have a front end (what users click) and an **API** (the back end that stores and returns data). Testing the API directly is faster and more stable than going through the UI — that is the middle layer of the test pyramid.'),
      h('HTTP methods'),
      table(
        ['Method', 'Meaning', 'Example'],
        ['GET', 'Read data', 'GET /api/products'],
        ['POST', 'Create', 'POST /api/orders (body: items, address)'],
        ['PUT / PATCH', 'Replace / update', 'PATCH /api/cart/items/p1 (body: { "qty": 2 })'],
        ['DELETE', 'Remove', 'DELETE /api/cart/items/p1'],
      ),
      h('Status codes to know'),
      table(
        ['Code', 'Meaning', 'Test idea'],
        ['200 OK / 201 Created', 'Success', 'Valid request returns the right data'],
        ['400 Bad Request', 'Invalid input', 'qty = -1 must return 400, not 200'],
        ['401 Unauthorized', 'Not logged in', 'Call without a token'],
        ['403 Forbidden', 'Logged in but not allowed', "User A reads User B's order"],
        ['404 Not Found', 'Does not exist', 'GET /api/orders/999999'],
        ['500 Internal Server Error', 'The server crashed', 'Always a bug — report it with the request'],
      ),
      h('What to check in a response'),
      ul('**Status code** is correct.', '**Body:** fields exist, types are right, values are right (total = price × qty).', '**Headers:** e.g. `Content-Type: application/json`.', '**Errors** are clear and do not leak secrets (no stack traces, SQL, or passwords).', '**Response time** is acceptable.', '**Side effects:** after POST /orders, GET /orders shows the new order (and the database has it — SQL!).'),
      h('Example request and response'),
      code('text', 'POST https://shoplite.test/api/cart/items\nContent-Type: application/json\nAuthorization: Bearer <token>\n\n{ "productId": "p1", "qty": 2 }\n\n--> 201 Created\n{ "items": [ { "productId": "p1", "name": "Wireless Mouse", "qty": 2, "lineTotal": 900 } ],\n  "subtotal": 900 }'),
      h('Postman'),
      ul('Create a **collection** of requests, organized by feature.', 'Use **environments** for variables like `{{baseUrl}}` and `{{token}}` (test vs staging).', 'Write tests in the **Tests** tab, e.g. `pm.test("status is 201", () => pm.response.to.have.status(201));`', 'Run the whole collection with the **Collection Runner** or in CI with **Newman**.'),
      h('API tests in Playwright (real Playwright)'),
      code('text', "import { test, expect } from '@playwright/test';\n\ntest('adding to the cart returns the right subtotal', async ({ request }) => {\n  const res = await request.post('/api/cart/items', { data: { productId: 'p1', qty: 2 } });\n  expect(res.status()).toBe(201);\n  const body = await res.json();\n  expect(body.subtotal).toBe(900);\n});"),
      note('The IT Quest runner has no real server, so `request` is not available here. Practice the idea with Postman against a free public practice API, then use the code above in a real Playwright project.'),
      tip('A powerful combo: set up test data with a fast API call, then check the result in the UI with one short Playwright test.'),
    ],
    check: [
      { q: 'What is the difference between 401 and 403?', a: '401 = not authenticated (not logged in / no valid token). 403 = authenticated, but not allowed to do this.' },
      { q: 'Why test the API and not only the UI?', a: 'API tests are faster, more stable, and can check rules (validation, permissions, calculations) directly — including cases the UI hides.' },
      { q: 'An API returns 500 when qty is -1. Is that correct?', a: 'No. Invalid input should return 400 with a clear message. A 500 means the server crashed — report it as a bug.' },
    ],
  },
  {
    id: 'hb-test-docs',
    worldId: 'qa',
    title: 'QA Document Templates',
    summary: 'Copy-ready templates for a test plan, test scenario list, test case, bug report, and test summary report.',
    icon: 'FileText',
    minutes: 6,
    blocks: [
      h('Test scenario list (start of test design)'),
      code('text', 'Feature: Checkout (SL-30)\nTS-01  Place an order with valid details (COD)\nTS-02  Place an order with valid details (GCash)\nTS-03  Required field validation (each field)\nTS-04  Mobile number format validation\nTS-05  Order blocked without accepting the terms\nTS-06  Checkout with an empty cart\nTS-07  Order total matches the cart (with and without promo)\nTS-08  Back button / refresh after placing an order'),
      h('Test case (spreadsheet columns)'),
      code('text', 'ID | Title | Requirement | Priority | Preconditions | Steps | Test data | Expected result | Actual result | Status | Bug ID | Tested by | Date'),
      h('Bug report'),
      code('text', 'Title:          [Area] Short description of the wrong behavior\nEnvironment:    Build / environment / browser + version / OS / device\nPreconditions:  Account, data, state needed\nSteps:          1. ...\n                2. ...\nExpected:       What should happen (quote the requirement)\nActual:         What happened (exact message/value)\nFrequency:      Always / Sometimes (3 of 5) / Once\nSeverity:       Critical / High / Medium / Low\nAttachments:    Screenshot, video, console log, network log\nNotes:          Workaround, related bugs'),
      h('Test summary report'),
      code('text', 'Release:          ShopLite v1.5.1        Period: Dec 1-4\nScope:            Login, products, cart, promo, checkout (Chrome, Firefox)\nExecution:        115 planned / 115 run / 111 passed / 4 failed / 0 blocked\nAutomation:       24 Playwright regression tests, all green in CI\nDefects:          9 found - 1 Critical, 5 High (all fixed and verified),\n                  3 Medium (deferred to v1.6, known issues listed)\nRisks:            Payment sandbox was unstable on Dec 2 (retested Dec 3)\nRecommendation:   GO for release'),
      tip('Keep templates short. A document nobody reads is waste; a one-page plan everyone reads is QA doing its job.'),
    ],
    check: [
      { q: 'What is the difference between a test scenario list and test cases?', a: 'The scenario list is a quick list of WHAT to test (good for coverage and review); test cases add the exact HOW: steps, data, expected results.' },
      { q: 'What must a test summary report end with?', a: 'A clear recommendation (go / no-go / go with known risks), based on the results and open defects.' },
    ],
  },
  {
    id: 'hb-jira',
    worldId: 'qa',
    title: 'Jira for Testers',
    summary: 'Issue types, workflows, the sprint board, linking bugs to stories, and basic JQL searches.',
    icon: 'Ticket',
    minutes: 6,
    blocks: [
      h('Issue types'),
      table(
        ['Type', 'Used for'],
        ['Epic', 'A big feature, e.g. "New checkout"'],
        ['Story', 'A user story inside the epic (has acceptance criteria)'],
        ['Task / Sub-task', 'Work items, e.g. "Write test cases for SL-30"'],
        ['Bug', 'A defect — link it to the story or test case it breaks'],
      ),
      h('A typical workflow'),
      code('text', 'Stories:  To Do -> In Progress -> Code Review -> QA / In Testing -> Done\nBugs:     Open -> In Progress -> Fixed (Ready for QA) -> Verified / Closed\n                                          \\-> Reopened'),
      h('Good habits'),
      ul('Link every bug to the story it belongs to ("is blocked by", "relates to").', 'Set **Affects Version** (where you found it) and later **Fix Version** (where it was fixed).', 'Use labels/components (`cart`, `checkout`, `regression`) so you can filter.', 'Comment when you retest: "Verified on v1.5.1, Chrome 131 — fixed." or "Still reproducible on v1.5.1 — video attached."', 'Mention people with @name only when you need them to act.'),
      h('JQL: search like a pro'),
      code('text', 'project = SHOP AND issuetype = Bug AND status != Closed\nproject = SHOP AND issuetype = Bug AND priority in (Highest, High) AND fixVersion = "1.5"\nassignee = currentUser() AND status = "In Testing"\nproject = SHOP AND labels = regression AND created >= -7d ORDER BY priority DESC'),
      note('Test management add-ons for Jira (Xray, Zephyr) store test cases and test runs inside Jira, linked to stories and bugs — great for traceability.'),
    ],
    check: [
      { q: 'Where do you record the build in which a bug was found?', a: 'In the Affects Version field (and in the Environment section of the report).' },
      { q: 'Write a JQL query for open bugs in project SHOP.', a: 'project = SHOP AND issuetype = Bug AND status != Closed (or: AND resolution = Unresolved)' },
    ],
  },
  {
    id: 'hb-nonfunctional',
    worldId: 'qa',
    title: 'Beyond Functional: Accessibility, Performance, Security, Compatibility',
    summary: 'The non-functional checks every tester should know, with quick manual techniques and the tools teams use.',
    icon: 'Gauge',
    minutes: 9,
    blocks: [
      h('Accessibility (a11y)'),
      p('Accessibility means people with disabilities can use the app — with a keyboard only, a screen reader, zoom, or high contrast. The standard is **WCAG 2.2** (levels A, AA, AAA; most companies target AA).'),
      ul('**Keyboard only:** Tab through the page. Can you reach and use every control? Is the focus visible? Can you escape dialogs?', '**Labels:** every input has a label; buttons have names (an icon-only button needs aria-label).', '**Images:** meaningful images have alt text.', '**Contrast:** text is readable (4.5:1 for normal text).', '**Zoom:** at 200% nothing is cut off.', 'Tools: browser DevTools Lighthouse, axe DevTools extension, NVDA (free Windows screen reader).'),
      tip('Playwright helps here for free: if getByRole/getByLabel cannot find an element, a screen reader probably cannot either.'),
      h('Performance'),
      table(
        ['Test type', 'Question'],
        ['Load', 'Does it work at the expected number of users (e.g. 500 at once)?'],
        ['Stress', 'Where does it break when we go beyond that?'],
        ['Spike', 'What happens with a sudden rush (an 11.11 sale)?'],
        ['Endurance (soak)', 'Does it slow down after hours (memory leaks)?'],
      ),
      p('Measure response time (average and the slow 95th percentile), errors per second, and server CPU/memory. Tools: **k6**, **JMeter**, Gatling. For single pages: Lighthouse and the DevTools Performance tab.'),
      h('Security basics for testers'),
      ul('**Access control:** can a logged-out user open /cart? Can user A see user B\'s order by changing the ID in the URL?', '**Input handling:** does `<script>alert(1)</script>` in a field get shown as text (good) or run (XSS bug)? Does `\' OR 1=1 --` break a search (possible SQL injection)?', '**Sensitive data:** passwords masked, not in URLs, not in error messages or logs; HTTPS everywhere.', '**Sessions:** logging out really ends the session; the Back button does not reveal private pages.', 'Reference: the **OWASP Top 10**. Tools: OWASP ZAP, Burp Suite (only on systems you are authorized to test!).'),
      warn('Only security-test applications you own or have written permission to test. Testing other people\'s systems without permission is illegal (in the Philippines: the Cybercrime Prevention Act, RA 10175).'),
      h('Compatibility'),
      ul('Browsers: Chrome, Edge, Firefox, Safari (WebKit) — Playwright projects can run the same tests in all of them.', 'Devices and screen sizes: phone, tablet, laptop — responsive layout, touch targets.', 'Operating systems and versions your users actually have (check analytics).', 'Slow networks: DevTools → Network → "Slow 3G".'),
      compare('Functional bug', ['"Promo code is applied twice"', 'The app does the WRONG thing'], 'Non-functional bug', ['"Checkout takes 9 seconds"', 'The app does the right thing, but badly (slow, insecure, unusable)']),
    ],
    check: [
      { q: 'Give two quick manual accessibility checks.', a: 'Use the whole page with only the keyboard (Tab/Enter/Space/Esc, visible focus), and check that every input has a label and images have alt text. Zoom to 200% is a third.' },
      { q: 'What is the difference between load and stress testing?', a: 'Load testing checks behavior at the expected number of users; stress testing pushes beyond it to find the breaking point and how the system fails.' },
      { q: 'You change /orders/1001 to /orders/1002 in the URL and see another customer\'s order. What is this?', a: 'A broken access control (IDOR) security bug — usually Critical. Report it privately and immediately.' },
    ],
  },
  {
    id: 'hb-qa-interview',
    worldId: 'qa',
    title: 'QA Interview Questions with Model Answers',
    summary: 'The manual and automation questions asked most often in QA and QA automation interviews, with short answers.',
    icon: 'MessageSquareText',
    minutes: 10,
    blocks: [
      h('Manual QA'),
      table(
        ['Question', 'Model answer (short)'],
        ['What is the difference between QA and QC?', 'QA improves the process to prevent defects; QC/testing checks the product to find them.'],
        ['Severity vs priority?', 'Severity = technical impact (set by QA). Priority = how soon to fix (business). Example: a misspelled logo is low severity, high priority.'],
        ['Smoke vs sanity vs regression?', 'Smoke: wide and shallow on a new build. Sanity: narrow check after a small change. Regression: broad re-test that old features still work.'],
        ['What makes a good bug report?', 'Clear title, environment, exact steps, test data, expected vs actual, severity, evidence — one bug per report, factual tone.'],
        ['What do you do when a developer rejects your bug?', 'Re-check the requirement, retest, add evidence and environment details, and discuss calmly; escalate to the PO only if you still disagree.'],
        ['What is the bug life cycle?', 'New → Assigned → In Progress → Fixed → Retest → Closed, with Reopened, Rejected, Duplicate, Deferred as other outcomes.'],
        ['What are entry and exit criteria?', 'Entry: conditions to start testing (build deployed, smoke passed). Exit: conditions to finish (tests executed, no open Critical/High, report signed).'],
      ),
      h('"How would you test...?" questions'),
      p('These test your thinking, not a right answer. Use a structure: **clarify → functional (positive/negative) → boundaries → UI/usability → non-functional → security**.'),
      code('text', 'Q: How would you test a login page?\nClarify:   Lockout rules? Password rules? "Remember me"? SSO?\nPositive:  Valid email + password -> correct landing page\nNegative:  Wrong password, unknown email, empty fields, invalid email format\nBoundary:  Max length of fields; 3rd/4th wrong attempt if lockout exists\nUI:        Labels, error messages, Enter key submits, tab order, password masked\nSecurity:  HTTPS, password not in URL/logs, generic error ("Invalid email or password"),\n           session ends on logout, SQL injection/XSS in fields\nOther:     Browsers/mobile, accessibility (screen reader), performance under load'),
      h('Automation (Playwright)'),
      table(
        ['Question', 'Model answer (short)'],
        ['Why Playwright?', 'One API for Chromium, Firefox, and WebKit; auto-waiting and web-first assertions reduce flakiness; great tooling (codegen, UI mode, trace viewer); fast parallel runs.'],
        ['Which locators do you prefer and why?', 'getByRole and getByLabel — they match what users see, survive refactors, and support accessibility. CSS/XPath only as a last resort.'],
        ['What is a flaky test and how do you fix it?', 'A test that passes and fails without code changes. Remove sleeps, use web-first assertions, isolate test data, use stable locators, and investigate with traces.'],
        ['What is the Page Object Model?', 'A class per page that holds its locators and actions, so tests read like requirements and UI changes are fixed in one place.'],
        ['What would you automate first?', 'Stable, high-value, frequently repeated tests: smoke and critical-path regression (login, checkout, payment).'],
        ['How do you know a test is good?', 'It is independent, readable, asserts the requirement precisely, and it FAILS when the feature is broken — I check that by breaking it on purpose.'],
        ['How do tests run in CI?', 'On every push/pull request (e.g. GitHub Actions): install dependencies and browsers, run npx playwright test, publish the HTML report and traces as artifacts.'],
      ),
      h('Questions to ask THEM'),
      ul('What does the QA process look like here — when does QA get involved in a story?', 'What is the ratio of manual to automated testing, and which tools do you use?', 'How are releases decided, and what happens when a critical bug is found late?', 'Will I get mentoring on automation?'),
      tip('Bring proof: "I built a Playwright suite with page objects that runs in GitHub Actions — here is the repo." One working project beats a long list of tool names.'),
    ],
    check: [
      { q: 'Give an example of low severity but high priority.', a: 'The company name is misspelled on the homepage — nothing breaks, but everyone sees it, so it must be fixed quickly.' },
      { q: 'What structure helps answer "How would you test X?"', a: 'Clarify requirements, then positive and negative functional cases, boundaries, UI/usability, non-functional (performance, compatibility, accessibility), and security.' },
      { q: 'How do you prove an automated test is useful?', a: 'Show that it passes on a working build and fails when the feature is broken (break it on purpose or run it on a known-buggy build).' },
    ],
  },
];

