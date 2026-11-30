// src/core/interval-task.ts
/**
 * A job that runs every N minutes. Replaces node-cron for these fixed intervals: node-cron 4 logs one
 * "missed execution" warning for every tick skipped while the machine slept, which grew the log to
 * gigabytes over a few months. Never runs two executions at once; the job reports its own errors.
 */
export interface IntervalTask {
  start(): void;
  stop(): void;
}

export function everyMinutes(minutes: number, run: () => Promise<void> | void): IntervalTask {
  let timer: ReturnType<typeof setInterval> | null = null;
  let running = false;
  const tick = async (): Promise<void> => {
    if (running) return;
    running = true;
    try {
      await run();
    } catch {
      // the job logs its own errors
    } finally {
      running = false;
    }
  };
  return {
    start() {
      if (!timer) timer = setInterval(() => void tick(), minutes * 60_000);
    },
    stop() {
      if (timer) clearInterval(timer);
      timer = null;
    },
  };
}
