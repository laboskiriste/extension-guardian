// The public "Is this extension safe?" page, served at /. It checks one
// extension using its Chrome Web Store listing and the permissions in its
// store package, and points visitors to the extension for what a web page
// can't see: which extensions they have installed and changes over time.
import { INCIDENTS, findIncident, incidentFor, incidentPath, reportedName } from './incidents.js';
import { REPORT } from './report-data.js';
import { replacementFor } from './replacements.js';
import { historyEntries, historyFor } from './history.js';
import { recommend } from '../../extension/src/lib/risk.js';

const STORE_LINK = 'https://chromewebstore.google.com/detail/extension-guardian/mpceklcidiadoneogfmpkjpadihmlcjd';
const GITHUB_LINK = 'https://github.com/laboskiriste/extension-guardian';
const UNSEEN_LINK = 'https://laboskiriste.github.io/unseen/';
const UNSEEN_STORE = 'https://chromewebstore.google.com/detail/unseen-email-tracker-bloc/fibpgcjlnnookmhclhpmhmajileledhd';
const DAY = 24 * 60 * 60 * 1000;

// A name for an extension the store no longer shows: from a malware report,
// from our list of well-known removed extensions, or from its public record.
const knownName = (id) => reportedName(id) ?? replacementFor(id)?.removed ?? historyFor(id)?.name ?? null;

export function extractId(input) {
  return /[a-p]{32}/.exec(String(input ?? ''))?.[0] ?? null;
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

// "22,000,000", "1,000,000+", "7M" or "10K" -> number
function parseUsers(text) {
  const m = /^\s*([\d,.]+)\s*([KMB])?/i.exec(String(text ?? ''));
  if (!m) return null;
  const unit = { K: 1e3, M: 1e6, B: 1e9 }[(m[2] ?? '').toUpperCase()];
  // With a K/M/B suffix the dot is a decimal point ("1.5M"); otherwise it is
  // a thousands separator, as are commas.
  const n = unit ? Number(m[1].replace(/,/g, '')) * unit : Number(m[1].replace(/[,.]/g, ''));
  return Number.isFinite(n) ? Math.round(n) : null;
}

// What the web checker tells someone deciding whether to install. It has no
// history, so it never says that nothing has changed: it says what the
// extension can access and what could not be checked. It never certifies
// safety, and popularity, update date and trader status are not judged.
export function webVerdict(info, access) {
  if (info.status === 'not_found') {
    return { cls: 'bad', icon: '!', label: 'No longer in the store', text: 'There is no live listing for this extension. The reason may be unknown.', action: null };
  }
  if (access?.status !== 'ok') {
    return {
      cls: 'neutral', icon: '?', label: 'Insufficient information',
      text: 'We couldn\'t read this extension\'s permissions just now, so we can\'t say what it can access.',
      action: 'Try again in a minute, or look at the permissions listed on its store page before you install it.',
    };
  }
  if (recommend(access.level, 'low') === 'review') {
    return {
      cls: 'mixed', icon: '!', label: 'Review recommended',
      text: 'This extension can read or change information on websites you visit.',
      action: 'Install it only if you need it and understand why it needs this access.',
    };
  }
  return access.level === 'limited'
    ? {
      cls: 'neutral', icon: 'i', label: 'Limited access',
      text: 'It can reach some sites or use a few sensitive features. No warning signs detected in what we can check.',
      action: 'Check that this access fits what the extension does.',
    }
    : {
      cls: 'neutral', icon: 'i', label: 'Basic access',
      text: 'It uses no sensitive permissions. No warning signs detected in what we can check.',
      action: 'With modest permissions, the main question is whether you need it.',
    };
}

function developerRows(info) {
  const rows = [
    ['Offered by', info.offeredBy],
    ['Developer', info.developerName],
    ['Address', info.developerAddress],
    ['Status', info.trader === 'trader' ? 'Registered business (EU trader)' : info.trader === 'non-trader' ? 'Individual (not an EU trader)' : null],
    ['Email', info.email],
    ['Website', info.website],
    ['Users', info.users],
    ['Version', info.version],
    ['Last updated', info.updated],
  ].filter(([, v]) => v);
  return rows.map(([k, v]) => `<dt>${k}</dt><dd>${escapeHtml(v)}</dd>`).join('');
}

const SHIELD = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z"/><path fill="none" stroke="var(--shield-check)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m8.2 12.2 2.6 2.6 5-5.2"/></svg>`;


const CTA = `
  <section class="card cta">
    <div class="cta-icon">${SHIELD}</div>
    <div>
      <h2>What this page can't see</h2>
      <p>A store listing doesn't show what an extension can access on your computer, and it can't warn you later.
      Extensions get sold, and the next silent update can change everything.</p>
      <p><strong>Extension Guardian</strong> watches the extensions you have installed and warns you when one changes owner,
      gains new permissions or disappears from the store. Free, open source, no account.</p>
      <a class="button" href="${STORE_LINK}" rel="noopener">Add to Chrome, it's free</a>
    </div>
  </section>`;

function incidentHtml(id) {
  const incident = incidentFor(id);
  if (!incident) return '';
  return `
  <section class="card alert">
    <h2>Named in a malware report</h2>
    <p>This extension is listed in a report from ${escapeHtml(incident.reported)}: ${escapeHtml(incident.title)}.
    If you have it installed, remove it.</p>
    <p><a href="${incidentPath(incident)}">What happened and what to do →</a></p>
  </section>`;
}

// Dated, sourced facts about the owner of a well-known extension. Not a verdict.
function historyHtml(id) {
  const h = historyFor(id);
  if (!h) return '';
  const items = h.items.map((i) => `<li><strong>${escapeHtml(i.when)}:</strong> ${escapeHtml(i.text)}</li>`).join('');
  const sources = h.sources.map((x) => `<a href="${escapeHtml(x.url)}" rel="noopener">${escapeHtml(x.label)}</a>`).join(' · ');
  return `
  <section class="card">
    <h2>What is on the public record</h2>
    <ul class="text">${items}</ul>
    <p class="muted note">These are reported facts, not a verdict on whether the extension is safe today. Sources: ${sources}. Checked ${escapeHtml(h.checked)}.</p>
  </section>`;
}

// What to use instead of a well-known extension that left the store.
function replacementHtml(id) {
  const r = replacementFor(id);
  if (!r) return '';
  const instead = r.builtIn
    ? `<p class="text">${escapeHtml(r.builtIn)} You don't need an extension for it.</p>`
    : `<p class="text"><a href="${extensionPath(r.id, r.name)}">${escapeHtml(r.name)}</a>, ${escapeHtml(r.why)}</p>`;
  return `
  <section class="card">
    <h2>What to use instead</h2>
    ${instead}
  </section>`;
}

// Removed listings have nothing left to weigh, so the verdict says why it's
// gone, as far as we know, instead of judging a listing that isn't there.
function goneVerdict(id) {
  if (incidentFor(id)) return { label: 'Removed after a malware report', text: 'If you have it installed, remove it now.' };
  if (replacementFor(id)) return { label: 'No longer in the Chrome Web Store', text: 'It gets no more updates, and current Chrome may not run it. Switch to the replacement below.' };
  return { label: 'No longer in the Chrome Web Store', text: 'There is no listing to check. Google often removes malware this way, so if you have it installed, consider removing it.' };
}

const ACCESS = {
  full: { cls: 'bad', label: 'Full access', text: 'It can reach everything on the sites you visit, or has one very powerful permission.' },
  limited: { cls: 'mixed', label: 'Limited access', text: 'It can reach some sites or use a few sensitive features.' },
  basic: { cls: 'neutral', label: 'Basic access', text: 'It can\'t read the pages you visit or do anything sensitive.' },
};
const ACCESS_MISSING = {
  large: 'The package is too large to read here.',
  not_found: 'The store has no package to read for this extension.',
};

// What the extension is able to do, from the permissions in its manifest.
// Says nothing about whether it is trustworthy: a password manager needs full access to work.
function accessHtml(access) {
  if (!access) return '';
  if (access.status !== 'ok') {
    return `<section class="card"><h2>What it can do</h2>
    <p class="text muted">${ACCESS_MISSING[access.code] ?? 'We couldn\'t read its permissions just now.'}</p></section>`;
  }
  const a = ACCESS[access.level];
  const list = access.reasons.map((r) => `
    <li class="${r.weight === 0 ? 'info' : r.weight >= 20 ? 'bad' : 'mixed'}"><span class="mark" aria-hidden="true">${r.weight === 0 ? '•' : '!'}</span>
      <div><strong>${escapeHtml(r.title)}</strong><span class="muted">${escapeHtml(r.detail)}</span></div></li>`).join('');
  const later = access.canAskLater?.length
    ? `<h3 class="later">It can also ask for more later</h3>
    <p class="muted">These are not granted now. The browser asks you before it gets them.</p>
    <ul class="signals">${access.canAskLater.map((r) => `
    <li class="info"><span class="mark" aria-hidden="true">•</span>
      <div><strong>${escapeHtml(r.title)}</strong><span class="muted">${escapeHtml(r.detail)}</span></div></li>`).join('')}</ul>`
    : '';
  return `<section class="card access ${a.cls}">
    <h2>What it can do</h2>
    <div class="verdict"><span class="verdict-icon" aria-hidden="true">${access.level === 'basic' ? 'i' : '!'}</span>
      <div><strong>${a.label}</strong><span>${a.text}</span></div></div>
    ${list ? `<ul class="signals">${list}</ul>` : ''}
    ${later}
    <p class="muted note">Read from the permissions in the extension's manifest in the store. This says what it is able to do, not whether it does. A password manager, for example, needs full access to work. <a href="${PERMISSIONS_PATH}">What the permission warnings mean</a></p>
  </section>`;
}

function resultHtml(id, info, access = null) {
  if (info.status === 'error') {
    return `<section class="card"><p class="text">The Chrome Web Store didn't answer just now. Please try again in a minute.</p></section>`;
  }
  const gone = info.status === 'not_found';
  const v = gone ? { ...webVerdict(info, access), ...goneVerdict(id) } : webVerdict(info, access);
  const storeUrl = `https://chromewebstore.google.com/detail/${id}`;
  const name = info.title ?? knownName(id) ?? 'Unknown extension';
  const icon = info.icon?.startsWith('https://lh3.googleusercontent.com/')
    ? `<img class="ext-icon" src="${escapeHtml(info.icon)}" alt="" width="56" height="56">`
    : `<span class="ext-icon letter" aria-hidden="true">${escapeHtml(name.trim()[0]?.toUpperCase() ?? '?')}</span>`;
  const maker = info.developerName ?? info.offeredBy;
  const facts = [maker && `by ${escapeHtml(maker)}`, info.users && `${escapeHtml(info.users)} users`].filter(Boolean).join(' · ');
  return `${incidentHtml(id)}
  <section class="card verdict-card ${v.cls}">
    <div class="ext-head">${icon}
      <div><h2>${escapeHtml(name)}</h2>
      <span class="muted">${facts || `ID ${id}`}</span></div></div>
    <div class="verdict"><span class="verdict-icon" aria-hidden="true">${v.icon}</span>
      <div><strong>${v.label}</strong><span>${v.text}</span></div></div>
    ${v.action ? `<p class="text"><strong>What should I do?</strong> ${escapeHtml(v.action)}</p>` : ''}
    ${gone ? '' : `<p class="muted note">This checker has no history, so it can't tell whether this extension changed owner or asked for new permissions in the past. Extension Guardian watches the ones you have installed for that.</p>`}
  </section>${gone ? '' : accessHtml(access)}${historyHtml(id)}${replacementHtml(id)}
  ${info.status === 'ok' ? `<section class="card">
    <h2>Who makes it</h2><dl>${developerRows(info)}</dl>
    <p class="store-link"><a href="${storeUrl}" rel="noopener">View in the Chrome Web Store ↗</a></p>
  </section>` : ''}
  <section class="card">
    <h2>Limits of this check</h2>
    <p class="text">We check the permissions an extension declares and the public store listing, not its code. An extension can turn harmful without any visible change to its permissions or publisher, so "no warning signs" is never a guarantee of safety.</p>
  </section>${CTA}`;
}

export const SITE = 'https://guardian.tinyward.org';
// The first address. The installed extensions call its /v1/ API, so it keeps
// working; its pages redirect to SITE.
export const OLD_HOST = 'app.extensionguardian.workers.dev';
export const OG_DEFAULT_PATH = '/og/default.png';
export const OG_REPORT_PATH = '/og/report.png';
export const FAVICON_PATH = '/favicon.svg';
export const MANIFEST_PATH = '/manifest.webmanifest';
export const HOW_PATH = '/how-it-works';
export const INCIDENTS_PATH = '/incidents';
export const SELL_PATH = '/developers/offer-to-buy-your-extension';
export const PERMISSIONS_PATH = '/guides/read-and-change-all-your-data-on-all-websites';

export const slugify = (name) => (String(name).split(/\s[-–—:|]\s|:\s/)[0].toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50).replace(/-+$/, '')) || 'extension';

export const extensionPath = (id, name) => `/extension/${slugify(name)}/${id}`;

// The address a page names as canonical, and the one the sitemap lists. An
// extension with a name of its own here (incident report, public record) keeps
// it, so the live store title changing doesn't make the sitemap and the page
// disagree about the address.
export const canonicalPath = (id, storeTitle) => extensionPath(id, knownName(id) ?? storeTitle);

const STYLE = `
  :root {
    color-scheme: light;
    --bg: #f4f7f5; --surface: #fff; --text: #14201a; --muted: #5b6b62; --line: #e1e8e4;
    --accent: #1f7a4d; --accent-hover: #186640; --accent-soft: #e6f3ec; --on-accent: #fff;
    --bad: #b3261e; --bad-soft: #fbeaea; --mixed: #9a6700; --mixed-soft: #fdf3dc;
    --shadow: 0 1px 2px rgb(16 40 28 / 6%), 0 8px 24px rgb(16 40 28 / 8%);
    --hero: radial-gradient(1200px 400px at 85% -10%, #2fa36b55, transparent 60%),
            radial-gradient(800px 300px at 0% 120%, #0b3d2655, transparent 60%),
            linear-gradient(135deg, #0f4d31, #1f7a4d 55%, #23885a);
    --shield-check: #1f7a4d;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      color-scheme: dark;
      --bg: #0d1411; --surface: #151f1a; --text: #e6efe9; --muted: #9aaba1; --line: #24332b;
      --accent: #3fb47a; --accent-hover: #4cc488; --accent-soft: #173426; --on-accent: #06140d;
      --bad: #f07167; --bad-soft: #3a1c1a; --mixed: #e0a93b; --mixed-soft: #3a2e14;
      --shadow: 0 1px 2px rgb(0 0 0 / 30%), 0 8px 24px rgb(0 0 0 / 25%);
      --hero: radial-gradient(1200px 400px at 85% -10%, #2fa36b33, transparent 60%), linear-gradient(135deg, #0a2e1e, #11482f 60%, #145236);
      --shield-check: #11482f;
    }
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; overflow-wrap: break-word; }
  a { color: var(--accent); }
  :focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
  .hero :focus-visible { outline-color: #fff; }
  .skip { position: absolute; left: 8px; top: -60px; z-index: 10; padding: 8px 14px; border-radius: 8px; background: var(--surface); color: var(--text); font-weight: 600; }
  .skip:focus { top: 8px; }
  .wrap { max-width: 760px; margin: 0 auto; padding: 0 16px; }
  .hero { background: var(--hero); color: #fff; padding: 20px 0 48px; position: relative; overflow: hidden; }
  .hero::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .12;
    background-image: radial-gradient(#fff 1px, transparent 1px); background-size: 22px 22px;
    mask-image: linear-gradient(to bottom, #000, transparent 85%); }
  .hero .wrap { position: relative; z-index: 1; }
  .brand { display: inline-flex; align-items: center; gap: 8px; color: #fff; text-decoration: none; font-weight: 700; font-size: 15px; opacity: .95; }
  .brand svg { width: 26px; height: 26px; color: #fff; --shield-check: #1f7a4d; }
  .nav { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 40px; }
  .nav a.install { color: #fff; font-size: 14px; font-weight: 600; text-decoration: none; padding: 6px 12px; border: 1px solid #ffffff55; border-radius: 999px; white-space: nowrap; }
  .nav a.install:hover { background: #ffffff1a; }
  h1 { font-size: clamp(28px, 5vw, 42px); line-height: 1.1; margin: 0 0 14px; letter-spacing: -.025em; font-weight: 800; }
  .lead { font-size: 18px; margin: 0; color: #e3f2ea; max-width: 600px; }
  .lead a.hero-link { color: #fff; }
  .search { display: flex; gap: 8px; margin-top: 28px; padding: 8px; background: var(--surface); border-radius: 14px; box-shadow: 0 10px 30px rgb(0 0 0 / 20%); }
  .search input { flex: 1; min-width: 0; font: inherit; padding: 12px 14px; border: 0; background: transparent; color: var(--text); outline: none; }
  .search:focus-within { box-shadow: 0 10px 30px rgb(0 0 0 / 20%), 0 0 0 3px #ffffffaa; }
  main .search { box-shadow: none; border: 1px solid var(--line); }
  main .search:focus-within { box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 45%, transparent); border-color: var(--accent); }
  button, .button { font: inherit; font-weight: 600; padding: 12px 22px; border: 0; border-radius: 10px; background: var(--accent); color: var(--on-accent); cursor: pointer; text-decoration: none; display: inline-block; }
  button:hover, .button:hover { background: var(--accent-hover); }
  .hint { margin: 10px 4px 0; font-size: 14px; color: #d3eadd; }
  .error { margin: 12px 4px 0; padding: 10px 12px; border-radius: 10px; background: var(--bad-soft); color: var(--bad); font-weight: 600; }
  main.wrap { margin-top: 32px; position: relative; z-index: 2; padding-bottom: 24px; }
  .card { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 22px; margin: 0 0 16px; box-shadow: var(--shadow); }
  h2 { font-size: 18px; margin: 0 0 12px; }
  .muted { color: var(--muted); }
  .ext-head { display: flex; align-items: center; gap: 16px; margin-bottom: 18px; }
  .ext-head > div { min-width: 0; } .ext-head .muted { overflow-wrap: anywhere; }
  .ext-head h2 { font-size: 24px; line-height: 1.2; margin: 0 0 2px; overflow-wrap: anywhere; }
  .ext-icon { flex: none; width: 56px; height: 56px; border-radius: 14px; background: #fff; border: 1px solid var(--line); object-fit: contain; padding: 6px; }
  .ext-icon.letter { display: grid; place-items: center; padding: 0; background: var(--accent-soft); color: var(--accent); font-size: 26px; font-weight: 800; }
  .verdict { display: flex; gap: 14px; align-items: center; padding: 14px 16px; border-radius: 12px; }
  .verdict div { display: flex; flex-direction: column; }
  .verdict strong { font-size: 19px; }
  .verdict-icon { flex: none; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: var(--on-accent); font-weight: 800; font-size: 20px; }
  .good .verdict { background: var(--accent-soft); } .good .verdict-icon { background: var(--accent); }
  .mixed .verdict { background: var(--mixed-soft); } .mixed .verdict-icon { background: var(--mixed); }
  .bad .verdict { background: var(--bad-soft); } .bad .verdict-icon { background: var(--bad); }
  .neutral .verdict { background: var(--bg); border: 1px solid var(--line); } .neutral .verdict-icon { background: var(--muted); }
  .signals { list-style: none; padding: 0; margin: 16px 0 0; }
  .signals li { display: flex; gap: 12px; padding: 12px 0; border-top: 1px solid var(--line); }
  .signals li:first-child { border-top: 0; }
  .signals li div { display: flex; flex-direction: column; }
  .mark { flex: none; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; font-size: 13px; margin-top: 2px; }
  li.good .mark { background: var(--accent-soft); color: var(--accent); }
  li.bad .mark { background: var(--bad-soft); color: var(--bad); }
  li.mixed .mark { background: var(--mixed-soft); color: var(--mixed); }
  h3.later { margin: 18px 0 4px; font-size: 15px; }
  li.info .mark { background: var(--bg); color: var(--muted); border: 1px solid var(--line); }
  dl { display: grid; grid-template-columns: max-content 1fr; gap: 8px 20px; margin: 0; }
  dt { color: var(--muted); } dd { margin: 0; overflow-wrap: anywhere; font-weight: 500; }
  .store-link { margin: 16px 0 0; }
  .cta { display: flex; gap: 18px; background: linear-gradient(135deg, var(--accent-soft), var(--surface) 70%); border-color: color-mix(in srgb, var(--accent) 30%, var(--line)); }
  .cta p { margin: 0 0 12px; }
  .cta-icon svg { width: 44px; height: 44px; color: var(--accent); --shield-check: var(--surface); }
  .section-title { font-size: 14px; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); margin: 28px 4px 12px; }
  .popular { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 8px; }
  .popular a { display: flex; align-items: center; gap: 10px; padding: 8px 12px 8px 8px; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; text-decoration: none; color: var(--text); font-size: 15px; font-weight: 500; transition: border-color .15s, transform .15s, box-shadow .15s; }
  .popular a:hover { border-color: var(--accent); transform: translateY(-1px); box-shadow: var(--shadow); }
  .popular .name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .avatar { flex: none; width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; font-weight: 800; font-size: 14px;
    background: hsl(var(--h) 60% 92%); color: hsl(var(--h) 55% 32%); }
  .wide { max-width: 1080px; }
  .eyebrow { display: inline-block; margin: 0 0 14px; padding: 4px 12px; border-radius: 999px; background: #ffffff1f; border: 1px solid #ffffff33; font-size: 13px; font-weight: 600; letter-spacing: .02em; color: #e3f2ea; }
  .hero-grid { display: grid; grid-template-columns: 1.15fr .85fr; gap: 48px; align-items: center; }
  .hero-grid h1 { font-size: clamp(32px, 5vw, 52px); }
  .demo { display: grid; gap: 12px; transform: rotate(-1.5deg); }
  .demo-card { display: flex; gap: 12px; align-items: flex-start; padding: 14px 16px; border-radius: 14px; background: var(--surface); color: var(--text); box-shadow: 0 14px 40px rgb(0 0 0 / 25%); border-left: 4px solid var(--c); }
  .demo-card:nth-child(2) { margin-left: 28px; } .demo-card:nth-child(3) { margin-left: 12px; opacity: .92; }
  .demo-card div { display: flex; flex-direction: column; font-size: 14px; line-height: 1.45; }
  .demo-card strong { font-size: 15px; }
  .demo-card span:not(.demo-dot) { color: var(--muted); }
  .demo-dot { flex: none; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; font-size: 14px; background: var(--c); color: #fff; }
  .demo-card.bad { --c: var(--bad); } .demo-card.mixed { --c: var(--mixed); } .demo-card.good { --c: var(--accent); }
  .teaser { display: flex; gap: 22px; align-items: center; padding: 22px 26px; margin: 0 0 16px; border-radius: 16px; text-decoration: none; color: var(--text); background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow); transition: border-color .15s, transform .15s; }
  .teaser:hover { border-color: var(--accent); transform: translateY(-1px); }
  .teaser > strong { font-size: 52px; line-height: 1; color: var(--accent); letter-spacing: -.03em; }
  .teaser > span { display: flex; flex-direction: column; gap: 4px; font-size: 17px; }
  .teaser .muted { font-size: 15px; }
  .features { padding: 40px 0 8px; text-align: center; }
  .section-head { font-size: clamp(24px, 3.5vw, 32px); letter-spacing: -.02em; margin: 0 0 8px; }
  .section-sub { color: var(--muted); max-width: 560px; margin: 0 auto 28px; font-size: 17px; }
  .feature-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; text-align: left; }
  .feature { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 22px; box-shadow: var(--shadow); }
  .feature svg { width: 40px; height: 40px; padding: 8px; border-radius: 12px; background: var(--accent-soft); color: var(--accent); }
  .feature h3 { margin: 14px 0 6px; font-size: 18px; }
  .feature p { margin: 0; color: var(--muted); font-size: 15px; }
  .feature-cta { display: flex; flex-direction: column; align-items: center; gap: 10px; margin: 28px 0 0; font-size: 14px; }
  .sibling { margin-top: 28px; }
  .button.big { padding: 14px 28px; font-size: 17px; border-radius: 12px; box-shadow: 0 6px 18px color-mix(in srgb, var(--accent) 35%, transparent); }
  .more { margin: 14px 4px 0; }
  .alert { background: var(--bad-soft); border-color: color-mix(in srgb, var(--bad) 35%, var(--line)); }
  .alert h2 { color: var(--bad); }
  .alert p { margin: 0 0 8px; } .alert p:last-child { margin: 0; }
  .text { margin: 0; } .note { margin: 12px 0 0; }
  .ext-list { list-style: none; padding: 0; margin: 0; }
  .ext-list li { padding: 10px 0; border-top: 1px solid var(--line); overflow-wrap: anywhere; }
  .ext-list li:first-child { border-top: 0; }
  .ext-list .muted { display: block; font-size: 13px; font-family: ui-monospace, monospace; }
  .steps { margin: 0; padding-left: 22px; } .steps li { margin-bottom: 8px; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; margin: 0 0 16px; }
  .stat { margin: 0; }
  .stat strong { display: block; font-size: 34px; line-height: 1.1; color: var(--accent); letter-spacing: -.02em; }
  .stat span { display: block; margin-top: 6px; font-size: 15px; }
  .bars { list-style: none; padding: 0; margin: 0; }
  .bars li { display: grid; grid-template-columns: 1fr 52px; gap: 4px 12px; padding: 8px 0; border-top: 1px solid var(--line); }
  .bars li:first-child { border-top: 0; }
  .bars .bar { grid-column: 1 / -1; height: 6px; border-radius: 3px; background: var(--accent-soft); overflow: hidden; }
  .bars .bar i { display: block; height: 100%; background: var(--accent); }
  .bars b { text-align: right; }
  .bars code { font-size: 13px; color: var(--muted); }
  .table { width: 100%; border-collapse: collapse; font-size: 15px; }
  .table th, .table td { text-align: left; padding: 8px 6px; border-top: 1px solid var(--line); vertical-align: top; }
  .table th { color: var(--muted); font-weight: 600; font-size: 13px; border-top: 0; }
  .table td:nth-child(2), .table th:nth-child(2) { text-align: right; white-space: nowrap; }
  .table-wrap { overflow-x: auto; }
  .faq h2 { margin: 0 0 6px; } .faq p { margin: 0; }
  footer { padding: 32px 0 48px; font-size: 14px; color: var(--muted); text-align: center; }
  footer a { color: var(--muted); }
  @media (prefers-reduced-motion: reduce) {
    * { transition: none !important; }
    .popular a:hover, .teaser:hover { transform: none; }
  }
  @media (prefers-color-scheme: dark) {
    .avatar { background: hsl(var(--h) 30% 22%); color: hsl(var(--h) 65% 78%); }
  }
  @media (max-width: 860px) {
    .hero-grid { grid-template-columns: 1fr; gap: 32px; }
    .demo { transform: none; } .demo-card:nth-child(n) { margin-left: 0; }
    .feature-grid { grid-template-columns: 1fr; }
  }
  @media (max-width: 560px) {
    .teaser { flex-direction: column; align-items: flex-start; gap: 10px; }
    .hero { padding-bottom: 40px; }
    main.wrap { margin-top: 24px; }
    .nav { margin-bottom: 28px; }
    .lead { font-size: 16px; }
    .search { flex-direction: column; }
    .cta { flex-direction: column; gap: 8px; }
    dl { grid-template-columns: 1fr; gap: 0; } dd { margin-bottom: 8px; }
  }
`;

// Text for a <script type="application/ld+json"> block. Escaping "<" keeps
// store text from closing the element early.
const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

function layout({ title, description, canonical, hero, body, image = OG_DEFAULT_PATH, wide = false, noindex = false, structured = null }) {
  const wrap = wide ? 'wrap wide' : 'wrap';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#1f7a4d">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="icon" href="${FAVICON_PATH}" type="image/svg+xml">
<link rel="manifest" href="${MANIFEST_PATH}">
${canonical ? `<link rel="canonical" href="${SITE}${canonical}">` : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Extension Guardian">
<meta property="og:title" content="${title.replace(/ · Extension Guardian$/, '')}">
<meta property="og:description" content="${description}">
${canonical ? `<meta property="og:url" content="${SITE}${canonical}">` : ''}
<meta property="og:image" content="${SITE}${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${structured ? jsonLd(structured) : ''}
<style>${STYLE}</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="hero"><div class="${wrap}">
  <nav class="nav">
    <a class="brand" href="/">${SHIELD}Extension Guardian</a>
    <a class="install" href="${STORE_LINK}" rel="noopener">Add to Chrome</a>
  </nav>
  ${hero}
</div></header>
<main class="${wrap}" id="main">
${body}
</main>
<footer class="${wrap}">
  <a href="${STORE_LINK}">Extension Guardian</a> · <a href="/popular">Popular extensions</a> · <a href="${REPORT_PATH}">Popular extensions report</a> · <a href="${INCIDENTS_PATH}">Incidents</a> · <a href="${HOW_PATH}">How it works</a> · <a href="${SELL_PATH}">For developers</a> · <a href="${GITHUB_LINK}">Source</a> · <a href="https://github.com/sponsors/laboskiriste">Sponsor</a> · <a href="/privacy">Privacy</a><br>
  Based only on the public Chrome Web Store listing. Not a malware scan.<br>
  A Tinyward project. Also from Tinyward: <a href="${UNSEEN_LINK}">Unseen</a>, which blocks email tracking pixels in Gmail.
</footer>
</body>
</html>`;
}

const form = (query, { autofocus = false } = {}) => `
<form class="search" method="get" action="/">
  <input name="q" value="${escapeHtml(query)}" placeholder="Paste a Chrome Web Store link or extension ID" aria-label="Chrome Web Store link or extension ID" required${autofocus ? ' autofocus' : ''}>
  <button type="submit">Check</button>
</form>`;

// "AdBlock — block ads across the web" reads better as "AdBlock" in a grid.
const shortName = (name) => String(name).split(/\s[-–—:|]\s|:\s/)[0].trim() || name;
const hue = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

const popularList = (items) => `<ul class="popular">${items
  .map((e) => `<li><a href="${extensionPath(e.id, e.name)}" title="${escapeHtml(e.name)}"><span class="avatar" style="--h:${hue(e.id)}" aria-hidden="true">${escapeHtml(shortName(e.name)[0]?.toUpperCase() ?? '?')}</span><span class="name">${escapeHtml(shortName(e.name))}</span></a></li>`).join('')}</ul>`;

// Example alerts in the home hero. Made-up extensions, so no real one is accused.
const DEMO = `
<div class="demo" role="img" aria-label="Example alerts from the Extension Guardian extension">
  <div class="demo-card bad"><span class="demo-dot">!</span><div><strong>Easy Tab Saver has a new owner</strong><span>The developer changed last night. The next update comes from someone else.</span></div></div>
  <div class="demo-card mixed"><span class="demo-dot">!</span><div><strong>Quick PDF Tools wants more access</strong><span>The update now asks to read and change data on every website.</span></div></div>
  <div class="demo-card good"><span class="demo-dot">✓</span><div><strong>Your other 12 extensions look fine</strong><span>Checked a minute ago.</span></div></div>
</div>`;

const ICON_PATHS = {
  owner: 'M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0ZM4 21a8 8 0 0 1 16 0',
  key: 'M15 7a4 4 0 1 1-3.9 4.9L4 19v-3h3v-3h3l1.1-1.1A4 4 0 0 1 15 7Z',
  gone: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
};
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="${ICON_PATHS[name]}"/></svg>`;

const FEATURES = `
<section class="features">
  <h2 class="section-head">What the extension watches for</h2>
  <p class="section-sub">Extensions get sold, and Chrome installs the new owner's update without asking. Extension Guardian notices.</p>
  <div class="feature-grid">
    <div class="feature">${icon('owner')}<h3>A new owner</h3><p>Warns you when the developer on the store listing changes, the most common sign of a sale.</p></div>
    <div class="feature">${icon('key')}<h3>New permissions</h3><p>Tells you when an update asks for more, like reading every website you visit.</p></div>
    <div class="feature">${icon('gone')}<h3>Pulled from the store</h3><p>Google removes malware. If one you have disappears, you hear about it the same day.</p></div>
  </div>
  <p class="feature-cta"><a class="button big" href="${STORE_LINK}" rel="noopener">Add to Chrome, it's free</a><span class="muted">Open source · No account · Your list stays on your device</span></p>
</section>
<section class="card sibling">
  <h2>Also from Tinyward: Unseen</h2>
  <p class="text">Newsletters hide a tiny image that tells the sender when you open their email. Unseen blocks it in Gmail, with no access to any other site. <a href="${UNSEEN_STORE}">Add to Chrome</a> · <a href="${UNSEEN_LINK}">Learn more →</a></p>
</section>`;

const reportTeaser = () => `
<a class="teaser" href="${REPORT_PATH}">
  <strong>${pct(REPORT.broad, REPORT.analyzed)}</strong>
  <span><b>of the ${REPORT.listed} most popular Chrome extensions can read and change everything on every website.</b>
  <span class="muted">We checked who makes them and which ones nobody updates anymore. Read the report →</span></span>
</a>`;

const INVALID = '<p class="error">That doesn\'t look like a Chrome Web Store link. Copy the address of the extension\'s store page and paste it here.</p>';

// The search snippet for an extension's page, built from what its listing
// says, so each page reads differently in results.
function checkDescription(id, info, name) {
  if (info?.status === 'not_found') {
    const why = incidentFor(id) ? 'It was named in a malware report and is' : 'It is';
    return `${why} no longer in the Chrome Web Store. What that means and what to do if ${name ?? 'it'} is installed.`;
  }
  const facts = [
    (info?.developerName ?? info?.offeredBy) && `by ${escapeHtml(info.developerName ?? info.offeredBy)}`,
    info?.users && `${escapeHtml(info.users)} users`,
    info?.updated && `last updated ${escapeHtml(info.updated)}`,
  ].filter(Boolean);
  const lead = facts.length ? `${name}: ${facts.join(', ')}. ` : '';
  return `${lead}Who makes ${name ?? 'this extension'} and what it is able to do, from its Chrome Web Store listing and permissions.`;
}

const homeData = () => ({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Extension Guardian',
  description: 'Warns you when a Chrome extension you use changes owner, gains new permissions or is removed from the Chrome Web Store.',
  applicationCategory: 'SecurityApplication',
  operatingSystem: 'Chrome',
  url: `${SITE}/`,
  downloadUrl: STORE_LINK,
  license: 'https://opensource.org/licenses/MIT',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
});

export function renderCheckPage({ query = '', id = null, info = null, access = null, popular = [] } = {}) {
  const shownName = info?.title ?? (id && knownName(id));
  const name = shownName ? escapeHtml(shownName) : null;
  const invalid = query && !id;
  const hero = name || id
    ? `<h1>Is ${name ?? 'this extension'} safe?</h1>
<p class="lead">Who makes it, and what it is able to do, from its Chrome Web Store listing and permissions.</p>`
    : `<div class="hero-grid"><div>
<p class="eyebrow">Free checker · No sign-up</p>
<h1>Is this Chrome extension safe?</h1>
<p class="lead">See who makes an extension and what it is able to do, before you install it.</p>
${form(query, { autofocus: !query })}
${invalid ? INVALID : '<p class="hint">Works with any link from chromewebstore.google.com.</p>'}
</div>${DEMO}</div>`;
  const body = id && info
    ? `${resultHtml(id, info, access)}
<h2 class="section-title">Check another extension</h2>
<div class="card">${form('')}</div>`
    : popular.length
      ? `${reportTeaser()}
<section class="card"><h2>Popular checks</h2>${popularList(popular.slice(0, 20))}<p class="more"><a href="/popular">All ${popular.length} popular extensions →</a></p></section>
${FEATURES}`
      : '';
  const home = !id && !invalid;
  let canonical = '/';
  if (id) canonical = info?.status === 'error' ? null : (shownName ? canonicalPath(id, info?.title) : `/extension/${id}`);
  return layout({
    title: name ? `Is ${name} safe? · Extension Guardian` : 'Is this Chrome extension safe? · Extension Guardian',
    description: id
      ? checkDescription(id, info, name)
      : 'Paste a Chrome Web Store link to see who makes an extension and what it is able to do. Free, no sign-up.',
    canonical: invalid ? null : canonical,
    hero,
    body,
    wide: home,
    // A failed lookup or a rejected query isn't a page worth indexing.
    noindex: info?.status === 'error' || invalid,
    structured: home ? homeData() : null,
  });
}

export function renderNotFoundPage() {
  return layout({
    title: 'Page not found · Extension Guardian',
    description: 'This page does not exist.',
    noindex: true,
    hero: `<h1>Page not found</h1>
<p class="lead">The link may be old or mistyped. You can still check any Chrome extension here.</p>
${form('')}`,
    body: `<div class="card"><p class="text"><a href="/">Go to the home page →</a> · <a href="/popular">Popular extensions →</a> · <a href="${REPORT_PATH}">Popular extensions report →</a> · <a href="${INCIDENTS_PATH}">Malware incidents →</a></p></div>`,
  });
}

export function renderPopularPage(popular) {
  return layout({
    title: 'Are popular Chrome extensions safe? · Extension Guardian',
    description: 'Who makes the most-used Chrome extensions, how many people use them, and whether they are maintained.',
    canonical: '/popular',
    hero: `<h1>Popular Chrome extensions</h1>
<p class="lead">The ${popular.length} most-used extensions in the Chrome Web Store. Pick one to see who makes it and whether it's maintained.</p>
${form('')}`,
    body: `<div class="card">${popularList(popular)}</div>`,
  });
}

const incidentList = (extensions) => `<ul class="ext-list">${extensions.map((e) => {
  const href = e.store === 'edge'
    ? `https://microsoftedge.microsoft.com/addons/detail/${e.id}`
    : extensionPath(e.id, e.name);
  const where = e.store === 'edge' ? 'Edge add-on' : 'Chrome';
  return `<li><a href="${href}"${e.store === 'edge' ? ' rel="noopener"' : ''}>${escapeHtml(e.name)}</a>
    <span class="muted">${where} · ${e.id}</span></li>`;
}).join('')}</ul>`;

const WHY_BOUGHT = `
<section class="card">
  <h2>Why the bought ones matter</h2>
  <p class="text">An extension that changes hands keeps its name, icon, reviews and users. Chrome installs the new owner's
  update quietly, and nothing tells you that someone else is now behind it. People who had trusted these
  extensions for months got the malware without doing anything.</p>
</section>`;

const WHY_UPDATED = `
<section class="card">
  <h2>Why trusted extensions turn</h2>
  <p class="text">These extensions did what they promised for a long time and collected users, reviews and store badges.
  Then an update added the malicious code. Chrome and Edge install updates quietly, so people who had trusted them
  got it without doing anything.</p>
</section>`;

const LIST_NOTE = '<p class="muted note">Each Chrome link opens the extension\'s checker page, which shows whether it is still in the store.</p>';

export function renderIncidentPage(incident) {
  const acquired = incident.extensions.filter((e) => e.acquired);
  const built = incident.extensions.filter((e) => !e.acquired);
  const lists = acquired.length
    ? `<section class="card">
  <h2>Bought from their original developers (${acquired.length})</h2>
  ${incidentList(acquired)}
</section>
<section class="card">
  <h2>Built by the attackers (${built.length})</h2>
  ${incidentList(built)}
  ${LIST_NOTE}
</section>`
    : `<section class="card">
  <h2>Extensions in the report (${built.length})</h2>
  ${incidentList(built)}
  ${LIST_NOTE}
</section>`;
  const sources = incident.sources
    .map((s) => `<li><a href="${escapeHtml(s.url)}" rel="noopener">${escapeHtml(s.name)}</a></li>`).join('');
  return layout({
    title: `${escapeHtml(incident.title)} · Extension Guardian`,
    description: escapeHtml(incident.summary),
    canonical: incidentPath(incident),
    hero: `<h1>${escapeHtml(incident.title)}</h1>
<p class="lead">Reported ${escapeHtml(incident.reported)}. ${escapeHtml(incident.summary)}</p>`,
    body: `${acquired.length ? WHY_BOUGHT : WHY_UPDATED}
<section class="card">
  <h2>What to do if you have one</h2>
  <ol class="steps">
    <li>Open <strong>chrome://extensions</strong> (or <strong>edge://extensions</strong>) and remove any extension from the lists below.</li>
    ${incident.wallets ? `<li>If you used a crypto wallet in that browser, move your funds to a new wallet created on a clean device.
    Don't reuse the old recovery phrase.</li>` : ''}
    <li>Change passwords you typed or saved in that browser, starting with email and banking, and turn on two-factor sign-in.</li>
    <li>Remove extensions you no longer use. Fewer extensions means fewer chances for this to happen again.</li>
  </ol>
</section>
${lists}
<section class="card">
  <h2>Sources</h2>
  <ul>${sources}</ul>
</section>
${CTA}`,
  });
}

export function renderIncidentsPage(incidents) {
  const items = incidents.map((i) => `
  <section class="card">
    <h2><a href="${incidentPath(i)}">${escapeHtml(i.title)}</a></h2>
    <p class="text"><span class="muted">Reported ${escapeHtml(i.reported)} · ${i.extensions.length} extensions.</span> ${escapeHtml(i.summary)}</p>
  </section>`).join('');
  return layout({
    title: 'Chrome extensions that turned malicious · Extension Guardian',
    description: 'Published reports of Chrome and Edge extensions that were sold or updated into malware, with every extension named and what to do if you have one.',
    canonical: INCIDENTS_PATH,
    hero: `<h1>Extensions that turned malicious</h1>
<p class="lead">Reports from security researchers about extensions that were sold or quietly updated into malware. Each page lists the extensions and what to do if you have one.</p>`,
    body: `${items}${CTA}`,
  });
}

// Questions people ask before trusting a checker, answered in plain words.
// Keep in step with the privacy policy and the extension's README.
const FAQ = [
  ['What does the web checker look at?',
    'The extension\'s public Chrome Web Store listing: who the developer is, whether they registered as a business, how many people use it, when it was last updated and how to contact the developer. These are shown as context, not judged. It also reads the permissions listed in the extension\'s manifest, so you can see what it is able to do, and that is what the recommendation is based on.'],
  ['Is this a malware scan?',
    'No. The checker never runs the extension and doesn\'t read its code. It reads the permissions in its manifest and shows the public store listing. Permissions show what an extension is able to do, not what it does, and an extension can turn harmful without any visible change, so "no warning signs" is never a guarantee of safety.'],
  ['What does the extension add?',
    'Extension Guardian watches the extensions you have installed and warns you when one changes owner, asks for new permissions, disappears from the store or was installed by another program. It can also keep chosen extensions off sites such as your bank.'],
  ['Why do sold extensions matter?',
    'An extension keeps its name, reviews and users when it changes hands, and Chrome installs the new owner\'s updates without asking. Several malware campaigns have started this way.'],
  ['What data does it send?',
    'In Chrome, the extension sends only the IDs of your installed extensions to our server, which reads their public store pages. Your list and every result stay on your device. The Firefox version asks Firefox Add-ons directly and never contacts our server. We use no analytics and don\'t log IP addresses.'],
  ['Why is a server needed at all?',
    'Chrome doesn\'t let extensions read Chrome Web Store pages, so a small server reads the public page instead. It keeps each result for up to 6 hours so it doesn\'t ask the store again for every request.'],
  ['Does it cost anything?',
    'No. It is free and open source under the MIT license, with no account and no ads.'],
];

export function renderHowPage() {
  const items = FAQ.map(([q, a]) => `
  <section class="card faq">
    <h2>${escapeHtml(q)}</h2>
    <p>${escapeHtml(a)}</p>
  </section>`).join('');
  return layout({
    title: 'How Extension Guardian works · Extension Guardian',
    description: 'What the Extension Guardian checker and extension look at, what data they send, and why sold extensions matter.',
    canonical: HOW_PATH,
    hero: `<h1>How it works</h1>
<p class="lead">What the checker and the extension look at, and what they send. The <a class="hero-link" href="/privacy">privacy policy</a> has the full details.</p>`,
    body: `${items}${CTA}`,
  });
}

// For extension developers, who get offers to buy or "monetize" their
// extensions: what the offers usually are and what to check before saying yes.
const SELL_SECTIONS = [
  ['What these offers look like', [
    'A short, friendly email or a message through the store\'s contact link, often from a free email address or a company with no history.',
    'An offer to buy the extension outright, usually priced per user, and paid in crypto, PayPal or a wire to an unrelated company.',
    'Or an offer to "monetize" it: you keep the extension and add their SDK or script, and they pay you a monthly amount per active user.',
    'A request to transfer the item to their developer account, or to add them to your account, so they can publish updates.',
  ]],
  ['Why they want it', [
    'Your users trust you, and Chrome installs updates silently. A buyer gets every permission you were granted, and the next update reaches all your users without asking them.',
    'Extensions that can read every page are worth the most. Buyers use them for affiliate link injection, ad injection, selling browsing data, or stealing passwords and crypto wallets.',
    'In 2026, one campaign bought five established extensions from their developers and turned them into wallet and password stealers. See the incidents page for the details.',
  ]],
  ['Red flags', [
    'They don\'t say what they will do with the extension, or the plan is vague ("grow it", "integrate our technology").',
    'The SDK is closed source, loads code from their server at run time, or needs permissions your extension doesn\'t have yet.',
    'They pay more per user than any honest use of your users could earn.',
    'They want the deal kept quiet, or want your name to stay on the listing after the sale.',
  ]],
  ['If you do want to sell', [
    'Selling is legitimate, and many good extensions change hands. Ask for the buyer\'s real name, company, other products and a written plan for the extension.',
    'Tell your users before the transfer: in the description, in a release note, or in the extension itself. People can then decide whether to stay.',
    'Check that the new owner will keep the privacy policy and the store\'s data disclosures accurate after the change.',
    'Never add code you haven\'t read. If you open-sourced the extension, the buyer can\'t hide changes from people who check.',
  ]],
];

export function renderSellPage() {
  const sections = SELL_SECTIONS.map(([title, items]) => `
  <section class="card">
    <h2>${escapeHtml(title)}</h2>
    <ul class="steps">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
  </section>`).join('');
  return layout({
    title: 'Someone offered to buy my extension. What should I do? · Extension Guardian',
    description: 'What offers to buy or monetize a browser extension usually are, why buyers want them, the red flags, and how to sell responsibly if you choose to.',
    canonical: SELL_PATH,
    hero: `<h1>Someone offered to buy my extension</h1>
<p class="lead">If you publish a browser extension with a few thousand users, offers will come. Here's what they usually are, and what to check before you answer.</p>`,
    body: `${sections}
  <section class="card">
    <h2>Real cases</h2>
    <p class="text">The <a href="${INCIDENTS_PATH}">incidents page</a> lists published reports of extensions that turned malicious, including ones that were bought from their developers. The <a href="${REPORT_PATH}">popular extensions report</a> shows how many widely used extensions can read every page, which is what buyers look for.</p>
    <p class="note">Received an offer and want to share it? <a href="${GITHUB_LINK}/issues">Open an issue on GitHub</a> (remove anything private). Real examples help other developers recognise these offers.</p>
  </section>${CTA}`,
  });
}

// What Chrome's install warnings mean, for people who just clicked "Add".
const PERMISSIONS_SECTIONS = [
  ['The warning, in plain words', [
    '"Read and change all your data on all websites" means the extension can run on every page you open. It can see what is on the page, including what you type, and it can change the page.',
    'That is not the same as it doing so. A tool that darkens every website or blocks ads has to be on every website to work. The warning says what an extension is able to do, not what it does.',
    'It is also not limited to the page you are looking at. The access lasts as long as the extension is installed, and it covers pages you open later, such as your bank or your email.',
  ]],
  ['Why it matters more than it sounds', [
    'Chrome updates extensions on its own, without asking. If the extension already has access to every site, an update can start using it the same day, and you will not be asked again.',
    'This is what buyers look for when they offer to buy an extension. The access comes with it, and so do the users. See the incidents page for cases where this happened.',
    'Extensions that can read every site are common. In the popular extensions report, 94 of 150 could, so a long list of such extensions is normal and not a sign that yours is bad.',
  ]],
  ['Other warnings worth reading', [
    '"Read your browsing history": it can see which sites you have visited. Chrome shows this for the history and tabs permissions.',
    '"Manage your apps, extensions, and themes": it can turn your other extensions off, including security tools.',
    '"Communicate with cooperating native applications": it can exchange data with programs installed on your computer, outside the browser.',
    'Some permissions that matter do not add a warning of their own. Combined with access to every site, cookies, webRequest and scripting let an extension see your sign-ins, watch your network requests and run its own code on pages. The checker lists these as well.',
  ]],
  ['What you can do', [
    'Before installing, ask whether it needs to be on every site. A tool for one site should ask for that site only.',
    'Prefer extensions that open their code, and whose developer you can identify. Our checker shows who publishes an extension and whether they are registered as a business.',
    'Remove extensions you no longer use. Each one that stays installed is access you are still giving.',
    'In Chrome you can limit a single extension to "On click" or to specific sites. Open the extensions menu, choose Manage extensions, then Details, and look at "Site access".',
  ]],
];

export function renderPermissionsPage() {
  const sections = PERMISSIONS_SECTIONS.map(([title, items]) => `
  <section class="card">
    <h2>${escapeHtml(title)}</h2>
    <ul class="steps">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
  </section>`).join('');
  return layout({
    title: 'What “Read and change all your data on all websites” means · Extension Guardian',
    description: 'What Chrome\'s extension permission warnings mean, why access to every website matters, and how to check what an extension can do before you install it.',
    canonical: PERMISSIONS_PATH,
    hero: `<h1>"Read and change all your data on all websites"</h1>
<p class="lead">Chrome shows this when you add many extensions, and most people click Add. Here is what it means, and when to worry.</p>`,
    body: `${sections}
  <section class="card">
    <h2>Check any extension</h2>
    <p class="text">Paste a Chrome Web Store link into the <a href="/">checker</a>. It shows who publishes the extension and what it is able to do, from the permissions in its package, as full, limited or basic access, with the reasons. It does not say whether an extension is trustworthy, only what it could do.</p>
    <p class="note">The <a href="${REPORT_PATH}">popular extensions report</a> shows how many widely used extensions can read every page.</p>
  </section>${CTA}`,
  });
}

// A shield on the brand green, for the browser tab and home screen.
export const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#1f7a4d"/><path fill="#fff" d="M12 3.5 5.5 6v5c0 4.2 2.8 7.8 6.5 9.1 3.7-1.3 6.5-4.9 6.5-9.1V6L12 3.5Z"/><path fill="none" stroke="#1f7a4d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="m8.8 11.9 2.2 2.2 4.2-4.4"/></svg>`;

export const MANIFEST = JSON.stringify({
  name: 'Extension Guardian checker',
  short_name: 'Ext. Guardian',
  description: 'Check whether a Chrome extension is safe before you install it.',
  start_url: '/',
  display: 'browser',
  background_color: '#f4f7f5',
  theme_color: '#1f7a4d',
  icons: [{ src: FAVICON_PATH, sizes: 'any', type: 'image/svg+xml' }],
});

export const REPORT_PATH = '/report/popular-chrome-extensions-2026';

const PERMISSION_LABELS = {
  scripting: 'Run its own code on pages',
  tabs: 'See the address and title of every tab',
  webRequest: 'Watch your network requests',
  cookies: 'Read and change cookies, including sign-ins',
  webNavigation: 'See every page you visit, as you visit it',
  identity: 'Sign in with your Google account',
  nativeMessaging: 'Talk to programs installed on your computer',
  history: 'Read your browsing history',
  management: 'See and turn off your other extensions',
  clipboardRead: 'Read your clipboard',
  debugger: 'Take full control of pages through the debugger',
};

const millions = (n) => `${Math.round(n / 1e6).toLocaleString('en-US')} million`;
const pct = (n, of) => `${Math.round((100 * n) / of)}%`;

const PAIR_MEANING = {
  'allSites+webRequest': 'Can see the address of the requests every page makes.',
  'allSites+cookies': 'Can read and change the cookies of every site, including the ones that keep you signed in.',
  'cookies+webRequest': 'Can read cookies and watch network requests.',
  'allSites+cookies+webRequest': 'All three: every page, every request and every cookie.',
  'allSites+nativeMessaging': 'Every page, plus a link to a program on your computer.',
  'allSites+management': 'Every page, plus the ability to turn your other extensions off.',
  'allSites+history': 'Every page, plus your whole browsing history.',
  'cookies+history': 'Cookies and your whole browsing history.',
  'allSites+debugger': 'Every page, plus full control of a tab through the debugger.',
  'allSites+clipboardRead': 'Every page, plus what you copy.',
};
const PAIR_NAME = { allSites: 'All websites' };

export function renderReportPage(r) {
  const date = new Date(`${r.checked}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const stat = (big, text) => `<div class="card stat"><strong>${big}</strong><span>${text}</span></div>`;
  const bars = Object.entries(r.permissions).map(([name, n]) => `
    <li><span>${escapeHtml(PERMISSION_LABELS[name] ?? name)} <code>${escapeHtml(name)}</code></span><b>${n}</b>
      <span class="bar"><i style="width:${pct(n, r.analyzed)}"></i></span></li>`).join('');
  const stale = r.stale.map((e) => `
    <tr><td><a href="${extensionPath(e.id, e.name)}">${escapeHtml(e.name)}</a>${e.developer ? `<br><span class="muted">${escapeHtml(e.developer)}</span>` : ''}</td>
      <td>${escapeHtml(e.users ?? '')}</td><td>${escapeHtml(e.updated ?? '')}</td></tr>`).join('');
  const pairRows = r.pairs ? r.pairs.combinations.map((c) => {
    const key = c.uses.join('+');
    return `
    <tr><td>${c.uses.map((u) => (PAIR_NAME[u] ? escapeHtml(PAIR_NAME[u]) : `<code>${escapeHtml(u)}</code>`)).join(' + ')}</td>
      <td>${c.count}</td><td>${escapeHtml(PAIR_MEANING[key] ?? '')}</td></tr>`;
  }).join('') : '';
  const pairDate = r.pairs ? new Date(`${r.pairs.checked}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '';
  const pairs = r.pairs ? `
<section class="card">
  <h2>Permissions that come together</h2>
  <p class="text">Counting each permission on its own hides what two of them can do together. This table is a newer pass over the same list,
  read on ${pairDate}: ${r.pairs.analyzed} of the ${r.pairs.listed} manifests could be read, so the counts differ from the figures above.
  "All websites" means the extension can read and change every site you open.</p>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>Together</th><th>Extensions</th><th>What the pair can reach</th></tr></thead>
    <tbody>${pairRows}</tbody>
  </table></div>
  <p class="note">These are what an extension is able to do, not what it does. Most of them have an honest reason for the pair, and the same
  pair is what a buyer inherits in a sale.</p>
</section>
<section class="card">
  <h2>What they can ask for later</h2>
  <p class="text">Optional permissions aren't granted when you install, so they don't count above. An extension can ask for them
  later with a prompt, and a new owner may well do so. Of the ${r.pairs.analyzed} manifests read on ${pairDate}, ${r.pairs.optional.declaring} declare some.
  ${r.pairs.optional.askAllSites} can ask for access to every website, and ${r.pairs.optional.askAllSitesNotToday} of those don't have it today, so one prompt would take them to full access.
  ${r.pairs.optional.notFullButRiskyLater} that aren't rated full access today can ask for cookies, webRequest or management.</p>
  <ul class="bars">${r.pairs.optional.permissions.map((o) => `
    <li><span><code>${escapeHtml(o.name)}</code></span><b>${o.count}</b>
      <span class="bar"><i style="width:${pct(o.count, r.pairs.analyzed)}"></i></span></li>`).join('')}</ul>
  <p class="note">Counts are the extensions that declare the permission as optional. It doesn't mean any of them were granted.</p>
</section>` : '';
  return layout({
    title: `We checked the ${r.listed} most popular Chrome extensions · Extension Guardian`,
    description: `${pct(r.broad, r.analyzed)} of the most popular Chrome extensions can read and change everything on every website. What they can access, who makes them, and which ones are no longer maintained.`,
    canonical: REPORT_PATH,
    image: OG_REPORT_PATH,
    hero: `<h1>We checked the ${r.listed} most popular Chrome extensions</h1>
<p class="lead">What they can access, who makes them, and which ones nobody is updating anymore. Data from ${date}.</p>`,
    body: `
<div class="stats">
  ${stat(pct(r.broad, r.analyzed), `can read and change everything on every website you visit (${r.broad} of ${r.analyzed})`)}
  ${stat(millions(r.broadInstalls), 'installs come with that all-sites access')}
  ${stat(r.staleYear, `haven't been updated in over a year, ${r.staleTwoYears} of them in over two`)}
  ${stat(r.broadNonTrader, `with all-sites access are run by developers who haven't registered as a business (${millions(r.broadNonTraderInstalls)} installs)`)}
</div>
<section class="card">
  <h2>Full access is normal. That's the problem.</h2>
  <p class="text">Most of these extensions need broad access to do their job: an ad blocker, a password manager or a grammar
  checker can't work without reading the pages you open. Full access on its own is not a warning sign, but it is not a sign
  of safety either. Popular, maintained extensions with a named developer are exactly what a buyer or an attacker looks for.</p>
  <p class="note">The risk is what happens next. Extensions get sold, and the new owner inherits the users, the reviews and
  every one of those permissions. Chrome installs the next update silently and never says that someone else is now behind it.
  In <a href="${incidentPath(findIncident('superior-2026'))}">one campaign reported this year</a>, attackers bought established extensions and
  turned them into password and crypto-wallet stealers.</p>
</section>
<section class="card">
  <h2>What else they can do</h2>
  <p class="text muted">How many of the ${r.analyzed} extensions ask for each permission.</p>
  <ul class="bars">${bars}</ul>
</section>
${pairs}
<section class="card">
  <h2>Full access, no update in over a year</h2>
  <p class="text">${r.staleBroad} extensions with access to every website, used by ${millions(r.staleBroadInstalls)} people combined,
  haven't shipped an update in more than a year. That doesn't make them unsafe, and some are simply finished. But a popular extension
  that's no longer maintained is exactly what buyers look for.</p>
  <div class="table-wrap"><table class="table">
    <thead><tr><th>Extension</th><th>Users</th><th>Last updated</th></tr></thead>
    <tbody>${stale}</tbody>
  </table></div>
</section>
<section class="card">
  <h2>How we checked</h2>
  <ul class="steps">
    <li>The list is the ${r.listed} extensions with the most users across the Chrome Web Store's categories.</li>
    <li>Developer, user count, last update and trader status come from each public store listing, read on ${date}.</li>
    <li>Permissions come from the manifest of the version currently in the store: required permissions, host permissions and the
    sites its content scripts run on. Optional permissions an extension may ask for later aren't counted.
    ${r.listed - r.analyzed ? `We couldn't read the package of ${r.listed - r.analyzed} extensions, so the figures cover ${r.analyzed}.` : ''}</li>
    <li>User counts are the store's rounded numbers. They count installs, not people, so the totals overlap.</li>
    <li>"Not registered as a business" means the developer declared themselves a non-trader in the store. For people in the EU,
    consumer rights then don't apply to that developer.</li>
  </ul>
  <p class="note">Every extension above links to its own page with the full store details. The raw data is
  <a href="${REPORT_PATH}.json">available as JSON</a>, free to reuse with a link back.</p>
</section>
${CTA}`,
  });
}

// Only the pages with something of their own to say. The ~140 popular
// extension pages stay reachable from /popular but are left out: on a new
// site, a sitemap full of near-identical pages kept Google from crawling any
// of them (Search Console, Nov 2026: 0 of 153 indexed). The stale extensions
// from the report stay, since the report links to them.
export function renderSitemap() {
  // The extensions named in incident reports are removed from the store and
  // have a page of their own ("removed after a malware report"). People who
  // still have one installed search for its name, so these pages go in.
  const reported = INCIDENTS.flatMap((i) => i.extensions.filter((e) => e.store === 'chrome').map((e) => canonicalPath(e.id, e.name)));
  // Pages with a sourced public record (history.js) have something of their own too.
  const extensions = [...REPORT.stale.map((e) => canonicalPath(e.id, e.name)), ...reported, ...historyEntries().map((e) => canonicalPath(e.id, e.name))];
  const urls = [...new Set(['/', '/popular', REPORT_PATH, HOW_PATH, SELL_PATH, PERMISSIONS_PATH, INCIDENTS_PATH, ...INCIDENTS.map(incidentPath), '/privacy', ...extensions])];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`;
}

export const ROBOTS = `User-agent: *
Allow: /
Disallow: /v1/
Sitemap: ${SITE}/sitemap.xml
`;
