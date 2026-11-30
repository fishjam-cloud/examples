import { ConnectForm } from "./ConnectForm";

export const Header = () => {
  return (
    <div className="flex space-y-2 flex-col items-center">
      <h1 className="text-3xl font-medium tracking-tight text-foreground">
        Fishjam Livestream Demo
      </h1>

      <p className="text-soft">Broadcast and view live streams with Fishjam</p>

      <ConnectForm />
    </div>
  );
};
