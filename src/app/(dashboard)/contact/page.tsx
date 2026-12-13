import { ContactSupportCenter } from "@/components/ContactSupportCenter";

export default function ContactPage() {
  return (
    <div className="w-full min-h-[calc(100vh-80px)] bg-[#09090b] p-4 md:p-8">
      <div className="mx-auto w-full max-w-7xl">
        <ContactSupportCenter />
      </div>
    </div>
  );
}
