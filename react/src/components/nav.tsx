// ----------------------------------------  PAGES  ---------------------------------
const PLANNING_PAGES = [
	{ id: 'moon', label: 'Moon' },
	{ id: 'times', label: 'Times of Day' },
	{ id: 'zodiac', label: 'Zodiac' },
	{ id: 'months', label: 'Months' },
] as const

export type PageId = 'catalog' | 'explore' | (typeof PLANNING_PAGES)[number]['id']

// ----------------------------------------  NAV BAR  ---------------------------------
type NavBarProps = {
	current: PageId
	onChange: (page: PageId) => void
}

export function NavBar({ current, onChange }: NavBarProps) {
	const inPlanning = PLANNING_PAGES.some((page) => page.id === current)

	return (
		<nav className="nav-bar" aria-label="Pages">
			<ul>
				<li>
					<NavButton label="Catalog" active={current === 'catalog'} onClick={() => onChange('catalog')} />
				</li>
				<li>
					<NavButton label="Explore" active={current === 'explore'} onClick={() => onChange('explore')} />
				</li>
				<li>
					<NavButton label="Planning" active={inPlanning} onClick={() => onChange(PLANNING_PAGES[0].id)} />
				</li>
			</ul>

			{inPlanning && (
				<ul className="nav-sub" aria-label="Planning">
					{PLANNING_PAGES.map((page) => (
						<li key={page.id}>
							<NavButton label={page.label} active={page.id === current} onClick={() => onChange(page.id)} />
						</li>
					))}
				</ul>
			)}
		</nav>
	)
}

// ----------------------------------------  NAV BUTTON  ---------------------------------
type NavButtonProps = {
	label: string
	active: boolean
	onClick: () => void
}

function NavButton({ label, active, onClick }: NavButtonProps) {
	return (
		<button type="button" aria-current={active ? 'page' : undefined} onClick={onClick}>
			{label}
		</button>
	)
}
