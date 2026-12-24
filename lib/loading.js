// The planets load first. Pictures for later in the flight wait for `ready`,
// so they do not slow the intro down.
let finish;
export const loading = {
  drawn: false, // The galaxy is on screen, behind the intro.
  done: false, // The planets are ready too.
  ready: new Promise((resolve) => { finish = resolve; }),
  finish() {
    loading.done = true;
    finish();
  },
};
