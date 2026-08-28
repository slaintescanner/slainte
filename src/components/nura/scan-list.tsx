import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteScan } from "@/services/products/products.functions";
import type { ScanRecord } from "@/services/products/types";

export function ScanList({
  scans,
  removable = false,
}: {
  scans: ScanRecord[];
  removable?: boolean;
}) {
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: (id: string) => deleteScan({ data: { id } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["scans"] });
    },
    onError: () => toast.error("Could not remove that scan."),
  });

  if (scans.length === 0) {
    return (
      <p className="rounded-3xl border border-dashed border-border bg-card p-10 text-center text-xl text-muted-foreground">
        No scans yet. Your first scan will show up here.
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {scans.map((scan) => (
        <li
          key={scan.id}
          className="flex items-center gap-5 rounded-3xl border border-border bg-card p-5"
        >
          {scan.imageUrl ? (
            <img
              src={scan.imageUrl}
              alt={scan.productName}
              loading="lazy"
              className="h-20 w-20 shrink-0 rounded-2xl object-contain"
            />
          ) : (
            <span className="h-20 w-20 shrink-0 rounded-2xl bg-secondary" aria-hidden />
          )}

          <Link
            to="/product/$barcode"
            params={{ barcode: scan.barcode }}
            className="min-w-0 flex-1"
          >
            <p className="truncate text-2xl font-bold">{scan.productName}</p>
            {scan.brand && (
              <p className="truncate text-lg font-semibold text-muted-foreground">{scan.brand}</p>
            )}
            <p className="text-base font-bold uppercase tracking-[0.15em] text-muted-foreground">
              {new Date(scan.createdAt).toLocaleDateString()}
            </p>
          </Link>

          {removable && (
            <button
              type="button"
              aria-label={`Remove ${scan.productName}`}
              onClick={() => remove.mutate(scan.id)}
              className="rounded-full p-3 text-muted-foreground transition-colors hover:text-foreground"
            >
              <Trash2 className="h-6 w-6" aria-hidden />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
