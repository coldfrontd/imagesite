import type { ReactNode } from 'react';
import { Link } from '../router/router';
import { CONTACT_EMAIL } from '../site';

const UPDATED = 'September 29, 2026';

function Doc({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <div className="container-page pt-12 sm:pt-16">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {lead && <p className="mt-3 max-w-2xl text-lg leading-7 text-muted">{lead}</p>}
      <article className="prose-ik mt-10">{children}</article>
    </div>
  );
}

const Mail = () => <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

export function About() {
  return (
    <Doc title="About ImageKit" lead="Fast, private image tools that respect your files.">
      <p>
        ImageKit is a set of free image tools — a compressor, a resizer and format converters — built on one idea:
        your images shouldn’t have to leave your device to be optimised.
      </p>
      <h2>How it works</h2>
      <p>
        Modern browsers can decode, resize and encode images on their own. ImageKit combines those built-in APIs with
        WebAssembly encoders (libavif for AVIF, libwebp where the browser lacks a WebP encoder) and runs the work on
        background threads called Web Workers. The result is quick, keeps the page responsive, and never requires an
        upload.
      </p>
      <h2>What’s free</h2>
      <p>
        Everything you see is free, with no sign-up, no watermarks and no daily limits. In the future we may add
        optional paid features for heavy professional use, and non-intrusive advertising to support the free tools.
        The core tools will stay free and useful.
      </p>
      <h2>Contact</h2>
      <p>
        Feedback, bug reports and feature requests are welcome at <Mail />.
      </p>
    </Doc>
  );
}

export function Privacy() {
  return (
    <Doc title="Privacy Policy" lead={`Last updated ${UPDATED}.`}>
      <h2>The short version</h2>
      <p>
        ImageKit processes your images locally in your browser. <strong>We never receive, upload, store or see your
        images.</strong> We don’t require an account and don’t set tracking cookies.
      </p>
      <h2>Your images</h2>
      <p>
        When you add an image, it is read into your browser tab’s memory, processed on your device, and offered back to
        you as a download. There is no server endpoint that accepts image data. Processed images exist only in memory
        and are discarded when you remove them or close the tab. Output images are re-encoded without EXIF metadata such
        as GPS location.
      </p>
      <h2>Data we do process</h2>
      <ul>
        <li>
          <strong>Hosting logs.</strong> Like any website, our hosting provider receives standard request information
          (IP address, browser user agent, requested page) when you load the site. This is used to deliver and secure
          the service.
        </li>
        <li>
          <strong>Local preferences.</strong> Your theme choice (light/dark/system) is saved in your browser’s local
          storage. It never leaves your device.
        </li>
        <li>
          <strong>Product analytics (if enabled).</strong> We may measure anonymous, aggregated usage such as which tool
          was used, input and output formats, a coarse file-size bucket (e.g. “1–5 MB”) and a rounded percentage saved.
          We never collect file names, image contents or anything that identifies you. If we enable an analytics
          provider we will name it here.
        </li>
      </ul>
      <h2>Advertising</h2>
      <p>
        ImageKit does not currently show advertising. If that changes, this policy and our{' '}
        <Link to="/cookie-policy">Cookie Policy</Link> will be updated before any ad technology is enabled, and consent
        will be requested where the law requires it.
      </p>
      <h2>Your rights</h2>
      <p>
        Because we don’t hold image data or user accounts, there is generally no personal data for us to access, correct
        or delete. For questions about hosting logs or anything else in this policy, contact <Mail />.
      </p>
    </Doc>
  );
}

export function Terms() {
  return (
    <Doc title="Terms of Service" lead={`Last updated ${UPDATED}.`}>
      <p>By using ImageKit you agree to these terms. If you don’t agree, please don’t use the service.</p>
      <h2>The service</h2>
      <p>
        ImageKit provides free browser-based tools to compress, resize and convert images. Processing runs on your own
        device; results depend on your browser, device and the images you provide.
      </p>
      <h2>Your content</h2>
      <p>
        You keep all rights to your images. Because images are processed locally, we don’t receive or claim any license
        to them. You are responsible for having the right to process the images you use.
      </p>
      <h2>Acceptable use</h2>
      <p>
        Don’t attempt to disrupt the service, circumvent security measures, or use automated means to load the site at a
        volume that degrades it for others.
      </p>
      <h2>No warranty</h2>
      <p>
        ImageKit is provided “as is”, without warranties of any kind. Keep your original files: we are not responsible
        for data loss, output quality, or any damages arising from use of the service, to the extent permitted by law.
      </p>
      <h2>Changes</h2>
      <p>
        We may update these terms. Material changes will be reflected by the date above. Questions: <Mail />.
      </p>
    </Doc>
  );
}

export function CookiePolicy() {
  return (
    <Doc title="Cookie Policy" lead={`Last updated ${UPDATED}.`}>
      <h2>We don’t use cookies</h2>
      <p>
        ImageKit currently sets no cookies — no tracking cookies, no advertising cookies, and no cookies of our own for
        functionality.
      </p>
      <h2>Local storage</h2>
      <p>
        If you choose a light or dark theme, that single preference is stored in your browser’s local storage under the
        key <code>ik-theme</code> so the site remembers it on your next visit. It is never sent to us. You can clear it
        anytime through your browser settings, or by switching the theme back to “System”.
      </p>
      <h2>Future changes</h2>
      <p>
        If we introduce analytics or advertising that relies on cookies, we’ll update this page first and ask for your
        consent where required.
      </p>
    </Doc>
  );
}

export function NotFound() {
  return (
    <div className="container-page grid min-h-[50vh] place-items-center pt-16 text-center">
      <div>
        <p className="font-mono text-sm text-muted">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Page not found</h1>
        <p className="mt-3 text-muted">The page you’re looking for doesn’t exist or has moved.</p>
        <Link to="/" className="btn btn-primary mt-8">
          Go to the compressor
        </Link>
      </div>
    </div>
  );
}
