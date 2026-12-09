import { byId } from '../data/lookup'
import type { Item } from '../types/items'

// ----------------------------------------  TYPES  ---------------------------------
type GlyphGridProps = {
	ids: string[]
	art: Record<string, string>
	className?: string
}

type GlyphTileProps = {
	item: Item
	art?: string
}

// ----------------------------------------  GLYPH GRID  ---------------------------------
export function GlyphGrid({ ids, art, className }: GlyphGridProps) {
	return (
		<ol className={className ? `glyph-grid ${className}` : 'glyph-grid'}>
			{ids.map((id) => {
				const item = byId.get(id)
				return (
					<li key={id}>
						{item ? <GlyphTile item={item} art={art[id]} /> : <EmptyTile id={id} art={art[id]} />}
					</li>
				)
			})}
		</ol>
	)
}

// ----------------------------------------  GLYPH TILE  ---------------------------------
export function GlyphTile({ item, art }: GlyphTileProps) {
	return (
		<article className="glyph-tile">
			<div className="glyph-frame" aria-hidden="true">
				<pre className="glyph-art">{art?.replace(/^\n/, '') ?? '?'}</pre>
			</div>
			<h3 className="glyph-name">{item.name}</h3>
			{item.core_intentions.length > 0 && (
				<p className="glyph-intentions">{item.core_intentions.join(' · ')}</p>
			)}
		</article>
	)
}

// ----------------------------------------  EMPTY TILE  ---------------------------------
function EmptyTile({ id, art }: { id: string; art?: string }) {
	return (
		<article className="glyph-tile is-empty">
			<div className="glyph-frame" aria-hidden="true">
				<pre className="glyph-art">{art?.replace(/^\n/, '') ?? '?'}</pre>
			</div>
			<h3 className="glyph-name">{id.split(':')[1]?.replace(/_/g, ' ')}</h3>
			<p className="glyph-intentions"></p>
		</article>
	)
}
