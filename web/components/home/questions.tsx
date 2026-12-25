"use client";
import * as Accordion from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";

const ALL = [
  ["What if a guest gives cash?", "That's fine. Add it to the same list."],
  ["Is it easy for older guests?", "Yes. It takes a few taps, and there's nothing to install. They can also give cash."],
  ["How do we know the money came?", "We can't see your bank. Check your bank app, then tick the gift in your list."],
  ["Can we save for something, like a home?", "Yes, one thing. Guests see how close you are in %, not in rupees."],
  ["What do we need to start?", "Your names, wedding date, UPI ID and mobile number."],
];
export function Questions() {
  return (
    <Accordion.Root type="single" collapsible className="qa">
      {ALL.map(([q, a]) => (
        <Accordion.Item key={q} value={q}>
          <Accordion.Header><Accordion.Trigger>{q}<Plus size={22} aria-hidden="true" /></Accordion.Trigger></Accordion.Header>
          <Accordion.Content className="qa-a"><p>{a}</p></Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
