"""Builds expo/lib/ireland-data.ts, the county outlines the phone's walk map draws for Ireland and
Great Britain, and expo/lib/ireland-detail.ts, the finer outlines a single county's own screen draws.

Sources (download to the three paths given on the command line):
  Republic: Code for America click_that_hood ireland-counties.geojson (CSO/OSi local authority areas)
  Northern Ireland: OSNI Open Data, 50K Boundaries, NI Counties (Open Government Licence v3.0)
  Great Britain: ONS Open Geography, Counties and Unitary Authorities (December 2023) UK BGC, every
    feature whose code does not start with N, as one GeoJSON in WGS84 (Open Government Licence v3.0)
Usage: python3 scripts/build-ireland-counties.py republic.geojson ni.geojson gb.geojson
"""
import json, math, sys
from shapely.geometry import shape, Polygon, MultiPolygon
from shapely.ops import unary_union, polylabel

LON0, LAT1, LAT0, K = -10.75, 60.95, 55.0, 80.0
def project(lon, lat):
    return ((lon - LON0) * math.cos(math.radians(LAT0)) * K, (LAT1 - lat) * K)

MERGE = {"Dublin City": "Dublin", "South Dublin": "Dublin", "Fingal": "Dublin", "Dún Laoghaire-Rathdown": "Dublin",
         "North Tipperary": "Tipperary", "South Tipperary": "Tipperary"}
def roi_name(n):
    return MERGE.get(n) or n.replace(" County", "").replace(" City", "")
NI = {"LONDONDERRY": "Derry"}

# England is drawn by ceremonial county, Wales by preserved county, Scotland by council area.
# Each line is a county and the present-day authorities inside it. The City of London sits inside
# London, and Stockton-on-Tees, which straddles the Tees, is drawn whole with Durham.
ENGLAND = {
    "Bedfordshire": ["Bedford", "Central Bedfordshire", "Luton"],
    "Berkshire": ["Bracknell Forest", "Reading", "Slough", "West Berkshire", "Windsor and Maidenhead", "Wokingham"],
    "Bristol": ["Bristol, City of"],
    "Buckinghamshire": ["Buckinghamshire", "Milton Keynes"],
    "Cambridgeshire": ["Cambridgeshire", "Peterborough"],
    "Cheshire": ["Cheshire East", "Cheshire West and Chester", "Halton", "Warrington"],
    "Cornwall": ["Cornwall", "Isles of Scilly"],
    "Cumbria": ["Cumberland", "Westmorland and Furness"],
    "Derbyshire": ["Derby", "Derbyshire"],
    "Devon": ["Devon", "Plymouth", "Torbay"],
    "Dorset": ["Dorset", "Bournemouth, Christchurch and Poole"],
    "Durham": ["County Durham", "Darlington", "Hartlepool", "Stockton-on-Tees"],
    "East Riding of Yorkshire": ["East Riding of Yorkshire", "Kingston upon Hull, City of"],
    "East Sussex": ["East Sussex", "Brighton and Hove"],
    "Essex": ["Essex", "Southend-on-Sea", "Thurrock"],
    "Gloucestershire": ["Gloucestershire", "South Gloucestershire"],
    "London": ["City of London", "Barking and Dagenham", "Barnet", "Bexley", "Brent", "Bromley", "Camden", "Croydon", "Ealing",
               "Enfield", "Greenwich", "Hackney", "Hammersmith and Fulham", "Haringey", "Harrow", "Havering", "Hillingdon",
               "Hounslow", "Islington", "Kensington and Chelsea", "Kingston upon Thames", "Lambeth", "Lewisham", "Merton",
               "Newham", "Redbridge", "Richmond upon Thames", "Southwark", "Sutton", "Tower Hamlets", "Waltham Forest",
               "Wandsworth", "Westminster"],
    "Greater Manchester": ["Bolton", "Bury", "Manchester", "Oldham", "Rochdale", "Salford", "Stockport", "Tameside", "Trafford", "Wigan"],
    "Hampshire": ["Hampshire", "Portsmouth", "Southampton"],
    "Herefordshire": ["Herefordshire, County of"],
    "Hertfordshire": ["Hertfordshire"],
    "Isle of Wight": ["Isle of Wight"],
    "Kent": ["Kent", "Medway"],
    "Lancashire": ["Lancashire", "Blackburn with Darwen", "Blackpool"],
    "Leicestershire": ["Leicestershire", "Leicester"],
    "Lincolnshire": ["Lincolnshire", "North Lincolnshire", "North East Lincolnshire"],
    "Merseyside": ["Knowsley", "Liverpool", "Sefton", "St. Helens", "Wirral"],
    "Norfolk": ["Norfolk"],
    "North Yorkshire": ["North Yorkshire", "York", "Middlesbrough", "Redcar and Cleveland"],
    "Northamptonshire": ["North Northamptonshire", "West Northamptonshire"],
    "Northumberland": ["Northumberland"],
    "Nottinghamshire": ["Nottinghamshire", "Nottingham"],
    "Oxfordshire": ["Oxfordshire"],
    "Rutland": ["Rutland"],
    "Shropshire": ["Shropshire", "Telford and Wrekin"],
    "Somerset": ["Somerset", "Bath and North East Somerset", "North Somerset"],
    "South Yorkshire": ["Barnsley", "Doncaster", "Rotherham", "Sheffield"],
    "Staffordshire": ["Staffordshire", "Stoke-on-Trent"],
    "Suffolk": ["Suffolk"],
    "Surrey": ["Surrey"],
    "Tyne and Wear": ["Gateshead", "Newcastle upon Tyne", "North Tyneside", "South Tyneside", "Sunderland"],
    "Warwickshire": ["Warwickshire"],
    "West Midlands": ["Birmingham", "Coventry", "Dudley", "Sandwell", "Solihull", "Walsall", "Wolverhampton"],
    "West Sussex": ["West Sussex"],
    "West Yorkshire": ["Bradford", "Calderdale", "Kirklees", "Leeds", "Wakefield"],
    "Wiltshire": ["Wiltshire", "Swindon"],
    "Worcestershire": ["Worcestershire"],
}
WALES = {
    "Clwyd": ["Conwy", "Denbighshire", "Flintshire", "Wrexham"],
    "Dyfed": ["Carmarthenshire", "Ceredigion", "Pembrokeshire"],
    "Gwent": ["Blaenau Gwent", "Caerphilly", "Monmouthshire", "Newport", "Torfaen"],
    "Gwynedd": ["Gwynedd", "Isle of Anglesey"],
    "Mid Glamorgan": ["Bridgend", "Merthyr Tydfil", "Rhondda Cynon Taf"],
    "Powys": ["Powys"],
    "South Glamorgan": ["Cardiff", "Vale of Glamorgan"],
    "West Glamorgan": ["Swansea", "Neath Port Talbot"],
}
SCOTLAND = {"Aberdeen City": "Aberdeen", "City of Edinburgh": "Edinburgh", "Dundee City": "Dundee", "Glasgow City": "Glasgow",
            "Na h-Eileanan Siar": "Western Isles", "Orkney Islands": "Orkney", "Shetland Islands": "Shetland"}
PARENT = {a: (c, land) for land, table in (("England", ENGLAND), ("Wales", WALES)) for c, parts in table.items() for a in parts}

groups, lands = {}, {}
def add(name, land, geometry):
    assert lands.setdefault(name, land) == land, name
    groups.setdefault(name, []).append(shape(geometry).buffer(0))
for f in json.load(open(sys.argv[1]))["features"]:
    add(roi_name(f["properties"]["name"]), "Ireland", f["geometry"])
for f in json.load(open(sys.argv[2]))["features"]:
    n = f["properties"]["CountyName"]
    add(NI.get(n, n.title()), "Ireland", f["geometry"])
assert len(groups) == 32, sorted(groups)
seen = set()
for f in json.load(open(sys.argv[3]))["features"]:
    code, n = f["properties"]["CTYUA23CD"], f["properties"]["CTYUA23NM"]
    seen.add(n)
    if code[0] == "S":
        add(SCOTLAND.get(n, n), "Scotland", f["geometry"])
    else:
        add(*PARENT[n], f["geometry"])
assert set(PARENT) <= seen, set(PARENT) - seen
count = {land: sum(1 for l in lands.values() if l == land) for land in ("Ireland", "England", "Scotland", "Wales")}
assert count == {"Ireland": 32, "England": 47, "Scotland": 32, "Wales": 8}, count

# Overview: about 500 m, under a point on a phone. Detail: from about 60 m, for one county filling the screen.
def outline(name, tolerance, smallest, digits):
    g = unary_union(groups[name]).buffer(0.0005).buffer(-0.0005)
    polys = list(g.geoms) if isinstance(g, MultiPolygon) else [g]
    rings = []
    for p in polys:
        q = Polygon([project(x, y) for x, y in p.exterior.coords]).simplify(tolerance, preserve_topology=True)
        if q.is_empty or q.area < smallest:
            continue
        rings.append((q.area, q, [round(v, digits) for xy in list(q.exterior.coords)[:-1] for v in xy]))
    rings.sort(key=lambda r: -r[0])
    return rings

out, detail = [], []
for name in sorted(groups):
    rings = outline(name, 0.35, 0.6, 1)
    # Where the county's name sits: the point of its mainland furthest from every edge, and how far that is.
    spot = polylabel(rings[0][1], 0.5)
    room = rings[0][1].exterior.distance(spot)
    out.append({"name": name, "land": lands[name], "label": [round(spot.x, 1), round(spot.y, 1)], "room": round(room, 1), "rings": [r for _, _, r in rings]})
    # A big county fills the same screen as a small one, so its outline needs no more points: about a third of a point on screen.
    x0, y0, x1, y1 = unary_union([q for _, q, _ in rings]).bounds
    fine = max(0.045, min(0.2, max(x1 - x0, y1 - y0) / 1100))
    detail.append({"name": name, "rings": [r for _, _, r in outline(name, fine, fine * fine * 10, 2)]})

w = max(v for c in out for r in c["rings"] for v in r[0::2])
h = max(v for c in out for r in c["rings"] for v in r[1::2])
credit = "// Outlines: ONS Open Geography and OSNI Open Data (Open Government Licence v3.0), and CSO/OSi local authority areas.\n"
ts = "// Generated by scripts/build-ireland-counties.py. Do not edit by hand.\n" + credit
ts += f"export const IRELAND_PROJECTION = {{ lon0: {LON0}, lat1: {LAT1}, lat0: {LAT0}, k: {K} }} as const;\n"
ts += f"export const IRELAND_SIZE = {{ width: {math.ceil(w) + 4}, height: {math.ceil(h) + 4} }} as const;\n"
ts += 'export type Land = "Ireland" | "England" | "Scotland" | "Wales";\n'
ts += "/** Each ring is a flat list of x, y pairs in the map's own units. `room` is how far the name's spot is from the nearest edge. */\n"
ts += "export const COUNTIES: readonly { name: string; land: Land; label: readonly [number, number]; room: number; rings: readonly (readonly number[])[] }[] = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
open("expo/lib/ireland-data.ts", "w").write(ts)
td = "// Generated by scripts/build-ireland-counties.py. Do not edit by hand.\n" + credit
td += "/** The same counties as ireland-data.ts in the same units, drawn about eight times finer. */\n"
td += "export const COUNTY_DETAIL: readonly { name: string; rings: readonly (readonly number[])[] }[] = " + json.dumps(detail, ensure_ascii=False, separators=(",", ":")) + ";\n"
open("expo/lib/ireland-detail.ts", "w").write(td)
print("detail", sum(len(r) // 2 for c in detail for r in c["rings"]), "points", len(td), "bytes")
print(len(out), "counties", sum(len(r) // 2 for c in out for r in c["rings"]), "points", len(ts), "bytes", w, h)
print(sorted(((len(json.dumps(c)), c["name"]) for c in detail), reverse=True)[:8])
print(json.dumps(sorted(c["name"] for c in out if c["land"] != "Ireland")))
