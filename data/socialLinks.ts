export interface SocialLink {
  id: "github" | "linkedin" | "itch" | "leetcode";
  label: string;
  handle: string;
  href: string;
  description: string;
}

export const SOCIAL_LINKS: SocialLink[] = [
  {
    id: "github",
    label: "GitHub",
    handle: "@Aadir0",
    href: "https://github.com/Aadir0",
    description: "Source code, prototypes & Unity repositories",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "Aaditya Raj Singh",
    href: "https://www.linkedin.com/in/aadityaraj-singh/",
    description: "Academic profile, GDAI & collaborations",
  },
  {
    id: "itch",
    label: "itch.io",
    handle: "cholebhature-hehe",
    href: "https://cholebhature-hehe.itch.io/",
    description: "Playable builds & game jam releases",
  },
  {
    id: "leetcode",
    label: "LeetCode",
    handle: "cholebhature_hehe",
    href: "https://leetcode.com/u/cholebhature_hehe/",
    description: "Algorithmic problem solving & coding streaks",
  },
];

export const CONTACT_CONFIG = {
  emailAddress: "",
  emailPlaceholder: "Configure email in data/socialLinks.ts",
  resumeUrl: "",
  resumePlaceholder: "Configure resume PDF in data/socialLinks.ts",
};
