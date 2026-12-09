// ----------------------------------------  MOON PHASES  ---------------------------------
export const MOON_ASCII: Record<string, string> = {
	'moon:new': String.raw`
     .........
  ...............
 .................
...................
...................
...................
 .................
  ...............
     .........`,
	'moon:waxing_crescent': String.raw`
     ........@
  .............@@
 ...............@@
................@@@
................@@@
................@@@
 ...............@@
  .............@@
     ........@`,
	'moon:first_quarter': String.raw`
     .....@@@@
  ........@@@@@@@
 .........@@@@@@@@
..........@@@@@@@@@
..........@@@@@@@@@
..........@@@@@@@@@
 .........@@@@@@@@
  ........@@@@@@@
     .....@@@@`,
	'moon:waxing_gibbous': String.raw`
     .@@@@@@@@
  ..@@@@@@@@@@@@@
 ..@@@@@@@@@@@@@@@
...@@@@@@@@@@@@@@@@
...@@@@@@@@@@@@@@@@
...@@@@@@@@@@@@@@@@
 ..@@@@@@@@@@@@@@@
  ..@@@@@@@@@@@@@
     .@@@@@@@@`,
	'moon:full': String.raw`
     @@@@@@@@@
  @@@@@@@@@@@@@@@
 @@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@@@@
 @@@@@@@@@@@@@@@@@
  @@@@@@@@@@@@@@@
     @@@@@@@@@`,
	'moon:waning_gibbous': String.raw`
     @@@@@@@@.
  @@@@@@@@@@@@@..
 @@@@@@@@@@@@@@@..
@@@@@@@@@@@@@@@@...
@@@@@@@@@@@@@@@@...
@@@@@@@@@@@@@@@@...
 @@@@@@@@@@@@@@@..
  @@@@@@@@@@@@@..
     @@@@@@@@.`,
	'moon:last_quarter': String.raw`
     @@@@@....
  @@@@@@@@.......
 @@@@@@@@@........
@@@@@@@@@@.........
@@@@@@@@@@.........
@@@@@@@@@@.........
 @@@@@@@@@........
  @@@@@@@@.......
     @@@@@....`,
	'moon:waning_crescent': String.raw`
     @........
  @@.............
 @@...............
@@@................
@@@................
@@@................
 @@...............
  @@.............
     @........`,
}
// ----------------------------------------  MOON SPANS  ---------------------------------
export const MOON_SPAN_ASCII: Record<string, string> = {
	'moon:waxing': String.raw`
  .       )       D       O
  ----------------------->`,
	'moon:waning': String.raw`
  O       C       (       .
  ----------------------->`,
}

// ----------------------------------------  TIMES OF DAY  ---------------------------------
export const TIME_ASCII: Record<string, string> = {
	'time:dawn': String.raw`


      \   |   /
   .   .-----.   .
  -- /         \ --
~~~~~~~~~~~~~~~~~~~~~`,
	'time:noon': String.raw`
       \  |  /
        .---.
   --- (     ) ---
        '---'
       /  |  \

_____________________`,
	'time:dusk': String.raw`



     .  .-----.  .
~~~~~~(         )~~~~
~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~`,
	'time:midnight': String.raw`
  *     _..     .
     .'  .'   *
  . (   (        .
     '._ '._  .
 *      ''     *
_____________________`,
}

// ----------------------------------------  ZODIAC  ---------------------------------
export const ZODIAC_ASCII: Record<string, string> = {
	'zodiac:aries': String.raw`
 .-.   .-.
(   \ /   )
     Y
     |
     |`,
	'zodiac:taurus': String.raw`
 \       /
  '.___.'
  .'   '.
 (       )
  '.___.'`,
	'zodiac:gemini': String.raw`
 '-------'
   |   |
   |   |
   |   |
 .-------.`,
	'zodiac:cancer': String.raw`
  .------.
 (o)
       (o)
  '------'`,
	'zodiac:leo': String.raw`
    .--.
   (    )
 .-.\   |
( o )|  |
 '-' '. '._`,
	'zodiac:virgo': String.raw`
 .-..-..-.
 | || || |\
 | || || |/
 | || || |\
          '`,
	'zodiac:libra': String.raw`

    .---.
 __/     \__

 ___________`,
	'zodiac:scorpio': String.raw`
 .-..-..-.
 | || || |
 | || || |
 | || || '-->
`,
	'zodiac:sagittarius': String.raw`
       ___
         /|
   \   /
    \ /
    / \
   /`,
	'zodiac:capricorn': String.raw`
 \    /'.
  \  /   |
   \/    | .-.
         |(   )
          '-'/
            /`,
	'zodiac:aquarius': String.raw`

 /\  /\  /\
/  \/  \/  \
 /\  /\  /\
/  \/  \/  \
`,
	'zodiac:pisces': String.raw`
 )         (
  )       (
 -----------
  )       (
 )         (`,
}

// ----------------------------------------  MONTHS  ---------------------------------
function calendarPage(label: string, icon: string[]) {
	const width = 11
	const center = (text: string) => {
		const left = Math.floor((width - text.length) / 2)
		return ' '.repeat(left) + text + ' '.repeat(width - text.length - left)
	}
	return [
		` o${'='.repeat(width)}o`,
		` |${center(label)}|`,
		` |${'-'.repeat(width)}|`,
		...icon.map((line) => ` |${center(line)}|`),
		` '${'-'.repeat(width)}'`,
	].join('\n')
}

export const MONTH_ASCII: Record<string, string> = {
	'moon:january': calendarPage('JAN', ['\\ | /', '- * -', '/ | \\']),
	'moon:february': calendarPage('FEB', ['/\\ /\\', '\\   /', ' \\ / ']),
	'moon:march': calendarPage('MAR', ['\\|/', ' | ', '__|__']),
	'moon:april': calendarPage('APR', [' .--. ', '(____)', " ' ' '"]),
	'moon:may': calendarPage('MAY', ['(@)', '\\|/', '__|__']),
	'moon:june': calendarPage('JUN', ['\\ | /', '-( )-', '/ | \\']),
	'moon:july': calendarPage('JUL', ['. * .', '*\\|/*', "'-*-'"]),
	'moon:august': calendarPage('AUG', ['\\|/|/', ' |/| ', '_|_|_']),
	'moon:september': calendarPage('SEP', [",  . ", " \\ | ", "' . ,"]),
	'moon:october': calendarPage('OCT', ['  |  ', ".(_).", '(_|_)']),
	'moon:november': calendarPage('NOV', [' /\\ ', '(  )', ' \\/|']),
	'moon:december': calendarPage('DEC', ['  *  ', ' /_\\ ', '/___\\']),
}

// ----------------------------------------  SEASONS  ---------------------------------
export const SEASON_ASCII: Record<string, string> = {
	'season:winter': String.raw`
  *    \ | /   *
     *  \|/  .
  .   \  |  /  *
    *  \ | /
  *     \|/   .
 ~~~~~~~~|~~~~~~
`,
	'season:spring': String.raw`
   _         _
  (@)  ,   (@)
   |  (@)   |
  \|/  |   \|/
   | \ | /  |
 ~~|~~\|/~~~|~~~
`,
	'season:summer': String.raw`
     \  |  /
   '. .---. .'
  -- (     ) --
   .' '---' '.
     /  |  \
 ~~~~~~~~~~~~~~~
`,
	'season:autumn': String.raw`
   ,    .    ,
 .   ,    ,
    \  |  /   .
  ,  \ | /  ,
      \|/
 ~~,~~~|~~~,~~~~
`,
}
