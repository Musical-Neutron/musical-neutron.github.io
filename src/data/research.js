// The research topics and papers live in research.json, which the editor at /admin/ can change.
// This file fills in the defaults the pages rely on.
import data from "./research.json";

// Link text used when a paper link has no label of its own.
const linkLabels = {
  journal: "Journal",
  arxiv: "arXiv",
  scix: "SciX",
  zenodo: "Zenodo",
  github: "GitHub",
};

// Topics and papers that aren't live yet are left out everywhere (the Research page and the
// menu): drafts, and those whose "Go live" time hasn't come (e.g. an embargoed paper).
const builtAt = new Date();
const isLive = (item) =>
  !item.draft && !(item.go_live && new Date(item.go_live) > builtAt);

// Each paper gets an anchor on the Research page (e.g. /research#2025-08-01-<title>) for linking.
// A "Link name" set in the editor replaces it (e.g. /research#newton2025).
const slugify = (text) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// A paper listed under more than one topic would get the same anchor twice, so later copies get
// the topic's id added: every anchor on the page stays unique.
const usedIds = new Set();
const uniqueId = (id, topicId) => {
  const unique = usedIds.has(id) ? `${id}-${topicId}` : id;
  usedIds.add(unique);
  return unique;
};

export const researchTopics = data.topics.filter(isLive).map((topic) => ({
  ...topic,
  menu_links: topic.menu_links ?? [],
  papers: (topic.papers ?? []).filter(isLive).map((paper) => ({
    ...paper,
    id: uniqueId(
      paper.paperID || slugify(`${paper.date ?? ""}-${paper.title}`),
      topic.id,
    ),
    links: (paper.links ?? []).map((link) => {
      // ADS became SciX in 2026; links saved with the old type are treated as SciX ones.
      const type = link.type === "ads" ? "scix" : link.type;
      return { ...link, type, label: link.label || linkLabels[type] || "Link" };
    }),
  })),
}));
