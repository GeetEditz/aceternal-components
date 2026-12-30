import type { Print } from "@/registry/prints/prints";

/* Nine photographs that were never taken: small scenes worked out light ray by light ray for this site. */
const P = (id: string, title: string, note: string, facts: [string, string][], text: string): Print => ({ id, src: `/prints/${id}.jpg`, title, note, facts, text });
const f = (light: string, lens: string, place: string, time: string): [string, string][] => [["Light", light], ["Lens", lens], ["Place", place], ["Time", time]];
export const PHOTOS: Print[] = [
  P("stairs", "Second Landing", "Architecture, 2026", f("Morning sun", "35 mm", "Stairwell", "7:40"), "The sun reaches this stair for eleven minutes a day. The ball was on its way down when the shutter opened."),
  P("red", "Exit Left", "Night work, 2026", f("Red tubes", "24 mm", "Underpass", "23:15"), "An underpass between two stations, with half of its lamps out. The other half were enough."),
  P("pool", "Lane Four", "Sport, 2025", f("Noon", "50 mm", "Outdoor pool", "12:05"), "Before the gates open the water has nothing to do but hold the sky and the lines."),
  P("arches", "Long Afternoon", "Architecture, 2025", f("Low sun", "28 mm", "Arcade", "17:50"), "Six arches, and a shadow for each. By the time the last one touches the wall the shops have closed."),
  P("moon", "Slack Water", "Sea, 2026", f("Moon", "85 mm", "Harbour mouth", "2:20"), "For a few minutes the tide neither comes nor goes. The buoy stands up straight and waits."),
  P("chrome", "Five Weights", "Still life, 2025", f("One softbox", "90 mm", "Studio", "Afternoon"), "Steel bearings on blue paper. Each one has the whole room in it, and all the others."),
  P("dunes", "Two Colours", "Landscape, 2024", f("Last sun", "70 mm", "Dunes", "19:32"), "One side of the ridge is still day. You can stand with a foot in each."),
  P("green", "Pump Room", "Industry, 2024", f("Green tubes", "24 mm", "Waterworks", "4:10"), "The columns keep the reservoir above dry. Nobody comes here except to change the lamps."),
  P("chair", "Window, Three O'clock", "Interior, 2026", f("Window", "50 mm", "Rented room", "15:00"), "The chair came with the room. The light came with the hour."),
];
