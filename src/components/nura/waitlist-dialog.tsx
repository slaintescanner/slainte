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
      <DialogContent className="rounded-[2rem] border-border bg-card p-8 text-center sm:max-w-lg sm:p-10">
        <AppleMark className="mx-auto h-20 w-20" />
        <DialogHeader>
          <DialogTitle className="text-center text-4xl font-extrabold text-primary sm:text-5xl">
            {status === "done" ? "You're on the list." : "Be first to know."}
          </DialogTitle>
        </DialogHeader>

        {status === "done" ? (
          <>
            <p className="text-xl leading-snug text-muted-foreground sm:text-2xl">
              We will be in touch when Nura is ready.
            </p>
            <Button
              onClick={() => handleOpenChange(false)}
              className="mt-4 h-16 w-full rounded-full text-xl font-bold"
            >
              Close
            </Button>
          </>
        ) : (
          <>
            <p className="text-xl leading-snug text-muted-foreground sm:text-2xl">
              Nura is coming soon. Join the waitlist for early access.
            </p>
            <form onSubmit={handleSubmit} className="mt-2 space-y-4">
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
                className="h-16 rounded-full bg-background text-center text-xl"
                required
              />
              {status === "error" ? (
                <p className="text-lg font-semibold text-destructive">{message}</p>
              ) : null}
              <Button
                type="submit"
                disabled={status === "loading"}
                className="h-16 w-full rounded-full text-xl font-bold"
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
