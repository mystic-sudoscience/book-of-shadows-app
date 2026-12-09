import { ZODIAC_ORDER } from '../components/constants'
import { ZODIAC_ASCII } from './ascii'
import { GlyphGrid } from './glyph-grid'

// ----------------------------------------  ZODIAC PAGE  ---------------------------------
export function ZodiacPage() {
	return (
		<section className="glyph-page">
			<h2>Zodiac</h2>
			<GlyphGrid ids={ZODIAC_ORDER} art={ZODIAC_ASCII} className="glyph-zodiac" />
		</section>
	)
}
