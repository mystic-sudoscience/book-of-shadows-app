import { useState } from 'react'
import { search } from '../dataFunctions/lookup'
import type { Item } from '../types/items'
import { intentionName, type IntentionId } from '../types/intention'

// ----------------------------------------  TYPES  ---------------------------------
type SearchBarProps = {
	onOpen: (item: Item) => void
	onOpenIntention: (intention: IntentionId) => void
}

type SearchRowProps = {
	name: string
	label: string
	onClick: () => void
}

// ----------------------------------------  SEARCH BAR  ---------------------------------
export function SearchBar({ onOpen, onOpenIntention }: SearchBarProps) {
	const [query, setQuery] = useState('')
	const { intentions, items } = search(query)
	const hasQuery = query.trim() !== ''
	const hasResults = intentions.length + items.length > 0

	const choose = (action: () => void) => {
		action()
		setQuery('')
	}

	return (
		<div className="search">
			<input
				type="search"
				value={query}
				onChange={(event) => setQuery(event.target.value)}
				onKeyDown={(event) => event.key === 'Escape' && setQuery('')}
				placeholder="Search items and intentions"
				aria-label="Search"
			/>

			{hasQuery && (
				<ul className="search-results">
					{intentions.map((intention) => (
						<SearchRow
							key={intention}
							name={intentionName(intention)}
							label="intention"
							onClick={() => choose(() => onOpenIntention(intention))}
						/>
					))}
					{items.map((item) => (
						<SearchRow
							key={item.id}
							name={item.name}
							label={item.type ? `${item.kind} · ${item.type}` : item.kind}
							onClick={() => choose(() => onOpen(item))}
						/>
					))}
					{!hasResults && <li className="search-empty">No matches</li>}
				</ul>
			)}
		</div>
	)
}

// ----------------------------------------  SEARCH ROW  ---------------------------------
function SearchRow({ name, label, onClick }: SearchRowProps) {
	return (
		<li>
			<button type="button" className="search-result" onClick={onClick}>
				<span className="search-result-name">{name}</span>
				<span className="search-result-label">{label}</span>
			</button>
		</li>
	)
}
