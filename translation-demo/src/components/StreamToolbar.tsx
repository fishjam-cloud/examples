import { Button } from "@/components/ui/button";

type Props = {
  onDisconnect: () => void;
};

export const StreamToolbar = ({ onDisconnect }: Props) => {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-8 bg-fishjam-blue-20 px-8 py-8">
      <Button variant="destructive" onClick={onDisconnect}>
        Disconnect
      </Button>
    </footer>
  );
};
