import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";

const NO_ARGUMENTS = { type: "object", properties: {}, additionalProperties: false } as const;

export function ProductAgentTools({
  barcode,
  name,
  brand,
  score,
  band,
  irish,
}: {
  barcode: string;
  name: string;
  brand?: string | undefined;
  score: number | null;
  band: string | null;
  irish: boolean;
}) {
  useWebMCP({
    name: "read_current_product",
    description: "Read the name, barcode, Irish badge and Sláinte Score shown on this product page.",
    inputSchema: NO_ARGUMENTS,
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: () =>
      runWebMCPTool("read_current_product", () =>
        [
          name,
          brand ? `Brand: ${brand}` : null,
          `Barcode: ${barcode}`,
          score === null ? "Sláinte Score: not enough label data" : `Sláinte Score: ${score} out of 100, ${band}`,
          `Irish badge: ${irish ? "shown" : "not shown"}`,
        ]
          .filter(Boolean)
          .join("\n"),
      ),
  });

  return null;
}
