import { MONTH_ORDER } from '../components/constants'
import { MONTH_ASCII } from './ascii'
import { GlyphGrid } from './glyph-grid'

// ----------------------------------------  MONTHS PAGE  ---------------------------------
export function MonthsPage() {
	return (
		<section className="glyph-page">
			<h2>Months</h2>
			<GlyphGrid ids={MONTH_ORDER} art={MONTH_ASCII} className="glyph-months" />
		</section>
	)
}
