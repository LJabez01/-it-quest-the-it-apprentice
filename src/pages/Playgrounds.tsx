import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card } from '../components/ui';
import { Icon } from '../components/Icon';
import { SqlPlayground } from '../features/sql/SqlPlayground';
import { PythonPlayground } from '../features/python/PythonPlayground';
import { RichText } from '../components/RichText';
import { PwRunner, PW_DEFAULT } from '../features/qa/PwRunner';

const SQL_EXAMPLES = [
  'SELECT * FROM employees;',
  "SELECT name, department FROM employees WHERE department = 'IT';",
  'SELECT name, salary FROM employees WHERE salary > 40000 ORDER BY salary DESC;',
  "SELECT name, email FROM employees WHERE name LIKE 'M%';",
  'SELECT department, COUNT(*) AS total FROM employees GROUP BY department;',
  'SELECT e.name, d.dept_name FROM employees e JOIN departments d ON e.department = d.dept_code;',
  "SELECT * FROM tickets WHERE status = 'Open' AND priority = 'High';",
  "SELECT a.asset_tag, a.type, e.name FROM assets a LEFT JOIN employees e ON a.assigned_to = e.emp_id;",
];

const SQL_TASKS = [
  'How many employees are in each department? (Hint: `GROUP BY`)',
  'Which employees were hired in 2023 or later? (Hint: `hire_date >= \'2023-01-01\'`)',
  'Which tickets are still **Open** with **High** priority?',
  'Which project has the biggest budget? (Hint: `ORDER BY budget DESC LIMIT 1`)',
  'Practice UPDATE: change the status of one ticket — but **SELECT first** with the same WHERE!',
];

/** Banner shown when a playground was opened from a Lesson Hub example. */
function FromHub({ onClear }: { onClear: () => void }) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 text-sm text-cyan-100" role="status">
      <Icon name="BookOpen" className="h-4 w-4" /> <span className="flex-1">Example loaded from the Lesson Hub. Run it, change it, and experiment.</span>
      <Button size="sm" variant="ghost" icon="ArrowLeft" onClick={() => navigate(-1)}>Back to reading</Button>
      <Button size="sm" variant="ghost" icon="X" onClick={onClear}>Clear example</Button>
    </div>
  );
}

export function SqlPage() {
  const [params, setParams] = useSearchParams();
  const fromHub = params.get('code');
  return (
    <div className="space-y-5">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white sm:text-3xl"><Icon name="Database" className="h-7 w-7 text-emerald-300" /> SQL Playground</h1>
        <p className="mt-1 text-slate-400">
          This is real SQL — your queries run against a <b>SQLite database inside your browser</b> (sql.js / WebAssembly). No data is sent to any server. The sample database belongs to the fictional <i>Bayanihan Corp</i>, and you can reset it at any time.
        </p>
      </header>
      {fromHub && <FromHub onClear={() => setParams({})} />}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="min-w-0 p-4 sm:p-5"><SqlPlayground key={fromHub ?? 'default'} examples={SQL_EXAMPLES} initialQuery={fromHub ?? undefined} tall /></Card>
        <Card className="h-fit space-y-3 p-5">
          <h2 className="flex items-center gap-2 font-bold text-white"><Icon name="Target" className="h-5 w-5 text-amber-300" /> Practice tasks</h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-300">
            {SQL_TASKS.map((t, i) => <li key={i}><RichText text={t} className="inline" /></li>)}
          </ol>
          <div className="rounded-lg bg-amber-500/10 p-3 text-xs text-amber-100">
            <b>Safe zone:</b> If you make a mistake with UPDATE or DELETE, just press <b>Reset database</b>. At a real job there is no reset button — so always SELECT first before you modify anything!
          </div>
        </Card>
      </div>
    </div>
  );
}

const PY_SNIPPETS: { label: string; code: string; stdin?: string }[] = [
  { label: 'Hello + variables', code: 'name = "Juan"\nage = 21\nprint(f"Hi {name}! You are {age} years old.")\nprint(type(age))\n' },
  { label: 'if / elif / else', code: 'disk_free = 12  # GB\n\nif disk_free < 5:\n    print("CRITICAL: the disk is almost full!")\nelif disk_free < 20:\n    print("WARNING: space is running low.")\nelse:\n    print("Disk space is OK.")\n' },
  { label: 'for loop', code: 'computers = ["PC-01", "PC-02", "PC-03"]\nfor pc in computers:\n    print("Restarting", pc)\nprint("All done!")\n' },
  { label: 'function', code: 'def to_gb(mb):\n    return mb / 1024\n\nprint(to_gb(2048))\nprint(round(to_gb(5000), 2))\n' },
  { label: 'input()', code: 'name = input("Your name: ")\nprint("Welcome to IT Quest,", name)\n', stdin: 'Maria' },
];

export function PythonPage() {
  const [snippet, setSnippet] = useState(0);
  const [params, setParams] = useSearchParams();
  const fromHub = params.get('code');
  const s = PY_SNIPPETS[snippet];
  return (
    <div className="space-y-5">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white sm:text-3xl"><Icon name="Code2" className="h-7 w-7 text-blue-300" /> Python Playground</h1>
        <p className="mt-1 text-slate-400">
          This is real Python 3 — it runs on <b>Pyodide (Python compiled to WebAssembly)</b> inside your browser, in a separate Web Worker. The Pyodide files are bundled with the project, so it works even offline. No code is sent to any server. Code that runs longer than 5 seconds (e.g. an infinite loop) is stopped automatically.
        </p>
      </header>
      {fromHub && <FromHub onClear={() => setParams({})} />}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Example snippets">
        {PY_SNIPPETS.map((p, i) => (
          <button key={p.label} type="button" onClick={() => { setSnippet(i); if (fromHub) setParams({}); }} aria-pressed={!fromHub && i === snippet} className={`rounded-full px-3 py-1 text-xs font-medium focus-ring ${!fromHub && i === snippet ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
            {p.label}
          </button>
        ))}
      </div>
      <Card className="p-4 sm:p-5">
        {fromHub ? <PythonPlayground key={'hub:' + fromHub} starterCode={fromHub} tall /> : <PythonPlayground key={snippet} starterCode={s.code} stdin={s.stdin ?? ''} tall />}
      </Card>
      <Card className="p-5 text-sm text-slate-400">
        <b className="text-slate-200">Limitations (honest):</b> Only the standard library is available (no pip install of other packages here). <code>input()</code> reads its answers from the "Program input (stdin)" box — one line per <code>input()</code> — because the browser console is not interactive. The first run takes a little longer (the Python runtime, ~10MB, is loading).
      </Card>
    </div>
  );
}

const PW_SNIPPETS: { label: string; code: string }[] = [
  { label: 'First test', code: PW_DEFAULT },
  {
    label: 'Log in',
    code: `import { test, expect } from '@playwright/test';

test('valid user can log in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('qa@shoplite.test');
  await page.getByLabel('Password').fill('Test@123');
  await page.getByRole('button', { name: 'Log in' }).click();

  await expect(page).toHaveURL(/\\/products/);
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
});
`,
  },
  {
    label: 'Strict mode + filter',
    code: `import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('qa@shoplite.test');
  await page.getByLabel('Password').fill('Test@123');
  await page.getByRole('button', { name: 'Log in' }).click();
});

test('add the mouse to the cart', async ({ page }) => {
  // This line matches 7 buttons (one is disabled) -> strict mode violation. Run it, read the error, then fix it:
  await page.getByRole('button', { name: 'Add to cart' }).click();

  // Fix: find the product card first, then the button inside it:
  // await page.getByRole('listitem').filter({ hasText: 'Wireless Mouse' })
  //   .getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByRole('link', { name: 'Cart (1)' })).toBeVisible();
});
`,
  },
  {
    label: 'Page Object Model',
    code: `import { test, expect, type Page } from '@playwright/test';

class LoginPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string) {
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    await this.page.getByRole('button', { name: 'Log in' }).click();
  }
}

test.describe('Login', () => {
  test('wrong password shows an error', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('qa@shoplite.test', 'Wrong123');
    await expect(page.getByRole('alert')).toHaveText('Invalid email or password.');
  });

  test('locked account cannot log in', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('locked@shoplite.test', 'Test@123');
    await expect(page.getByRole('alert')).toContainText('locked');
  });
});
`,
  },
  {
    label: 'Cart total',
    code: `import { test, expect } from '@playwright/test';

test('subtotal uses price x quantity', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('qa@shoplite.test');
  await page.getByLabel('Password').fill('Test@123');
  await page.getByRole('button', { name: 'Log in' }).click();

  await page.getByRole('listitem').filter({ hasText: 'Wireless Mouse' })
    .getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('link', { name: /Cart/ }).click();

  await page.getByLabel('Quantity for Wireless Mouse').fill('2');
  await page.getByRole('button', { name: 'Update cart' }).click();

  await expect(page.getByTestId('subtotal')).toHaveText('Subtotal: ₱900.00');
});
// Tip: switch the Build to "Release candidate" and run again — this test should FAIL there.
`,
  },
];

export function PlaywrightPage() {
  const [snippet, setSnippet] = useState(0);
  const [params, setParams] = useSearchParams();
  const fromHub = params.get('code');
  return (
    <div className="space-y-5">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white sm:text-3xl"><Icon name="Bug" className="h-7 w-7 text-rose-300" /> Playwright Playground</h1>
        <p className="mt-1 text-slate-400">
          Write Playwright tests in TypeScript and run them against <b>ShopLite</b>, a demo web store inside this page. Your test code really runs — it drives the real page you see in the preview. Switch to the <b>release candidate</b> build to see if your tests catch its bugs.
        </p>
      </header>
      {fromHub && <FromHub onClear={() => setParams({})} />}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Example tests">
        {PW_SNIPPETS.map((p, i) => (
          <button key={p.label} type="button" onClick={() => { setSnippet(i); if (fromHub) setParams({}); }} aria-pressed={!fromHub && i === snippet} className={`rounded-full px-3 py-1 text-xs font-medium focus-ring ${!fromHub && i === snippet ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
            {p.label}
          </button>
        ))}
      </div>
      <Card className="p-4 sm:p-5">
        <PwRunner key={fromHub ? 'hub:' + fromHub : snippet} starter={fromHub ?? PW_SNIPPETS[snippet].code} />
      </Card>
      <Card className="space-y-2 p-5 text-sm text-slate-400">
        <p><b className="text-slate-200">How this differs from real Playwright (honest):</b> real Playwright runs your tests in Node.js and controls real Chromium, Firefox, and WebKit browsers, with parallel workers, traces, screenshots, and video. This runner executes your code in this browser tab and implements the most-used part of the <code>@playwright/test</code> API with the same names and behavior: <code>getByRole/Label/Text/Placeholder/TestId</code>, <code>locator</code>, <code>filter</code>, <code>first/last/nth</code>, actions with auto-waiting and strict mode, web-first assertions that retry, <code>test.describe</code>, hooks, and <code>test.step</code>.</p>
        <p>Timeouts are shorter here (2 s per action/assertion instead of 5 s) so failures show up quickly. Only <code>@playwright/test</code> can be imported — keep page objects in the same file. A test that never finishes (an endless loop) can freeze the tab; reload the page if that happens.</p>
        <p>To run Playwright for real on your PC: <code>npm init playwright@latest</code>, then <code>npx playwright test</code> — see “Setting up Playwright on your PC” in the Lesson Hub.</p>
      </Card>
    </div>
  );
}
