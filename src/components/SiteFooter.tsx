import Footer from "./Footer";

/**
 * The site footer, as every page imports it.
 *
 * Kept as its own module so /products has an explicit dependency on the footer
 * rather than importing it from the homepage's folder of legacy layout pieces.
 *
 * It carries navigation and the legal line only: the request-a-quote action
 * lives in the fixed header, which is on screen everywhere, so the footer does
 * not repeat it.
 */
export default function SiteFooter() {
  return <Footer />;
}
