"use client";

import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { ArrowLeftRight, Check, LockKeyhole } from "lucide-react";
import { es } from "react-day-picker/locale";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Skeleton } from "@/components/ui/skeleton";
import { PUBLIC_SLOT_MINUTES } from "@/lib/public-booking-input";
import { calendarDate, civilDate } from "@/lib/agenda-navigation";

type BusinessHour = {
  dayOfWeek: number;
  opensMinute: number;
  closesMinute: number;
};

type Props = {
  date: string;
  today: string;
  lastDate: string;
  openDays: number[];
  businessHours: BusinessHour[];
  durationMinutes: number;
  slots: string[];
  selectedTime: string;
  loading: boolean;
  error: string | undefined;
  onSelectDate: (date: string) => void;
  onSelectTime: (time: string) => void;
  onRetry: () => void;
  onContinue: () => void;
};

function minuteLabel(minute: number) {
  return `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
}

function selectedDateLabel(date: string) {
  const label = new Intl.DateTimeFormat("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(calendarDate(date));
  return label.charAt(0).toLocaleUpperCase("es-CL") + label.slice(1);
}

function shiftCivilDate(date: string, days: number) {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function mondayOfWeek(date: string) {
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  return shiftCivilDate(date, -((weekday + 6) % 7));
}

function weekRangeLabel(start: string) {
  const end = shiftCivilDate(start, 6);
  const startsAtMonthBoundary = start.slice(0, 7) !== end.slice(0, 7);
  const startLabel = new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    ...(startsAtMonthBoundary ? { month: "short" as const } : {}),
    timeZone: "UTC",
  }).format(new Date(`${start}T12:00:00Z`));
  const endLabel = new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${end}T12:00:00Z`));
  return `${startLabel}–${endLabel}`;
}

function weekdayLabel(date: string) {
  const label = new Intl.DateTimeFormat("es-CL", {
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`)).replace(/\.$/, "");
  return label.charAt(0).toLocaleUpperCase("es-CL") + label.slice(1);
}

function accessibleDateLabel(date: string) {
  return new Intl.DateTimeFormat("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

function candidateTimes(date: string, durationMinutes: number, businessHours: BusinessHour[]) {
  if (!date || durationMinutes <= 0) return [];
  const dayOfWeek = new Date(`${date}T12:00:00Z`).getUTCDay();
  const hours = businessHours.find(item => item.dayOfWeek === dayOfWeek);
  if (!hours) return [];

  const first = Math.ceil(hours.opensMinute / PUBLIC_SLOT_MINUTES) * PUBLIC_SLOT_MINUTES;
  const times: string[] = [];
  for (let minute = first; minute + durationMinutes <= hours.closesMinute; minute += PUBLIC_SLOT_MINUTES) {
    times.push(minuteLabel(minute));
  }
  return times;
}

export function BookingSchedule({
  date,
  today,
  lastDate,
  openDays,
  businessHours,
  durationMinutes,
  slots,
  selectedTime,
  loading,
  error,
  onSelectDate,
  onSelectTime,
  onRetry,
  onContinue,
}: Props) {
  const calendarPanelRef = useRef<HTMLElement | null>(null);
  const mobileTouchStart = useRef<{ x: number; y: number } | null>(null);
  const mobileSwipe = useRef(false);
  const [calendarPanelHeight, setCalendarPanelHeight] = useState<number | null>(null);
  const [mobileWeekStart, setMobileWeekStart] = useState(() => mondayOfWeek(date || today));
  const times = candidateTimes(date, durationMinutes, businessHours);
  const available = new Set(slots);
  const dateLabel = date ? selectedDateLabel(date) : "";
  const previousWeekStart = shiftCivilDate(mobileWeekStart, -7);
  const nextWeekStart = shiftCivilDate(mobileWeekStart, 7);
  const mobileWeekDays = Array.from({ length: 7 }, (_, index) => shiftCivilDate(mobileWeekStart, index));
  const canShowPreviousWeek = shiftCivilDate(previousWeekStart, 6) >= today;
  const canShowNextWeek = nextWeekStart <= lastDate;

  function selectDate(value: string) {
    setMobileWeekStart(mondayOfWeek(value));
    onSelectDate(value);
  }

  function changeMobileWeek(offset: number) {
    setMobileWeekStart(shiftCivilDate(mobileWeekStart, offset * 7));
    onSelectDate("");
  }

  function handleMobileTouchStart(event: TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    mobileSwipe.current = false;
    if (touch) mobileTouchStart.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleMobileTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = mobileTouchStart.current;
    const touch = event.changedTouches[0];
    mobileTouchStart.current = null;
    if (!start || !touch) return;

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;

    mobileSwipe.current = true;
    if (deltaX < 0 && canShowNextWeek) changeMobileWeek(1);
    if (deltaX > 0 && canShowPreviousWeek) changeMobileWeek(-1);
  }

  useEffect(() => {
    const panel = calendarPanelRef.current;
    if (!panel || typeof ResizeObserver === "undefined") return;

    const measure = () => setCalendarPanelHeight(Math.round(panel.getBoundingClientRect().height));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  const scheduleStyle = calendarPanelHeight
    ? ({ "--booking-calendar-panel-height": `${calendarPanelHeight}px` } as CSSProperties)
    : undefined;

  return (
    <section className="space-y-4" aria-labelledby="booking-schedule-title">
      <div>
        <h2 id="booking-schedule-title" className="text-lg font-medium">Elige fecha y hora</h2>
        <p className="mt-1 text-sm text-muted-foreground">Selecciona un día y luego un bloque disponible.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(18rem,0.9fr)_minmax(20rem,1.1fr)]" style={scheduleStyle}>
        <section ref={calendarPanelRef} className="min-w-0 rounded-xl border bg-background p-3 sm:p-4 md:self-start" aria-label="Calendario de fechas">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-medium">Fecha</h3>
              <p className="text-xs text-muted-foreground">Hasta 90 días</p>
            </div>
            {date && <p className="max-w-[12rem] truncate text-right text-xs font-medium text-foreground">{dateLabel}</p>}
          </div>
          <div className="hidden justify-center md:flex">
            <Calendar
              mode="single"
              locale={es}
              weekStartsOn={1}
              today={calendarDate(today)}
              defaultMonth={calendarDate(date || today)}
              selected={date ? calendarDate(date) : undefined}
              startMonth={calendarDate(today)}
              endMonth={calendarDate(lastDate)}
              disabled={value => civilDate(value) < today || civilDate(value) > lastDate || !openDays.includes(value.getDay())}
              onSelect={value => {
                if (value) selectDate(civilDate(value));
              }}
              className="max-w-full p-0 [--cell-size:2.65rem]"
            />
          </div>
          <div className="space-y-3 md:hidden" aria-label="Calendario semanal">
            <div className="flex items-center justify-between gap-2">
              <span className="min-w-0 text-xs font-medium capitalize tabular-nums">{weekRangeLabel(mobileWeekStart)}</span>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-[0.65rem] text-muted-foreground">
                <ArrowLeftRight className="size-3" aria-hidden="true" />
                Desliza para cambiar
              </span>
            </div>
            <div
              className="grid grid-cols-7 gap-1 touch-pan-y"
              role="group"
              aria-label={`Semana ${weekRangeLabel(mobileWeekStart)}. Desliza horizontalmente para cambiar de semana.`}
              onTouchStart={handleMobileTouchStart}
              onTouchEnd={handleMobileTouchEnd}
              onTouchCancel={() => { mobileTouchStart.current = null; }}
              onClickCapture={event => {
                if (!mobileSwipe.current) return;
                event.preventDefault();
                event.stopPropagation();
                mobileSwipe.current = false;
              }}
            >
              {mobileWeekDays.map(day => {
                const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
                const isOpen = openDays.includes(weekday);
                const inRange = day >= today && day <= lastDate;
                const isSelected = date === day;
                const isToday = today === day;
                return (
                  <Button
                    key={day}
                    type="button"
                    variant={isSelected ? "default" : "ghost"}
                    size="sm"
                    disabled={!isOpen || !inRange}
                    aria-label={`${accessibleDateLabel(day)}${!isOpen ? ", cerrado" : !inRange ? ", fuera del periodo de reserva" : ""}`}
                    aria-pressed={isSelected}
                    data-day={calendarDate(day).toLocaleDateString(es.code)}
                    className={`h-auto min-h-[4.25rem] min-w-0 flex-col gap-1 rounded-lg border px-0.5 py-2 ${
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : isOpen && inRange
                          ? isToday
                            ? "border-border bg-muted/50 text-foreground hover:bg-muted"
                            : "border-border bg-background text-foreground hover:bg-muted/50"
                          : "border-transparent bg-muted/30 text-muted-foreground disabled:opacity-50"
                    }`}
                    onClick={() => selectDate(day)}
                  >
                    <span className="text-[0.65rem] font-normal leading-none">{weekdayLabel(day)}</span>
                    <span className="text-sm font-medium tabular-nums">{Number(day.slice(-2))}</span>
                  </Button>
                );
              })}
            </div>
            <div className="sr-only">
              <button type="button" disabled={!canShowPreviousWeek} onClick={() => changeMobileWeek(-1)}>Semana anterior</button>
              <button type="button" disabled={!canShowNextWeek} onClick={() => changeMobileWeek(1)}>Semana siguiente</button>
            </div>
          </div>
        </section>

        <section className="min-w-0 rounded-xl border bg-background p-3 sm:p-4 md:flex md:h-[var(--booking-calendar-panel-height)] md:min-h-0 md:flex-col md:overflow-hidden" aria-label="Horarios">
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 md:flex-none">
            <div>
              <h3 className="text-sm font-medium">{date ? "Horarios" : "Disponibilidad"}</h3>
              {date && <p className="text-xs text-muted-foreground">{dateLabel}</p>}
            </div>
            {date && (
              <span className="rounded-full border bg-background px-2.5 py-1 text-xs tabular-nums text-muted-foreground" aria-live="polite">
                {loading ? "Buscando…" : `${slots.length} ${slots.length === 1 ? "disponible" : "disponibles"}`}
              </span>
            )}
          </div>

          <div className="mt-2 md:min-h-0 md:flex-1 md:overflow-y-auto" aria-live="polite">
            {!date ? (
              <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-lg bg-muted/30 px-5 text-center">
                <span className="text-sm font-medium">Primero elige una fecha</span>
                <span className="text-xs text-muted-foreground">Los horarios se mostrarán aquí, en orden.</span>
              </div>
            ) : loading ? (
              <div className="space-y-2.5" aria-label="Cargando horarios">
                {[0, 1, 2, 3, 4].map(item => <Skeleton key={item} className="h-12 w-full rounded-lg" />)}
              </div>
            ) : error ? (
              <div className="flex min-h-40 flex-col items-center justify-center gap-3 px-4 text-center">
                <p className="text-sm text-muted-foreground">{error}</p>
                <Button type="button" variant="outline" className="min-h-10" onClick={onRetry}>Reintentar</Button>
              </div>
            ) : times.length ? (
              <div className="space-y-2 md:pr-1" aria-label={`Horarios del ${dateLabel}`}>
                {times.map(time => {
                  const isAvailable = available.has(time);
                  const isSelected = selectedTime === time;
                  return (
                    <div key={time} className="grid grid-cols-[3.5rem_0.75rem_minmax(0,1fr)] items-center gap-x-2">
                      <time className={`text-right text-sm font-medium tabular-nums ${isAvailable ? "text-foreground" : "text-muted-foreground"}`} dateTime={`${date}T${time}`}>
                        {time}
                      </time>
                      <span className="relative flex h-full min-h-12 items-center justify-center" aria-hidden="true">
                        <span className="absolute inset-y-[-0.4rem] w-px bg-border" />
                        <span className={`relative z-10 size-2 rounded-full ${isAvailable ? "bg-primary" : "bg-muted-foreground/40"}`} />
                      </span>
                      <Button
                        type="button"
                        variant={isSelected ? "default" : "outline"}
                        disabled={!isAvailable}
                        aria-label={`${time}, ${isAvailable ? "disponible" : "no disponible"}`}
                        aria-pressed={isAvailable ? isSelected : undefined}
                        className={`h-12 w-full justify-between rounded-lg px-3 text-left tabular-nums disabled:pointer-events-auto disabled:opacity-100 ${
                          isAvailable
                            ? isSelected
                              ? "shadow-sm"
                              : "bg-background hover:border-foreground/40 hover:bg-muted/50"
                            : "cursor-not-allowed border-dashed bg-muted/40 text-muted-foreground"
                        }`}
                        onClick={() => onSelectTime(time)}
                      >
                        <span className="flex items-center gap-2 text-xs font-normal">
                          {isAvailable ? (isSelected ? "Seleccionado" : "Disponible") : "No disponible"}
                          {isSelected ? <Check className="size-4" aria-hidden="true" /> : !isAvailable ? <LockKeyhole className="size-3.5" aria-hidden="true" /> : null}
                        </span>
                      </Button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="flex min-h-40 items-center justify-center px-4 text-center text-sm text-muted-foreground">
                No hay bloques de inicio para este servicio dentro del horario de atención.
              </p>
            )}
          </div>

          {date && !loading && !error && times.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground md:flex-none" aria-label="Leyenda de horarios">
              <span className="inline-flex items-center gap-2"><span className="size-2 rounded-full bg-primary" />Disponible</span>
              <span className="inline-flex items-center gap-2"><span className="size-2 rounded-full bg-muted-foreground/40" />No disponible</span>
            </div>
          )}
        </section>
      </div>

      <Button
        type="button"
        className="min-h-11 w-full sm:w-auto sm:min-w-48"
        disabled={!selectedTime || loading || !available.has(selectedTime)}
        onClick={onContinue}
      >
        Continuar
      </Button>
    </section>
  );
}
