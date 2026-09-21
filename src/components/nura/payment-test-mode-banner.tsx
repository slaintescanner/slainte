const clientToken = import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN'] as string | undefined;

export function PaymentTestModeBanner() {
  if (!clientToken) {
    return (
      <div className="w-full border-b border-border bg-risk-high/10 px-4 py-2 text-center text-sm font-bold text-primary">
        Payments are not live yet, so checkout is unavailable on this address.
      </div>
    );
  }
  if (clientToken.startsWith("pk_test_")) {
    return (
      <div className="w-full border-b border-border bg-accent/15 px-4 py-2 text-center text-sm font-bold text-accent-foreground">
        Payments here are in test mode. No money is taken.
      </div>
    );
  }
  return null;
}
