import type { ParentProps } from 'solid-js';
import { HydrationScript } from '@solidjs/web';
import { enableRichArguments } from '@solidjs/web/server-functions/rich-args';
enableRichArguments()

// The document shell (the index.html replacement), picked up by the
// src/Document.* convention; it must render the full <html> and ships no
// client JS. <HydrationScript /> is stripped from the prerendered shell in
// client mode and activates under `ssr: true`. Delete this file to fall
// back to the plugin's built-in shell.
export default function Document(props: ParentProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#0b0b12" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="description" content="1Clip is the place to show off your best gaming moments, epic screenshots, hilarious clips, jaw-dropping fanart, and immersive fanfic — all in one place." />
        <meta property="og:site_name" content="1Clip" />
        <meta property="og:type" content="website" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;500;700&family=Nunito:ital,wght@0,200..1000;1,200..1000&family=Orbitron:wght@400..900&family=Press+Start+2P&display=swap" rel="stylesheet" />
        <link rel="icon" href="/favicon.ico" />
        <title>1Clip</title>
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
