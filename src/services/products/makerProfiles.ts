/** Owner-confirmed brand identity, shared by badges and display-only hooks. */
const MAKERS = [
  {
    id: "sibly",
    aliases: /^(?:the )?sibly(?: (?:food )?co\.?)?$/i,
    irish: true,
    origin: "an Irish brand",
  },
  {
    id: "melodys",
    aliases: /^melody['’]?s(?: food co\.?)?$/i,
    irish: true,
    origin: "a maker in Mayo",
  },
  {
    id: "absolute",
    aliases: /^jo['’]?s absolute nutrition$/i,
    irish: true,
    origin: "a maker in Rathcoole, Co. Dublin",
  },
  {
    id: "allreal",
    aliases: /^all real(?: nutrition)?$/i,
    irish: true,
    origin: "a maker in Farranfore, Co. Kerry",
  },
] as const;

export function makerProfile(brand: string | null | undefined) {
  return MAKERS.find((maker) => maker.aliases.test((brand ?? "").trim()));
}