import { TIME_ORDER } from '../components/constants'
import { TIME_ASCII } from './ascii'
import { GlyphGrid } from './glyph-grid'

// ----------------------------------------  TIMES PAGE  ---------------------------------
export function TimesPage() {
	return (
		<section className="glyph-page">
			<h2>Times of Day</h2>
			<GlyphGrid ids={TIME_ORDER} art={TIME_ASCII} className="glyph-row" />
		</section>
	)
}
