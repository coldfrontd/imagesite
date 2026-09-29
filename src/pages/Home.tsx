import { AdSlot } from '../components/AdSlot';
import { Faq, Features, FormatStrip, PrivacySection, SectionHeading, ToolGrid, type FaqItem } from '../components/Sections';
import { Compressor } from '../tool/Compressor';

export const HOME_FAQ: FaqItem[] = [
  {
    q: 'How does ImageKit compress images?',
    a: 'Your browser decodes the image, ImageKit optionally resizes it with high-quality downsampling, then re-encodes it with an efficient encoder: the browser’s own JPG and WebP encoders, libavif (via WebAssembly) for AVIF, and colour-palette optimisation for PNG. Metadata such as EXIF is removed, which also saves space.',
  },
  {
    q: 'Are my images uploaded?',
    a: 'No. All processing happens locally in your browser, on your device. ImageKit has no server endpoint that receives images, and results are kept only in your tab’s memory until you close it.',
  },
  {
    q: 'What formats are supported?',
    a: 'You can compress and convert JPG, PNG, WebP and AVIF. GIF and BMP files can also be opened and converted (the first frame of an animated GIF is used). HEIC photos are not supported yet.',
  },
  {
    q: 'How much can I reduce image size?',
    a: 'Photos straight from a phone or camera typically shrink by 60–90% in Balanced mode, especially when you also limit the width to 1920 px. Converting to WebP or AVIF usually saves more. Images that are already well optimised may shrink only a little — in that case ImageKit keeps the original.',
  },
  {
    q: 'Is ImageKit free?',
    a: 'Yes. All tools are free to use, with no sign-up, no watermarks and no daily limits.',
  },
];

export default function Home() {
  return (
    <div className="container-page">
      <section className="mx-auto max-w-3xl pt-14 pb-10 text-center sm:pt-20 sm:pb-12">
        <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          ImageKit · Free &amp; private image tools
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.05]">
          Compress, resize and convert images instantly.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-pretty text-muted sm:text-lg">
          Free image tools that run directly in your browser. No registration. No uploads to our servers.
        </p>
      </section>

      <div className="mx-auto max-w-5xl">
        <Compressor tool="home" />
        <div className="mt-6">
          <FormatStrip />
        </div>
      </div>
      <AdSlot position="tool-bottom" />

      <section className="mt-28" aria-labelledby="why-heading">
        <SectionHeading id="why-heading" eyebrow="Why ImageKit" title="Everything you need, nothing you don’t" />
        <Features />
      </section>

      <section className="mt-28 scroll-mt-24" id="tools" aria-labelledby="tools-heading">
        <SectionHeading id="tools-heading" eyebrow="Tools" title="Pick the right tool for the job" intro="Every tool runs on the same local engine, so they’re all equally fast and private." />
        <ToolGrid />
      </section>

      <section className="mt-28">
        <PrivacySection />
      </section>

      <section className="mt-28 max-w-3xl" aria-labelledby="faq-heading">
        <SectionHeading id="faq-heading" eyebrow="FAQ" title="Questions, answered" />
        <Faq items={HOME_FAQ} />
      </section>
    </div>
  );
}
