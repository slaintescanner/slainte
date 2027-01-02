/**
 * Keeps one account's replies out of the next account's screen. Take a ticket before asking the
 * server, and use the answer only while the ticket is still live; `reset` (on every account change)
 * retires every ticket handed out before it.
 */
export function accountGate() {
  let turn = 0;
  return {
    reset: () => {
      turn += 1;
    },
    ticket: () => turn,
    live: (ticket: number) => ticket === turn,
  };
}
