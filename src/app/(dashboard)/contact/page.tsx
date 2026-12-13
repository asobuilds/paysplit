import Image from "next/image";

import { ContactSupportCenter } from "@/components/ContactSupportCenter";

export default function ContactPage() {
  return (
    <div className="relative w-full min-h-[calc(100vh-80px)] overflow-hidden p-4 md:p-8 bg-[#09090b]">
      <Image
        src="/images/lagos-market.jpg"
        fill
        className="object-cover object-center z-0 opacity-60"
        alt="Background"
        priority
      />
      <div className="absolute inset-0 bg-[#09090b]/70 z-0" />
      <div className="relative z-10 max-w-7xl mx-auto">
        <ContactSupportCenter />
      </div>
    </div>
  );
}
