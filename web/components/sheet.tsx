"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { clsx } from "clsx";
import { Drawer } from "vaul";
import { useWide } from "@/lib/use-wide";

type Props = { open: boolean; onClose(): void; title: React.ReactNode; hideTitle?: boolean; children: React.ReactNode; className?: string; alwaysBottom?: boolean };

/** Tapping a note that is showing (Undo, for example) is not a tap outside the sheet. */
const notNotes = (e: { target: EventTarget | null; preventDefault(): void; detail?: { originalEvent?: Event } }) => { const t = (e.detail?.originalEvent?.target ?? e.target) as HTMLElement | null; if (t?.closest?.("[data-sonner-toaster]")) e.preventDefault(); };

/** When a sheet opens, the focus goes to its title so a screen reader reads it, or straight to a field marked data-first, with the cursor at the end. */
function begin(e: Event) {
  e.preventDefault(); const box = e.currentTarget as HTMLElement, field = box.querySelector<HTMLTextAreaElement>("[data-first]");
  (field ?? box.querySelector<HTMLElement>(".sh-t"))?.focus({ preventScroll: true }); field?.setSelectionRange(field.value.length, field.value.length);
}

/** A sheet that rises from the bottom on phones and follows the finger; a card in the middle on computers. */
export function Sheet({ open, onClose, title, hideTitle, children, className, alwaysBottom }: Props) {
  const wide = useWide() && !alwaysBottom, change = (o: boolean) => { if (!o) onClose(); };
  if (wide) return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Portal>
        <Dialog.Overlay className="sh-over fade" />
        <Dialog.Content className={clsx("sh sh-mid", className)} aria-describedby={undefined} onOpenAutoFocus={begin} onPointerDownOutside={notNotes} onInteractOutside={notNotes}>
          <Dialog.Title className={clsx("sh-t", hideTitle && "sr")} tabIndex={-1}>{title}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
  return (
    <Drawer.Root open={open} onOpenChange={change}>
      <Drawer.Portal>
        <Drawer.Overlay className="sh-over" />
        <Drawer.Content className={clsx("sh", className)} aria-describedby={undefined} onOpenAutoFocus={begin} onPointerDownOutside={notNotes} onInteractOutside={notNotes}>
          <Drawer.Handle className="sh-grab" />
          <div className="sh-in">
            <Drawer.Title className={clsx("sh-t", hideTitle && "sr")} tabIndex={-1}>{title}</Drawer.Title>
            {children}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
