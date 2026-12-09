import type { Item } from '../types/items'

// ----------------------------------------  CORRESPONDENCE ORDER  ---------------------------------
export const CORRESPONDENCE_ORDER: Item['kind'][] = [
	'element', 'planet', 'zodiac', 'chakra', 'moon', 'season', 'weekday', 'time', 'direction',
	'number', 'color', 'metal', 'tarot', 'holiday', 'deity', 'plant', 'crystal', 'imagery',
]

// ----------------------------------------  DISPLAY ORDER  ---------------------------------
export const MOON_PHASE_ORDER = [
	'moon:new', 'moon:waxing_crescent', 'moon:first_quarter', 'moon:waxing_gibbous',
	'moon:full', 'moon:waning_gibbous', 'moon:last_quarter', 'moon:waning_crescent',
]

export const MOON_SPAN_ORDER = ['moon:waxing', 'moon:waning']

export const TIME_ORDER = ['time:dawn', 'time:noon', 'time:dusk', 'time:midnight']

export const ZODIAC_ORDER = [
	'zodiac:aries', 'zodiac:taurus', 'zodiac:gemini',
	'zodiac:cancer', 'zodiac:leo', 'zodiac:virgo',
	'zodiac:libra', 'zodiac:scorpio', 'zodiac:sagittarius',
	'zodiac:capricorn', 'zodiac:aquarius', 'zodiac:pisces',
]

export const MONTH_ORDER = [
	'moon:january', 'moon:february', 'moon:march',
	'moon:april', 'moon:may', 'moon:june',
	'moon:july', 'moon:august', 'moon:september',
	'moon:october', 'moon:november', 'moon:december',
]

export const SEASON_CALENDAR_ORDER = [
	'season:winter', 'moon:december', 'moon:january', 'moon:february',
	'season:spring', 'moon:march', 'moon:april', 'moon:may',
	'season:summer', 'moon:june', 'moon:july', 'moon:august',
	'season:autumn', 'moon:september', 'moon:october', 'moon:november',
]
