import type { FC, PropsWithChildren } from "react";
import { Toaster } from "@/components/ui/sonner";

const Layout: FC<PropsWithChildren> = (props) => {
  return (
    <main className="flex h-dvh w-screen bg-fishjam-yellow-20">
      {props.children}

      <Toaster />
    </main>
  );
};

export default Layout;
