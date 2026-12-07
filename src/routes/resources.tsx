import { createFileRoute } from "@tanstack/react-router";
import { ResourcesView } from "@/components/student-views";

export type ResourcesSearch = {
  mode?: "personalized" | "global";
  skills?: string;
};

export const Route = createFileRoute("/resources")({
  validateSearch: (search: Record<string, unknown>): ResourcesSearch => {
    const result: ResourcesSearch = {};
    if (search["mode"] === "personalized" || search["mode"] === "global") {
      result.mode = search["mode"];
    }
    if (typeof search["skills"] === "string" && search["skills"].trim()) {
      result.skills = search["skills"].trim();
    }
    return result;
  },
  head: () => ({
    meta: [
      { title: "Learning Resources | CareerPilot" },
      {
        name: "description",
        content:
          "Learning Resources with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.",
      },
      { property: "og:title", content: "Learning Resources | CareerPilot" },
      {
        property: "og:description",
        content:
          "Learning Resources with CareerPilot: personalized student career guidance, skill development and practical learning roadmaps by SmartSphere Team 10.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResourcesPage,
});

function ResourcesPage() {
  const search = Route.useSearch();
  return <ResourcesView mode={search.mode ?? "global"} skillsParam={search.skills ?? ""} />;
}
