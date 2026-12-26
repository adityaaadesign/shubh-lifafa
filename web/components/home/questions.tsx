"use client";
import * as Accordion from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";

const ALL = [
  ["What if a guest gives cash?", "Add it to the same list. Each gift is marked cash or UPI."],
  ["Is it easy for older guests?", "There's nothing to install and no account to make. They scan, tap a few times and pay in their own UPI app. They can still give cash."],
  ["How do we know the money came?", "We can't see your bank. Check your bank app, then tick the gift in your list."],
  ["Can we save for something, like a home?", "Yes, one thing. Guests see how close you are in %, not in rupees."],
  ["What do we need to start?", "Your names, wedding date, UPI ID and a Google account."],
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
