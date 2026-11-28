import { respuestaRss } from "@/lib/blog/rss";

// El export estático lo escribe como out/en/blog/rss.xml al construir.
export const dynamic = "force-static";

export function GET() {
  return respuestaRss("en");
}
