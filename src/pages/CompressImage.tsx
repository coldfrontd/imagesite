import type { FaqItem } from '../components/Sections';
import { Link } from '../router/router';
import { Compressor } from '../tool/Compressor';
import { ToolPage } from './ToolPage';

export const COMPRESS_FAQ: FaqItem[] = [
  {
    q: 'Will compressing reduce the visible quality?',
    a: 'In Balanced mode the difference is very hard to see at normal viewing sizes. Use the preview button to compare the original and compressed image side by side before downloading. If you need pixel-perfect output, choose Max quality or PNG (lossless).',
  },
  {
    q: 'Why did my file get bigger?',
    a: 'Converting to a different format can increase size — for example turning a photo into PNG. When you keep the original format and size, ImageKit never gives you a larger file: if re-encoding doesn’t help, the original is kept.',
  },
  {
    q: 'Is EXIF metadata removed?',
    a: 'Yes. Re-encoded images don’t carry EXIF data such as camera model or GPS location. The orientation is applied to the pixels first, so photos stay upright.',
  },
  {
    q: 'Is there a file size limit?',
    a: 'Files up to 256 MB and 150 megapixels can be processed, subject to your device’s memory. On iPhone and iPad very large images are scaled to about 16 megapixels because of Safari’s canvas limit.',
  },
];

export default function CompressImage() {
  return (
    <ToolPage
      path="/compress-image"
      h1="Compress images online, free and private"
      intro="Reduce the file size of JPG, PNG, WebP and AVIF images in seconds — without uploading them anywhere."
      tool={<Compressor tool="compress-image" />}
      faq={COMPRESS_FAQ}
      content={
        <>
          <h2>Free Image Compressor</h2>
          <p>
            ImageKit compresses images directly in your web browser. Drop in one photo or a whole folder, choose how
            aggressive the compression should be, and download smaller files that look the same. There is nothing to
            install and no account to create.
          </p>

          <h2>What is image compression?</h2>
          <p>
            Image compression is the process of storing the same picture using fewer bytes. Encoders do this by removing
            redundancy — areas of similar colour, repeated patterns — and, in lossy formats, by discarding fine detail
            the human eye is unlikely to notice. A good compressor finds the point where the file is as small as
            possible while the image still looks the way you expect.
          </p>

          <h2>Why image size matters</h2>
          <ul>
            <li>
              <strong>Faster websites.</strong> Images are usually the heaviest part of a web page. Smaller images load
              faster, especially on mobile networks, and improve Core Web Vitals such as Largest Contentful Paint.
            </li>
            <li>
              <strong>Better search visibility.</strong> Page speed is a ranking signal, and faster pages keep visitors
              around longer.
            </li>
            <li>
              <strong>Upload limits.</strong> Forms, job portals, email and messaging apps often reject large files.
            </li>
            <li>
              <strong>Storage and bandwidth.</strong> Smaller files are cheaper to store, back up and serve.
            </li>
          </ul>

          <h2>JPG vs PNG vs WebP vs AVIF</h2>
          <table>
            <thead>
              <tr>
                <th>Format</th>
                <th>Best for</th>
                <th>Transparency</th>
                <th>Typical size</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>JPG</td>
                <td>Photos, maximum compatibility</td>
                <td>No</td>
                <td>Baseline</td>
              </tr>
              <tr>
                <td>PNG</td>
                <td>Screenshots, logos, graphics with sharp edges</td>
                <td>Yes</td>
                <td>Large for photos</td>
              </tr>
              <tr>
                <td>WebP</td>
                <td>Photos and graphics on the web</td>
                <td>Yes</td>
                <td>~25–35% smaller than JPG</td>
              </tr>
              <tr>
                <td>AVIF</td>
                <td>Smallest possible photos for modern browsers</td>
                <td>Yes</td>
                <td>Often ~50% smaller than JPG</td>
              </tr>
            </tbody>
          </table>
          <p>
            If you’re publishing on the web, WebP is the safe modern default — every current browser supports it. AVIF
            gives the smallest files but takes longer to encode. Keep JPG when you need the widest compatibility, for
            example for email attachments or older software.
          </p>

          <h2>Lossy vs lossless compression</h2>
          <p>
            <strong>Lossless</strong> compression rebuilds exactly the same pixels when the image is opened. PNG is
            lossless; it’s ideal for graphics but inefficient for photos. <strong>Lossy</strong> compression — used by
            JPG, WebP and AVIF — throws away information the eye barely perceives, which is why it can shrink photos so
            much. ImageKit’s PNG “Balanced” and “Max compression” modes reduce the number of colours (palette
            quantisation), a lossy technique that works very well for screenshots and illustrations.
          </p>

          <h2>How to reduce image size</h2>
          <ol>
            <li>Drop your images into the compressor above, or click Browse. You can also paste from the clipboard.</li>
            <li>
              Pick a compression level. <strong>Balanced</strong> is right for most photos.
            </li>
            <li>
              Limit the <strong>maximum width</strong>. A 4000 px phone photo displayed at 1200 px wastes most of its
              bytes; resizing to 1920 px alone often cuts the size by 70%.
            </li>
            <li>
              Need an exact size? Set a <strong>target file size</strong> and ImageKit searches for the highest quality
              that fits.
            </li>
            <li>Download files individually, or everything at once as a ZIP.</li>
          </ol>
          <p>
            Want to change dimensions precisely? Use the <Link to="/image-resizer">image resizer</Link>. Converting a
            whole site to modern formats? Try <Link to="/jpg-to-webp">JPG to WebP</Link>.
          </p>

          <h2>Privacy benefits of browser-based processing</h2>
          <p>
            Most online compressors upload your files to their servers, process them there, and ask you to trust that
            they’re deleted afterwards. ImageKit works differently: the image is read, compressed and saved entirely
            inside your browser tab. Your photos never cross the network, which matters for personal pictures,
            unreleased product shots, IDs and anything confidential — and it also makes compression faster, because
            there’s no upload or download wait.
          </p>
        </>
      }
    />
  );
}
