import type { Pebble, PebbleGroup } from "@/registry/pebbles/pebbles";

export const CHAPTERS: PebbleGroup[] = [
  { id: "soup", title: "Soups", color: "#ff6a2b" },
  { id: "bake", title: "Bread", color: "#ffd21f" },
  { id: "green", title: "Greens", color: "#27c25a" },
  { id: "sea", title: "Fish", color: "#2547e8" },
  { id: "pasta", title: "Pasta", color: "#f0384f" },
  { id: "sweet", title: "Sweet", color: "#ff9ccb" },
];

const EGG = "M12 2.5c4 0 7.5 5.600 7.500 11a7.500 7.500 0 0 1-15 0c0-5.400 3.500-11 7.500-11zM12 10a3.800 3.800 0 1 0 0 7.600A3.800 3.800 0 0 0 12 10z";
const BOWL = "M2 11h20c0 4.200-2.300 7.200-5.500 8.700V21.500h-9v-1.800C4.300 18.200 2 15.200 2 11zM7.200 2.500h2v6.500h-2zM11 1.500h2V9h-2zM14.800 2.500h2v6.500h-2z";
const LOAF = "M6.500 5h11a4.500 4.500 0 0 1 2.500 8.200V19a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19v-5.800A4.500 4.500 0 0 1 6.500 5zM8 9v7h1.800V9zM14.200 9v7H16V9z";
const FISH = "M2 12c3-4.700 6.500-6.500 10-6.500 2.800 0 5 1.400 6.600 3.500L22.500 6v12l-3.900-3c-1.600 2.100-3.800 3.500-6.600 3.500-3.500 0-7-1.800-10-6.500zM7.500 9.700a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800z";
const LEAF = "M20.500 3.500C9.500 3 4 8 4 14.200c0 1.300.2 2.400.7 3.400L2.500 20 4 21.500l2.300-2.300c1 .5 2.200.8 3.500.8C16 20 21 14.500 20.500 3.500zM7.700 17.800 14.500 10l1.300 1.300-6.700 7.400z";
const CAKE = "M12 1.500c1.300 1.400 1.800 2.300 1.800 3.100 0 .9-.6 1.600-1.300 1.800V9h5.500a3 3 0 0 1 3 3v2.200c-1.500 0-1.800 1.300-3 1.300s-1.500-1.300-3-1.300-1.800 1.300-3 1.300-1.500-1.300-3-1.300-1.800 1.300-3 1.300-1.500-1.300-3-1.300V12a3 3 0 0 1 3-3h5.500V6.400c-.7-.2-1.300-.9-1.300-1.800 0-.8.500-1.700 1.800-3.100zM3 16.800c1.300.2 1.600 1.200 3 1.200s1.800-1.300 3-1.300 1.500 1.300 3 1.300 1.800-1.300 3-1.300 1.500 1.300 3 1.300 1.700-1 3-1.200V22H3z";

const all: Record<string, (string | [string, string])[]> = {
  soup: ["Lentil|Cumin and lemon, 35 min", ["Onion soup|Two hours, mostly waiting", BOWL], "Miso|Ten minutes, before you are hungry", "Leek and potato|35 min", ["Chicken broth|For colds and for Sundays", BOWL], "Ramen|Start on Friday", "Borscht|Better the next day", ["Tomato soup|Roast them first, 50 min", BOWL], "Pea and mint|15 min", "Corn chowder|30 min", "Goulash|From Ana, 3 hours"],
  bake: ["Focaccia|Salt and rosemary, overnight", ["Rye loaf|Dense, keeps a week", LOAF], "Pita|They puff if the oven is hot enough", "Naan|20 min", ["Milk bread|Soft for three days", LOAF], "Pizza|Saturday, always", "Crackers|Use up the seeds", ["Fried egg toast|5 min", EGG], "Soda bread|No waiting, 45 min", "Bagels|Boil, then bake", "Corn bread|30 min", ["Walnut loaf|With blue cheese", LOAF]],
  green: ["Caesar|Anchovies are not optional", ["Roast broccoli|Lemon and chilli, 20 min", LEAF], "Slaw|10 min", "Chard|With white beans", ["Herb salad|All the soft ones", LEAF], "Okra|Hot pan, no lid", "Beans|From the garden in July", "Kale and lemon|Rub it with salt", ["Spinach pie|Jonas asks for it", LEAF], "Fennel|Orange, olives", "Peas|Straight from the pod", ["Green eggs|12 min", EGG]],
  sea: ["Cod|Brown butter, 18 min", ["Grilled mackerel|Outside, if the neighbours allow", FISH], "Mussels|White wine, 12 min", "Ceviche|Lime and patience", ["Smoked trout|On rye", FISH], "Prawns|Garlic, 6 min", "Fish pie|For eight", "Squid|Two minutes or two hours", ["Salt baked bass|Lemon inside", FISH], "Crab|Mostly work", "Sardines|From the tin is fine"],
  pasta: ["Pesto|Basil, 15 min", ["Carbonara|No cream", EGG], "Ragu|Four hours, freeze half", "Lemon pasta|12 min, every Tuesday", "Gnocchi|Floury potatoes", "Lasagne|Uses up the ragu", "Cacio e pepe|Three things, hard to do", ["Noodle soup|Broth from the freezer", BOWL], "Orzo|One pan", "Vongole|Clams, 20 min", "Arrabbiata|Hot", "Ravioli|Mei rolls, I fill"],
  sweet: ["Lemon tart|Sharp, two hours", ["Birthday cake|Three layers", CAKE], "Flan|Do not shake it", "Brownies|Take them out early", ["Plum cake|September", CAKE], "Rice pudding|Cinnamon", "Gelato|Needs the machine", "Scones|25 min", ["Cheesecake|Best after a night", CAKE], "Pavlova|Lemon curd on top", "Waffles|Sunday", "Poached pears|Red wine"],
};

export const RECIPES: Pebble[] = Object.entries(all).flatMap(([group, list]) => list.map((e) => {
  const [line, icon] = typeof e === "string" ? [e] : e, [title, note] = line!.split("|");
  return { id: title!.toLowerCase().replace(/ /g, "-"), title: title!, note, group, icon };
}));
