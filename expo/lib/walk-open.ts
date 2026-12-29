import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

import { useAccount } from "@/lib/account";

const KEY = "slainte.walk.open.v1";

/**
 * Whether the walking section is open to this person. The account decides; the last yes is kept on
 * the phone, so a walk can still be started and saved where there is no signal. The server checks
 * again before it sends or keeps anything.
 */
export function useWalkOpen() {
  const { loading, userId, membership, membershipFailed, refresh } = useAccount();
  const [kept, setKept] = useState<{ userId: string; open: boolean } | null>(null);
  const answer = membership ? membership.isMember && membership.walkMap : null;

  useEffect(() => {
    if (!userId) return;
    let live = true;
    AsyncStorage.getItem(KEY)
      .catch(() => null)
      .then((saved) => live && setKept({ userId, open: saved === userId }));
    return () => {
      live = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!userId || answer === null) return;
    void (answer ? AsyncStorage.setItem(KEY, userId) : AsyncStorage.removeItem(KEY)).catch(() => {});
  }, [userId, answer]);

  const remembered = kept !== null && kept.userId === userId && kept.open;
  const open = answer ?? remembered;
  return {
    open,
    /** Neither the account nor the phone has said yet. */
    checking: !open && (loading || (answer === null && !membershipFailed && !!userId)),
    failed: !open && answer === null && membershipFailed,
    refresh,
  };
}
