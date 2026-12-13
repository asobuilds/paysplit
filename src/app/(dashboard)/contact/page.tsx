import Image from "next/image";

import { ContactSupportCenter } from "@/components/ContactSupportCenter";

export default function ContactPage() {
  return (
    <div className="relative min-h-[calc(100vh-80px)] w-full overflow-hidden">
      <Image
        src="/images/desk-calculator.jpg"
        fill
        className="object-cover object-center z-0 opacity-80"
        alt="Background"
        priority
      />
      <div className="absolute inset-0 bg-[#09090b]/40 z-0" />
      <div className="relative z-10 p-4 md:p-8">
        <ContactSupportCenter />
      </div>
    </div>
  );
}
