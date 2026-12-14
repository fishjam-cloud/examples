import fishjamLogo from "./assets/fishjam-logo.svg";

// The top bar of the Fishjam site (fishjam.io): the logo, then links to the
// docs and to this example's code, on the header's cream.
const DOCS_URL = "https://fishjam.io/docs/tutorials/moq";
const CODE_URL = "https://github.com/fishjam-cloud/examples/tree/main/moq-demo";

const linkClass =
  "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-foreground transition-colors hover:bg-fishjam-yellow-30 focus-visible:bg-fishjam-yellow-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function ArrowUpRight() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      class="size-4 flex-none"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </svg>
  );
}

export function FishjamNav(props: { class?: string }) {
  return (
    <nav
      class={`flex min-h-18 items-center justify-between gap-4 ${props.class ?? ""}`}
    >
      <a
        href="https://fishjam.io"
        target="_blank"
        rel="noopener noreferrer"
        class="flex-none rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <img
          src={fishjamLogo}
          alt="Fishjam"
          width="117"
          height="32"
          class="block h-8 w-[117px]"
        />
      </a>
      <div class="flex gap-1">
        <a
          href={DOCS_URL}
          target="_blank"
          rel="noopener noreferrer"
          class={linkClass}
        >
          Docs
          <ArrowUpRight />
        </a>
        <a
          href={CODE_URL}
          target="_blank"
          rel="noopener noreferrer"
          class={linkClass}
        >
          GitHub
          <ArrowUpRight />
        </a>
      </div>
    </nav>
  );
}
