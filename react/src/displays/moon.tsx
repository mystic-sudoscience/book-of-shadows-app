import { MOON_PHASE_ORDER, MOON_SPAN_ORDER } from '../components/constants'
import { MOON_ASCII, MOON_SPAN_ASCII } from './ascii'
import { GlyphGrid } from './glyph-grid'

// ----------------------------------------  MOON PAGE  ---------------------------------
export function MoonPage() {
	return (
		<section className="glyph-page">
			<h2>Moon Phases</h2>
			<GlyphGrid
				ids={[...MOON_PHASE_ORDER, ...MOON_SPAN_ORDER]}
				art={{ ...MOON_ASCII, ...MOON_SPAN_ASCII }}
				className="glyph-moon"
			/>
		</section>
	)
}
