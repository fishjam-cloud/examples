import { ArrowUpRight } from "lucide-react";

import fishjamLogo from "@/assets/fishjam-logo.svg";
import { cn } from "@/lib/utils";

// The top bar of the Fishjam site (fishjam.io): the logo, then links to the
// docs and to this example's code, on the header's cream.
const DOCS_URL = "https://fishjam.io/docs/tutorials/react-quick-start";
const CODE_URL =
  "https://github.com/fishjam-cloud/examples/tree/main/web-react/fishjam-chat";

const linkClass =
  "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-foreground transition-colors hover:bg-fishjam-yellow-30 focus-visible:bg-fishjam-yellow-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

type Props = {
  className?: string;
};

export const FishjamNav = ({ className }: Props) => (
  <nav
    className={cn(
      "flex min-h-18 items-center justify-between gap-4",
      className,
    )}
  >
    <a
      href="https://fishjam.io"
      target="_blank"
      rel="noopener noreferrer"
      className="flex-none rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <img
        src={fishjamLogo}
        alt="Fishjam"
        width={117}
        height={32}
        className="block h-8 w-[117px]"
      />
    </a>
    <div className="flex gap-1">
      <a
        href={DOCS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        Docs
        <ArrowUpRight className="size-4" aria-hidden />
      </a>
      <a
        href={CODE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        GitHub
        <ArrowUpRight className="size-4" aria-hidden />
      </a>
    </div>
  </nav>
);
