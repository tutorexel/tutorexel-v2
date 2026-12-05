import { Poppins } from "next/font/google";
import "@/app/globals.css";
import ConditionalChrome from "@/components/layout/ConditionalChrome";
import FreeTrialModalProvider from "@/components/layout/FreeTrialModalProvider";
import CountrySwitcher from "@/components/shared/CountrySwitcher";
import JsonLd from "@/components/seo/JsonLd";
import { websiteSchema } from "@/utils/schema";
import Analytics from "@/components/layout/Analytics";

const poppins = Poppins({
  subsets: ["latin"],
  // 400-700 cover almost all text. 300 and 800 were used in a handful of
  // places and are left out so every page preloads 4 font files instead of 6;
  // those spots render at the nearest loaded weight (400 / 700).
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

interface RootLayoutBaseProps {
  lang: string;
  children: React.ReactNode;
}

export default function RootLayoutBase({ lang, children }: RootLayoutBaseProps) {
  return (
    <html lang={lang} className={poppins.variable} suppressHydrationWarning>
      <head>
        <Analytics />
      </head>
      <body suppressHydrationWarning>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{function c(){if(document.body&&document.body.hasAttribute('cz-shortcut-listen')){document.body.removeAttribute('cz-shortcut-listen');}}c();if(typeof MutationObserver!=='undefined'){new MutationObserver(c).observe(document.documentElement,{attributes:true,subtree:true});}}catch(e){}})();`,
          }}
        />
        <noscript
          dangerouslySetInnerHTML={{
            __html:
              '<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PW3LW3FT" height="0" width="0" style="display:none;visibility:hidden"></iframe>',
          }}
        />
        <JsonLd data={websiteSchema} />
        <FreeTrialModalProvider>
          <ConditionalChrome>{children}</ConditionalChrome>
          <CountrySwitcher />
        </FreeTrialModalProvider>
      </body>
    </html>
  );
}
