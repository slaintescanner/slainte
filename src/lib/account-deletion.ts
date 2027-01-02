/**
 * The signed-out account deletion request. It goes through the ordinary contact form's server
 * function under its own topic, so it is stored and reaches the owner like any other message.
 * Sending it deletes nothing: the owner confirms with the account's own address first.
 */
export const DELETION_TOPIC = "Account deletion request";
export const DELETION_PATH = "/delete-account";
export const DELETION_NOTE_MAX = 500;

export interface DeletionRequest {
  topic: string;
  productName: string;
  brand: string;
  message: string;
  email: string;
}

/** Only the account's email is needed; the note is optional and never required to be personal. */
export function deletionRequest(email: string, note: string): DeletionRequest {
  const address = email.trim();
  const extra = note.trim().slice(0, DELETION_NOTE_MAX);
  const message = `Please delete the Sláinte account for ${address}.${extra ? `\n\nNote: ${extra}` : ""}`;
  return { topic: DELETION_TOPIC, productName: "", brand: "", message, email: address };
}

/** What in-app deletion removes straight away. Held to the deletion code by the test beside this file. */
export const DELETED_WITH_ACCOUNT: { label: string; tables: string[] }[] = [
  { label: "Your account, sign-in and profile", tables: [] },
  { label: "Your scan history", tables: [] },
  { label: "Protein calculator details", tables: ["member_targets"] },
  { label: "Planned and finished workouts", tables: ["workout_entries"] },
  { label: "Your recipe book", tables: ["saved_recipes"] },
  { label: "Recorded walks, their routes and their photos", tables: ["walk_photos", "walks"] },
  {
    label: "Ask Sláinte messages and what it remembered",
    tables: [
      "assistant_messages",
      "assistant_memories",
      "assistant_day_notes",
      "assistant_usage",
      "assistant_conversation_messages",
      "assistant_conversation_day_notes",
      "assistant_conversations",
    ],
  },
  { label: "Your shopping lists", tables: [] },
  { label: "Your AI processing settings", tables: ["ai_consents"] },
];

export const KEPT_WITHOUT_YOU: string[] = [
  "Product details and labels you sent stay in the catalogue, with nothing that says who sent them.",
  "Shop products from your lists are kept as a plain record of the product and the month, with no link to you.",
  "Payment records are kept for as long as Irish tax and accounting law requires.",
  "Messages you sent through the contact form are kept for as long as needed to deal with them.",
];
