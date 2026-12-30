// Lets the opening animations wait for the OFFSCRIPT curtain, whichever loads first.
let finished = false;
const waiting = new Set<() => void>();

export function finishIntro() {
  finished = true;
  waiting.forEach((run) => run());
  waiting.clear();
}

export function onIntroFinished(run: () => void) {
  if (finished) {
    run();
    return () => {};
  }
  waiting.add(run);
  return () => {
    waiting.delete(run);
  };
}
