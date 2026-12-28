"use client";

import { cn } from "cn";
import { useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const examples = [
  { button: "When’s the next run?", answer: "Saturday at 8:30 am, from the boathouse." },
  { button: "How do I join?", answer: "Just turn up. Every pace is welcome." },
  { button: "Talk to an admin", answer: "Write your message here and an admin will reply." },
];

/** A small working bot. The chat and the fields show the same data, so an edit appears as you type. */
export function BotDemo() {
  const [routes, setRoutes] = useState(examples);
  const [active, setActive] = useState(0);
  const current = routes[active];

  function edit(change: Partial<(typeof examples)[number]>) {
    setRoutes(routes.map((route, index) => (index === active ? { ...route, ...change } : route)));
  }

  return (
    <div className="grid overflow-hidden rounded-2xl border bg-card text-left md:grid-cols-2">
      <section aria-labelledby="demo-chat" className="flex flex-col bg-muted p-5 sm:p-8">
        <h2 id="demo-chat" className="font-semibold">
          Tap a question
        </h2>
        <div
          className="mt-5 flex flex-1 flex-col gap-2"
          aria-live="polite"
          aria-relevant="additions"
        >
          <Bubble>Hi! What would you like to know?</Bubble>
          <Bubble key={`q${active}`} mine>
            {current.button || "…"}
          </Bubble>
          <Bubble key={`a${active}`}>{current.answer || "…"}</Bubble>
        </div>
        <div className="mt-6 grid gap-2" role="group" aria-label="The bot’s buttons">
          {routes.map((route, index) => (
            <button
              key={index}
              type="button"
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className={cn(
                "min-h-11 rounded-xl border bg-card px-4 py-2 font-medium break-words transition-colors outline-none hover:border-foreground/40 focus-visible:ring-3 focus-visible:ring-ring",
                index === active && "border-foreground hover:border-foreground",
              )}
            >
              {route.button || "…"}
            </button>
          ))}
        </div>
      </section>
      <section
        aria-labelledby="demo-edit"
        className="flex flex-col border-t p-5 sm:p-8 md:border-t-0 md:border-l"
      >
        <h2 id="demo-edit" className="font-semibold">
          Now change the answer
        </h2>
        <div className="mt-5 flex flex-1 flex-col gap-5">
          <Field>
            <FieldLabel htmlFor="demo-button">When someone taps</FieldLabel>
            <Input
              id="demo-button"
              maxLength={40}
              autoComplete="off"
              value={current.button}
              onChange={(event) => edit({ button: event.target.value })}
            />
          </Field>
          <Field className="flex-1">
            <FieldLabel htmlFor="demo-answer">The bot replies</FieldLabel>
            <textarea
              id="demo-answer"
              maxLength={200}
              value={current.answer}
              onChange={(event) => edit({ answer: event.target.value })}
              className="min-h-32 w-full flex-1 resize-none rounded-lg border border-input bg-transparent px-3 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </Field>
        </div>
      </section>
    </div>
  );
}

function Bubble({ mine = false, children }: { mine?: boolean; children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "max-w-[85%] rounded-2xl px-4 py-2.5 break-words",
        mine ? "self-end bg-sent text-white" : "self-start bg-card",
      )}
    >
      {children}
    </p>
  );
}
