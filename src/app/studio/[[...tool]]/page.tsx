import { sanityEnabled } from "@/sanity/env";
import { Studio } from "./studio";

export const dynamic = "force-static";
export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  if (!sanityEnabled) {
    return (
      <main style={{ fontFamily: "system-ui", maxWidth: 620, margin: "80px auto", padding: 24, lineHeight: 1.6 }}>
        <h1>Connect Sanity to use the admin</h1>
        <p>The site is running on built-in sample data. To manage properties, agents and inquiries here:</p>
        <ol>
          <li>Create a free project at sanity.io/manage (or run <code>npx sanity@latest init --env</code>).</li>
          <li>Put its ID in <code>.env.local</code> as <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code>.</li>
          <li>Add <code>http://localhost:3000</code> as a CORS origin with credentials.</li>
          <li>Restart <code>npm run dev</code> and open /studio again.</li>
        </ol>
        <p>The README has every step, including importing the sample listings.</p>
      </main>
    );
  }
  return <Studio />;
}
