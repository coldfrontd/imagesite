import type { FaqItem } from '../components/Sections';
import { Link } from '../router/router';
import { Compressor } from '../tool/Compressor';
import { ToolPage } from './ToolPage';

const SHARED_FAQ: FaqItem = {
  q: 'Are my files uploaded during conversion?',
  a: 'No. Conversion runs entirely in your browser. The files never leave your device, and nothing is stored after you close the page.',
};

export const JPG_TO_WEBP_FAQ: FaqItem[] = [
  {
    q: 'Do all browsers support WebP?',
    a: 'Yes — every current version of Chrome, Edge, Firefox, Safari and Opera displays WebP, on desktop and mobile. Very old software may not, so keep your original JPGs as a backup.',
  },
  {
    q: 'How much smaller is WebP than JPG?',
    a: 'At the same visual quality, WebP files are typically 25–35% smaller than JPG. The exact saving depends on the image.',
  },
  SHARED_FAQ,
];

export function JpgToWebp() {
  return (
    <ToolPage
      path="/jpg-to-webp"
      h1="Convert JPG to WebP"
      intro="Turn JPG photos into WebP files that are typically 25–35% smaller — converted locally in your browser."
      tool={<Compressor tool="jpg-to-webp" lockedFormat="webp" formats="JPG · JPEG → WebP" dropLabel="Drop JPG images here" />}
      faq={JPG_TO_WEBP_FAQ}
      content={
        <>
          <h2>Why convert JPG to WebP?</h2>
          <p>
            WebP is an image format designed for the web. It uses more advanced compression than JPG, so the same photo
            takes noticeably less space at the same visual quality. Smaller images mean faster pages, better Core Web
            Vitals and lower bandwidth bills.
          </p>
          <h2>How to convert JPG to WebP</h2>
          <ol>
            <li>Drop your JPG files above or click Browse.</li>
            <li>Choose a quality level — Balanced suits most photos.</li>
            <li>Optionally set a maximum width to shrink oversized photos.</li>
            <li>Preview the result, then download each file or all of them as a ZIP.</li>
          </ol>
          <h2>When to keep JPG</h2>
          <p>
            JPG is still the most widely compatible format. For email attachments, printing services or older desktop
            software, JPG is the safer choice. Need to go the other way? Use <Link to="/webp-to-jpg">WebP to JPG</Link>.
          </p>
        </>
      }
    />
  );
}

export const PNG_TO_WEBP_FAQ: FaqItem[] = [
  {
    q: 'Does WebP keep transparency?',
    a: 'Yes. WebP supports an alpha channel, so transparent backgrounds in your PNG are preserved.',
  },
  {
    q: 'Should I use lossless or lossy WebP for graphics?',
    a: 'For logos and UI graphics with flat colours, Max quality gives crisp edges. For screenshots with photos or gradients, Balanced is usually indistinguishable and much smaller.',
  },
  SHARED_FAQ,
];

export function PngToWebp() {
  return (
    <ToolPage
      path="/png-to-webp"
      h1="Convert PNG to WebP"
      intro="Shrink PNG screenshots, graphics and photos by converting them to WebP — transparency included."
      tool={<Compressor tool="png-to-webp" lockedFormat="webp" formats="PNG → WebP" dropLabel="Drop PNG images here" />}
      faq={PNG_TO_WEBP_FAQ}
      content={
        <>
          <h2>Why convert PNG to WebP?</h2>
          <p>
            PNG is lossless, which makes it great for editing but very heavy for photos and large screenshots. WebP
            supports transparency just like PNG, yet produces files that are often several times smaller — ideal for
            websites, documentation and app assets.
          </p>
          <h2>How to convert PNG to WebP</h2>
          <ol>
            <li>Drop your PNG files above.</li>
            <li>Pick Max quality for sharp graphics or Balanced for screenshots and photos.</li>
            <li>Compare the result with the preview button and download.</li>
          </ol>
          <h2>Tips for the best result</h2>
          <ul>
            <li>Screenshots of text stay crisp at Max quality; try Balanced and compare before committing.</li>
            <li>
              Huge retina screenshots can usually be limited to 1600–1920 px wide without losing readability.
            </li>
            <li>
              If you need to stay in PNG, the <Link to="/compress-image">compressor</Link> can reduce PNG size by
              optimising the colour palette.
            </li>
          </ul>
        </>
      }
    />
  );
}

export const WEBP_TO_JPG_FAQ: FaqItem[] = [
  {
    q: 'What happens to transparent areas?',
    a: 'JPG doesn’t support transparency, so transparent areas are filled with white.',
  },
  {
    q: 'Why can’t I open WebP files?',
    a: 'Some older image viewers, editors and upload forms don’t accept WebP. Converting to JPG makes the image usable everywhere.',
  },
  SHARED_FAQ,
];

export function WebpToJpg() {
  return (
    <ToolPage
      path="/webp-to-jpg"
      h1="Convert WebP to JPG"
      intro="Make WebP images compatible with any app, website or printer by converting them to JPG — right in your browser."
      tool={<Compressor tool="webp-to-jpg" lockedFormat="jpeg" defaultMode="quality" formats="WebP → JPG" dropLabel="Drop WebP images here" />}
      faq={WEBP_TO_JPG_FAQ}
      content={
        <>
          <h2>Why convert WebP to JPG?</h2>
          <p>
            Images saved from websites are often WebP. It’s a great format for the web, but some desktop software,
            online forms, marketplaces and print services still expect JPG. Converting takes a second and doesn’t
            require installing anything.
          </p>
          <h2>How to convert WebP to JPG</h2>
          <ol>
            <li>Drop your WebP files above or click Browse.</li>
            <li>Keep Max quality for the best fidelity, or choose Balanced for smaller files.</li>
            <li>Download the JPGs individually or as a ZIP.</li>
          </ol>
          <h2>Will the JPG be larger?</h2>
          <p>
            Often, yes — WebP compresses more efficiently than JPG, so the same image can take more bytes as JPG. That’s
            expected. If the size matters, lower the quality or set a maximum width. Converting other formats? Use{' '}
            <Link to="/image-to-jpg">Image to JPG</Link>.
          </p>
        </>
      }
    />
  );
}

export const IMAGE_TO_JPG_FAQ: FaqItem[] = [
  {
    q: 'Which formats can I convert to JPG?',
    a: 'PNG, WebP, AVIF, GIF and BMP. For animated GIFs the first frame is used. HEIC is not supported yet.',
  },
  {
    q: 'What happens to transparent backgrounds?',
    a: 'They’re filled with white, because JPG has no transparency.',
  },
  SHARED_FAQ,
];

export function ImageToJpg() {
  return (
    <ToolPage
      path="/image-to-jpg"
      h1="Convert images to JPG"
      intro="Convert PNG, WebP, AVIF, GIF and BMP files to JPG — the format every device and app understands."
      tool={<Compressor tool="image-to-jpg" lockedFormat="jpeg" defaultMode="quality" formats="PNG · WebP · AVIF · GIF · BMP → JPG" dropLabel="Drop images to convert" />}
      faq={IMAGE_TO_JPG_FAQ}
      content={
        <>
          <h2>Convert any image to JPG</h2>
          <p>
            JPG is the most universally supported image format: every phone, computer, browser, email client and print
            shop can open it. When a form rejects your file or an app can’t open it, converting to JPG is usually the
            fix.
          </p>
          <h2>How it works</h2>
          <ol>
            <li>Drop images of any supported format above.</li>
            <li>Choose quality — Max quality is the default for conversions.</li>
            <li>Optionally limit the width to make files smaller.</li>
            <li>Download each JPG, or all of them as a ZIP.</li>
          </ol>
          <h2>JPG or PNG?</h2>
          <p>
            Choose JPG for photos and anything that will be shared or printed. Stick with PNG for logos, icons and
            images that need a transparent background. For the web, <Link to="/png-to-webp">WebP</Link> often beats
            both.
          </p>
        </>
      }
    />
  );
}
