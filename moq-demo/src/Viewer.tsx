import { createSignal, Show } from "solid-js";
import "@moq/watch/ui";
import "@moq/watch/element";
import { CardHead } from "./CardHead";

interface Props {
  streamName: string;
  sandboxApiUrl: string;
}

export default function Viewer(props: Props) {
  let watchEl!: HTMLElement;
  const [connected, setConnected] = createSignal(false);
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal<string | undefined>(undefined);

  async function connect() {
    setError(undefined);
    setLoading(true);
    try {
      const res = await fetch(
        `${props.sandboxApiUrl}/moq/${encodeURIComponent(props.streamName)}/subscriber`,
      );
      if (!res.ok) throw new Error(await res.text());
      const { connection_url } = (await res.json()) as {
        connection_url: string;
      };
      watchEl.setAttribute("url", connection_url);
      watchEl.setAttribute("name", props.streamName);
      setConnected(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  function disconnect() {
    watchEl.removeAttribute("url");
    setConnected(false);
  }

  return (
    <section class="flex flex-col gap-6 rounded-2xl bg-card p-6 text-card-foreground">
      <CardHead
        title="Livestream Viewer"
        description="Watch the live stream"
        icon={
          <>
            <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
            <circle cx="12" cy="12" r="3" />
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

        <div class="space-y-2">
          {/*
           * Video area — placeholder shown before connect; watch element is
           * always in the DOM so `ref` is valid before the user clicks Connect.
           */}
          <Show when={!connected()}>
            <div class="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-fishjam-yellow-20 text-sm text-soft">
              Stream will appear here
            </div>
          </Show>
          <div classList={{ hidden: !connected() }}>
            <moq-watch-ui>
              <moq-watch ref={watchEl} muted jitter="100" reload>
                <canvas style="width: 100%; height: auto; border-radius: var(--radii-xl);" />
              </moq-watch>
            </moq-watch-ui>
          </div>
        </div>
      </div>

      {/* Card footer */}
      <div class="mt-auto">
        <Show
          when={connected()}
          fallback={
            <button
              type="button"
              onClick={connect}
              disabled={!props.streamName || !props.sandboxApiUrl || loading()}
              class="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent text-base font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring h-12 w-full bg-primary px-4 text-primary-foreground hover:bg-primary-hover active:bg-primary-active"
            >
              {loading() ? "Connecting…" : "Connect to Stream"}
            </button>
          }
        >
          <button
            type="button"
            onClick={disconnect}
            class="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent text-base font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring h-12 w-full bg-destructive px-4 text-on-inverse hover:bg-destructive/90"
          >
            Disconnect
          </button>
        </Show>
      </div>
    </section>
  );
}
