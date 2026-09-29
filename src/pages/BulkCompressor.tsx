import type { FaqItem } from '../components/Sections';
import { Link } from '../router/router';
import { Compressor } from '../tool/Compressor';
import { ToolPage } from './ToolPage';

export const BULK_FAQ: FaqItem[] = [
  {
    q: 'How many images can I compress at once?',
    a: 'There’s no fixed limit. The practical limit is your device’s memory — hundreds of typical photos work fine on a laptop. On phones, batches of 20–50 are more comfortable.',
  },
  {
    q: 'Is the ZIP created on a server?',
    a: 'No. The ZIP archive is assembled in your browser from the compressed images and saved directly to your device.',
  },
  {
    q: 'Can I use different settings for each image?',
    a: 'Settings apply to the whole batch, which keeps things fast. If some images need different settings, process them as a separate batch.',
  },
];

export default function BulkCompressor() {
  return (
    <ToolPage
      path="/bulk-image-compressor"
      h1="Bulk image compressor"
      intro="Compress dozens of images in one go and download them as a single ZIP — all processed on your device."
      tool={<Compressor tool="bulk-image-compressor" dropLabel="Drop a batch of images here" />}
      faq={BULK_FAQ}
      content={
        <>
          <h2>Compress many images at once</h2>
          <p>
            Select a whole folder of photos, or drag in a batch from your desktop. ImageKit processes several images in
            parallel on background threads, shows the savings for each file and the total, and bundles everything into
            one ZIP download.
          </p>
          <h2>Batch compression workflow</h2>
          <ol>
            <li>Drop all your images at once — you can keep adding more.</li>
            <li>
              Choose settings for the batch. Changing a setting re-processes every image automatically.
            </li>
            <li>Check the totals: original size, compressed size and percentage saved.</li>
            <li>Click “Download all as ZIP”.</li>
          </ol>
          <h2>Recommended settings for common jobs</h2>
          <ul>
            <li>
              <strong>Website or blog images:</strong> WebP, Balanced, max width 1920 px.
            </li>
            <li>
              <strong>Online store product photos:</strong> JPG or WebP, Max quality, max width 1600 px.
            </li>
            <li>
              <strong>Email or upload-limited forms:</strong> JPG with a target size of 200–500 KB.
            </li>
            <li>
              <strong>Archiving phone photos:</strong> AVIF, Balanced — smallest files, original resolution.
            </li>
          </ul>
          <p>
            Working on one image? The single <Link to="/compress-image">image compressor</Link> has the same engine.
          </p>
        </>
      }
    />
  );
}
