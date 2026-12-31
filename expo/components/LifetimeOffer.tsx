import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Platform, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import type { PurchasesStoreProduct } from "react-native-purchases";

import { Button } from "@/components/ui/Button";
import { type GetLifetimeOfferOutput, getLifetimeOffer } from "@/lib/api.gen";
import { inTime } from "@/lib/in-time";
import { NOT_SOLD_HERE, soldHere } from "@/lib/offer-place";
import { buyLifetime, canBuyHere, lifetimeProduct, restoreLifetime } from "@/lib/purchases";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

type Offer = GetLifetimeOfferOutput;
type State = { step: "loading" } | { step: "failed" } | { step: "ready"; offer: Offer; product: PurchasesStoreProduct | null };

/**
 * The one thing sold in the app: Sláinte+ for life, paid through Apple. The price shown is Apple's
 * own, in the buyer's currency. Nothing opens until the server has confirmed the purchase.
 */
export function LifetimeOffer({ userId, onMember }: { userId: string; onMember: () => void }) {
  return soldHere(Platform.OS) ? <AppleOffer userId={userId} onMember={onMember} /> : <NotSoldHere />;
}

/** Android and Quick view: no offer is asked for and nothing can be bought, so this only says where members stand. */
function NotSoldHere() {
  const c = useThemeColors();
  return (
    <View className="mx-margin mb-group items-center gap-item rounded-[28px] bg-card p-margin">
      <View className="h-[56px] w-[56px] items-center justify-center rounded-full bg-primary">
        <SymbolView {...symbolProps("lock")} tintColor={c.primaryForeground} size={26} />
      </View>
      <Text accessibilityRole="header" className="text-center text-[20px] font-extrabold text-primary" style={{ lineHeight: 26 }}>
        {NOT_SOLD_HERE.title}
      </Text>
      <Text className="text-center text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
        {NOT_SOLD_HERE.body}
      </Text>
    </View>
  );
}

function AppleOffer({ userId, onMember }: { userId: string; onMember: () => void }) {
  const c = useThemeColors();
  const [state, setState] = useState<State>({ step: "loading" });
  const [busy, setBusy] = useState<"buying" | "restoring" | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    setState({ step: "loading" });
    try {
      const offer = await inTime(getLifetimeOffer(), 15000);
      const product =
        canBuyHere && offer.status === "open" && offer.storeKey
          ? await inTime(lifetimeProduct({ storeKey: offer.storeKey, productId: offer.productId }, userId), 15000)
          : null;
      setState({ step: "ready", offer, product });
    } catch {
      setState({ step: "failed" });
    }
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (state.step === "loading") {
    return (
      <View className="mx-margin mb-group items-center gap-item rounded-[28px] bg-card p-margin">
        <View className="h-[20px] w-2/3 rounded-full bg-muted" />
        <View className="h-[34px] w-1/3 rounded-full bg-muted" />
        <View className="h-[48px] w-full rounded-full bg-muted" />
      </View>
    );
  }
  if (state.step === "failed") {
    return (
      <View className="mx-margin mb-group items-center gap-item rounded-[28px] bg-card p-margin">
        <Text className="text-center text-[17px] text-foreground">The offer could not be loaded.</Text>
        <Button variant="tinted" className="rounded-full" onPress={() => void load()}>
          Try again
        </Button>
      </View>
    );
  }

  const { offer, product } = state;
  const key = offer.storeKey;

  const buy = async () => {
    if (!product || !key || busy) return;
    setNote(null);
    setBusy("buying");
    try {
      // Asked again at the last moment: Apple cannot hold a launch place while someone decides.
      const now = await inTime(getLifetimeOffer(), 15000);
      if (now.status === "owned") return onMember();
      if (now.status !== "open") return setState({ step: "ready", offer: now, product: null });
      const result = await buyLifetime(key, userId, product);
      if (result === "member") return onMember();
      if (result === "waiting") setNote("Waiting for approval. Sláinte+ opens as soon as the purchase is approved.");
      else if (result === "unchecked") setNote("Your payment went through, but it is still being checked. Tap Restore Purchases in a minute.");
      else if (result === "failed") setNote("The purchase did not finish. If Apple charged you, tap Restore Purchases.");
    } catch {
      setNote("The offer could not be checked. You have not been charged.");
    } finally {
      setBusy(null);
    }
  };

  const restore = async () => {
    if (!key || busy) return;
    setNote(null);
    setBusy("restoring");
    const result = await restoreLifetime(key, userId, offer.productId);
    setBusy(null);
    if (result === "member") return onMember();
    setNote(result === "none" ? "This Apple Account has no Sláinte+ purchase to restore." : "Your purchases could not be checked. Try again in a minute.");
  };

  const line =
    offer.status === "sold_out"
      ? "All 1,000 launch places have been taken."
      : product
        ? "Pay once and keep Sláinte+ for life. It works here and on the website."
        : "Sláinte+ can’t be bought in the app just yet.";

  return (
    <View className="mx-margin mb-group items-center gap-item rounded-[28px] bg-card p-margin">
      <Text accessibilityRole="header" className="text-center text-[20px] font-extrabold text-primary">
        Lifetime launch membership
      </Text>
      {product ? (
        <Text className="text-[34px] font-extrabold text-foreground" style={{ fontVariant: ["tabular-nums"], lineHeight: 41 }}>
          {product.priceString}
        </Text>
      ) : null}
      <Text className="text-center text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
        {line}
      </Text>
      {product ? (
        <Button className="min-h-[52px] w-full rounded-full" disabled={busy !== null} onPress={() => void buy()}>
          {busy === "buying" ? "Buying" : "Get Sláinte+ for life"}
        </Button>
      ) : null}
      {canBuyHere && key ? (
        <Button variant="ghost" className="w-full rounded-full" disabled={busy !== null} onPress={() => void restore()}>
          {busy === "restoring" ? "Checking" : "Restore Purchases"}
        </Button>
      ) : null}
      {busy ? <ActivityIndicator color={c.primary} /> : null}
      {note ? (
        <Text accessibilityLiveRegion="polite" className="text-center text-[15px] text-foreground" style={{ lineHeight: 21 }}>
          {note}
        </Text>
      ) : null}
    </View>
  );
}
