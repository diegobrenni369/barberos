import { MessageCircle, Phone } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { contactPhone } from "@/lib/contact-links";

export function ContactActions({ phone, className }: { phone: string | null | undefined; className?: string }) {
  const contact = contactPhone(phone);
  if (!contact) return null;
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      <Button nativeButton={false} variant="outline" size="sm" render={<a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Contactar al cliente por WhatsApp" />}>
        <MessageCircle />WhatsApp
      </Button>
      <Button nativeButton={false} variant="outline" size="sm" render={<a href={contact.dial} aria-label="Llamar al cliente" />}>
        <Phone />Llamar
      </Button>
    </div>
  );
}
