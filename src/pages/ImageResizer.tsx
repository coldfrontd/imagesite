import type { FaqItem } from '../components/Sections';
import { Link } from '../router/router';
import { Resizer } from '../tool/Resizer';
import { ToolPage } from './ToolPage';

export const RESIZER_FAQ: FaqItem[] = [
  {
    q: 'Can I resize several images at once?',
    a: 'Yes. Add as many images as you like. With “Preserve aspect ratio” on, each image is scaled to fit inside the width × height box while keeping its own proportions. Download them one by one or as a ZIP.',
  },
  {
    q: 'Can I make an image larger?',
    a: 'Yes — enter a larger size or a percentage above 100%. Keep in mind that enlarging can’t add detail that isn’t there, so upscaled images look softer.',
  },
  {
    q: 'Will resizing reduce quality?',
    a: 'Downscaling uses high-quality multi-step resampling to keep edges crisp. The output is then encoded at the quality you choose; “High” keeps artefacts to a minimum.',
  },
];

export default function ImageResizer() {
  return (
    <ToolPage
      path="/image-resizer"
      h1="Resize images online"
      intro="Change image dimensions by pixels or percentage, keep the aspect ratio, and export as JPG, PNG, WebP or AVIF."
      tool={<Resizer />}
      faq={RESIZER_FAQ}
      content={
        <>
          <h2>Free Image Resizer</h2>
          <p>
            ImageKit’s resizer changes the pixel dimensions of your images right in the browser. Enter an exact width
            and height, scale by percentage, or pick a preset such as Full HD or a 1200 × 630 social sharing image.
          </p>

          <h2>How to resize an image</h2>
          <ol>
            <li>Drop an image into the box above — the fields fill in with its current size.</li>
            <li>Type a new width. With “Preserve aspect ratio” checked, the height updates automatically.</li>
            <li>Choose an output format and quality, then download.</li>
          </ol>

          <h2>Pixels, percentage or presets?</h2>
          <ul>
            <li>
              <strong>Pixels</strong> are best when a website, marketplace or form asks for specific dimensions.
            </li>
            <li>
              <strong>Percentage</strong> is quickest when you just need everything smaller — 50% cuts the pixel count
              to a quarter.
            </li>
            <li>
              <strong>Presets</strong> cover common targets: 1920 × 1080 for full-screen images, 1080 × 1080 for square
              social posts, 1200 × 630 for link previews.
            </li>
          </ul>

          <h2>What size should web images be?</h2>
          <p>
            Size images for the largest space they’ll occupy on screen, times two for high-density displays. A blog
            content column around 800 px wide needs images roughly 1600 px wide; full-width hero images rarely need
            more than 2400 px. Anything larger just adds bytes. To shrink the file further after resizing, run it
            through the <Link to="/compress-image">image compressor</Link>.
          </p>

          <h2>Aspect ratio explained</h2>
          <p>
            The aspect ratio is the proportion between width and height — 4:3 for most phone photos, 16:9 for video
            frames. Keeping it fixed prevents stretched or squashed images. Uncheck “Preserve aspect ratio” only when you
            deliberately need exact dimensions that don’t match the original shape.
          </p>
        </>
      }
    />
  );
}
