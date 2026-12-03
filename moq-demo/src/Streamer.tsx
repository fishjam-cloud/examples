import { createSignal, Show } from "solid-js";
import "@moq/publish/ui";
import "@moq/publish/element";
import { CardHead } from "./CardHead";

interface Props {
  streamName: string;
  sandboxApiUrl: string;
}

export default function Streamer(props: Props) {
  let publishEl!: HTMLElement;
  const [connected, setConnected] = createSignal(false);
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal<string | undefined>(undefined);

  async function start() {
    setError(undefined);
    setLoading(true);
    try {
      const res = await fetch(
        `${props.sandboxApiUrl}/moq/${encodeURIComponent(props.streamName)}/publisher`,
      );
      if (!res.ok) throw new Error(await res.text());
      const { connection_url } = (await res.json()) as {
        connection_url: string;
      };
      publishEl.setAttribute("url", connection_url);
      publishEl.setAttribute("name", props.streamName);
      setConnected(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  function stop() {
    publishEl.removeAttribute("url");
    setConnected(false);
  }

  return (
    <section class="flex flex-col gap-6 rounded-2xl bg-card p-6 text-card-foreground">
      <CardHead
        title="Livestream Streamer"
        description="Start streaming to the room"
        icon={
          <>
            <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" />
            <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" />
            <circle cx="12" cy="12" r="2" />
            <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" />
            <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" />
          </>
        }
      />

      {/* Card content */}
      <div class="space-y-4">
        <Show when={error()}>
          <div class="flex items-start gap-2 rounded-xl bg-muted px-4 py-3 text-sm text-destructive">
            <span class="mt-0.5 shrink-0">⚠</span>
            <span>{error()}</span>
          </div>
        </Show>

        {/*
         * Publisher element is always in the DOM so the `ref` is valid before
         * the user clicks "Start Streaming". It is hidden via CSS until connected.
         */}
        <Show when={!connected()}>
          <div class="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-fishjam-yellow-20 text-sm text-soft">
            Camera preview will appear here
          </div>
        </Show>
        <div classList={{ hidden: !connected() }}>
          <moq-publish-ui>
            <moq-publish ref={publishEl}>
              <video
                muted
                autoplay
                style="width: 100%; height: auto; border-radius: var(--radii-xl);"
              />
            </moq-publish>
          </moq-publish-ui>
        </div>
      </div>

      {/* Card footer */}
      <div class="mt-auto">
        <Show
          when={connected()}
          fallback={
            <button
              type="button"
              onClick={start}
              disabled={!props.streamName || !props.sandboxApiUrl || loading()}
              class="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent text-base font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring h-12 w-full bg-primary px-4 text-primary-foreground hover:bg-primary-hover active:bg-primary-active"
            >
              {loading() ? "Connecting…" : "Start Streaming"}
            </button>
          }
        >
          <button
            type="button"
            onClick={stop}
            class="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent text-base font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring h-12 w-full bg-destructive px-4 text-on-inverse hover:bg-destructive/90"
          >
            Stop Streaming
          </button>
        </Show>
      </div>
    </section>
  );
}
