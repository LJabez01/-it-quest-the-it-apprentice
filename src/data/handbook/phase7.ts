// Phase 7 — QA Testing Lab: study notes + handbook topics
// Every `code('playwright', …)` example must run in the Playwright-style runner against ShopLite.
import type { LessonNotes } from '../../types';
import { code, compare, h, note, ol, p, table, tip, ul, warn } from './blocks';
import { TOPICS_P7 } from './phase7-topics';

export { TOPICS_P7 };

const LOGIN = `test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('qa@shoplite.test');
  await page.getByLabel('Password').fill('Test@123');
  await page.getByRole('button', { name: 'Log in' }).click();
});`;

export const NOTES_P7: Record<string, LessonNotes> = {
  'qa-1': {
    takeaways: [
      'QA improves the process to prevent defects; testing (QC) checks the product to find them.',
      'The STLC: requirement analysis → planning → test design → environment → execution → closure.',
      'Verification = reviewing without running (static). Validation = running the software (dynamic).',
      'Smoke = "is the build alive?", regression = "did anything old break?", exploratory = learn and test at the same time.',
      'Testing shows that defects exist; it can never prove there are none.',
    ],
    blocks: [
      h('Error, defect, failure'),
      table(
        ['Term', 'Meaning', 'Example'],
        ['Error (mistake)', 'A human mistake', 'A developer types `<` instead of `<=`'],
        ['Defect (bug, fault)', 'The flaw in the code or document', 'Quantity 10 is rejected by the code'],
        ['Failure', 'What users see when the defect runs', '"Quantity must be 1 to 10" appears for 10'],
      ),
      p('Not every defect causes a failure (the code may never run), and some failures come from the environment, not the code (a full disk, a down server).'),
      h('Static vs dynamic testing'),
      compare('Static testing', ['No code is executed', 'Reviews of requirements, designs, test cases, code', 'Static analysis tools (linters, SonarQube)', 'Finds defects early and cheaply'], 'Dynamic testing', ['The software is executed', 'Manual test cases, exploratory testing, automated tests', 'Finds failures that only appear at run time', 'Needs a working build and environment']),
      h('Black-box, white-box, grey-box'),
      ul(
        '**Black-box:** test from the outside using requirements only — you do not look at the code. Most manual QA work.',
        '**White-box:** test based on the code structure (statements, branches). Mostly unit tests by developers.',
        '**Grey-box:** some inside knowledge (e.g. you know the database tables, the API, or the logs) while testing from the outside. Very common for QA engineers.',
      ),
      h('Functional vs non-functional, in one table'),
      table(
        ['Non-functional type', 'Question it answers', 'Typical tools'],
        ['Performance / load', 'Is it fast enough with many users?', 'JMeter, k6, Gatling'],
        ['Security', 'Can someone misuse it or steal data?', 'OWASP ZAP, Burp Suite'],
        ['Usability', 'Is it easy and pleasant to use?', 'User sessions, heuristics'],
        ['Accessibility', 'Can people with disabilities use it?', 'axe, Lighthouse, screen readers'],
        ['Compatibility', 'Does it work on other browsers/devices?', 'BrowserStack, real devices, Playwright projects'],
      ),
      h('Testing in the SDLC models'),
      ul(
        '**Waterfall:** testing is a phase after development — bugs are found late and are expensive.',
        '**V-model:** each development stage has a matching test level (requirements ↔ acceptance, design ↔ system, code ↔ unit).',
        '**Agile:** testing happens every sprint, alongside development. Most companies today.',
      ),
      tip('When someone asks "What does QA do?" in an interview, mention BOTH sides: preventing defects (reviews, clear acceptance criteria) and finding them (test design, execution, bug reporting, automation).'),
    ],
  },
  'qa-2': {
    takeaways: [
      'A test scenario says WHAT to test; a test case says exactly HOW (steps, data, expected result).',
      'A good test case is atomic, repeatable, observable, independent, and traceable to a requirement.',
      'Write negative test cases too — most bugs hide in validation and error handling.',
      'Statuses: Pass, Fail (link the bug), Blocked (could not run), Not run.',
      'A traceability matrix shows which requirements are covered — and which are not.',
    ],
    blocks: [
      h('A complete test case'),
      code('text', 'ID:             TC-LOGIN-004\nTitle:          Login fails with a wrong password\nRequirement:    SL-12 / R4\nPriority:       High\nPreconditions:  Account qa@shoplite.test exists; user is logged out\nTest data:      Email qa@shoplite.test, Password Wrong123\nSteps:          1. Open https://shoplite.test/login\n                2. Enter the email and the password from Test data\n                3. Click "Log in"\nExpected:       The message "Invalid email or password." appears,\n                the user stays on /login, the password field is empty\nActual:         (filled in during execution)\nStatus:         Not run'),
      h('From one scenario to many test cases'),
      table(
        ['Scenario', 'Test cases'],
        ['Verify login with invalid credentials', 'Wrong password · Unknown email · Email with spaces · Correct password, wrong letter case'],
        ['Verify required fields', 'Email empty · Password empty · Both empty'],
        ['Verify cart quantity', 'Quantity 1 · 10 · 0 · 11 · -1 · "abc"'],
      ),
      h('Writing tips'),
      ul(
        'Start titles with what you verify: "Login fails with...", "Cart shows...", "Order is blocked when...".',
        'One action per step, written as an instruction: "Click Log in", not "The user should click log in".',
        'Put the exact data in Test data, not hidden in the steps — it makes the case easy to re-run with other data.',
        'Expected results describe what you SEE: messages (exact text), the page/URL, values, enabled/disabled states.',
        'Keep preconditions honest: if a test needs a product in the cart, say so.',
      ),
      h('Test case review checklist'),
      ul('Could a new teammate run it without asking you anything?', 'Does it have exactly one reason to fail?', 'Is it linked to a requirement?', 'Is the expected result specific enough to decide Pass or Fail?', 'Is the test data still valid in the current environment?'),
      warn('Avoid test cases that depend on each other ("run TC-5 first so the cart has items"). If TC-5 fails, everything after it is blocked. Make each test set up what it needs.'),
      note('Behavior-driven teams write test cases as Gherkin scenarios (Given/When/Then). Same idea, different format — see lesson 5.'),
    ],
  },
  'qa-3': {
    takeaways: [
      'Equivalence partitioning: one test value per group the system treats the same way.',
      'Boundary value analysis: test at and right next to each edge — 2-value BVA for 1–10 is 0, 1, 10, 11.',
      'Decision tables list every combination of conditions: N yes/no conditions = 2^N rules.',
      'State transition testing checks allowed AND forbidden moves between states.',
      'Error guessing uses experience: empty, spaces, special characters, double clicks, Back button.',
    ],
    blocks: [
      h('Worked example: quantity 1 to 10'),
      table(
        ['Technique', 'Test values', 'Why'],
        ['EP — valid', '5', 'Represents 1–10'],
        ['EP — invalid low', '-3', 'Represents everything below 1'],
        ['EP — invalid high', '25', 'Represents everything above 10'],
        ['EP — invalid type', '"abc", 2.5, empty', 'Not a whole number'],
        ['BVA (2-value)', '0, 1, 10, 11', 'Off-by-one mistakes'],
        ['BVA (3-value)', '0, 1, 2, 9, 10, 11', 'Also the values just inside'],
      ),
      h('Boundaries are not only numbers'),
      ul(
        '**Text length:** a name field of max 50 characters → test 0, 1, 50, 51 characters.',
        '**Dates:** age 18 → test the day before and the day of the 18th birthday; Feb 29; Dec 31 → Jan 1.',
        '**Money:** free shipping at ₱1,000 → test ₱999.99, ₱1,000.00, ₱1,000.01.',
        '**Lists:** a page shows 10 items → test 0, 1, 10, 11 items (empty state, pagination).',
      ),
      h('Decision table for checkout'),
      table(
        ['Conditions / Rules', 'R1', 'R2', 'R3', 'R4'],
        ['All fields valid', 'Y', 'Y', 'N', 'N'],
        ['Terms accepted', 'Y', 'N', 'Y', 'N'],
        ['Order placed', '✔', '✘', '✘', '✘'],
        ['Message', 'Thank you page', 'Terms error', 'Field errors', 'Both'],
      ),
      p('The table makes it obvious that you need four test cases — and the planted ShopLite bug "order placed without accepting the terms" is exactly rule R2.'),
      h('State transition: an account'),
      code('text', 'Active --(wrong password x3)--> Locked --(admin unlock)--> Active\nActive --(log out)--> Logged out --(log in)--> Active\n\nTest the valid transitions, and the invalid ones:\n- Can a Locked account log in with the right password? (it must not)\n- Can you open /order/confirmed without placing an order?'),
      h('Error guessing checklist'),
      ul('Empty input, only spaces, leading/trailing spaces', 'Very long input (1,000+ characters)', 'Special characters: O\'Brien, Niño, emoji, <script>', 'Copy-paste with hidden characters', 'Double-click Submit; press Back after submitting; refresh', 'Two browser tabs editing the same thing', 'Wrong letter case in emails, codes, and searches'),
      tip('Techniques combine: partitions tell you WHICH groups exist, boundaries tell you WHERE inside them to test, and error guessing adds the weird cases a requirement never mentions.'),
    ],
  },
  'qa-4': {
    takeaways: [
      'Reproduce before you report: exact steps, exact data, and how often it happens.',
      'A bug report = title, environment, preconditions, steps, expected, actual, severity, evidence.',
      'Severity = impact (QA). Priority = urgency (business). They can differ.',
      'Retest every fix with the original steps, then check the area around it (regression).',
      'Stay factual and neutral: describe behavior, never blame people.',
    ],
    blocks: [
      h('Bug report template'),
      code('text', 'Title:        [Area] What is wrong — e.g. [Cart] Subtotal ignores quantity\nEnvironment:  Build v1.5-rc · Test env · Chrome 131 · Windows 11\nPreconditions: Logged in as qa@shoplite.test, empty cart\nSteps to reproduce:\n  1. Add "Wireless Mouse" (₱450.00) to the cart\n  2. Open Cart\n  3. Set Quantity to 2 and click "Update cart"\nExpected:     Subtotal: ₱900.00\nActual:       Subtotal: ₱450.00 (the line total correctly shows ₱900.00)\nFrequency:    5/5\nSeverity:     Critical   Priority: (set by PO)\nAttachments:  cart-subtotal.png, screen recording 0:12'),
      h('Severity levels'),
      table(
        ['Severity', 'Meaning', 'ShopLite example'],
        ['Critical (Blocker)', 'Core function broken, data/money loss, no workaround', 'Subtotal ignores quantity'],
        ['High (Major)', 'Important feature wrong; workaround is hard or risky', 'Promo code stacks; terms can be skipped'],
        ['Medium', 'Feature works poorly; there is a workaround', 'Search is case-sensitive'],
        ['Low (Minor/Trivial)', 'Cosmetic, typo, small layout issue', 'A misaligned icon'],
      ),
      h('Evidence that ends discussions'),
      ul(
        '**Screenshot** with the wrong value visible (annotate it).',
        '**Screen recording** for multi-step or timing bugs (Windows: Win+Alt+R with Xbox Game Bar, or ShareX/OBS).',
        '**Browser DevTools (F12):** Console errors and failed Network requests (status 500, 404) — copy them into the report.',
        '**Exact data:** account, product, order number, timestamp — so developers can find it in the logs.',
      ),
      h('Exploratory session notes (example)'),
      code('text', 'Charter:  Explore the cart with unusual quantities and promo codes\n          to find calculation errors.\nTime box: 45 min   Build: v1.5-rc   Tester: Apprentice\nNotes:\n  - qty 2 -> line total OK, subtotal wrong  => BUG-118\n  - SAVE10 applied twice -> 20% off         => BUG-119\n  - qty 0 accepted, item stays with ₱0.00   => BUG-120\nQuestions: Should "save10" (lowercase) work? -> asked PO, yes.\nNot covered: checkout with GCash (payment sandbox down)'),
      h('Other bug outcomes'),
      ul('**Duplicate** — already reported: link to the original and add any new info there.', '**Rejected / Not a bug** — works as designed: check the requirement; if the design is bad for users, raise it as an improvement.', '**Deferred** — real, but fixed in a later release (known issue).', '**Cannot reproduce** — find what differs: build, browser, data, account, timing.'),
      warn('Never hide or soften a bug because a release is close. Report it with the facts; deciding to ship anyway is a business decision that someone else should make knowingly.'),
    ],
  },
  'qa-5': {
    takeaways: [
      'A test plan covers scope, approach, environments, entry/exit criteria, risks, schedule, and deliverables.',
      'Smoke (wide, shallow, every build) vs sanity (narrow, after a fix) vs regression (broad, before release).',
      'In Agile, QA helps write acceptance criteria (Given/When/Then) and tests inside the sprint.',
      'Risk-based testing: test changed code and money/security/legal features first.',
      'QA provides facts and a recommendation; the product owner makes the release decision.',
    ],
    blocks: [
      h('One-page test plan (template)'),
      code('text', 'Project / release:  ShopLite v1.5\nScope IN:           Login, search, cart, promo codes, checkout\nScope OUT:          Admin panel, mobile app, payment provider internals\nApproach:           Exploratory + scripted test cases for new features;\n                    automated Playwright regression for critical paths\nEnvironment:        test.shoplite (build v1.5-rc), Chrome + Firefox, test accounts\nEntry criteria:     Build deployed, smoke test passed, test cases reviewed\nExit criteria:      100% planned tests run, 0 open Critical/High, summary signed off\nRisks:              Payment sandbox unstable -> test GCash early; only 2 testers\nSchedule:           Mon-Wed testing, Thu release\nDeliverables:       Test cases, bug reports, test summary report'),
      h('Test summary report (what managers read)'),
      table(
        ['Item', 'Example'],
        ['Build / dates', 'v1.5-rc, Dec 1–3'],
        ['Executed', '112 / 115 test cases (3 blocked: payment sandbox down)'],
        ['Results', '104 passed, 8 failed'],
        ['Open defects', '1 Critical, 5 High, 3 Medium'],
        ['Risks', 'Cart totals unreliable; terms can be skipped'],
        ['Recommendation', 'No-go until Critical/High fixed and regression re-run'],
      ),
      h('Agile vocabulary for testers'),
      table(
        ['Term', 'Meaning'],
        ['User story', '"As a <user>, I want <goal> so that <reason>."'],
        ['Acceptance criteria', 'Conditions the story must meet to be accepted'],
        ['Definition of Done', 'Team-wide checklist for "done" (tested, reviewed, no High bugs…)'],
        ['Refinement / grooming', 'Meeting to clarify upcoming stories — ask your test questions here'],
        ['Story points', 'Relative effort estimate; include testing effort'],
        ['Sprint review', 'Demo of finished work to stakeholders'],
        ['Retrospective', 'What went well / what to improve — e.g. "bugs found too late"'],
      ),
      h('Good questions to ask in refinement'),
      ul('What should happen when the input is empty / invalid / too long?', 'What is the exact error message?', 'Who is allowed to do this? What happens for other roles?', 'What happens on mobile / slow connections?', 'How will we know it works in production (logs, metrics)?'),
      h('Useful QA metrics (and their traps)'),
      ul('**Pass rate** — useful per build, misleading if the tests are weak.', '**Defects by severity / module** — shows where bugs cluster.', '**Defect leakage** — bugs found after release ÷ total bugs. The metric that matters most to customers.', '**Automation coverage** — % of regression cases automated.'),
      warn('Never use "number of bugs found" to rank testers — it rewards reporting many trivial bugs and splitting one bug into five.'),
    ],
  },
  'qa-6': {
    takeaways: [
      'Automate stable, repeated, high-value checks; keep exploratory, usability, and one-time checks manual.',
      'Test pyramid: many unit tests, fewer API tests, few UI end-to-end tests.',
      'Playwright: Microsoft, open source, Chromium/Firefox/WebKit, auto-waiting, codegen, trace viewer.',
      'Every page action and every expect(locator) must be awaited.',
      'Each test gets a fresh browser context — tests do not share cookies or carts.',
    ],
    blocks: [
      h('JavaScript you will actually use in tests'),
      table(
        ['Concept', 'Example', 'Notes'],
        ['const / let', "const email = 'qa@shoplite.test';", 'Prefer const; use let only if it changes'],
        ['Template string', '`Order ${number}`', 'Backticks, ${} inserts values'],
        ['Arrow function', 'async ({ page }) => { ... }', 'Every test body is one'],
        ['Object', "{ name: 'Log in', exact: true }", 'Options for locators'],
        ['Array + loop', 'for (const p of products) { ... }', 'Data-driven tests'],
        ['async / await', 'await page.goto(...)', 'Wait for each step to finish'],
        ['Regular expression', '/products/', 'Flexible matching in toHaveURL/toHaveText'],
      ),
      h('Data-driven tests: one test per data row'),
      code('playwright', `import { test, expect } from '@playwright/test';

const badEmails = ['juan.gmail.com', 'juan@', '@shoplite.test', 'juan@shoplite'];

for (const email of badEmails) {
  test(\`rejects invalid email: \${email}\`, async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill('Test@123');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  });
}`),
      h('What a real Playwright project looks like'),
      code('text', 'my-tests/\n├── package.json\n├── playwright.config.ts     # baseURL, browsers, retries, reporter, trace\n├── tests/\n│   ├── login.spec.ts\n│   └── cart.spec.ts\n├── pages/                   # page objects (LoginPage.ts, CartPage.ts)\n├── playwright-report/       # HTML report (generated)\n└── test-results/            # traces, screenshots (generated)'),
      h('Automation is code — treat it like code'),
      ul('Keep tests in Git, review them in pull requests.', 'Name tests like test cases: what is verified, not "test1".', 'Delete or fix tests that are flaky — a suite nobody trusts is worse than none.', 'Run them automatically (CI) — tests that only run on your laptop protect nobody.'),
      note('Selenium WebDriver is still everywhere in job posts (Java + TestNG/JUnit, Python + pytest). The concepts you learn here — locators, waits, assertions, page objects — transfer directly; the syntax changes.'),
    ],
  },
  'qa-7': {
    takeaways: [
      'Prefer getByRole → getByLabel → getByPlaceholder → getByText → getByTestId; CSS/XPath last.',
      'An action needs exactly one element; otherwise you get a strict mode violation.',
      'Narrow down with filter({ hasText }), chaining, or exact names — use nth/first only if any match is fine.',
      'fill() for text, selectOption() for dropdowns, check() for checkboxes, press() for keys.',
      'Auto-waiting: actions wait until the element is visible, stable, and enabled.',
    ],
    blocks: [
      h('Locator recipes for ShopLite'),
      table(
        ['Goal', 'Locator'],
        ['Log in button', "page.getByRole('button', { name: 'Log in' })"],
        ['Email field', "page.getByLabel('Email')"],
        ['Search box', "page.getByRole('searchbox')  or  page.getByPlaceholder('Search products')"],
        ['A product card', "page.getByRole('listitem').filter({ hasText: 'USB-C Hub' })"],
        ['Cart link with any count', "page.getByRole('link', { name: /Cart/ })"],
        ['Quantity of a cart row', "page.getByLabel('Quantity for Wireless Mouse')"],
        ['Remove button of a row', "page.getByRole('button', { name: 'Remove Wireless Mouse' })"],
        ['Subtotal value', "page.getByTestId('subtotal')"],
        ['Main heading', "page.getByRole('heading', { level: 1 })"],
        ['Error / status messages', "page.getByRole('alert')  ·  page.getByRole('status')"],
      ),
      h('Working with lists and tables'),
      code('playwright', `import { test, expect } from '@playwright/test';

${LOGIN}

test('search narrows the product list', async ({ page }) => {
  const products = page.getByRole('listitem');
  await expect(products).toHaveCount(7);

  await page.getByRole('searchbox').fill('cable');
  await page.getByRole('searchbox').press('Enter');

  await expect(products).toHaveCount(1);
  await expect(products.first()).toContainText('HDMI Cable');

  const names = await page.getByRole('heading', { level: 2 }).allTextContents();
  console.log('Visible products:', names.join(', '));
});`),
      h('Accessible names in one minute'),
      ul('Buttons and links: their visible text, or `aria-label` if set ("Remove Wireless Mouse").', 'Inputs: the text of their `<label>` (or `aria-label`).', 'Images: the `alt` text.', 'If getByRole cannot find something that is clearly on the page, the element may be missing a label — that is an accessibility bug worth reporting!'),
      h('When you really need CSS or XPath'),
      ul("Prefer stable attributes the team controls: `page.locator('[data-testid=\"subtotal\"]')` or `getByTestId`.", 'Avoid long chains of classes and positions (`div:nth-child(3) > span.x`).', 'XPath (`//button[text()=\"Apply\"]`) works but is harder to read; use it only when nothing else fits.'),
      tip('In VS Code, the official Playwright extension has a "Pick locator" button: click an element in the browser and it suggests the best locator.'),
    ],
  },
  'qa-8': {
    takeaways: [
      'Web-first assertions (await expect(locator)...) retry until true — they replace sleeps.',
      'A useful test passes on a working app and fails when the feature breaks.',
      'Use hooks (beforeEach) for setup and describe() to group tests.',
      'Page objects keep locators and actions in one place, so UI changes are fixed once.',
      'Flaky tests come from sleeps, shared state, fragile locators, and one-time checks.',
    ],
    blocks: [
      h('Assertion cheat sheet'),
      code('playwright', `import { test, expect } from '@playwright/test';

${LOGIN}

test('assertion tour', async ({ page }) => {
  await expect(page).toHaveURL(/products/);
  await expect(page).toHaveTitle('Products | ShopLite');
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(7);
  await expect(page.getByRole('listitem').filter({ hasText: 'Webcam HD' })
    .getByRole('button', { name: 'Add to cart' })).toBeDisabled();
  await expect(page.getByRole('link', { name: /Cart/ })).toHaveText('Cart (0)');
  await expect(page.getByRole('alert')).not.toBeVisible();
  await page.getByRole('searchbox').fill('hub');
  await expect(page.getByRole('searchbox')).toHaveValue('hub');
});`),
      h('Testing a negative case properly'),
      code('playwright', `import { test, expect } from '@playwright/test';

${LOGIN}

test('quantity above 10 is rejected and not saved', async ({ page }) => {
  await page.getByRole('listitem').filter({ hasText: 'Laptop Stand' })
    .getByRole('button', { name: 'Add to cart' }).click();
  await page.goto('/cart');

  await page.getByLabel('Quantity for Laptop Stand').fill('11');
  await page.getByRole('button', { name: 'Update cart' }).click();

  await expect(page.getByRole('alert')).toHaveText('Quantity must be a whole number from 1 to 10.');
  await expect(page.getByTestId('subtotal')).toHaveText('Subtotal: ₱899.00');   // unchanged
});`),
      p('Notice the second assertion: checking that the error appears is not enough — you also check the system did NOT accept the bad value.'),
      h('A small but realistic page object'),
      code('playwright', `import { test, expect, type Page } from '@playwright/test';

class CartPage {
  constructor(private readonly page: Page) {}
  subtotal() {
    return this.page.getByTestId('subtotal');
  }
  async open() {
    await this.page.goto('/cart');
  }
  async setQuantity(product: string, qty: number) {
    await this.page.getByLabel(\`Quantity for \${product}\`).fill(String(qty));
    await this.page.getByRole('button', { name: 'Update cart' }).click();
  }
  async applyPromo(code: string) {
    await this.page.getByLabel('Promo code').fill(code);
    await this.page.getByRole('button', { name: 'Apply' }).click();
  }
}

${LOGIN}

test('SAVE10 gives 10% once', async ({ page }) => {
  await page.getByRole('listitem').filter({ hasText: 'USB-C Hub' })
    .getByRole('button', { name: 'Add to cart' }).click();
  const cart = new CartPage(page);
  await cart.open();
  await cart.setQuantity('USB-C Hub', 2);
  await cart.applyPromo('SAVE10');
  await expect(page.getByTestId('total')).toHaveText('Total: ₱2,250.00');
  await cart.applyPromo('SAVE10');
  await expect(page.getByText('Promo code already applied.')).toBeVisible();
  await expect(page.getByTestId('total')).toHaveText('Total: ₱2,250.00');
});`),
      h('Diagnosing a red test'),
      ol('Read the error: which assertion or action, expected vs received.', 'Look at the step list / trace: what page was the test on when it failed?', 'Reproduce by hand with the same steps and data.', 'Decide: is the APP wrong (file a bug) or the TEST wrong (fix the test)? Never "fix" a test by weakening the assertion to make it pass.'),
      warn('A test that passes on a broken build is worse than no test: it gives false confidence. Prove each new test can fail.'),
    ],
  },
};

