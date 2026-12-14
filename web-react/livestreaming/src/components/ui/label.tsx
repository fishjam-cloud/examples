// fishjam-design-system 0.1.0 · registry/ui/label.tsx
// Copied from the Fishjam design system by `pnpm sync`: change it there.
// sha256:2debd851eca737d28de519cd3f29c24e62a0212fb3672f9974b88a1a49cd8fd0
// Label: the name of a form field.
import * as LabelPrimitive from "@radix-ui/react-label";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

function Label({
  className,
  ...props
}: ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-snug font-medium text-foreground select-none",
        "group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50",
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
