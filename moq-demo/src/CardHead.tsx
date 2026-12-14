import type { JSX } from "solid-js";

interface Props {
  title: string;
  description: string;
  // The inside of a 24×24 stroke icon, drawn on a blue tile.
  icon: JSX.Element;
}

// A card's heading, like the product cards of the Fishjam site.
export function CardHead(props: Props) {
  return (
    <div class="flex items-center gap-4">
      <span class="grid size-10 flex-none place-items-center rounded-xl bg-fishjam-blue-30">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="size-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          {props.icon}
        </svg>
      </span>
      <div class="min-w-0">
        <h2 class="text-lg leading-snug font-semibold">{props.title}</h2>
        <p class="mt-1 text-sm text-soft">{props.description}</p>
      </div>
    </div>
  );
}
