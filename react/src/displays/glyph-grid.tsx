import type { ReactNode } from 'react'
import { byId } from '../dataFunctions/lookup'
import type { Item } from '../types/items'
import { intentionName } from '../types/intention'

// ----------------------------------------  TYPES  ---------------------------------
type GlyphGridProps = {
	ids: string[]
	art: Record<string, string>
	extra?: (id: string) => ReactNode
	className?: string
}

type GlyphTileProps = {
	item: Item
	art?: string
	extra?: ReactNode
}

// ----------------------------------------  GLYPH GRID  ---------------------------------
export function GlyphGrid({ ids, art, extra, className }: GlyphGridProps) {
	return (
		<ol className={className ? `glyph-grid ${className}` : 'glyph-grid'}>
			{ids.map((id) => {
				const item = byId.get(id)
				return (
					<li key={id}>
						{item ? (
							<GlyphTile item={item} art={art[id]} extra={extra?.(id)} />
						) : (
							<EmptyTile id={id} art={art[id]} extra={extra?.(id)} />
						)}
					</li>
				)
			})}
		</ol>
	)
}

// ----------------------------------------  GLYPH TILE  ---------------------------------
export function GlyphTile({ item, art, extra }: GlyphTileProps) {
	return (
		<article className="glyph-tile">
			<div className="glyph-frame" aria-hidden="true">
				<pre className="glyph-art">{art?.replace(/^\n/, '') ?? '?'}</pre>
			</div>
			<h3 className="glyph-name">{item.name}</h3>
			{item.core_intentions.length > 0 && (
				<p className="glyph-intentions">{item.core_intentions.map(intentionName).join(' · ')}</p>
			)}
			{extra}
		</article>
	)
}

// ----------------------------------------  EMPTY TILE  ---------------------------------
function EmptyTile({ id, art, extra }: { id: string; art?: string; extra?: ReactNode }) {
	return (
		<article className="glyph-tile is-empty">
			<div className="glyph-frame" aria-hidden="true">
				<pre className="glyph-art">{art?.replace(/^\n/, '') ?? '?'}</pre>
			</div>
			<h3 className="glyph-name">{id.split(':')[1]?.replace(/_/g, ' ')}</h3>
			<p className="glyph-intentions"></p>
			{extra}
		</article>
	)
}
