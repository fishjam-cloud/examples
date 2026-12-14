import { createSignal, Show } from "solid-js";
import Streamer from "./Streamer";
import Viewer from "./Viewer";
import { SANDBOX_API_URL as configSandboxApiUrl } from "./config";
import { CardHead } from "./CardHead";
import { FishjamNav } from "./FishjamNav";

const inputClass =
  "flex h-12 w-full min-w-0 rounded-md border border-input bg-transparent px-4 py-2 text-base text-foreground transition-shadow outline-none placeholder:text-placeholder focus-visible:ring-2 focus-visible:ring-ring";

export default function App() {
  const [streamName, setStreamName] = createSignal("my-stream");
  const [sandboxApiUrl, setSandboxApiUrl] = createSignal(configSandboxApiUrl);

  // The look of the Fishjam site: a cream header band, a light blue band below
  // it, and white cards on it.
  return (
    <div class="min-h-screen bg-fishjam-blue-20">
      <header class="bg-fishjam-yellow-20 pb-12">
        {/* The bar lines up with the cards below. */}
        <FishjamNav class="mx-auto w-[min(100%-32px,1280px)]" />
        <div class="mt-8 flex flex-col items-center gap-3 px-4 text-center">
          <span class="inline-flex h-7 items-center rounded-full bg-surface px-3 text-xs leading-none font-bold tracking-wide whitespace-nowrap">
            MoQ example
          </span>
          <h1 class="text-3xl leading-snug font-medium sm:text-4xl">
            MoQ Livestream Demo
          </h1>
          <p class="max-w-xl text-muted-foreground">
            Broadcast and view live streams over MoQ
          </p>
        </div>
      </header>

      <main class="mx-auto flex w-[min(100%-32px,1280px)] flex-col gap-6 py-8">
        <section class="flex flex-col gap-5 rounded-2xl bg-card p-6 text-card-foreground">
          <CardHead
            title="Stream"
            description="The streamer and the viewer both use this name."
            icon={
              <>
                <path d="M20 7h-9" />
                <path d="M14 17H5" />
                <circle cx="17" cy="17" r="3" />
                <circle cx="7" cy="7" r="3" />
              </>
            }
          />
          <div class="grid gap-4 md:grid-cols-2">
            <div class="space-y-2">
              <label class="text-sm leading-snug font-medium" for="stream-name">
                Stream name
              </label>
              <input
                id="stream-name"
                type="text"
                value={streamName()}
                onInput={(e) => setStreamName(e.currentTarget.value)}
                placeholder="my-stream"
                class={inputClass}
              />
            </div>
            <Show when={!configSandboxApiUrl}>
              <div class="space-y-2">
                <label
                  class="text-sm leading-snug font-medium"
                  for="sandbox-api-url"
                >
                  Sandbox API URL
                </label>
                <input
                  id="sandbox-api-url"
                  type="text"
                  value={sandboxApiUrl()}
                  onInput={(e) => setSandboxApiUrl(e.currentTarget.value)}
                  placeholder="https://fishjam.io/api/v1/connect/<id>/room-manager"
                  class={inputClass}
                />
              </div>
            </Show>
          </div>
        </section>

        <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Streamer streamName={streamName()} sandboxApiUrl={sandboxApiUrl()} />
          <Viewer streamName={streamName()} sandboxApiUrl={sandboxApiUrl()} />
        </div>
      </main>
    </div>
  );
}
