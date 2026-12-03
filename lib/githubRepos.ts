import {
  ALL_MODERN_PROJECTS,
  MODERN_GAMES,
  MODERN_PROJECTS,
  type FileTreeNode,
  type ModernProjectEntry,
} from "@/data/modernProjects";

interface GitHubRepoApi {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  topics?: string[];
  fork: boolean;
  default_branch: string;
}

interface GitHubTreeApiItem {
  path: string;
  type: "blob" | "tree";
}

interface GitHubTreeApiResponse {
  tree?: GitHubTreeApiItem[];
}

export interface PortfolioRepoCollections {
  games: ModernProjectEntry[];
  projects: ModernProjectEntry[];
}

let cachedCollections: PortfolioRepoCollections | null = null;
const treeCache = new Map<string, FileTreeNode[]>();

const KNOWN_BY_SLUG = new Map<string, ModernProjectEntry>(
  ALL_MODERN_PROJECTS.filter((p) => p.repoSlug).map((p) => [
    p.repoSlug!.toLowerCase(),
    p,
  ])
);

function isGameRepo(repo: GitHubRepoApi): boolean {
  const haystack = `${repo.name} ${repo.description ?? ""} ${
    repo.language ?? ""
  } ${(repo.topics ?? []).join(" ")}`.toLowerCase();
  return (
    haystack.includes("game") ||
    haystack.includes("unity") ||
    haystack.includes("platformer") ||
    haystack.includes("shaderlab") ||
    haystack.includes("jam") ||
    haystack.includes("multiplayer")
  );
}

const EXCLUDED_REPOS = new Set([
  "aadir0",
  "dragons_quest",
  "dragon_quest",
  "dragons-quest",
  "dragon-quest",
]);

export async function fetchPortfolioRepositories(): Promise<PortfolioRepoCollections> {
  if (cachedCollections) {
    return cachedCollections;
  }

  try {
    const res = await fetch(
      "https://api.github.com/users/Aadir0/repos?sort=updated&per_page=100"
    );
    if (!res.ok) throw new Error("GitHub repos API error");

    const repos: GitHubRepoApi[] = await res.json();
    const games: ModernProjectEntry[] = [...MODERN_GAMES];
    const projects: ModernProjectEntry[] = [...MODERN_PROJECTS];

    for (const repo of repos) {
      if (repo.fork || EXCLUDED_REPOS.has(repo.name.toLowerCase())) continue;

      const known = KNOWN_BY_SLUG.get(repo.name.toLowerCase());
      if (known) {
        known.githubUrl = repo.html_url;
        (known as ModernProjectEntry & { defaultBranch?: string }).defaultBranch =
          repo.default_branch;
        continue;
      }

      const newEntry: ModernProjectEntry & { defaultBranch?: string } = {
        id: repo.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        title: repo.name.replace(/[-_]+/g, " "),
        branch: isGameRepo(repo) ? "games" : "projects",
        descriptionParts: [
          {
            text:
              repo.description?.trim() ||
              `Public ${repo.language ?? "software"} repository on GitHub.`,
          },
        ],
        technologies: repo.language ? [repo.language] : undefined,
        githubUrl: repo.html_url,
        repoSlug: repo.name,
        defaultBranch: repo.default_branch,
        fileTree: [],
      };

      if (newEntry.branch === "games") {
        games.push(newEntry);
      } else {
        projects.push(newEntry);
      }
    }

    cachedCollections = { games, projects };
    return cachedCollections;
  } catch {
    return {
      games: [...MODERN_GAMES],
      projects: [...MODERN_PROJECTS],
    };
  }
}

function buildTreeFromPaths(
  rootName: string,
  items: GitHubTreeApiItem[]
): FileTreeNode[] {
  interface MutableNode {
    name: string;
    type: "folder" | "file";
    childrenMap: Map<string, MutableNode>;
  }

  const root: MutableNode = {
    name: rootName,
    type: "folder",
    childrenMap: new Map(),
  };

  for (const item of items) {
    if (item.path.endsWith(".meta")) continue;
    const parts = item.path.split("/").filter(Boolean);
    if (parts.length === 0 || parts.length > 3) continue;

    let current = root;
    parts.forEach((part, idx) => {
      const isLast = idx === parts.length - 1;
      const nodeType: "folder" | "file" =
        isLast && item.type === "blob" ? "file" : "folder";

      if (!current.childrenMap.has(part)) {
        current.childrenMap.set(part, {
          name: part,
          type: nodeType,
          childrenMap: new Map(),
        });
      }
      current = current.childrenMap.get(part)!;
    });
  }

  const toArray = (node: MutableNode): FileTreeNode => {
    const children = Array.from(node.childrenMap.values())
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
        return a.name.localeCompare(b.name);
      })
      .map(toArray);

    return {
      name: node.name,
      type: node.type,
      children: children.length > 0 ? children : undefined,
    };
  };

  return [toArray(root)];
}

export async function fetchRepositoryFileTree(
  repoSlug: string,
  defaultBranch = "main",
  fallbackTree: FileTreeNode[] = []
): Promise<{ nodes: FileTreeNode[]; fromCacheOrFallback: boolean }> {
  const cacheKey = `${repoSlug}@${defaultBranch}`;
  if (treeCache.has(cacheKey)) {
    return { nodes: treeCache.get(cacheKey)!, fromCacheOrFallback: true };
  }

  try {
    const res = await fetch(
      `https://api.github.com/repos/Aadir0/${encodeURIComponent(
        repoSlug
      )}/git/trees/${encodeURIComponent(defaultBranch)}?recursive=1`
    );
    if (!res.ok) throw new Error("GitHub tree fetch failed");

    const json: GitHubTreeApiResponse = await res.json();
    if (!json.tree || json.tree.length === 0) {
      throw new Error("Empty tree");
    }

    const built = buildTreeFromPaths(repoSlug, json.tree);
    treeCache.set(cacheKey, built);
    return { nodes: built, fromCacheOrFallback: false };
  } catch {
    return { nodes: fallbackTree, fromCacheOrFallback: true };
  }
}
