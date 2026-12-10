import { MONTH_ORDER, SEASON_CALENDAR_ORDER } from '../components/constants'
import { byKind } from '../dataFunctions/lookup'
import type { Holiday } from '../types/kinds'
import { MONTH_ASCII, SEASON_ASCII } from './ascii'
import { GlyphGrid } from './glyph-grid'

// ----------------------------------------  HOLIDAY DATES  ---------------------------------
const MONTH_NAMES = MONTH_ORDER.map((id) => id.split(':')[1])
const MONTH_PATTERN = new RegExp(`\\b(${MONTH_NAMES.join('|')})\\b(?:\\s+(\\d+))?`)

type DatedHoliday = { holiday: Holiday; month: string; day?: number }

const holidays = (byKind.get('holiday') ?? []) as Holiday[]

const dated: DatedHoliday[] = holidays.flatMap((holiday) => {
	const match = [holiday.date ?? []].flat().join(' ').toLowerCase().match(MONTH_PATTERN)
	if (!match) return []
	return [{ holiday, month: match[1], day: match[2] ? Number(match[2]) : undefined }]
})

const undated = holidays.filter((holiday) => !dated.some((entry) => entry.holiday === holiday))

function holidaysIn(monthId: string) {
	const month = monthId.split(':')[1]
	return dated
		.filter((entry) => entry.month === month)
		.sort((a, b) => (a.day ?? 99) - (b.day ?? 99))
}

// ----------------------------------------  HOLIDAY LIST  ---------------------------------
function HolidayList({ monthId }: { monthId: string }) {
	const entries = holidaysIn(monthId)
	if (entries.length === 0) return null

	return (
		<ul className="glyph-holidays">
			{entries.map(({ holiday, day }) => (
				<li key={holiday.id}>
					<span className="glyph-holiday-day">{day ?? '·'}</span>
					<span>{holiday.name}</span>
				</li>
			))}
		</ul>
	)
}

// ----------------------------------------  MONTHS PAGE  ---------------------------------
export function MonthsPage() {
	return (
		<section className="glyph-page">
			<h2>Months</h2>
			<GlyphGrid
				ids={SEASON_CALENDAR_ORDER}
				art={{ ...SEASON_ASCII, ...MONTH_ASCII }}
				extra={(id) => <HolidayList monthId={id} />}
				className="glyph-months"
			/>
			{undated.length > 0 && (
				<p className="glyph-undated">
					{`No date yet: ${undated.map((holiday) => holiday.name).join(' · ')}`}
				</p>
			)}
		</section>
	)
}
