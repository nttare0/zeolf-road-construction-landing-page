import Footer from "./Footer";

/**
 * The site footer on a page that is not the homepage.
 *
 * Kept as its own module so /products has an explicit dependency on the footer
 * rather than importing it from the homepage's folder of legacy layout pieces.
 *
 * `closing` is off on pages that close themselves. The homepage needs the
 * footer's "Building the next corridor?" block, because nothing else on that
 * page asks for anything. The catalogue ends with its own closing card and its
 * own quote button, so repeating the footer's puts two identical blue buttons
 * sixty pixels apart.
 */
export default function SiteFooter({
  onQuote,
  closing = true,
}: {
  onQuote: () => void;
  closing?: boolean;
}) {
  return <Footer onQuote={onQuote} closing={closing} />;
}
