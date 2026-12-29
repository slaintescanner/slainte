/**
 * The Irish words a walker can unlock by closing a loop. Each has one plain meaning and one short
 * example sentence with its English. The bank lives on the server, so words are corrected or added
 * without a phone build. Ids are permanent: a person's seen words are stored by id, so never reuse
 * or rename one. A word is only added once its meaning and sentence have been checked.
 */
export type IrishWord = { id: string; word: string; meaning: string; sentence: string; english: string };

export const IRISH_WORDS: readonly IrishWord[] = [
  { id: "boithrin", word: "bóithrín", meaning: "A small country road", sentence: "Shiúil mé síos an bóithrín.", english: "I walked down the little road." },
  { id: "siuloid", word: "siúlóid", meaning: "A walk", sentence: "Chuaigh mé ar shiúlóid inniu.", english: "I went for a walk today." },
  { id: "tra", word: "trá", meaning: "A beach", sentence: "Tá an trá go hálainn.", english: "The beach is beautiful." },
  { id: "farraige", word: "farraige", meaning: "The sea", sentence: "Tá an fharraige ciúin inniu.", english: "The sea is calm today." },
  { id: "cnoc", word: "cnoc", meaning: "A hill", sentence: "Tá teach ar an gcnoc.", english: "There is a house on the hill." },
  { id: "cosan", word: "cosán", meaning: "A path", sentence: "Lean an cosán.", english: "Follow the path." },
  { id: "abhainn", word: "abhainn", meaning: "A river", sentence: "Tá an abhainn leathan.", english: "The river is wide." },
  { id: "loch", word: "loch", meaning: "A lake", sentence: "Tá bád ar an loch.", english: "There is a boat on the lake." },
  { id: "sliabh", word: "sliabh", meaning: "A mountain", sentence: "Tá sneachta ar an sliabh.", english: "There is snow on the mountain." },
  { id: "coill", word: "coill", meaning: "A wood", sentence: "Shiúil mé tríd an gcoill.", english: "I walked through the wood." },
  { id: "pairc", word: "páirc", meaning: "A field or park", sentence: "Tá na páistí sa pháirc.", english: "The children are in the park." },
  { id: "droichead", word: "droichead", meaning: "A bridge", sentence: "Tá droichead thar an abhainn.", english: "There is a bridge over the river." },
  { id: "bothar", word: "bóthar", meaning: "A road", sentence: "Tá an bóthar fada.", english: "The road is long." },
  { id: "crann", word: "crann", meaning: "A tree", sentence: "Tá crann mór sa ghairdín.", english: "There is a big tree in the garden." },
  { id: "blath", word: "bláth", meaning: "A flower", sentence: "Tá an bláth buí.", english: "The flower is yellow." },
  { id: "ean", word: "éan", meaning: "A bird", sentence: "Tá éan ar an gcrann.", english: "There is a bird on the tree." },
  { id: "grian", word: "grian", meaning: "The sun", sentence: "Tá an ghrian ag taitneamh.", english: "The sun is shining." },
  { id: "baisteach", word: "báisteach", meaning: "Rain", sentence: "Tá an bháisteach ag teacht.", english: "The rain is coming." },
  { id: "gaoth", word: "gaoth", meaning: "Wind", sentence: "Tá an ghaoth láidir inniu.", english: "The wind is strong today." },
  { id: "scamall", word: "scamall", meaning: "A cloud", sentence: "Tá scamall mór sa spéir.", english: "There is a big cloud in the sky." },
  { id: "cloch", word: "cloch", meaning: "A stone", sentence: "Tá cloch i mo bhróg.", english: "There is a stone in my shoe." },
  { id: "uisce", word: "uisce", meaning: "Water", sentence: "Ba mhaith liom uisce.", english: "I would like water." },
  { id: "speir", word: "spéir", meaning: "The sky", sentence: "Tá an spéir gorm.", english: "The sky is blue." },
  { id: "oilean", word: "oileán", meaning: "An island", sentence: "Tá oileán sa loch.", english: "There is an island in the lake." },
  { id: "baile", word: "baile", meaning: "A town", sentence: "Is baile deas é.", english: "It is a nice town." },
  { id: "geata", word: "geata", meaning: "A gate", sentence: "Dún an geata.", english: "Close the gate." },
  { id: "clai", word: "claí", meaning: "A field wall or hedge bank", sentence: "Tá claí timpeall na páirce.", english: "There is a wall around the field." },
  { id: "fear-grass", word: "féar", meaning: "Grass", sentence: "Tá an féar glas.", english: "The grass is green." },
  { id: "madra", word: "madra", meaning: "A dog", sentence: "Tá an madra ag rith.", english: "The dog is running." },
  { id: "capall", word: "capall", meaning: "A horse", sentence: "Tá capall sa pháirc.", english: "There is a horse in the field." },
  { id: "bo", word: "bó", meaning: "A cow", sentence: "Tá bó sa pháirc.", english: "There is a cow in the field." },
  { id: "caora", word: "caora", meaning: "A sheep", sentence: "Tá caora ar an gcnoc.", english: "There is a sheep on the hill." },
  { id: "maidin", word: "maidin", meaning: "Morning", sentence: "Maidin mhaith!", english: "Good morning!" },
  { id: "trathnona", word: "tráthnóna", meaning: "Evening", sentence: "Chuaigh mé amach tráthnóna.", english: "I went out in the evening." },
  { id: "oiche", word: "oíche", meaning: "Night", sentence: "Oíche mhaith!", english: "Good night!" },
  { id: "cara", word: "cara", meaning: "A friend", sentence: "Is tusa mo chara.", english: "You are my friend." },
  { id: "slainte", word: "sláinte", meaning: "Health", sentence: "Sláinte agus saol agat.", english: "Health and long life to you." },
  { id: "sli", word: "slí", meaning: "A way or route", sentence: "Seo an tslí abhaile.", english: "This is the way home." },
  { id: "cos", word: "cos", meaning: "A foot or leg", sentence: "Tá mo chos tinn.", english: "My foot is sore." },
  { id: "brog", word: "bróg", meaning: "A shoe", sentence: "Cá bhfuil mo bhróg?", english: "Where is my shoe?" },
  { id: "aill", word: "aill", meaning: "A cliff", sentence: "Tá an aill ard.", english: "The cliff is high." },
  { id: "gleann", word: "gleann", meaning: "A valley", sentence: "Tá abhainn sa ghleann.", english: "There is a river in the valley." },
  { id: "portach", word: "portach", meaning: "A bog", sentence: "Tá móin sa phortach.", english: "There is turf in the bog." },
  { id: "cuan", word: "cuan", meaning: "A harbour or bay", sentence: "Tá báid sa chuan.", english: "There are boats in the harbour." },
  { id: "fuar", word: "fuar", meaning: "Cold", sentence: "Tá sé fuar inniu.", english: "It is cold today." },
  { id: "te", word: "te", meaning: "Warm", sentence: "Tá sé te inniu.", english: "It is warm today." },
  { id: "fada", word: "fada", meaning: "Long", sentence: "Is siúlóid fhada í.", english: "It is a long walk." },
  { id: "mall", word: "mall", meaning: "Slow", sentence: "Siúil go mall.", english: "Walk slowly." },
];

const byId = new Map(IRISH_WORDS.map((w) => [w.id, w]));
export const irishWord = (id: string): IrishWord | undefined => byId.get(id);

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** A word nobody has seen yet, or null when the bank holds none. `pick` is any whole number. */
export function unseenWord(seen: ReadonlySet<string>, pick: number): IrishWord | null {
  const left = IRISH_WORDS.filter((w) => !seen.has(w.id));
  return left.length ? left[Math.abs(Math.trunc(pick)) % left.length]! : null;
}

/** The three answers offered for a word: its meaning and two others, in an order that never changes for that word. */
export function answersFor(word: IrishWord): string[] {
  const others = IRISH_WORDS.filter((w) => w.id !== word.id && w.meaning !== word.meaning);
  const seed = hash(word.id);
  const a = others[seed % others.length]!;
  const rest = others.filter((w) => w.id !== a.id && w.meaning !== a.meaning);
  const b = rest[(seed >>> 8) % rest.length]!;
  const out = [a.meaning, b.meaning];
  out.splice(seed % 3, 0, word.meaning);
  return out;
}
