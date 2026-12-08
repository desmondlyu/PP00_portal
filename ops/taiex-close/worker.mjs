import { DurableObject } from 'cloudflare:workers';
import { checkClose, taiwanClock } from './check.mjs';

export class CloseChecks extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.queue = Promise.resolve();
  }

  check(scheduledTime, deadline) {
    const startedAt = new Date();
    const { date } = taiwanClock(new Date(scheduledTime));
    const next = this.queue.then(async () => {
      if (date !== taiwanClock(new Date()).date) return;

      const store = this.ctx.storage;
      const state = await store.get('check') ?? {};
      await checkClose({
        date, scheduledTime, startedAt, deadline, state,
        save: () => store.put('check', state),
        env: this.env,
      });
    });
    this.queue = next.catch(() => {});
    return next;
  }
}

export default {
  async scheduled(event, env) {
    const { date } = taiwanClock(new Date(event.scheduledTime));
    const checker = env.CLOSE_CHECKS.getByName(date);
    await checker.check(event.scheduledTime, event.cron === '0 7 * * 1-5');
  },
};
