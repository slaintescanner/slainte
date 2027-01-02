// Whether something outside the chat screen sent the agent a message, so the chat reads itself again when it is next opened.
let changed = false;

export function markChatChanged() {
  changed = true;
}

/** True once after a change; asking clears it. */
export function takeChatChanged(): boolean {
  const was = changed;
  changed = false;
  return was;
}
