// Fills a JobTrack account with realistic demo data through the public API.
//   pnpm seed          add the data
//   pnpm seed:undo     remove exactly what this script added
// Test data only. Your password is typed at a hidden prompt (or read from JT_PASSWORD) and is never saved.
// Environment: JT_EMAIL, JT_PASSWORD, JT_API (defaults to the live API).
import { createInterface } from 'node:readline';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const API = (process.env.JT_API ?? 'https://jobtrack-api-0g8d.onrender.com/api').replace(
  /\/+$/,
  '',
);
const IDS_FILE = join(__dirname, '.seed-ids.json');
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const day = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString('en-CA');
};

function ask(question: string, { hidden = false } = {}): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      (rl as unknown as { _writeToOutput: (text: string) => void })._writeToOutput = (text) => {
        if (text.startsWith(question)) process.stdout.write(question);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer.trim());
    });
  });
}

let token = '';
async function call<T = Record<string, string>>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    let res: Response;
    try {
      res = await fetch(`${API}${path}`, {
        method,
        headers: {
          'content-type': 'application/json',
          ...(token && { authorization: `Bearer ${token}` }),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(90_000),
      });
    } catch (error) {
      if (attempt === 4) throw new Error(`Cannot reach ${API} (${(error as Error).message})`);
      console.log('  the server is slow to wake, waiting...');
      await sleep(5000);
      continue;
    }
    if (res.status === 429) {
      console.log('  rate limit reached, pausing 30 seconds...');
      await sleep(30_000);
      continue;
    }
    const json = (await res.json().catch(() => ({}))) as { data?: T; message?: string };
    if (!res.ok)
      throw new Error(`${method} ${path} failed (${res.status}): ${json.message ?? 'no message'}`);
    await sleep(800); // stays under the API's 100 requests a minute
    return json.data as T;
  }
  throw new Error(`${method} ${path} kept hitting the rate limit`);
}

async function login() {
  const email =
    process.env.JT_EMAIL ||
    (await ask('Account email (Enter for ejioforjohn0011@gmail.com): ')) ||
    'ejioforjohn0011@gmail.com';
  const password = process.env.JT_PASSWORD || (await ask('Password (hidden): ', { hidden: true }));
  console.log('Signing in (a sleeping free server can take up to a minute)...');
  token = (await call<{ token: string }>('POST', '/auth/login', { email, password })).token;
  console.log(`Signed in as ${email}`);
}

// Invented companies, so nothing implies a real application to a real employer.
type Seed = [string, string, string, string, string | null, number | null, number | null];
const apps: Seed[] = [
  // [company, role, stage, location, salary, appliedDaysAgo, followUpOffset, jobUrl]
  ['Brightwave Labs', 'Frontend Engineer', 'WISHLIST', 'Lagos', 'N900k - N1.3m', null, 3],
  [
    'Northgate Systems',
    'Full-stack Developer',
    'WISHLIST',
    'Remote',
    '$2,500 - $3,500',
    null,
    null,
  ],
  ['Kora Cloud', 'React Developer', 'WISHLIST', 'Abuja', null, null, 10],
  ['Sable Analytics', 'TypeScript Engineer', 'WISHLIST', 'Remote (EU)', 'EUR 3,000', null, null],
  ['Pinewood Health', 'Web Developer', 'WISHLIST', 'Port Harcourt', null, null, 6],
  ['Lumen Payments', 'Frontend Developer', 'APPLIED', 'Lagos', 'N1m - N1.5m', 2, -2],
  ['Orbit Logistics', 'Node.js Engineer', 'APPLIED', 'Remote', '$3,000', 4, 0],
  ['Tidewater Bank', 'Software Engineer', 'APPLIED', 'Lagos', 'N1.2m', 5, 2],
  ['Greenfield Learning', 'Full-stack Developer', 'APPLIED', 'Remote', '$2,800', 6, 5],
  ['Crescent Retail', 'React Native Developer', 'APPLIED', 'Abuja', 'N800k', 9, -4],
  ['Quill Publishing', 'Frontend Engineer', 'APPLIED', 'Remote (UK)', 'GBP 3,200', 11, 8],
  ['Ironbridge Capital', 'Backend Engineer', 'APPLIED', 'Lagos', null, 13, null],
  ['Harbor Mobility', 'Full-stack Engineer', 'INTERVIEW', 'Lagos', 'N1.6m', 16, 1],
  ['Nimbus Data', 'Senior Frontend Developer', 'INTERVIEW', 'Remote', '$4,000', 18, 3],
  ['Velvet Commerce', 'React Developer', 'INTERVIEW', 'Remote', '$3,200', 20, 0],
  ['Atlas Workflows', 'TypeScript Developer', 'INTERVIEW', 'Remote (US)', '$4,500', 22, 7],
  ['Fernhill Media', 'Web Engineer', 'INTERVIEW', 'Abuja', 'N1.1m', 25, -1],
  ['Summit Insurance', 'Full-stack Developer', 'OFFER', 'Lagos', 'N1.8m', 34, 4],
  ['Cobalt Robotics', 'Frontend Engineer', 'OFFER', 'Remote', '$5,000', 38, 2],
  ['Maple & Pine', 'Software Developer', 'OFFER', 'Remote (CA)', 'CAD 5,500', 41, null],
  ['Redwood Travel', 'Web Developer', 'REJECTED', 'Lagos', null, 30, null],
  ['Opal Security', 'Backend Engineer', 'REJECTED', 'Remote', '$3,800', 33, null],
  ['Delta Foods', 'Frontend Developer', 'REJECTED', 'Ibadan', 'N700k', 40, null],
  ['Skyline Realty', 'Full-stack Developer', 'REJECTED', 'Lagos', 'N1m', 47, null],
];

const noteTexts = [
  'Applied through the careers page. Tailored the CV to the stack in the job post.',
  'Recruiter replied and asked for availability next week.',
  'Phone screen done. They liked the TypeScript projects. Next is a technical round.',
  'Take-home task received. Due in 4 days: build a small dashboard with filters.',
  'Submitted the task and a short README. Waiting for feedback.',
  'Interview went well. Questions on state management, API design and testing.',
  'Asked about salary range. They shared a band and are open to discussion.',
  'Reference check requested. Told two former colleagues to expect a call.',
  'Sent a thank-you email to the panel the same evening.',
  'Not selected this time. They kept my details for future roles.',
];
const longNote =
  'Interview loop summary. Round one covered React rendering, hooks and performance; round two was system design for a notifications service; round three was a culture chat with the engineering manager. Prepare examples for conflict resolution and for a project that failed. ';

const people = [
  ['Amaka Obi', 'Technical Recruiter'],
  ['Tunde Bello', 'Engineering Manager'],
  ['Sarah Mitchell', 'Talent Partner'],
  ['Chinedu Eze', 'Senior Engineer'],
  ['Fatima Yusuf', 'HR Manager'],
  ['Daniel Okoro', 'CTO'],
  ['Grace Adeyemi', 'Recruiter'],
  ['Michael Chen', 'Hiring Manager'],
  ['Ngozi Nwosu', 'People Operations'],
  ['Ibrahim Sani', 'Team Lead'],
  ['Laura Fischer', 'Talent Acquisition'],
  ['Emeka Udo', 'Staff Engineer'],
  ['Zainab Musa', 'Recruiting Coordinator'],
  ['Peter Johnson', 'VP Engineering'],
  ['Blessing Okafor', 'Recruiter'],
  ['Carlos Mendes', 'Engineering Manager'],
  ['Halima Danjuma', 'Talent Partner'],
  ['Samuel Adebayo', 'Tech Lead'],
  ['Priya Nair', 'Hiring Manager'],
  ['Victor Ibe', 'Referral, former colleague'],
  ['Joy Eneh', 'Career coach'],
  ['Oluwaseun Ade', 'Referral, university friend'],
];

async function seed() {
  if (existsSync(IDS_FILE)) throw new Error('Seed data was already added. Run with --undo first.');
  await login();
  const ids: { applications: string[]; contacts: string[] } = { applications: [], contacts: [] };
  const save = () => writeFileSync(IDS_FILE, JSON.stringify(ids));
  console.log(`Adding ${apps.length} applications and their notes...`);
  const created: { id: string; company: string }[] = [];
  for (const [i, [company, role, stage, location, salary, ago, follow]] of apps.entries()) {
    const app = await call<{ id: string; company: string }>('POST', '/applications', {
      company,
      role,
      stage,
      location,
      salary,
      jobUrl: `https://example.com/careers/${company.toLowerCase().replace(/[^a-z]+/g, '-')}`,
      appliedAt: ago === null ? null : day(-ago),
      followUpAt: follow === null ? null : day(follow),
    });
    ids.applications.push(app.id);
    save();
    created.push(app);
    if (stage !== 'WISHLIST') {
      const count = stage === 'INTERVIEW' || stage === 'OFFER' ? 3 : 1 + (i % 2);
      for (let n = 0; n < count; n += 1) {
        await call('POST', `/applications/${app.id}/notes`, {
          body: noteTexts[(i + n * 3) % noteTexts.length],
        });
      }
    }
    process.stdout.write(`  ${i + 1}/${apps.length} ${company}\r`);
  }
  console.log('\nAdding one application with long notes, to show the scrolling list...');
  const long = created.find((a) => a.company === 'Nimbus Data');
  if (!long) throw new Error('Seed data is inconsistent');
  for (let n = 1; n <= 8; n += 1)
    await call('POST', `/applications/${long.id}/notes`, {
      body: `Note ${n}. ${longNote.repeat(2)}`,
    });
  console.log(`Adding ${people.length} contacts...`);
  for (const [i, [name, title]] of people.entries()) {
    const slug = name.toLowerCase().replace(/[^a-z]+/g, '.');
    const contact = await call<{ id: string }>('POST', '/contacts', {
      name,
      title,
      email: `${slug}@example.com`,
      phone: `+23480${String(30000000 + i * 7919).slice(0, 8)}`,
      applicationId: i < created.length ? created[i].id : null,
    });
    ids.contacts.push(contact.id);
    save();
  }
  console.log('\nDone. Refresh your dashboard. To remove it all later: pnpm seed:undo');
}

async function undo() {
  if (!existsSync(IDS_FILE))
    throw new Error('Nothing to undo: scripts/.seed-ids.json was not found.');
  const ids = JSON.parse(readFileSync(IDS_FILE, 'utf8')) as {
    applications: string[];
    contacts: string[];
  };
  await login();
  console.log('Removing contacts and applications (notes go with their application)...');
  for (const id of ids.contacts)
    await call('DELETE', `/contacts/${id}`).catch((e: Error) =>
      console.log('  skipped:', e.message),
    );
  for (const id of ids.applications)
    await call('DELETE', `/applications/${id}`).catch((e: Error) =>
      console.log('  skipped:', e.message),
    );
  unlinkSync(IDS_FILE);
  console.log('Removed.');
}

(process.argv.includes('--undo') ? undo() : seed()).catch((e: Error) => {
  console.error(`\n${e.message}`);
  process.exit(1);
});
