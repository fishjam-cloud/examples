// fishjam-design-system 0.1.0 · registry/ui/badge.tsx
// Copied from the Fishjam design system by `pnpm sync`: change it there.
// sha256:693ad7150d497d8e769e504aab871729d5d0265e23830b3baab850fc54d343da
// Badge: a short label in a pill, told by its fill. Ink by default; "outline" is
// the pill on the page's own surface, with a light edge instead of an ink line.
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  [
    "inline-flex w-fit shrink-0 items-center justify-center gap-1.5",
    "rounded-full border border-transparent px-2.5 py-0.5",
    "text-xs font-semibold whitespace-nowrap",
    "[&>svg]:pointer-events-none [&>svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        destructive: "bg-destructive text-on-inverse",
        outline: "border-input text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge };
