import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("HRDigital-Estates")
    .items([
      S.documentTypeListItem("property").title("Properties"),
      S.documentTypeListItem("agent").title("Agents"),
      S.divider(),
      S.listItem()
        .title("New inquiries")
        .child(S.documentList().title("New inquiries").apiVersion("2025-01-01").filter('_type == "inquiry" && status == "new"').defaultOrdering([{ field: "submittedAt", direction: "desc" }])),
      S.documentTypeListItem("inquiry").title("All inquiries"),
    ]);
