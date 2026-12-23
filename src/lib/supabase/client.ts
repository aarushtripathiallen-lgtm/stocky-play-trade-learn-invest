/// <reference types="vite/client" />

import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    "https://xbgehykuqpzsfuwiadci.supabase.co",
    "sb_publishable_yPgUZyp1IaRohpvx9Di2QQ_hOQA7yoe",
  );
}