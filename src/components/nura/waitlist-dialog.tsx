import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { joinWaitlist } from "@/lib/waitlist.functions";
import { useWaitlist } from "./waitlist-context";
import { AppleMark } from "./logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function WaitlistDialog() {
  const { open, setOpen } = useWaitlist();
  const submit = useServerFn(joinWaitlist);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setStatus("idle");
      setEmail("");
      setMessage("");
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }
    setStatus("loading");
    try {
      await submit({ data: { email: trimmed, source: "landing" } });
      setStatus("done");
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-3xl border-border bg-card p-8 sm:max-w-md">
        {status === "done" ? (
          <div className="py-4 text-center">
            <AppleMark className="mx-auto h-14 w-14" />
            <DialogHeader className="mt-4">
              <DialogTitle className="text-center text-3xl font-extrabold text-primary">
                You're on the list.
              </DialogTitle>
            </DialogHeader>
            <p className="mt-3 text-sm text-muted-foreground">
              We will be in touch when Nura is ready.
            </p>
            <Button
              onClick={() => handleOpenChange(false)}
              className="mt-6 w-full rounded-full font-bold"
            >
              Close
            </Button>
          </div>
        ) : (
          <>
            <AppleMark className="h-12 w-12" />
            <DialogHeader>
              <DialogTitle className="text-3xl font-extrabold text-primary">
                Be first to know.
              </DialogTitle>
            </DialogHeader>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Nura is coming soon. Join the waitlist for early access.
            </p>
            <form onSubmit={handleSubmit} className="mt-2 space-y-3">
              <div>
                <label htmlFor="waitlist-email" className="sr-only">
                  Email address
                </label>
                <Input
                  id="waitlist-email"
                  type="email"
                  autoComplete="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-12 rounded-2xl bg-background text-base"
                  required
                />
              </div>
              {status === "error" ? (
                <p className="text-sm font-semibold text-destructive">{message}</p>
              ) : null}
              <Button
                type="submit"
                disabled={status === "loading"}
                className="h-12 w-full rounded-full text-base font-bold"
              >
                {status === "loading" ? "Joining..." : "Join the waitlist"}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
