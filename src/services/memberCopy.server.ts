/** Words only Sláinte+ members are shown on the site, kept on the server so they reach nobody else. */
export const MEMBER_COPY = {
  offlineSteps: [
    ["Download once", "Sláinte saves the most popular Irish products to your phone while you're on Wi-Fi."],
    ["Scan without signal", "Barcodes are matched and scored on your phone, with no connection needed."],
    ["Sync later", "Your scans are added to your history the next time you're online."],
  ] as [string, string][],
  assistantPrompts: [
    "Make me a SuperValu shopping list for five high protein lunches",
    "Which of my scans should I swap first?",
    "How much protein should I eat a day?",
  ],
};
