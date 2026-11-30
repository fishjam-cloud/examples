import Smelter, { setWasmBundleUrl } from "@swmansion/smelter-web-wasm";
import { useEffect, useState } from "react";

import { FADE_SHADER_ID, FISHJAM_LOGO_ID } from "../config";
import fadeShader from "../shaders/fade.wgsl?raw";

setWasmBundleUrl("/assets/smelter.wasm");

const publicUrl = (path: string) => new URL(path, window.location.origin).href;

export const useSmelter = () => {
  const [smelter, setSmelter] = useState<Smelter>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    const newSmelter = new Smelter();
    let cancel = false;

    const promise = (async () => {
      await newSmelter.init();
      // What the scene draws with: the fade shader, the fonts as TTF (Smelter
      // draws text itself and cannot read the page's WOFF2) and the logo.
      await Promise.all([
        newSmelter.registerShader(FADE_SHADER_ID, { source: fadeShader }),
        newSmelter.registerFont(publicUrl("/fonts/DMSans-Regular.ttf")),
        newSmelter.registerFont(publicUrl("/fonts/DMSans-Bold.ttf")),
        newSmelter.registerImage(FISHJAM_LOGO_ID, {
          assetType: "svg",
          url: publicUrl("/fishjam-logo.svg"),
        }),
      ]);
      await newSmelter.start();
      if (!cancel) setSmelter(newSmelter);
    })();

    // Report a failed start, so the page can say why the camera cannot start.
    promise.catch((e: unknown) => {
      console.error(e);
      if (!cancel) setError(e instanceof Error ? e.message : String(e));
    });

    return () => {
      cancel = true;
      promise.catch(() => {}).then(() => newSmelter?.terminate());
    };
  }, []);

  return { smelter, error };
};
