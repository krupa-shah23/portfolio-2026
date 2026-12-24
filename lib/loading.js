// The planets load first. Pictures for later in the flight wait for `ready`,
// so they do not slow the intro down.
let finish;
export const loading = {
  done: false,
  ready: new Promise((resolve) => { finish = resolve; }),
  finish() {
    loading.done = true;
    finish();
  },
};
