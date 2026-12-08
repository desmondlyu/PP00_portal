import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkClose } from './check.mjs';

function fixture({ published, runs = [], closed = false, official = true, dispatchStatus = 200 } = {}) {
  const calls = [];
  const state = {};
  const matching = { hasData: true, date: '2026/12/08', value: 38976.81, statusText: 'TWSE 官方收盤資料' };
  const defaultPublic = { ...matching, date: '2026/12/07', value: 38886.28 };
  const fetcher = async (url, options) => {
    assert.ok(url.startsWith('https://'));
    calls.push({ url, method: options.method, body: options.body });
    if (url.includes('holidaySchedule')) {
      return Response.json({ stat: 'ok', date: '20260101', data: [
        ['2026-01-01', '開國紀念日', ''],
        ...(closed ? [['2026-12-08', '市場無交易，僅辦理結算交割作業', '']] : []),
      ] });
    }
    if (url.includes('MI_INDEX')) {
      return Response.json([{ 日期: official ? '1151208' : '1151207',
        指數: '發行量加權股價指數', 收盤指數: '38,976.81' }]);
    }
    if (url.includes('github.io')) return Response.json(published === 'matching' ? matching : published ?? defaultPublic);
    if (url.includes('/runs?')) return Response.json({ total_count: runs.length, workflow_runs: runs });
    if (url.endsWith('/dispatches')) {
      if (dispatchStatus === 'timeout') throw new Error('timeout');
      return Response.json({ workflow_run_id: 123 }, { status: dispatchStatus });
    }
    assert.equal(url, 'https://alerts.example.test/');
    return new Response(null, { status: 204 });
  };
  async function check(time = '06:05', deadline = false) {
    const date = new Date(`2026-12-08T${time}:00Z`);
    return checkClose({
      date: '2026-12-08', scheduledTime: +date, startedAt: date, deadline,
      state, save: async () => {}, fetcher, log: () => {}, now: () => date,
      env: { GITHUB_ACTIONS_TOKEN: 'fake-token', ALERT_WEBHOOK_URL: 'https://alerts.example.test/' },
    });
  }
  return { check, calls, state, posts: () => calls.filter((call) => call.method === 'POST') };
}

const run = { id: 123, created_at: '2026-12-08T05:45:00Z', status: 'queued', event: 'schedule' };

test('normal update does not dispatch', async () => {
  const f = fixture({ published: 'matching' });
  assert.equal((await f.check()).result, 'verified');
  assert.equal(f.posts().length, 0);
});

test('stale Pages with no active run triggers main once across checks', async () => {
  const f = fixture();
  await f.check();
  await f.check('06:25');
  assert.equal(f.posts().length, 1);
  assert.deepEqual(JSON.parse(f.posts()[0].body), { ref: 'main', inputs: { trade_date: '2026-12-08' } });
  assert.equal(f.state.dispatch.runId, 123);
});

test('a queued or running workflow prevents duplicate dispatch', async () => {
  for (const status of ['queued', 'in_progress']) {
    const f = fixture({ runs: [{ ...run, status }] });
    assert.equal((await f.check()).githubRun.status, status);
    assert.equal(f.posts().length, 0);
  }
});

test('a holiday does not dispatch or alert', async () => {
  const f = fixture({ closed: true });
  assert.equal((await f.check('07:00', true)).result, 'market_closed');
  assert.equal(f.calls.length, 1);
});

test('missing official close waits without using a previous day or intraday value', async () => {
  const f = fixture({ official: false });
  assert.equal((await f.check()).result, 'waiting_for_official_close');
  assert.equal(f.posts().length, 0);
});

test('same date and value with intraday status is not verified', async () => {
  const f = fixture({ published: { hasData: true, date: '2026/12/08', value: 38976.81, statusText: '盤中' } });
  assert.equal((await f.check()).result, 'waiting_for_public_close');
  assert.equal(f.posts().length, 1);
});

test('successful deployment with stale Pages still alerts at 15:00', async () => {
  const f = fixture({ runs: [{ ...run, status: 'completed', conclusion: 'success' }] });
  const report = await f.check('07:00', true);
  assert.equal(report.result, 'close_not_verified_by_deadline');
  assert.equal(report.githubRun.conclusion, 'success');
  assert.equal(report.publicDate, '2026/12/07');
  assert.equal(report.publicValue, 38886.28);
  assert.equal(f.posts()[0].url, 'https://alerts.example.test/');
  await f.check('07:00', true);
  assert.equal(f.posts().length, 1);
});

test('timed-out dispatch is reconciled without risking a second accepted run', async () => {
  const runs = [];
  const f = fixture({ runs, dispatchStatus: 'timeout' });
  await f.check();
  await f.check('06:25');
  assert.equal(f.posts().length, 1);
  assert.equal(f.state.dispatch.status, 'uncertain');
  runs.push({ ...run, event: 'workflow_dispatch', display_title: 'TAIEX close 2026-12-08' });
  await f.check('06:25');
  assert.equal(f.state.dispatch.status, 'accepted');
  assert.equal(f.posts().length, 1);
});

test('an explicit API rejection allows a second dispatch at 14:25', async () => {
  const f = fixture({ dispatchStatus: 429 });
  await f.check();
  await f.check('06:25');
  assert.equal(f.posts().length, 2);
  assert.equal(f.state.dispatch, undefined);
});
