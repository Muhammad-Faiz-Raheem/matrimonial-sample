import { whatsappTheme } from "../shared/whatsappTheme.js";
import "../src/styles/site.css";

import { SiteProvider } from "../src/lib/SiteContext.jsx";
import { brand } from "../lib/store.js";
export const dynamic = "force-dynamic";
export default async function RootLayout({ children }) {
  const settings = await brand();
  return (
    <html lang="en" data-theme={settings.theme} style={whatsappTheme(settings)}>
      <body suppressHydrationWarning>
        <SiteProvider initialSettings={settings}>{children}</SiteProvider>
      </body>
    </html>
  );
}
