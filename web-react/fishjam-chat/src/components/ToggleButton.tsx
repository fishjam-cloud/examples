import type { LucideIcon } from "lucide-react";
import type { ComponentProps, FC } from "react";

import { cn } from "@/lib/utils";

import { Button } from "./ui/button";

type Props = {
  isOn: boolean;
  Icon: LucideIcon;
  subject: string;
} & ComponentProps<typeof Button>;

export const ToggleButton: FC<Props> = ({ isOn, Icon, subject, ...props }) => {
  return (
    <Button
      {...props}
      type="button"
      variant={isOn ? "default" : "outline"}
      className={cn("space-x-2", props.className)}
    >
      <Icon />

      <span>
        {isOn ? "Disable" : "Enable"} {subject}
      </span>
    </Button>
  );
};
