"use client";
import { ActionIcon, Drawer } from "@mantine/core";
import { IconX } from "@tabler/icons-react";

/** Glass bottom sheet (centered card on larger screens). */
export default function Sheet({
  opened,
  onClose,
  eyebrow,
  title,
  children,
}: {
  opened: boolean;
  onClose: () => void;
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Drawer opened={opened} onClose={onClose}>
      <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-white/15 md:hidden" />
      <header className="flex items-start justify-between gap-4 px-6 pt-5 pb-4">
        <div className="flex flex-col gap-1">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 className="font-serif text-3xl leading-none text-white">
            {title}
          </h2>
        </div>
        <ActionIcon
          size="lg"
          variant="subtle"
          color="gray"
          aria-label="Close"
          onClick={onClose}
          className="-mr-2 text-fg-subtle"
        >
          <IconX size={20} />
        </ActionIcon>
      </header>
      <div className="px-6 pb-[calc(1.5rem+var(--safe-bottom))]">{children}</div>
    </Drawer>
  );
}
