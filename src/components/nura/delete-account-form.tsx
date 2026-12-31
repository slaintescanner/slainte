import { useState } from "react";
import { z } from "zod";
import { Check, Loader2 } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { submitContact } from "@/utils/contact.functions";
import { DELETION_NOTE_MAX, deletionRequest } from "@/lib/account-deletion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const emailRule = z.string().trim().email().max(255);

/** Asks for an account to be deleted without signing in. Sends a message only; nothing is deleted here. */
export function DeleteAccountForm() {
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const send = useServerFn(submitContact);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!emailRule.safeParse(email).success) {
      setError("That email doesn't look right.");
      return;
    }
    const request = deletionRequest(email, note);
    setSending(true);
    let result: { ok: boolean; error?: string };
    try {
      result = await send({ data: request });
    } catch {
      result = { ok: false };
    }
    setSending(false);
    if (!result.ok) {
      setError(result.error ?? "That didn't send. Try again in a moment.");
      return;
    }
    setSent(request.email);
  }

  if (sent) {
    return (
      <div className="text-center" role="status">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-risk-free/15 text-risk-free">
          <Check className="h-7 w-7" aria-hidden />
        </div>
        <h3 className="mt-5 text-2xl font-extrabold text-primary">Request received.</h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          We'll write to <span className="break-all font-bold text-primary">{sent}</span> to confirm
          it's you. Nothing is deleted until you answer from that address.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <label className="block">
        <span className="mb-2 block text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
          Email on your Sláinte account
        </span>
        <Input
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={255}
          placeholder="you@example.com"
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
          Anything we should know (optional)
        </span>
        <Textarea
          name="note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={DELETION_NOTE_MAX}
          rows={3}
        />
      </label>
      <p className="text-sm leading-relaxed text-muted-foreground">
        We reply to that address and ask you to confirm from it, so nobody else can close your
        account. Nothing is deleted until you do.
      </p>
      {error ? (
        <p className="text-sm font-bold text-risk-high" role="alert">
          {error}
        </p>
      ) : null}
      <Button
        type="submit"
        disabled={sending}
        className="h-13 w-full rounded-full px-8 text-base font-bold sm:w-auto"
      >
        {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden /> : null}
        Send deletion request
      </Button>
    </form>
  );
}
