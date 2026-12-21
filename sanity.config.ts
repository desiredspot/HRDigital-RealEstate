"use client";

/** Sanity Studio config, mounted at /studio. */
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schemaTypes } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";
import { leadsTool } from "./src/sanity/tools/leads-tool";

export default defineConfig({
  name: "default",
  title: "HRDigital-Estates",
  basePath: "/studio",
  projectId: projectId || "missing",
  dataset,
  schema: { types: schemaTypes },
  plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: apiVersion })],
  // Leads dashboard first, so the Studio opens on it.
  tools: (prev) => [leadsTool, ...prev],
});
