/** Reads the "Specifications at a Glance" table in a bike listing's description. Nothing is inferred. */
export const BIKE_SPECS: { label: string; match: RegExp }[] = [
  { label: "Engine / motor", match: /^(engine|motor|motor type|powertrain)$/ },
  { label: "Power", match: /^(power|peak power|power output|rated power \/ peak power)$/ },
  { label: "Torque", match: /^(torque|max torque)$/ },
  { label: "Battery", match: /^battery$/ },
  { label: "Range", match: /^(estimated )?range$/ },
  { label: "Top speed", match: /^top speed$/ },
  { label: "Charging time", match: /^(charging( time)?|charge time)$/ },
  { label: "Transmission", match: /^transmission$/ },
  { label: "Frame", match: /^frame$/ },
  { label: "Suspension", match: /^suspension$/ },
  { label: "Front suspension", match: /^(front suspension|suspension \(?front\)?)$/ },
  { label: "Rear suspension", match: /^(rear suspension|suspension \(?rear\)?)$/ },
  { label: "Brakes", match: /^brakes$/ },
  { label: "Front brake", match: /^front brake$/ },
  { label: "Rear brake", match: /^rear brake$/ },
  { label: "Seat height", match: /^seat height$/ },
  { label: "Weight", match: /^(dry )?weight$/ },
  { label: "Fuel capacity", match: /^(fuel capacity|fuel tank)$/ },
];

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#8217;/g, "’")
    .replace(/\s+/g, " ")
    .trim();

export function bikeSpecs(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const row of body.match(/<tr[\s\S]*?<\/tr>/g) ?? []) {
    const cells = [...row.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((m) => text(m[1]));
    if (cells.length !== 2 || !cells[1]) continue;
    const spec = BIKE_SPECS.find((s) => s.match.test(cells[0].toLowerCase()));
    if (spec) out[spec.label] ??= cells[1];
  }
  return out;
}
