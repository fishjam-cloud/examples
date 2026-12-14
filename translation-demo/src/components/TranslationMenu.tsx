import { Check, Languages, Loader2, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { formatProviderLabel } from "@/utils/translation";
import type { TranslationOption } from "@/utils/types";

type TranslationMenuItemProps = {
  option: TranslationOption;
  selected: boolean;
  onSelect: () => void;
};

const TranslationMenuItem = ({
  option,
  selected,
  onSelect,
}: TranslationMenuItemProps) => {
  const Icon = option.status === "active" ? Languages : Plus;

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-hidden transition hover:bg-accent focus:bg-accent",
        selected && "bg-accent",
      )}
    >
      <Icon size={14} className="shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate">{option.label}</span>
      <span className="shrink-0 text-xs font-semibold text-muted-foreground uppercase">
        {formatProviderLabel(option.provider)}
      </span>
      {selected && <Check size={14} className="shrink-0 text-foreground" />}
    </button>
  );
};

type Props = {
  translations: TranslationOption[];
  selectedKey?: string;
  onSelect: (translationKey: string | undefined) => void;
  // A newly selected language is warming up; the previous audio still plays until it's ready.
  audioLoading?: boolean;
};

// Language picker for the stream: choose the original audio or one of the available/requestable
// translations. Built on the Radix Popover, which handles portalling, collision-aware
// positioning, outside-click/Escape dismissal, and focus management for us.
export const TranslationMenu = ({
  translations,
  selectedKey,
  onSelect,
  audioLoading,
}: Props) => {
  const [open, setOpen] = useState(false);
  const [languageQuery, setLanguageQuery] = useState("");

  const selectedTranslation = selectedKey
    ? translations.find((option) => option.key === selectedKey)
    : undefined;
  const selectedTranslationPending =
    selectedTranslation?.status === "requestable";

  const activeTranslations = useMemo(
    () => translations.filter((option) => option.status === "active"),
    [translations],
  );
  const requestableTranslations = useMemo(
    () => translations.filter((option) => option.status === "requestable"),
    [translations],
  );
  const filteredRequestableTranslations = useMemo(() => {
    const needle = languageQuery.trim().toLowerCase();

    if (!needle) {
      return requestableTranslations;
    }

    return requestableTranslations.filter(
      (option) =>
        option.label.toLowerCase().includes(needle) ||
        option.language.toLowerCase().includes(needle) ||
        formatProviderLabel(option.provider).toLowerCase().includes(needle),
    );
  }, [languageQuery, requestableTranslations]);

  const select = (translationKey: string | undefined) => {
    onSelect(translationKey);
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        // Reset the search each time the menu closes so it reopens clean.
        if (!next) {
          setLanguageQuery("");
        }
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex h-7 max-w-56 items-center gap-1 rounded-md bg-fishjam-almost-black/50 px-2 text-xs font-semibold text-white outline-hidden hover:bg-fishjam-almost-black/70 focus-visible:ring-2 focus-visible:ring-white"
        >
          <Languages size={14} className="shrink-0" />
          <span className="min-w-0 truncate">
            {selectedTranslation?.label ?? "Original"}
          </span>
          {(selectedTranslationPending || audioLoading) && (
            <Loader2 className="shrink-0 animate-spin" size={12} />
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        aria-label="Audio language"
        collisionPadding={8}
        className="max-h-(--radix-popover-content-available-height) overflow-y-auto p-2"
      >
        <button
          type="button"
          aria-pressed={!selectedTranslation}
          onClick={() => select(undefined)}
          className={cn(
            "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-hidden transition hover:bg-accent focus:bg-accent",
            !selectedTranslation && "bg-accent",
          )}
        >
          <Languages size={14} className="shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate">Original</span>
          {!selectedTranslation && (
            <Check size={14} className="shrink-0 text-foreground" />
          )}
        </button>

        {activeTranslations.length > 0 && (
          <div className="mt-2">
            <p className="px-2 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Active
            </p>
            <div className="space-y-0.5">
              {activeTranslations.map((option) => (
                <TranslationMenuItem
                  key={option.key}
                  option={option}
                  selected={selectedTranslation?.key === option.key}
                  onSelect={() => select(option.key)}
                />
              ))}
            </div>
          </div>
        )}

        {requestableTranslations.length > 0 && (
          <div className="mt-2 border-t border-border pt-2">
            <div className="relative">
              <Search
                size={14}
                className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                value={languageQuery}
                onChange={(event) => setLanguageQuery(event.target.value)}
                aria-label="Search languages"
                className="h-8 pr-2 pl-7 text-sm"
                placeholder="Search languages"
              />
            </div>

            {selectedTranslationPending && (
              <div className="mt-2 flex items-center gap-2 rounded-sm bg-fishjam-yellow-30 px-2 py-1.5 text-xs font-medium text-fishjam-almost-black">
                <Loader2 className="shrink-0 animate-spin" size={12} />
                <span className="min-w-0 truncate">
                  {selectedTranslation.label} waiting for catalog
                </span>
              </div>
            )}

            <div className="mt-2 max-h-64 space-y-0.5 overflow-y-auto pr-1">
              {filteredRequestableTranslations.length > 0 ? (
                filteredRequestableTranslations.map((option) => (
                  <TranslationMenuItem
                    key={option.key}
                    option={option}
                    selected={selectedTranslation?.key === option.key}
                    onSelect={() => select(option.key)}
                  />
                ))
              ) : (
                <p className="px-2 py-2 text-sm text-muted-foreground">
                  No matching languages
                </p>
              )}
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};
