import { useState } from "react";
import { useForm } from "react-hook-form";

import { useFishjamId } from "@/lib/fishjamContext";

import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

type FormValues = {
  fishjamId: string;
  sandboxApiUrl: string;
};

export const ConnectForm = () => {
  const { fishjamId, setFishjamId, sandboxApiUrl, setSandboxApiUrl } =
    useFishjamId();
  const [isLocked, setIsLocked] = useState(!!fishjamId);

  const form = useForm<FormValues>({
    defaultValues: {
      fishjamId: fishjamId,
      sandboxApiUrl: sandboxApiUrl,
    },
  });

  function onSubmit(values: FormValues) {
    setIsLocked(true);
    setFishjamId(values.fishjamId);
    setSandboxApiUrl(values.sandboxApiUrl);
  }

  return (
    <Card className="flex-grow mt-4 w-full max-w-lg border-0">
      <CardContent className="space-y-2">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
          <div className="flex w-full items-end space-x-2">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="fishjam-id">
                Fishjam ID<span className="text-destructive">*</span>
              </Label>
              <Input
                id="fishjam-id"
                required
                {...form.register("fishjamId")}
                placeholder="Your Fishjam ID"
                disabled={isLocked}
              />
            </div>
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="sandbox-api-url">
                Sandbox API URL<span className="text-destructive">*</span>
              </Label>
              <Input
                id="sandbox-api-url"
                required
                {...form.register("sandboxApiUrl")}
                placeholder="Sandbox API URL"
                disabled={isLocked}
              />
            </div>
            {isLocked ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setIsLocked(false);
                }}
              >
                Change
              </Button>
            ) : (
              <Button type="button" onClick={form.handleSubmit(onSubmit)}>
                Submit
              </Button>
            )}
          </div>
          {form.formState.errors.fishjamId ? (
            <p className="text-destructive text-xs">
              {form.formState.errors.fishjamId.message}
            </p>
          ) : (
            <p className="text-muted-foreground text-xs">
              You can find both in the{" "}
              <a
                href="https://fishjam.io/app/"
                target="_blank"
                className="text-link underline"
              >
                Fishjam Dashboard
              </a>
              .
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
};
