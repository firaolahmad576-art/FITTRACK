window.FitTrackTimers = {
  stopWatch(initialSeconds = 0) {
    let startedAt = 0;
    let running = false;
    let elapsed = Math.max(0, Number(initialSeconds) || 0);
    let base = elapsed;
    let interval;
    const timer = {
      start() {
        if (running) return;
        running = true;
        startedAt = performance.now();
        interval = setInterval(() => {
          elapsed = base + (performance.now() - startedAt) / 1000;
          if (typeof timer.onTick === "function") timer.onTick(elapsed);
        }, 200);
      },
      pause() {
        if (!running) return;
        elapsed = base + (performance.now() - startedAt) / 1000;
        base = elapsed;
        running = false;
        clearInterval(interval);
      },
      reset() {
        clearInterval(interval);
        running = false;
        base = 0;
        elapsed = 0;
        if (typeof timer.onTick === "function") timer.onTick(0);
      },
      finish() {
        timer.pause();
        return Math.round(elapsed);
      },
      get elapsed() { return elapsed; }
    };
    return timer;
  },

  countdown(initialSeconds) {
    let seconds = Math.max(0, Math.floor(Number(initialSeconds) || 0));
    let remaining = seconds;
    let startedAt = 0;
    let running = false;
    let interval;
    const timer = {
      start() {
        if (running || remaining <= 0) return;
        running = true;
        startedAt = Date.now();
        interval = setInterval(() => {
          remaining = Math.max(0, seconds - Math.floor((Date.now() - startedAt) / 1000));
          if (typeof timer.onTick === "function") timer.onTick(remaining);
          if (remaining === 0) {
            clearInterval(interval);
            running = false;
            if (typeof timer.onDone === "function") timer.onDone();
          }
        }, 200);
      },
      pause() {
        if (!running) return;
        remaining = Math.max(0, seconds - Math.floor((Date.now() - startedAt) / 1000));
        seconds = remaining;
        running = false;
        clearInterval(interval);
        if (typeof timer.onTick === "function") timer.onTick(remaining);
      },
      reset(value = seconds) {
        clearInterval(interval);
        running = false;
        seconds = Math.max(0, Math.floor(Number(value) || 0));
        remaining = seconds;
        if (typeof timer.onTick === "function") timer.onTick(remaining);
      },
      get remaining() { return remaining; }
    };
    return timer;
  }
};
