import { createServerClient } from "@supabase/ssr";
import {
  getCookies,
  setCookie,
  setResponseHeader,
} from "@tanstack/react-start/server";

export function createClient() {
  return createServerClient(
    process.env["https://xbgehykuqpzsfuwiadci.supabase.co"]!,
    process.env["sb_publishable_yPgUZyp1IaRohpvx9Di2QQ_hOQA7yoe"]!,
    {
      cookies: {
        getAll() {
          return Object.entries(getCookies()).map(([name, value]) => ({
            name,
            value,
          }));
        },

        setAll(cookies, headers) {
          cookies.forEach(({ name, value, options }) => {
            setCookie(name, value, options);
          });

          Object.entries(headers).forEach(([name, value]) => {
            setResponseHeader(name, value);
          });
        },
      },
    },
  );
}