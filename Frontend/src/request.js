const transient = new Set([502, 503, 504]);
const delays = [2000, 5000, 10000, 15000];
const listeners = new Set();
let pending = 0;
let slow = 0;
let failed = false;

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getConnectionState() {
  return slow ? 'waiting' : failed ? 'failed' : 'idle';
}

function notify() {
  for (const listener of listeners) listener();
}

export function dismissFailure() {
  failed = false;
  notify();
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', cancel);
      resolve();
    }, ms);
    function cancel() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal?.addEventListener('abort', cancel, { once: true });
  });
}

// Public requests stay anonymous. apiFetch supplies the session for private calls.
export async function request(url, options = {}, { retryDelays = delays, inlineStatus = false } = {}) {
  const read = (options.method || 'GET').toUpperCase() === 'GET';
  if (!inlineStatus && pending++ === 0) dismissFailure();
  let visible = false;
  const timer = !inlineStatus && setTimeout(() => {
    visible = true;
    slow++;
    notify();
  }, 2000);
  try {
    for (let attempt = 0; ; attempt++) {
      let response;
      try {
        response = await fetch(url, options);
        if (!transient.has(response.status)) return response;
      } catch (error) {
        if (options.signal?.aborted || !(error instanceof TypeError)) throw error;
      }
      // A failed response does not prove that a write was never processed.
      if (!read) throw new Error('Could not confirm your request. Check your connection and try again.');
      if (attempt === retryDelays.length) {
        if (!inlineStatus) failed = true;
        throw new Error('Could not load data. Please try again.');
      }
      await response?.body?.cancel();
      await wait(retryDelays[attempt], options.signal);
    }
  } finally {
    if (!inlineStatus) {
      clearTimeout(timer);
      if (visible) slow--;
      pending--;
      notify();
    }
  }
}
