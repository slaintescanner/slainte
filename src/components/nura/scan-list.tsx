import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ProductImage } from "@/components/nura/product-image";
import { deleteScan } from "@/services/products/products.functions";
import { shortProductName } from "@/services/products/displayName";
import { bandFor } from "@/services/score/thresholds";
import type { ScanRecord } from "@/services/products/types";
import { isIrishProduct } from "@/services/products/irish";
import { IrishBadge } from "@/components/nura/irish-badge";
import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";

const NO_ARGUMENTS = { type: "object", properties: {}, additionalProperties: false } as const;

export function ScanList({
  scans,
  removable = false,
}: {
  scans: ScanRecord[];
  removable?: boolean;
}) {
  const queryClient = useQueryClient();
  useWebMCP({
    name: "list_visible_scans",
    description: "List the scan cards currently shown on this Sláinte page, including their scores.",
    inputSchema: NO_ARGUMENTS,
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: () =>
      runWebMCPTool("list_visible_scans", () => {
        if (scans.length === 0) return "No scans are shown.";
        const lines = scans.slice(0, 30).map((scan) => {
          const title = shortProductName({ barcode: scan.barcode, name: scan.productName, brand: scan.brand });
          const score = typeof scan.score === "number" ? `${scan.score} ${scan.band ?? ""}`.trim() : "unscored";
          return `${scan.id} | ${scan.barcode} | ${title} | ${score} | ${scan.createdAt}`;
        });
        const remaining = scans.length - lines.length;
        return `${lines.join("\n")}${remaining > 0 ? `\n${remaining} more scans are shown.` : ""}`;
      }),
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteScan({ data: { id } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["scans"] });
    },
    onError: () => toast.error("Could not remove that scan."),
  });

  if (scans.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-base text-muted-foreground">
        No scans yet. Your first scan will show up here.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {scans.map((scan) => {
        const title = shortProductName({ barcode: scan.barcode, name: scan.productName, brand: scan.brand });
        const brandShown =
          scan.brand && !title.toLowerCase().includes(scan.brand.toLowerCase())
            ? scan.brand
            : null;
        const band = typeof scan.score === "number" ? bandFor(scan.score) : null;

        return (
          <li
            key={scan.id}
            className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4"
          >
            <ProductImage
              src={scan.imageUrl}
              alt={title}
              className="h-14 w-14 shrink-0 rounded-xl"
            />

            {/^\d{6,14}$/.test(scan.barcode) ? (
              <Link
                to="/product/$barcode"
                params={{ barcode: scan.barcode }}
                className="min-w-0 flex-1"
              >
              <p className="line-clamp-2 break-words text-base font-bold leading-snug">{title}</p>
              {brandShown && (
                <p className="truncate text-sm font-semibold text-muted-foreground">{brandShown}</p>
              )}
              {isIrishProduct(scan) ? <IrishBadge className="mt-1.5" /> : null}
              {scan.oneLiner && (
                <p className="line-clamp-2 pt-0.5 text-sm leading-snug text-muted-foreground">{scan.oneLiner}</p>
              )}
              <p className="pt-1 text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">
                {new Date(scan.createdAt).toLocaleDateString()}
              </p>
              </Link>
            ) : (
              // Label-only entries have no barcode yet, so there is no product page to open.
              <div className="min-w-0 flex-1">
              <p className="line-clamp-2 break-words text-base font-bold leading-snug">{title}</p>
              {brandShown && (
                <p className="truncate text-sm font-semibold text-muted-foreground">{brandShown}</p>
              )}
              {isIrishProduct(scan) ? <IrishBadge className="mt-1.5" /> : null}
              {scan.oneLiner && (
                <p className="line-clamp-2 pt-0.5 text-sm leading-snug text-muted-foreground">{scan.oneLiner}</p>
              )}
              <p className="pt-1 text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">
                {new Date(scan.createdAt).toLocaleDateString()}
              </p>
              </div>
            )}

            <div className="flex shrink-0 items-center gap-2">
              {band ? (
                <>
                  <span className="text-sm font-bold tabular-nums">{scan.score}</span>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${band.fill}`}
                    role="img"
                    aria-label={`${band.band}, ${scan.score} out of 100`}
                  />
                </>
              ) : (
                <span
                  className="text-sm font-bold text-muted-foreground"
                  aria-label="Not enough data to score"
                >
                  —
                </span>
              )}

              {removable && (
                <button
                  type="button"
                  aria-label={`Remove ${title}`}
                  onClick={() => remove.mutate(scan.id)}
                  className="-mr-1 rounded-full p-3 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
