export function createRetryScheduler(callback: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;

  return {
    schedule(delayMs: number) {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = undefined;
        callback();
      }, delayMs);
    },
    clear() {
      if (timer) clearTimeout(timer);
      timer = undefined;
    },
    isPending() {
      return timer !== undefined;
    }
  };
}
