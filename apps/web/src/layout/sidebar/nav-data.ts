import type { LinkProps } from "@tanstack/react-router";
import {
  Clapperboard,
  Construction,
  Download,
  FileQuestion,
  Folder,
  Form,
  Link,
  Rss,
  ServerCrash,
  Settings,
  ShieldAlert,
  ShieldBan,
  Tags,
  Tv,
  Upload,
  UserCircle,
  Users,
  Video,
  Workflow,
} from "lucide-react";
import { InstagramIcon, TwitterIcon } from "@/assets/icons";

export type NavItem = {
  title: string;
  icon?: React.ElementType;
  url?: LinkProps["to"] | (string & {});
  badge?: string;
  items?: NavItem[];
};

export type NavGroup = {
  title?: string;
  /** Background class for the colored dot beside the group title. */
  tone?: string;
  url?: NavItem["url"];
  items: NavItem[];
};

/** Roles the backend lets manage users (`[ActionRole(Admin)]`). */

export const navGroups: NavGroup[] = [
  {
    title: "Content",
    items: [
      { title: "Links", url: "/links", icon: Link },
      { title: "Collections", url: "/collections", icon: Folder },
      { title: "Tags", url: "/tags", icon: Tags },
    ],
  },
  {
    title: "Social",
    items: [
      { title: "All", url: "/posts", icon: Rss },
      { title: "Instagram", url: "/posts/instagram", icon: InstagramIcon },
      { title: "Twitter", url: "/posts/twitter", icon: TwitterIcon },
      { title: "TikTok", url: "/posts/tiktok", icon: Video },
      { title: "Profiles", url: "/profiles", icon: UserCircle },
    ],
  },
  {
    title: "Entertainment",
    items: [
      { title: "IMDb", url: "/imdb", icon: Clapperboard },
      { title: "Anime", url: "/anime", icon: Tv },
      { title: "Youtube", url: "/youtube", icon: Tv },
    ],
  },
  {
    title: "Data & Operations",
    items: [
      { title: "Scrapes", url: "/scrapes", icon: Upload },
      { title: "File Manager", url: "/file-manager", icon: Folder },
    ],
  },
  {
    title: "Background Jobs",
    items: [
      { title: "Jobs", url: "/jobs", icon: Workflow },
      { title: "Downloads", url: "/jobs/downloads", icon: Download },
    ],
  },
  {
    title: "Management",
    items: [{ title: "Users", url: "/users", icon: Users }],
  },
  {
    title: "System",
    items: [
      {
        title: "Pages",
        icon: ShieldAlert,
        items: [
          { title: "Unauthorized", url: "/401", icon: ShieldBan },
          { title: "Forbidden", url: "/403", icon: ShieldBan },
          { title: "Not Found", url: "/404", icon: FileQuestion },
          { title: "Internal Server Error", url: "/500", icon: ServerCrash },
          { title: "Maintenance", url: "/503", icon: Construction },
        ],
      },
      {
        title: "Settings",
        url: "/settings",
        icon: Settings,
      },
      {
        title: "Form",
        url: "/assets/form",
        icon: Form,
      },
    ],
  },
];
