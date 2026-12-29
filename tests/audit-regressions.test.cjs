const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('escHtml escapes quotes for attribute contexts', () => {
  const context = vm.createContext({ window: {} });
  vm.runInContext(read('assets/js/utils/dom.js'), context);
  const out = context.escHtml(`x" onmouseover="alert(1) ' <b> &`);
  assert.doesNotMatch(out, /["'<>]/);
  assert.match(out, /&quot;/);
  assert.match(out, /&#39;/);
  assert.equal(context.escHtml(null), '');
});

test('comms-shared date formatters never render "Invalid Date"', async () => {
  const source = read('assets/js/modules/comms-shared.js').replace(/export /g, '');
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(context.formatDateTime('not-a-date'), '—');
  assert.equal(context.formatShortDate('2026-13-40'), '—');
  assert.equal(context.formatTime(undefined), '—');
  assert.match(context.formatDateTime('2026-01-15T10:30:00'), /2026/);
});

test('calendar class clicks route to the shared subject modal', () => {
  const calendar = read('assets/js/modules/calendar.js');
  assert.match(calendar, /if \(type === 'class'\)\s*openSubjectModal\(id\);/);
  assert.doesNotMatch(calendar, /calSubjectModal/);
});

test('news page loads the standard app script set', () => {
  const news = read('pages/app/news.html');
  for (const file of ['dates.js', 'ui.js', 'custom-select.js', 'notification-engine.js', 'task-stats.js', 'pwa.js', 'bootstrap.bundle.min.js']) {
    assert.match(news, new RegExp(file.replace(/\./g, '\\.')), file);
  }
  assert.ok(news.indexOf('dates.js') < news.indexOf('storage.js'));
});

test('migration 0038 fixes reset and revokes anon execute', () => {
  const migration = read('supabase/migrations/0038_reset_fix_and_grant_hardening.sql');
  assert.match(migration, /create or replace function public\.reset_my_planner_data\(\)[\s\S]*?security definer/);
  assert.match(migration, /revoke all on function public\.reset_my_planner_data\(\) from public, anon/);
  assert.match(migration, /assert_owned_fk\(text, uuid, uuid, text\)/);
  assert.match(migration, /alter default privileges[\s\S]*?revoke select, insert, update, delete on tables from authenticated/);
});

test('undefined CSS variables are defined as aliases', () => {
  const variables = read('assets/css/base/variables.css');
  for (const name of ['--surface-alt', '--surface-3', '--font-sans', '--text-muted', '--layer-toast']) {
    assert.match(variables, new RegExp(name + ':'), name);
  }
  const accents = read('assets/css/themes/accents.css');
  const amber = accents.match(/\[data-accent="amber"\] \{([^}]*)\}/)[1];
  const blue = accents.match(/\[data-accent="blue"\] \{([^}]*)\}/)[1];
  assert.notEqual(amber, blue);
});
