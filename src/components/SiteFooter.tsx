import Footer from "./Footer";

/**
 * The site footer on a page that is not the homepage.
 *
 * Kept as its own module so /products has an explicit dependency on the footer
 * rather than importing it from the homepage's folder of legacy layout pieces.
 */
export default function SiteFooter({ onQuote }: { onQuote: () => void }) {
  return <Footer onQuote={onQuote} />;
}
