// How VBF appears on verifiableformats.org, under /vbf/. Every link is relative to this folder: "" is its first page.

export default {
  name: "vbf",
  title: "Verifiable Build Format",
  short: "VBF",
  description:
    "VBF is an open file format for what is built, such as an app: tested parts put together, proven by the rules of each area before it runs.",
  repository: "verifiableformats/vbf",
  schemas: ["packs/core/vbf-0.schema.json"],
  nav: [
    { text: "Documentation", link: "", match: "($|guides/)" },
    { text: "Specification", link: "specification/v0/" },
    { text: "Community", link: "community/changes", match: "community/" },
  ],
  sidebar: {
    "": [
      {
        text: "Get started",
        items: [
          { text: "What is VBF?", link: "" },
          { text: "Your first app", link: "guides/first-app" },
        ],
      },
      {
        text: "Packs",
        items: [{ text: "Write a pack", link: "guides/write-a-pack" }],
      },
    ],
    "specification/": [
      {
        text: "Version 0 (draft)",
        items: [
          { text: "Overview", link: "specification/v0/" },
          { text: "The file", link: "specification/v0/file" },
          { text: "Parts", link: "specification/v0/parts" },
          { text: "Data", link: "specification/v0/data" },
          { text: "Actions", link: "specification/v0/actions" },
          { text: "Expressions", link: "specification/v0/expressions" },
          { text: "Edits", link: "specification/v0/edits" },
          { text: "Rendering", link: "specification/v0/rendering" },
          { text: "Sites", link: "specification/v0/sites" },
          { text: "Packs", link: "specification/v0/packs" },
          { text: "Country packs", link: "specification/v0/country-packs" },
          { text: "Problems", link: "specification/v0/problems" },
          { text: "Versions", link: "specification/v0/versions" },
          { text: "Conformance", link: "specification/v0/conformance" },
        ],
      },
    ],
    "community/": [
      {
        text: "Community",
        items: [{ text: "How the format changes", link: "community/changes" }],
      },
    ],
  },
};
