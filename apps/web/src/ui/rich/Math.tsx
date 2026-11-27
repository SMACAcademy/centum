import katex from 'katex';
import 'katex/contrib/mhchem';

/**
 * Renders TeX with KaTeX (ADR 0004), with MathML so screen readers can read it. Bad TeX never throws: KaTeX shows it
 * as visible source in an error span. The output is KaTeX's own markup built from our content, not user input.
 */
export function Math({ tex, display }: { tex: string; display: boolean }) {
  const html = katex.renderToString(tex, { throwOnError: false, output: 'htmlAndMathml', displayMode: display, strict: 'ignore' });
  return display ? <span className="math-display" dangerouslySetInnerHTML={{ __html: html }} /> : <span className="math-inline" dangerouslySetInnerHTML={{ __html: html }} />;
}
