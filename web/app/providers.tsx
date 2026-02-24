"use client";

import { SWRConfig } from "swr";
import { swrFetcher } from "@/lib/api";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig
      value={{
        fetcher: swrFetcher,
        revalidateOnFocus: false,
        dedupingInterval: 30000,
      }}
    >
      {children}
    </SWRConfig>
  );
}
