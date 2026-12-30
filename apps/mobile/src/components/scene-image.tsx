import { Image, type ImageProps } from "expo-image";

import type { Scene } from "@/data/types";

const sources: Record<Scene, number> = {
  desert: require("@/assets/images/samples/desert.png"),
  sea: require("@/assets/images/samples/sea.png"),
  city: require("@/assets/images/samples/city.png"),
  plate: require("@/assets/images/samples/plate.png"),
  plant: require("@/assets/images/samples/plant.png"),
  arches: require("@/assets/images/samples/arches.png"),
  portrait: require("@/assets/images/samples/portrait.png"),
  desk: require("@/assets/images/samples/desk.png"),
  mountains: require("@/assets/images/samples/mountains.png"),
  sunset: require("@/assets/images/samples/sunset.png"),
  coffee: require("@/assets/images/samples/coffee.png"),
  forest: require("@/assets/images/samples/forest.png"),
};

export const SceneImage = ({ scene, ...props }: { scene: Scene } & Omit<ImageProps, "source">) => (
  <Image contentFit="cover" {...props} source={sources[scene]} recyclingKey={scene} />
);

export const Avatar = ({ scene, size = 40 }: { scene: Scene; size?: number }) => (
  <SceneImage scene={scene} style={{ width: size, height: size, borderRadius: size / 2 }} />
);
