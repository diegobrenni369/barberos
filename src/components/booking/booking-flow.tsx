"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { PublicImage } from "@/components/public-image";
import { CheckCircle2, ChevronLeft, Clock, UserRound } from "lucide-react";
import { bookAppointment } from "@/app/actions/public-booking";
import { BookingSchedule } from "@/components/booking/booking-schedule";
import { publicBookingInput, type BookingConfirmation } from "@/lib/public-booking-input";
import { calendarDate } from "@/lib/agenda-navigation";
import { formatMoney } from "@/lib/cash";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type Service = { publicImageUrl?: string | null; id: string; name: string; durationMinutes: number; price: string; barberIds: string[] };
type Props = { address: string | null; slug: string; currency: string; services: Service[]; barbers: { id: string; name: string; publicImageUrl?: string | null }[]; today: string; lastDate: string; openDays: number[]; businessHours: { dayOfWeek: number; opensMinute: number; closesMinute: number }[] };
const steps = ["Servicio", "Profesional", "Horario", "Tus datos", "Confirmar"];
const dateLabel = (date: string) => {
  const label = new Intl.DateTimeFormat("es-CL", { weekday: "long", day: "numeric", month: "long" }).format(calendarDate(date));
  return label.charAt(0).toLocaleUpperCase("es-CL") + label.slice(1);
};
// Display only: uses the already selected service duration, never availability.
function timeRange(start: string, duration: number) {
  const [hour, minute] = start.split(":").map(Number);
  const end = hour * 60 + minute + duration;
  return `${start} – ${String(Math.floor(end / 60) % 24).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`;
}

export function BookingFlow({ address, slug, currency, services, barbers, today, lastDate, openDays, businessHours }: Props) {
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState("");
  const [barberId, setBarberId] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [slotState, setSlotState] = useState<{ key: string; slots: string[]; error?: string } | null>(null);
  const [refreshSlots, setRefreshSlots] = useState(0);
  const [pending, startTransition] = useTransition();
  const submitting = useRef(false);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);
  const service = services.find(item => item.id === serviceId);
  const eligibleBarbers = barbers.filter(item => service?.barberIds.includes(item.id));
  const barberName = barbers.find(item => item.id === barberId)?.name ?? "Cualquier barbero";
  const slotKey = JSON.stringify([slug, serviceId, barberId, date, refreshSlots]);
  const loading = Boolean(date) && slotState?.key !== slotKey;
  const slots = slotState?.key === slotKey ? slotState.slots : [];

  useEffect(() => {
    if (!date || !serviceId) return;
    const controller = new AbortController();
    const query = new URLSearchParams({ service: serviceId, date, ...(barberId ? { barber: barberId } : {}) });
    fetch(`/api/book/${encodeURIComponent(slug)}/slots?${query}`, { signal: controller.signal, cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "No pudimos cargar los horarios.");
        if (!controller.signal.aborted) setSlotState({ key: slotKey, slots: data.slots });
      }).catch(error => {
        if (!controller.signal.aborted) setSlotState({ key: slotKey, slots: [], error: error instanceof Error ? error.message : "Intenta nuevamente." });
      });
    return () => controller.abort();
  }, [slug, serviceId, barberId, date, slotKey]);

  function payload() { return { slug, serviceId, barberId, date, time, name, phone, email }; }
  function confirm() {
    if (submitting.current) return;
    submitting.current = true;
    setError("");
    startTransition(async () => {
      try {
        const result = await bookAppointment(payload());
        if (result.ok) setConfirmation(result.confirmation);
        else { setError(result.error); setTime(""); setRefreshSlots(value => value + 1); setStep(2); }
      } catch { setError("No pudimos comprobar la confirmación. Revisa los horarios antes de reintentar."); setTime(""); setRefreshSlots(value => value + 1); setStep(2); }
      finally { submitting.current = false; }
    });
  }

  if (confirmation) return <div className="w-full"><Card className="border border-border ring-0"><CardContent className="space-y-6 py-3" role="status">
    <div className="space-y-3"><CheckCircle2 className="size-9 text-emerald-600" /><h2 className="text-2xl font-semibold tracking-tight">Tu reserva está agendada</h2></div>
    <p className="break-words text-lg font-medium">{confirmation.service}</p>
    <div className="space-y-1"><p>{dateLabel(confirmation.date)}</p><p className="font-medium tabular-nums">{timeRange(confirmation.time, service?.durationMinutes ?? 0)}</p></div>
    <p className="break-words">{confirmation.barber}</p>
    <div className="space-y-1"><p className="font-medium">{confirmation.shop}</p>{address && <p className="break-words text-sm text-muted-foreground">{address}</p>}</div>
    <Separator /><div className="flex items-center justify-between gap-4 text-sm"><span className="text-muted-foreground">Pago en la barbería</span>{service && <span className="font-medium tabular-nums">{formatMoney(service.price, currency)}</span>}</div>
  </CardContent></Card></div>;
  if (!services.length || !barbers.length || !openDays.length) return <div className="w-full"><Card><CardContent className="space-y-2"><h2 className="font-medium">Reserva online no disponible</h2><p className="text-sm text-muted-foreground">La barbería todavía no tiene servicios u horarios disponibles para reservar online.</p></CardContent></Card></div>;

  return <div className="w-full space-y-4">
    <div className="space-y-2" aria-label="Progreso de la reserva">
      <p className="flex items-center justify-between gap-3 text-xs"><span className="text-muted-foreground">Paso {step + 1} de {steps.length}</span><span className="font-medium">{steps[step]}</span></p>
      <div role="progressbar" aria-label="Progreso de la reserva" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={step + 1} aria-valuetext={`Paso ${step + 1} de ${steps.length}: ${steps[step]}`} className="h-1 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary/40" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
      </div>
    </div>
    <Card className="border border-border ring-0"><CardContent className="space-y-6">
      {step > 0 && <Button type="button" variant="ghost" className="min-h-11 -ml-2" disabled={pending} onClick={() => { setStep(value => value - 1); setError(""); }}><ChevronLeft />Volver</Button>}
      {error && <p role="alert" className="rounded-lg bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {step === 0 && <section className="space-y-3"><h2 className="text-lg font-medium">¿Qué servicio necesitas?</h2>{services.map(item => <Button key={item.id} type="button" variant="outline" aria-pressed={serviceId === item.id} className={`h-auto min-h-20 w-full justify-between gap-4 whitespace-normal px-4 py-3 text-left hover:bg-muted/50 ${serviceId === item.id ? "border-foreground/40 bg-muted/60" : ""}`} onClick={() => { if (serviceId !== item.id) { setServiceId(item.id); setTime(""); if (barberId && !item.barberIds.includes(barberId)) setBarberId(null); } setStep(1); }}><PublicImage src={item.publicImageUrl || null} alt="" className="size-12 shrink-0 rounded-md object-cover sm:size-14" /><span className="min-w-0 flex-1"><span className="block break-words">{item.name}</span><span className="mt-1 flex items-center gap-1 text-xs font-normal text-muted-foreground"><Clock className="size-3" />{item.durationMinutes} min</span></span><span className="shrink-0 tabular-nums">{formatMoney(item.price, currency)}</span></Button>)}</section>}
      {step === 1 && <section className="space-y-3"><h2 className="text-lg font-medium">¿Con quién quieres atenderte?</h2>{[{ id: null, name: "Cualquier barbero", publicImageUrl: null }, ...eligibleBarbers].map(item => <Button key={item.id ?? "any"} type="button" variant="outline" aria-pressed={barberId === item.id} className={`h-auto min-h-14 w-full justify-start whitespace-normal px-4 py-3 hover:bg-muted/50 ${barberId === item.id ? "border-foreground/40 bg-muted/60" : ""}`} onClick={() => { if (barberId !== item.id) setTime(""); setBarberId(item.id); setStep(2); }}><PublicImage src={item.publicImageUrl || null} alt="" className="size-10 shrink-0 rounded-full object-cover" fallback={item.id ? <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-xs">{item.name.split(/\s+/).map(word => word[0]).slice(0, 2).join("").toUpperCase()}</span> : <UserRound />} /><span className="min-w-0 break-words">{item.name}</span></Button>)}</section>}
      {step === 2 && service && <BookingSchedule
        date={date}
        today={today}
        lastDate={lastDate}
        openDays={openDays}
        businessHours={businessHours}
        durationMinutes={service.durationMinutes}
        slots={slots}
        selectedTime={time}
        loading={loading}
        error={slotState?.key === slotKey ? slotState.error : undefined}
        onSelectDate={value => { setDate(value); setTime(""); }}
        onSelectTime={setTime}
        onRetry={() => setRefreshSlots(value => value + 1)}
        onContinue={() => { setError(""); setStep(3); }}
      />}
      {step === 3 && <form className="w-full" onSubmit={event => { event.preventDefault(); const parsed = publicBookingInput.safeParse(payload()); if (!parsed.success) { setError(parsed.error.issues[0].message); return; } setError(""); setStep(4); }}>
        <div className="space-y-4">
          <h2 className="text-lg font-medium">Tus datos</h2>
          <div className="grid w-full max-w-md gap-2"><Label htmlFor="booking-name">Nombre</Label><Input id="booking-name" autoComplete="name" required minLength={2} maxLength={100} className="h-11" value={name} onChange={event => setName(event.target.value)} /></div>
          <div className="grid w-full max-w-xs gap-2"><Label htmlFor="booking-phone">Teléfono</Label><Input id="booking-phone" type="tel" autoComplete="tel" required maxLength={30} placeholder="+56 9 1234 5678" className="h-11" value={phone} onChange={event => setPhone(event.target.value)} /></div>
          <div className="grid w-full max-w-lg gap-2"><Label htmlFor="booking-email">Email <span className="text-muted-foreground">(opcional)</span></Label><Input id="booking-email" type="email" autoComplete="email" maxLength={254} className="h-11" value={email} onChange={event => setEmail(event.target.value)} /></div>
          <Button type="submit" className="min-h-11 w-fit min-w-48">Revisar reserva</Button>
        </div>
      </form>}
      {step === 4 && service && <section className="space-y-4"><h2 className="text-lg font-medium">Confirma tu reserva</h2><div className="space-y-1"><p className="font-medium">{service.name}</p><p className="text-sm text-muted-foreground">{service.durationMinutes} min · {formatMoney(service.price, currency)}</p></div><Separator /><div className="space-y-3 text-sm"><div className="space-y-1"><p>{dateLabel(date)}</p><p className="font-medium tabular-nums">{timeRange(time, service.durationMinutes)}</p></div><p>{barberName}</p></div><Separator /><div className="space-y-1 text-sm"><p className="break-words font-medium">{name}</p><p className="text-muted-foreground">{phone}</p></div><Separator /><div className="flex items-center justify-between gap-4 text-sm"><span className="text-muted-foreground">Pago en la barbería</span><span className="font-medium tabular-nums">{formatMoney(service.price, currency)}</span></div><Button type="button" className="min-h-11 w-full" disabled={pending} onClick={confirm}>{pending ? "Confirmando…" : "Confirmar reserva"}</Button></section>}
    </CardContent></Card>
  </div>;
}
