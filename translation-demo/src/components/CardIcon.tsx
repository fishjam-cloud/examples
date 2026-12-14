import type { LucideIcon } from "lucide-react";

// The light blue icon tile of the product cards on the Fishjam site.
export const CardIcon = ({ icon: Icon }: { icon: LucideIcon }) => (
  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-fishjam-blue-30">
    <Icon className="size-6" aria-hidden />
  </span>
);
