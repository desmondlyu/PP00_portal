const marketClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Taipei', dateStyle: 'short', timeStyle: 'short',
});

const calendarUrl = 'https://www.twse.com.tw/rwd/zh/holidaySchedule/holidaySchedule';
const officialUrl = 'https://openapi.twse.com.tw/v1/exchangeReport/MI_INDEX';
const publicUrl = 'https://desmondlyu.github.io/PP00_portal/tool/PP00_Gather/static/data/taiex.json';
const workflow = 'https://api.github.com/repos/desmondlyu/PP00_portal/actions/workflows/pages.yml';
const closeStatuses = ['TWSE 官方收盤資料', '最近交易日收盤資料 (TWSE 官方盤後)'];
const activeStatuses = ['requested', 'waiting', 'pending', 'queued', 'in_progress'];

export function taiwanClock(instant) {
  const [date, time] = marketClock.format(instant).split(' ');
  return { date, time };
}

function rocDate(date) {
  return String(Number(date.slice(0, 4)) - 1911) + date.slice(5).replace('-', '');
}

async function json(request, url, options) {
  const response = await request(url, options);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function marketClosed(request, date) {
  const weekday = new Date(date).getUTCDay();
  if (weekday === 0 || weekday === 6) return true;
  const year = date.slice(0, 4);
  const calendar = await json(request, `${calendarUrl}?response=json&queryYear=${Number(year) - 1911}`);
  if (calendar.stat !== 'ok' || calendar.date !== `${year}0101` ||
      !Array.isArray(calendar.data) || !calendar.data.length) {
    throw new Error('TWSE trading calendar is unavailable for the requested year');
  }
  return calendar.data.some(([day, label]) =>
    day === date && !/開始交易|最後交易/.test(label));
}

async function officialClose(request, date) {
  const data = await json(request, officialUrl);
  if (!Array.isArray(data)) throw new Error('Invalid TWSE closing report');
  const record = data.find((item) => item['指數'] === '發行量加權股價指數' &&
    [rocDate(date), date.replaceAll('-', '')].includes(String(item['日期'])));
  const value = Number(String(record?.['收盤指數'] ?? '').replaceAll(',', ''));
  return Number.isFinite(value) && value > 0 ? value : null;
}

async function githubRuns(request, headers, date) {
  const after = new Date(`${date}T00:00:00+08:00`).toISOString();
  const url = `${workflow}/runs?branch=main&created=%3E%3D${encodeURIComponent(after)}&per_page=100`;
  const data = await json(request, url, { headers });
  if (!Array.isArray(data.workflow_runs) || data.total_count > data.workflow_runs.length) {
    throw new Error('Incomplete GitHub run list');
  }
  return data.workflow_runs.filter((run) => taiwanClock(new Date(run.created_at)).date === date);
}

export async function checkClose({
  date, scheduledTime, startedAt, deadline, state, save, env,
  fetcher = fetch, log = console.log, now = () => new Date(),
}) {
  const request = (url, options) => fetcher(url, { signal: AbortSignal.timeout(8000), ...options });
  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${env.GITHUB_ACTIONS_TOKEN}`,
    'X-GitHub-Api-Version': '2026-03-10',
    'User-Agent': 'pp00-portal-close-check',
  };
  const report = {
    tradeDate: date,
    scheduledAt: new Date(scheduledTime).toISOString(),
    startedAt: startedAt.toISOString(),
    officialValue: null,
    publicDate: null,
    publicValue: null,
    publicStatus: null,
    publicUpdatedAt: null,
    publicVerifiedAt: state.publicVerifiedAt ?? null,
    githubRun: null,
    errors: [],
  };

  async function observe(label, operation) {
    try {
      return await operation();
    } catch (error) {
      report.errors.push(`${label}: ${error.message}`);
      return null;
    }
  }

  function finish(result) {
    report.result = result;
    log(JSON.stringify(report));
    return report;
  }

  const closed = await observe('calendar', () => marketClosed(request, date));
  if (closed) return finish('market_closed');

  const [value, published] = await Promise.all([
    observe('TWSE', () => officialClose(request, date)),
    observe('Pages', () => json(request, `${publicUrl}?close_check=${startedAt.getTime()}`, { cache: 'no-store' })),
  ]);
  report.officialValue = value;
  report.publicDate = published?.date ?? null;
  report.publicValue = published?.value ?? null;
  report.publicStatus = published?.statusText ?? null;
  report.publicUpdatedAt = published?.updatedAt ?? null;

  if (value !== null && published?.hasData === true && published.date === date.replaceAll('-', '/') &&
      published.value === value && closeStatuses.includes(published.statusText)) {
    state.publicVerifiedAt ??= now().toISOString();
    await save();
    report.publicVerifiedAt = state.publicVerifiedAt;
    return finish('verified');
  }

  const runs = await observe('GitHub runs', () => githubRuns(request, headers, date));
  const taggedRun = runs?.find((run) => run.display_title === `TAIEX close ${date}`);
  const activeRun = runs?.find((run) => activeStatuses.includes(run.status) &&
    ['schedule', 'workflow_dispatch', 'push'].includes(run.event));
  const relevantRun = taggedRun ?? activeRun ?? runs?.[0];
  if (relevantRun) {
    const { id, status, conclusion, html_url, run_started_at } = relevantRun;
    report.githubRun = { id, status, conclusion, url: html_url, startedAt: run_started_at };
  }

  if (taggedRun && state.dispatch?.status !== 'accepted') {
    state.dispatch = { status: 'accepted', runId: taggedRun.id };
    await save();
  }

  const clock = taiwanClock(now());
  const cutoff = deadline || (clock.date === date && clock.time >= '15:00');
  if (!cutoff && value !== null && published && !(published.date > date.replaceAll('-', '/')) &&
      runs && !activeRun && !taggedRun &&
      !state.dispatch && clock.date === date && clock.time >= '14:05') {
    state.dispatch = { status: 'uncertain', attemptedAt: now().toISOString() };
    await save();
    const response = await observe('GitHub dispatch', () => request(`${workflow}/dispatches`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref: 'main', inputs: { trade_date: date } }),
    }));
    if (response?.ok) {
      state.dispatch.status = 'accepted';
      if (response.status === 200) {
        const result = await observe('GitHub dispatch response', () => response.json());
        state.dispatch.runId = result?.workflow_run_id;
      }
      await save();
    } else if (response && [400, 401, 403, 404, 422, 429].includes(response.status)) {
      // GitHub explicitly rejected the request, so the next check may try again.
      delete state.dispatch;
      report.errors.push(`GitHub dispatch rejected: HTTP ${response.status}`);
      await save();
    } else if (response) {
      report.errors.push(`GitHub dispatch outcome unknown: HTTP ${response.status}`);
    }
  }

  report.dispatch = state.dispatch ?? null;
  if (!cutoff) return finish(value === null ? 'waiting_for_official_close' : 'waiting_for_public_close');

  report.result = 'close_not_verified_by_deadline';
  if (!state.alerted && env.ALERT_WEBHOOK_URL) {
    const delivered = await observe('alert', async () => {
      const response = await request(env.ALERT_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(report),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return true;
    });
    if (delivered) {
      state.alerted = true;
      await save();
    }
  }
  return finish(report.result);
}
