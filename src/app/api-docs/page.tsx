"use client";

import dynamic from "next/dynamic";
import "swagger-ui-dist/swagger-ui.css";
import "./swagger-dark.css";

const SwaggerUI = dynamic(() => import("swagger-ui-react"), {
  ssr: false,
  loading: () => (
    <div className="p-8 text-sm text-gray-400">Loading API documentation...</div>
  ),
});

export default function ApiDocsPage() {
  return (
    <div className="min-h-screen w-full bg-[#09090b] p-4 md:p-8">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
            PaySplit API
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            OpenAPI 3.0 reference for authentication, split rules, pay cycles,
            and KYC.
          </p>
        </div>

        <div className="swagger-dark overflow-hidden rounded-2xl border border-white/10 bg-[#121212] p-2 shadow-sm">
          <SwaggerUI url="/openapi.json" />
        </div>
      </div>
    </div>
  );
}
