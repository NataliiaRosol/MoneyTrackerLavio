import { useState, type ReactNode } from "react";
import { isSameDay } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { PopoverField } from "./PopoverField";
import { RangeCalendar, type DateRange } from "./RangeCalendar";
import type { Formatters } from "@/lib/format";
import { useFormatters } from "@/lib/useFormatters";
import { useTranslation } from "react-i18next";

type DateRangePreset = { label: string; range: DateRange };

type DateRangePickerProps = {
  label: ReactNode;
  value: DateRange | undefined;
  onChange: (range: DateRange | undefined) => void;
  placeholder?: ReactNode;
  // швидкий вибір збоку від календаря: «Цей місяць», «Останні 30 днів» тощо
  presets?: readonly DateRangePreset[];
  className?: string;
};

function formatRange(
  range: DateRange | undefined,
  formatShortDate: Formatters["formatShortDate"],
): string | null {
  if (!range?.from) return null;

  const from = formatShortDate(range.from);
  if (!range.to || isSameDay(range.from, range.to)) return from;
  return `${from} – ${formatShortDate(range.to)}`;
}

// діапазон із різних днів: вибір завершено
function isFullRange(range: DateRange | undefined): boolean {
  return !!range?.from && !!range.to && !isSameDay(range.from, range.to);
}

function isSameRange(a: DateRange | undefined, b: DateRange): boolean {
  return (
    !!a?.from &&
    !!a.to &&
    !!b.from &&
    !!b.to &&
    isSameDay(a.from, b.from) &&
    isSameDay(a.to, b.to)
  );
}

/** Поле з вибором періоду: тригер у вигляді Input/Select, календар діапазону в поповері. */
function DateRangePicker({
  label,
  value,
  onChange,
  placeholder,
  presets = [],
  className,
}: DateRangePickerProps) {
  const { t } = useTranslation();
  const { formatShortDate } = useFormatters();
  const [open, setOpen] = useState(false);

  const handleSelect = (next: DateRange | undefined, triggerDate: Date) => {
    // діапазон уже обрано — новий клік починає вибір заново, а не зсуває один із країв
    const range = isFullRange(value)
      ? { from: triggerDate, to: triggerDate }
      : next;
    onChange(range);
    if (isFullRange(range)) setOpen(false);
  };

  const apply = (range: DateRange | undefined) => {
    onChange(range);
    setOpen(false);
  };

  return (
    <PopoverField
      label={label}
      valueText={formatRange(value, formatShortDate)}
      placeholder={placeholder ?? t("common.notSelected")}
      icon={<CalendarIcon />}
      open={open}
      onOpenChange={setOpen}
      className={className}
      // на телефоні пресети над календарем, інакше поповер ширший за екран
      popupClassName="flex flex-col sm:flex-row"
    >
      <div className="flex flex-wrap gap-1 border-b border-surface p-2 sm:w-40 sm:flex-col sm:flex-nowrap sm:gap-0.5 sm:border-r sm:border-b-0">
        {presets.map((preset) => {
          const active = isSameRange(value, preset.range);

          return (
            <Button
              key={preset.label}
              variant="ghost"
              aria-pressed={active}
              onClick={() => apply(preset.range)}
              className={cn(
                "w-auto justify-start font-normal text-ink hover:bg-lilac sm:w-full",
                active && "bg-lilac font-medium text-primary",
              )}
            >
              {preset.label}
            </Button>
          );
        })}

        <Button
          variant="ghost"
          disabled={!value}
          onClick={() => apply(undefined)}
          className="w-auto justify-start font-normal text-muted hover:bg-lilac sm:mt-auto sm:w-full"
        >
          {t("common.clear")}
        </Button>
      </div>

      <RangeCalendar
        selected={value}
        onSelect={handleSelect}
        defaultMonth={value?.from}
        className="rounded-none border-0"
      />
    </PopoverField>
  );
}

export { DateRangePicker };
export type { DateRangePickerProps, DateRangePreset };
