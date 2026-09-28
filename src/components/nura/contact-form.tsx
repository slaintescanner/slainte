import { useState } from "react";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Topic = {
  value: string;
  label: string;
  hint: string;
  needsProduct?: boolean;
};

const topics: Topic[] = [
  { value: "Product correction", label: "A product is wrong", hint: "Wrong score, wrong label, wrong ingredients.", needsProduct: true },
  { value: "Missing product", label: "A product is missing", hint: "You scanned something we don't have yet.", needsProduct: true },
  { value: "Ingredient question", label: "An ingredient question", hint: "You want to know what something actually is.", needsProduct: false },
  { value: "Feedback", label: "Feedback or an idea", hint: "Something to improve, something you'd love to see.", needsProduct: false },
  { value: "Partnership or press", label: "Partnership or press", hint: "Working together, or writing about Sláinte.", needsProduct: false },
];

const schema = z.object({
  topic: z.string().trim().min(1).max(60),
  productName: z.string().trim().max(120),
  brand: z.string().trim().max(120),
  message: z.string().trim().min(10, { message: "Add a little more detail: at least 10 characters." }).max(2000),
  email: z.string().trim().email({ message: "That email doesn't look right." }).max(255),
});

export function ContactForm() {
  const [step, setStep] = useState(0);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [productName, setProductName] = useState("");
  const [brand, setBrand] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const steps = topic?.needsProduct ? ["Topic", "Product", "Details", "Email"] : ["Topic", "Details", "Email"];
  const showProduct = Boolean(topic?.needsProduct);

  function next() {
    setError(null);
    if (step === 0 && !topic) {
      setError("Pick what this is about.");
      return;
    }
    if (showProduct && step === 1 && productName.trim().length < 2) {
      setError("Tell us the product name.");
      return;
    }
    const detailStep = showProduct ? 2 : 1;
    if (step === detailStep && message.trim().length < 10) {
      setError("Add a little more detail: at least 10 characters.");
      return;
    }
    setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  function back() {
    setError(null);
    setStep((s) => Math.max(0, s - 1));
  }

  async function submit() {
    setError(null);
    const parsed = schema.safeParse({
      topic: topic?.value ?? "",
      productName,
      brand,
      message,
      email,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your answers.");
      return;
    }
    setSending(true);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setSending(false);
      setError("Please sign in to send a message.");
      return;
    }
    const { error: insertError } = await supabase.from("contact_messages").insert({
      topic: parsed.data.topic,
      product_name: parsed.data.productName || null,
      brand: parsed.data.brand || null,
      message: parsed.data.message,
      email: parsed.data.email,
      user_id: userData.user.id,
    });
    setSending(false);
    if (insertError) {
      setError("That didn't send. Try again in a moment.");
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-2xl rounded-[2.5rem] border border-border bg-card px-8 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-risk-free/15 text-risk-free">
          <Check className="h-8 w-8" aria-hidden />
        </div>
        <h2 className="mt-6 text-3xl font-extrabold text-primary">Got it.</h2>
        <p className="mx-auto mt-4 max-w-md text-base leading-snug text-muted-foreground">
          Thanks for taking the time. We read every message, and we'll come back to you at{" "}
          <span className="font-bold text-primary">{email}</span>.
        </p>
      </div>
    );
  }

  const isLast = step === steps.length - 1;

  return (
    <div className="mx-auto max-w-2xl">
      {/* Step rail */}
      <ol className="flex items-center gap-2">
        {steps.map((label, index) => (
          <li key={label} className="flex flex-1 flex-col gap-2">
            <span
              className={`h-1.5 w-full rounded-full transition-colors ${
                index <= step ? "bg-accent-foreground" : "bg-border"
              }`}
              aria-hidden
            />
            <span
              className={`text-[0.65rem] font-extrabold uppercase tracking-[0.18em] ${
                index <= step ? "text-accent-foreground" : "text-muted-foreground/60"
              }`}
            >
              {label}
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-8 rounded-[2.5rem] border border-border bg-card px-6 py-10 sm:px-10">
        <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-accent-foreground/70">
          Step {step + 1} of {steps.length}
        </p>

        {step === 0 ? (
          <>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight text-primary sm:text-3xl">
              What's this about?
            </h2>
            <div className="mt-8 space-y-3">
              {topics.map((option) => {
                const active = topic?.value === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setTopic(option);
                      setError(null);
                    }}
                    className={`flex w-full items-start gap-4 rounded-2xl border px-5 py-4 text-left transition-colors ${
                      active
                        ? "border-accent-foreground bg-surface"
                        : "border-border bg-background hover:border-accent-foreground/50"
                    }`}
                  >
                    <span
                      className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        active ? "border-accent-foreground bg-accent-foreground" : "border-border"
                      }`}
                      aria-hidden
                    >
                      {active ? <Check className="h-3 w-3 text-card" /> : null}
                    </span>
                    <span>
                      <span className="block text-base font-extrabold text-primary">{option.label}</span>
                      <span className="mt-1 block text-sm leading-snug text-muted-foreground">
                        {option.hint}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : null}

        {showProduct && step === 1 ? (
          <>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight text-primary sm:text-3xl">
              Which product?
            </h2>
            <p className="mt-3 text-sm leading-snug text-muted-foreground">
              The name off the front of the pack is plenty. Brand helps us find the right one.
            </p>
            <div className="mt-8 space-y-5">
              <Field label="Product name">
                <Input
                  value={productName}
                  onChange={(event) => setProductName(event.target.value)}
                  maxLength={120}
                  placeholder="Tayto Cheese & Onion"
                />
              </Field>
              <Field label="Brand (optional)">
                <Input
                  value={brand}
                  onChange={(event) => setBrand(event.target.value)}
                  maxLength={120}
                  placeholder="Tayto"
                />
              </Field>
            </div>
          </>
        ) : null}

        {step === (showProduct ? 2 : 1) ? (
          <>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight text-primary sm:text-3xl">
              Tell us what's going on.
            </h2>
            <p className="mt-3 text-sm leading-snug text-muted-foreground">
              A photo-worthy level of detail helps: what you saw, and what you expected.
            </p>
            <div className="mt-8">
              <Textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={2000}
                rows={6}
                placeholder="The label on the back now lists…"
              />
              <p className="mt-2 text-right text-xs font-bold text-muted-foreground">
                {message.trim().length}/2000
              </p>
            </div>
          </>
        ) : null}

        {isLast && step > 0 ? (
          <>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight text-primary sm:text-3xl">
              Where do we reply?
            </h2>
            <p className="mt-3 text-sm leading-snug text-muted-foreground">
              Your email is only used to answer you. Nothing else, ever.
            </p>
            <div className="mt-8">
              <Field label="Email">
                <Input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  maxLength={255}
                  placeholder="you@example.com"
                />
              </Field>
            </div>
            <div className="mt-8 rounded-2xl border border-border bg-background px-5 py-5 text-left">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent-foreground/70">
                Summary
              </p>
              <dl className="mt-4 space-y-2 text-sm">
                <SummaryRow label="About" value={topic?.label ?? ""} />
                {showProduct && productName ? <SummaryRow label="Product" value={productName} /> : null}
                {showProduct && brand ? <SummaryRow label="Brand" value={brand} /> : null}
                <SummaryRow label="Message" value={message} />
              </dl>
            </div>
          </>
        ) : null}

        {error ? (
          <p className="mt-6 text-sm font-bold text-risk-high" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-10 flex items-center justify-between gap-4">
          {step > 0 ? (
            <button
              type="button"
              onClick={back}
              className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden /> Back
            </button>
          ) : (
            <span />
          )}
          {isLast && step > 0 ? (
            <Button
              type="button"
              onClick={submit}
              disabled={sending}
              className="h-13 rounded-full px-8 text-base font-bold"
            >
              {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden /> : null}
              Send it
            </Button>
          ) : (
            <Button type="button" onClick={next} className="h-13 rounded-full px-8 text-base font-bold">
              Continue <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-left">
      <span className="mb-2 block text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <dt className="w-20 shrink-0 font-bold text-muted-foreground">{label}</dt>
      <dd className="flex-1 font-bold text-primary">{value || "—"}</dd>
    </div>
  );
}
