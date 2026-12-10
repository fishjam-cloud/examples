import { ConnectForm } from "./ConnectForm";

export const Header = () => {
  return (
    <div className="mt-8 flex flex-col items-center gap-3 px-4 text-center sm:px-8">
      <span className="inline-flex h-7 items-center rounded-full bg-surface px-3 text-xs leading-none font-bold tracking-wide whitespace-nowrap">
        React SDK example
      </span>

      <h1 className="text-3xl leading-snug font-medium tracking-tight text-foreground sm:text-4xl">
        Fishjam Livestream Demo
      </h1>

      <p className="text-soft">Broadcast and view live streams with Fishjam</p>

      <ConnectForm />
    </div>
  );
};
