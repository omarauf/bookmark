import type {
  Collection,
  Marks,
  Platform,
  Post,
  PostType,
  Profile,
  Scene,
  Tag,
  Title,
  Video,
} from "./types";

export const tags: Tag[] = [
  { id: "travel", color: "#0891b2" },
  { id: "design", color: "#8b5cf6" },
  { id: "food", color: "#ea580c" },
  { id: "architecture", color: "#ca8a04" },
  { id: "ui", color: "#db2777" },
  { id: "plants", color: "#16a34a" },
  { id: "to-read", color: "#64748b" },
];

export const collections: Collection[] = [
  { id: "travel", label: "Travel", color: "#0e7490", parentId: null },
  { id: "lisbon", label: "Lisbon", color: "#0891b2", parentId: "travel" },
  { id: "japan", label: "Japan", color: "#0891b2", parentId: "travel" },
  { id: "design", label: "Design", color: "#7c3aed", parentId: null },
  { id: "interfaces", label: "Interfaces", color: "#8b5cf6", parentId: "design" },
  { id: "typography", label: "Typography", color: "#8b5cf6", parentId: "design" },
  { id: "recipes", label: "Recipes", color: "#c2410c", parentId: null },
  { id: "plants", label: "Plants", color: "#15803d", parentId: null },
  { id: "workspace", label: "Workspace", color: "#a16207", parentId: null },
];

const profile = (
  username: string,
  name: string,
  platform: Platform,
  avatar: Scene,
  taggedCount: number,
): Profile => ({ id: username, username, name, platform, avatar, taggedCount });

export const profiles: Profile[] = [
  profile("inesdraws", "Ines Duarte", "instagram", "portrait", 7),
  profile("studionorte", "Studio Norte", "instagram", "arches", 4),
  profile("tomakande", "Tom Akande", "twitter", "desk", 2),
  profile("kitchenbymei", "Kitchen by Mei", "tiktok", "plate", 0),
  profile("slowrooms", "Slow Rooms", "instagram", "plant", 3),
  profile("fieldnotesdaily", "Field Notes Daily", "twitter", "mountains", 1),
  profile("harbourwalks", "Harbour Walks", "tiktok", "sea", 0),
];

type Subject = {
  captions: [string, string, string];
  tagIds: string[];
  collectionId: string;
  location?: string;
};

const subjects: Record<Scene, Subject> = {
  arches: {
    captions: [
      "Two doorways on the same street in Alfama. The tiles on the left are from the 1890s.",
      "Found the blue door again. Five years later and nobody has repainted it.",
      "Arches, drawn from memory first and then from the photo. The memory was better.",
    ],
    tagIds: ["travel", "architecture"],
    collectionId: "lisbon",
    location: "Alfama, Lisbon",
  },
  sunset: {
    captions: [
      "Last light over the harbour. Stay for the ferry horn at the end.",
      "Ten minutes of sunset in thirty seconds.",
      "The sky did this on a Tuesday, for no reason at all.",
    ],
    tagIds: ["travel"],
    collectionId: "lisbon",
    location: "Cais do Sodré",
  },
  plate: {
    captions: [
      "Tomato, soft egg, too much olive oil. That is the whole recipe.",
      "Three ways to dress a grain bowl that are not soy sauce.",
      "Rest the dough twice. You will taste the difference.",
    ],
    tagIds: ["food"],
    collectionId: "recipes",
  },
  mountains: {
    captions: [
      "Up at four for this. Worth it, but ask me again tomorrow.",
      "Snow line on the walk to Kamikochi.",
      "Same ridge, three seasons. Swipe for autumn.",
    ],
    tagIds: ["travel"],
    collectionId: "japan",
    location: "Nagano, Japan",
  },
  portrait: {
    captions: [
      "Sketching with one colour a day for a month. Day nine was mustard.",
      "How I block in a portrait before I touch any detail.",
      "Studio tour, but it is mostly paper.",
    ],
    tagIds: ["design"],
    collectionId: "design",
  },
  plant: {
    captions: [
      "Repotted this one in March and it finally forgave me.",
      "Water less than you think. Light matters more.",
      "New leaf, new corner, same terracotta pot.",
    ],
    tagIds: ["plants"],
    collectionId: "plants",
  },
  sea: {
    captions: [
      "One sail, no wind, nobody in a hurry.",
      "The quiet end of the beach at Cascais.",
      "Morning crossing. Bring a jacket even in July.",
    ],
    tagIds: ["travel"],
    collectionId: "lisbon",
    location: "Cascais",
  },
  desk: {
    captions: [
      "The desk after six months of removing things.",
      "Monitor arm, one lamp, one red mug. Done.",
      "Cable management, before and after.",
    ],
    tagIds: ["design", "ui"],
    collectionId: "workspace",
  },
  city: {
    captions: [
      "Night windows in Shinjuku. Every light is somebody's kitchen.",
      "Walking home the long way.",
      "Rain on the last train.",
    ],
    tagIds: ["travel", "architecture"],
    collectionId: "japan",
    location: "Shinjuku, Tokyo",
  },
  coffee: {
    captions: [
      "Fifteen grams in, two minutes, no scale drama.",
      "The mug is the recipe.",
      "Iced or hot? Wrong answers only.",
    ],
    tagIds: ["food"],
    collectionId: "recipes",
  },
  forest: {
    captions: [
      "Cedar trail outside Nikko, about an hour from the station.",
      "Moonrise over the pines.",
      "A map of every bench on this walk. There are four.",
    ],
    tagIds: ["travel", "to-read"],
    collectionId: "japan",
    location: "Nikko, Japan",
  },
  desert: {
    captions: [
      "The colour is real. I checked twice.",
      "Drive until the radio gives up.",
      "Dunes at five in the afternoon.",
    ],
    tagIds: ["travel"],
    collectionId: "travel",
  },
};

const thoughts = [
  "Constraints are a gift. The best interface I shipped this year had three buttons, and we argued about the third one for a month.",
  "A thread on how small teams keep a design system alive without a dedicated owner.",
  "Good typography is mostly deciding what not to emphasise.",
  "Delete the settings page. See who writes in.",
  "Every empty state is a chance to explain the product in one sentence.",
  "Pick one typeface and learn all of its weights before you add another.",
];

type Pattern = {
  scene?: Scene;
  creatorId: string;
  type: PostType;
  duration?: number;
  favorite?: true;
};

// One screenful and a half of grid. Repeated three times with different captions.
const patterns: Pattern[] = [
  { scene: "arches", creatorId: "inesdraws", type: "carousel", favorite: true },
  { scene: "sunset", creatorId: "harbourwalks", type: "video", duration: 34 },
  { scene: "plate", creatorId: "studionorte", type: "photo" },
  { creatorId: "tomakande", type: "text" },
  { scene: "mountains", creatorId: "slowrooms", type: "carousel" },
  { scene: "portrait", creatorId: "inesdraws", type: "reel", duration: 72 },
  { scene: "plant", creatorId: "slowrooms", type: "photo", favorite: true },
  { scene: "sea", creatorId: "studionorte", type: "photo" },
  { scene: "desk", creatorId: "studionorte", type: "carousel" },
  { scene: "city", creatorId: "harbourwalks", type: "video", duration: 18 },
  { scene: "coffee", creatorId: "slowrooms", type: "photo" },
  { creatorId: "tomakande", type: "text" },
  { scene: "forest", creatorId: "fieldnotesdaily", type: "carousel" },
  { scene: "desert", creatorId: "fieldnotesdaily", type: "photo", favorite: true },
  { scene: "plate", creatorId: "kitchenbymei", type: "video", duration: 52 },
  { scene: "portrait", creatorId: "inesdraws", type: "photo" },
  { scene: "arches", creatorId: "studionorte", type: "photo" },
  { scene: "sea", creatorId: "inesdraws", type: "photo" },
];

const allScenes = Object.keys(subjects) as Scene[];
const newest = new Date("2026-12-28T18:30:00Z").getTime();
const hour = 60 * 60 * 1000;
const hoursBefore = (hours: number) => new Date(newest - hours * hour).toISOString();

const statLabels: Record<Platform, string[]> = {
  instagram: ["likes", "comments"],
  twitter: ["Likes", "Reposts", "Replies", "Bookmarks"],
  tiktok: ["plays", "likes", "saves"],
};

const marks: Record<string, Marks> = {};
export const sampleMarks = marks;

export const posts: Post[] = Array.from({ length: patterns.length * 3 }, (_, index) => {
  const round = Math.floor(index / patterns.length);
  const pattern = patterns[index % patterns.length];
  const { scene, creatorId, type } = pattern;
  const platform = profiles.find((p) => p.id === creatorId)!.platform;
  const subject = scene && subjects[scene];
  const thought = round * 2 + (index % patterns.length === 3 ? 0 : 1);
  const id = `post-${index + 1}`;

  marks[id] = {
    favorite: pattern.favorite === true && round !== 1,
    rate: index % 3 === 0 ? 7 + (index % 4) : 0,
    note: index === 0 ? "Tile pattern for the hallway. Ask about the blue glaze." : "",
    tagIds: subject ? subject.tagIds : ["design", "to-read"],
    collectionIds: [subject ? subject.collectionId : thought % 3 === 2 ? "typography" : "interfaces"],
  };

  return {
    id,
    platform,
    type,
    creatorId,
    caption: subject ? subject.captions[round] : thoughts[thought],
    scenes: !scene
      ? []
      : type === "carousel"
        ? [scene, ...[2, 5, 9].map((step) => allScenes[(allScenes.indexOf(scene) + step) % 12])]
        : [scene],
    duration: pattern.duration && pattern.duration + round * 7,
    location: platform === "instagram" ? subject?.location : undefined,
    music: platform === "tiktok" ? "Slow Tide · Marlow" : undefined,
    quote:
      type === "text" && round === 0
        ? {
            creatorId: "fieldnotesdaily",
            text: "What did you remove this year that nobody missed?",
            scene: "mountains",
          }
        : undefined,
    stats: statLabels[platform].map((label, position) => ({
      label,
      value: Math.round((184_000 + index * 7_310) / 7 ** (position + (platform === "tiktok" ? 0 : 1))),
    })),
    addedAt: hoursBefore(index * 31),
    publishedAt: hoursBefore(index * 31 + (index % 11) * 40 + 20),
  };
});

const plots: Record<Scene, string> = {
  sea: "A ferry captain returns to the port she left at nineteen and finds the harbour about to be sold.",
  city: "A night-shift radio operator hears the same voice on a dead channel, one minute earlier each evening.",
  mountains: "Four climbers agree to split up on the descent. Only three remember why.",
  sunset: "Two rival runners share a lighthouse for one very long summer.",
  plant: "An apprentice inherits a greenhouse, its debts, and one plant nobody can name.",
  forest: "A lamp maker follows a trail of lit lanterns deeper into the woods each night.",
  arches: "A family of restorers finds a sealed room behind the wall they were paid to repaint.",
  desert: "Letters arrive at a town that has been empty for thirty years.",
  portrait: "A painter is asked to finish a portrait of someone who does not want to be found.",
  plate: "A lunch counter that opens for one hour, and the regulars who plan their day around it.",
  desk: "A failing arcade hires a repairman who only fixes the games he used to lose.",
  coffee: "A café owner keeps a ledger of everything customers forget to say.",
};

const title = (
  kind: Title["kind"],
  name: string,
  released: string,
  scene: Scene,
  rating: number,
  format: string,
): Omit<Title, "id" | "addedAt"> => ({
  kind,
  name,
  released,
  scene,
  rating,
  format,
  votes: Math.round(rating * 26_100),
  details: kind === "movie" ? "118 min" : kind === "tv" ? "2 seasons" : "12 episodes",
  plot: plots[scene],
  genres: kind === "anime" ? ["Adventure", "Slice of life"] : ["Drama", "Mystery"],
  credits:
    kind === "anime"
      ? [
          { label: "Studio", value: "Paper Lantern" },
          { label: "Source", value: "Original" },
        ]
      : [
          { label: "Director", value: "Lena Forsberg" },
          { label: "Cast", value: "Mara Quill, Idris Vane" },
        ],
});

export const titles: Title[] = [
  title("movie", "Salt Harbour", "2024", "sea", 8.2, "Movie"),
  title("tv", "The Long Signal", "2023", "city", 7.6, "TV"),
  title("movie", "Paper Mountains", "2022", "mountains", 7.9, "Movie"),
  title("movie", "Ember Coast", "2021", "sunset", 6.4, "Movie"),
  title("tv", "Greenhouse", "2024", "plant", 8.7, "TV"),
  title("movie", "Northbound", "2020", "forest", 7.1, "Movie"),
  title("tv", "House of Arches", "2019", "arches", 5.8, "TV"),
  title("movie", "Desert Letters", "2023", "desert", 7.3, "Movie"),
  title("movie", "Night Tram to Lisbon", "2017", "portrait", 8.0, "Movie"),
  title("anime", "Lantern Forest", "Spring 2024", "forest", 8.8, "TV"),
  title("anime", "Tidebound", "Fall 2023", "sea", 7.9, "TV"),
  title("anime", "Summit Club", "Winter 2022", "mountains", 8.1, "TV"),
  title("anime", "Last Train Osaka", "2021", "city", 7.4, "Movie"),
  title("anime", "Clay Garden", "Summer 2023", "plant", 6.9, "TV"),
  title("anime", "Red Sun Relay", "2020", "sunset", 8.3, "TV"),
  title("anime", "Noon Kitchen", "2022", "plate", 7.7, "ONA"),
  title("anime", "Arcade Saints", "2019", "desk", 6.6, "TV"),
  title("anime", "Mirror Hall", "2024", "arches", 8.0, "Movie"),
].map((entry, index) => ({ ...entry, id: `title-${index + 1}`, addedAt: hoursBefore(index * 60) }));

export const videos: Video[] = [
  {
    id: "video-1",
    kind: "video",
    name: "Building a tiny house desk from one sheet of plywood",
    channel: "Workshop Lane",
    scene: "desk",
    duration: 1122,
    views: 412_000,
    likes: 18_000,
    comments: 903,
    publishedAt: "2026-06-12T10:00:00Z",
    addedAt: hoursBefore(20),
    description:
      "One sheet, two evenings, no visible screws. Cut list and measurements are in the first comment.",
    downloaded: true,
  },
  {
    id: "video-2",
    kind: "video",
    name: "48 hours in Lisbon with one camera",
    channel: "Harbour Walks",
    scene: "arches",
    duration: 1449,
    views: 1_200_000,
    likes: 64_000,
    comments: 2_140,
    publishedAt: "2026-05-03T10:00:00Z",
    addedAt: hoursBefore(200),
    description: "One lens, two days, and far too many stairs.",
    downloaded: false,
  },
  {
    id: "video-3",
    kind: "video",
    name: "Why sourdough needs less flour than you think",
    channel: "Kitchen by Mei",
    scene: "plate",
    duration: 687,
    views: 86_000,
    likes: 5_400,
    comments: 311,
    publishedAt: "2026-04-21T10:00:00Z",
    addedAt: hoursBefore(420),
    description: "Hydration, explained with three loaves and one mistake.",
    downloaded: false,
  },
];

marks["title-1"] = {
  favorite: true,
  rate: 9,
  note: "",
  tagIds: ["travel"],
  collectionIds: ["lisbon"],
};
marks["video-2"] = {
  favorite: false,
  rate: 0,
  note: "",
  tagIds: ["travel"],
  collectionIds: ["lisbon"],
};
marks.inesdraws = {
  favorite: true,
  rate: 8,
  note: "",
  tagIds: ["design"],
  collectionIds: [],
};
