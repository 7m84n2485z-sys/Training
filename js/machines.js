// Schematische Zeichnungen der Geräte als SVG. Farben kommen aus css/app.css (hell und dunkel).

const frame = (d, c = '') => `<path class="m-frame ${c}" d="${d}"/>`;
const pad = (d, c = '') => `<path class="m-pad ${c}" d="${d}"/>`;
const body = (d) => `<path class="m-body" d="${d}"/>`;
const arm = (d) => `<path class="m-arm" d="${d}"/>`;
const head = (x, y) => `<circle class="m-head" cx="${x}" cy="${y}" r="13"/>`;
const grip = (d) => `<path class="m-grip" d="${d}"/>`;
const cable = (d) => `<path class="m-cable" d="${d}"/>`;
const arrow = (d) => `<path class="m-arrow" marker-end="url(#m-tip)" d="${d}"/>`;
const pivot = (x, y) => `<circle class="m-pivot" cx="${x}" cy="${y}" r="6"/>`;
const floor = '<path class="m-floor" d="M8 206H312"/>';

// Gewichtsblock: Platten zwischen zwei Führungen, der Steckstift sitzt in einer davon
function stack(x, y, w = 40, h = 110, top = y - 26) {
  const n = Math.floor(h / 11);
  const plates = Array.from({ length: n }, (_, i) => `<rect class="m-plate" x="${x + 4}" y="${y + h - (i + 1) * 11 + 1}" width="${w - 8}" height="9" rx="1.5"/>`).join('');
  return `<path class="m-rail" d="M${x + w / 2} ${top}V${y}"/>${plates}<circle class="m-pin" cx="${x + w / 2}" cy="${y + 38}" r="3"/>`;
}

// Kurzhantel, Hantelscheibe von der Seite, Umlenkrolle
const dumbbell = (x, y, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn})"><path class="m-grip" d="M-10 0H10"/><path class="m-weight" d="M-14 -7V7M14 -7V7"/></g>`;
const disc = (x, y, r = 24) => `<circle class="m-disc" cx="${x}" cy="${y}" r="${r}"/><circle class="m-pin" cx="${x}" cy="${y}" r="5"/>`;
const roll = (x, y) => `<path class="m-pad m-roll" d="M${x} ${y}h0.1"/>`;

// Turm mit Gewichtsblock links oder rechts
const towerLeft = (top = 60) => stack(26, 88, 40, 110, top) + frame(`M20 202V${top}H72V202`);
const towerRight = (top = 20) => stack(256, 88, 40, 110, top) + frame(`M250 202V${top}H302V202`);

// Sitz mit Rückenpolster, Person schaut nach rechts
const seat = `${frame('M20 202H190M128 202V168M72 96H92M72 136H92')}${pad('M100 74V146')}${pad('M104 160H148')}`;
const sitting = body('M118 92L120 146L170 148L176 198H190') + head(118, 67);

// Person von vorn: stehend oder sitzend, c ist die Mitte
const frontStand = (c, y = 0) => body(`M${c} ${76 + y}V${122 + y}M${c - 6} ${126 + y}L${c - 13} ${197 + y}M${c + 6} ${126 + y}L${c + 13} ${197 + y}`) + head(c, 46 + y);
const frontSit = (c, knee = 24) => body(`M${c} 88V138M${c - 7} 146L${c - knee} 154V197M${c + 7} 146L${c + knee} 154V197`) + head(c, 58);
// Beide Körperhälften gespiegelt zeichnen
const both = (c, fn) => fn((x) => c - x) + fn((x) => c + x);

// Flachbank, Person liegt mit dem Kopf links
const bench = frame('M112 202V150M200 202V150M98 202H126M186 202H214') + pad('M92 148H212');
const lying = body('M118 130H186L230 130L234 198H246') + head(98, 128);

// Person steht seitlich und schaut nach rechts
const standing = (x) => body(`M${x} 78L${x - 2} 130L${x - 14} 198H${x - 2}M${x - 2} 130L${x + 14} 198H${x + 26}`) + head(x + 2, 50);

const DRAW = {
  brustpresse: () => `
    ${stack(26, 88, 40, 110, 24)}
    ${frame('M20 202V34Q20 24 30 24H150M72 202V24M20 202H196M128 202V168')}
    ${pad('M100 74V146')}${pad('M104 160H148')}${frame('M72 96H92M72 136H92')}
    ${body('M118 92L120 146L170 148L176 198H190')}${head(118, 67)}
    ${frame('M150 24Q186 30 190 66V98', 'm-lever')}${pivot(150, 24)}
    ${arm('M120 96L146 120L188 104')}
    ${grip('M190 88V120')}
    ${arrow('M206 104H254')}`,
  latzug: () => `
    ${stack(246, 84)}
    ${frame('M240 202V20Q240 14 234 14H148M292 202V20Q292 14 286 14H234M118 202H298M146 202V168M240 134H206')}
    ${cable('M150 18V44M154 14H266V60')}${pivot(150, 16)}
    ${body('M142 98L142 152L198 154L200 198H214')}${head(144, 70)}
    ${pad('M118 166H166')}
    ${pad('M196 134H197', 'm-roll')}
    ${arm('M140 100L112 78L106 50')}${arm('M144 100L180 78L190 50')}
    ${grip('M84 62L100 48H200L216 62')}
    ${arrow('M68 60V108')}`,
  beinpresse: () => `
    ${stack(22, 88)}
    ${frame('M16 202V60M68 202V60M16 60H68M16 202H290M112 202V170M68 150H84M262 202L250 86')}
    ${pad('M84 84L104 158')}${pad('M108 166H152')}
    ${body('M106 92L124 150L176 98L232 130L228 104')}${head(98, 70)}
    ${arm('M106 96L122 134L146 150')}${grip('M138 152H160')}
    ${frame('M238 74L252 166', 'm-plate-foot')}
    ${arrow('M176 66H224')}`,
  butterfly: () => `
    ${stack(262, 88, 40, 110, 24)}${frame('M256 202V24H308V202M46 24H256M130 202V160M90 202H256')}
    ${pad('M130 76V140', 'm-wide')}${pad('M106 160H154')}${frontSit(130)}
    ${both(130, (m) => frame(`M${m(50)} 24Q${m(84)} 34 ${m(84)} 74V92`, 'm-lever') + pivot(m(50), 24) + arm(`M${m(14)} 92L${m(46)} 110L${m(80)} 106`) + grip(`M${m(84)} 90V122`) + arrow(`M${m(80)} 140Q${m(66)} 152 ${m(46)} 142`))}`,
  reverse_butterfly: () => `
    ${stack(262, 88, 40, 110, 24)}${frame('M256 202V24H308V202M46 24H256M130 202V160M90 202H256')}
    ${frontSit(130)}${pad('M106 160H154')}${pad('M130 92V134', 'm-wide')}
    ${both(130, (m) => frame(`M${m(50)} 24Q${m(84)} 34 ${m(84)} 74V84`, 'm-lever') + pivot(m(50), 24) + arm(`M${m(14)} 88L${m(46)} 92L${m(80)} 96`) + grip(`M${m(84)} 82V112`) + arrow(`M${m(54)} 126Q${m(74)} 138 ${m(98)} 126`))}`,
  bankdruecken: () => `
    ${frame('M76 202V66M62 202H92M76 78H86V70')}${bench}${lying}
    ${disc(146, 66)}${arm('M134 126L146 70')}${arrow('M192 100V50')}`,
  schraegbank_kh: () => `
    ${frame('M116 202L130 140M170 202V172M100 202H188')}${pad('M92 104L140 158')}${pad('M150 166H184')}
    ${body('M108 104L146 148L194 148L200 198H214')}${head(94, 82)}
    ${arm('M112 106L134 60')}${dumbbell(136, 54)}${arrow('M176 104V54')}`,
  kabel_crossover: () => `
    ${stack(14, 88, 36, 110, 22)}${stack(270, 88, 36, 110, 22)}
    ${frame('M10 202V18H310V202M54 202V18M266 202V18')}
    ${frontStand(160)}
    ${both(160, (m) => cable(`M${m(100)} 34L${m(68)} 104`) + pivot(m(100), 32) + arm(`M${m(14)} 82L${m(42)} 100L${m(66)} 106`) + grip(`M${m(72)} 94L${m(62)} 116`) + arrow(`M${m(70)} 132Q${m(58)} 152 ${m(32)} 152`))}`,
  rudern_maschine: () => `
    ${towerRight(34)}${frame('M84 202H302M118 202V168M138 108H196V202M250 34H206')}
    ${pad('M96 160H140')}${body('M110 92L112 146L162 148L168 198H182')}${head(112, 64)}
    ${pad('M130 84V126')}${frame('M206 34Q184 50 178 98', 'm-lever')}${pivot(206, 34)}
    ${arm('M110 96L86 124L176 112')}${grip('M178 94V128')}${arrow('M176 66H144')}`,
  rudern_kabel: () => `
    ${towerRight(34)}${frame('M62 202V160M140 202V160M50 202H302M206 202V172')}
    ${pad('M52 156H156')}${frame('M202 130L210 174', 'm-plate-foot')}
    ${body('M92 90L90 140L146 122L190 158')}${head(94, 62)}
    ${cable('M130 116H236')}${pivot(238, 116)}${arm('M92 96L66 120L126 116')}${grip('M130 104V128')}${arrow('M206 92H156')}`,
  klimmzuege: () => `
    ${frame('M62 202V22H258V202M44 202H80M240 202H276')}
    ${body('M160 82V134M154 138L150 166L154 188M166 138L170 166L166 188')}${head(160, 54)}
    ${grip('M84 22H236')}${both(160, (m) => arm(`M${m(14)} 86L${m(48)} 66L${m(44)} 26`))}${arrow('M214 128V76')}`,
  kh_rudern: () => `
    ${frame('M96 202V158M186 202V158M84 202H108M174 202H198')}${pad('M78 154H204')}
    ${body('M110 98L104 142L74 142M112 98L186 90')}${head(210, 84)}${arm('M184 94L190 142')}
    ${body('M110 100L62 148L56 198H70')}${arm('M176 94L142 72L146 112')}${dumbbell(147, 118)}${arrow('M240 146V98')}`,
  pullover: () => `
    ${towerLeft()}${seat}${frame('M92 96L154 60L150 30', 'm-lever')}${sitting}${pivot(100, 92)}
    ${pad('M146 66L158 58')}${arm('M120 94L152 72L146 38')}${grip('M138 30H164')}${arrow('M182 40Q216 74 202 122')}`,
  schulterpresse: () => `
    ${towerLeft(36)}${seat}${sitting}${frame('M72 36H142', 'm-lever')}${pivot(76, 36)}
    ${arm('M120 96L150 92L148 44')}${grip('M134 38H164')}${arrow('M190 84V34')}`,
  seitheben_kh: () => `
    ${frontStand(160)}${both(160, (m) => arm(`M${m(14)} 80L${m(52)} 82L${m(82)} 84`) + dumbbell(m(92), 84) + arrow(`M${m(70)} 150Q${m(98)} 142 ${m(104)} 112`))}`,
  seitheben_maschine: () => `
    ${stack(262, 88, 40, 110, 36)}${frame('M256 202V36H308V202M130 202V160M90 202H256M84 36H256M130 36V70')}
    ${pad('M130 76V140', 'm-wide')}${pad('M106 160H154')}${frontSit(130)}
    ${both(130, (m) => frame(`M${m(30)} 36V78`) + arm(`M${m(14)} 92L${m(56)} 100L${m(54)} 132`) + pad(`M${m(40)} 87L${m(68)} 93`) + pivot(m(30), 78) + grip(`M${m(46)} 134H${m(64)}`) + arrow(`M${m(86)} 128Q${m(104)} 104 ${m(94)} 76`))}`,
  face_pulls: () => `
    ${towerRight(20)}${standing(96)}${cable('M134 60H240')}${pivot(242, 60)}
    ${arm('M96 84L66 68L120 60')}${grip('M132 50L122 60L132 72')}${arrow('M212 92H158')}`,
  beinstrecker: () => `
    ${towerLeft()}${seat}${body('M118 92L120 146L172 146L226 120L222 104')}${head(118, 67)}
    ${frame('M168 160L220 136', 'm-lever')}${pivot(170, 156)}${roll(212, 108)}
    ${arm('M120 96L124 128L142 146')}${grip('M134 150H156')}${arrow('M204 190Q244 176 252 138')}`,
  beinbeuger: () => `
    ${towerLeft()}${seat}${body('M118 92L120 146L172 146L214 174L226 162')}${head(118, 67)}
    ${frame('M170 156L198 192', 'm-lever')}${pivot(170, 158)}${roll(200, 188)}${roll(152, 124)}${frame('M152 124H186V156')}
    ${arm('M120 96L132 124L146 120')}${arrow('M254 140Q262 176 232 192')}`,
  kniebeuge: () => `
    ${frame('M232 202V40M210 202H254M232 78H220V70')}${disc(128, 74, 26)}
    ${body('M138 84L108 134L172 130L156 198H172')}${head(154, 58)}${arm('M140 86L156 104L132 78')}${arrow('M70 146V92')}`,
  ausfallschritte: () => `
    ${body('M146 70V122L198 126V198H212M146 122L134 180L88 184')}${head(148, 42)}
    ${arm('M146 76L144 128')}${dumbbell(144, 138)}${arrow('M240 76V130')}`,
  hip_thrust: () => `
    ${frame('M54 202V146M108 202V146')}${pad('M44 138H118')}
    ${body('M104 120L170 122L226 122L228 198H242')}${head(82, 108)}${disc(178, 92, 22)}${arm('M112 120L144 134L176 100')}${arrow('M270 148V94')}`,
  abduktor: () => `
    ${stack(266, 88, 40, 110, 50)}${frame('M260 202V50H312V202M140 202V160M100 202H260')}
    ${pad('M140 76V140', 'm-wide')}${pad('M112 160H168')}${frontSit(140, 48)}
    ${both(140, (m) => pad(`M${m(66)} 138V170`) + arrow(`M${m(80)} 154H${m(102)}`) + arm(`M${m(14)} 92L${m(28)} 120L${m(24)} 142`))}`,
  adduktor: () => `
    ${stack(266, 88, 40, 110, 50)}${frame('M260 202V50H312V202M140 202V160M100 202H260')}
    ${pad('M140 76V140', 'm-wide')}${pad('M124 160H156')}${frontSit(140, 52)}
    ${both(140, (m) => pad(`M${m(34)} 148V178`) + arrow(`M${m(112)} 156H${m(76)}`) + arm(`M${m(14)} 92L${m(28)} 118L${m(18)} 138`))}`,
  rum_kreuzheben: () => `
    ${body('M106 98L172 84M106 100L128 146L118 198H134')}${head(196, 76)}${arm('M166 90L160 146')}${disc(160, 154, 24)}${arrow('M226 152V98')}`,
  wadenheben: () => `
    ${towerLeft()}${frame('M20 202H196M72 76H112', 'm-lever')}${frame('M140 202V192H176V202')}
    ${body('M138 86V134L136 178L152 184')}${head(146, 56)}${pad('M112 76H134')}${arm('M138 90L160 108L150 82')}${arrow('M204 152V98')}`,
  bizepscurl_maschine: () => `
    ${towerRight(50)}${frame('M84 202H302M118 202V168M176 202V140')}${pad('M94 160H138')}
    ${body('M108 92L112 146L158 150L162 198H176')}${head(112, 64)}${pad('M140 110L178 136')}
    ${frame('M176 130L192 76', 'm-lever')}${pivot(176, 130)}${arm('M110 96L168 120L180 78')}${grip('M176 72H206')}${arrow('M222 130Q240 98 222 64')}`,
  bizepscurl_kh: () => `
    ${frontStand(160)}${both(160, (m) => arm(`M${m(14)} 80L${m(26)} 122L${m(46)} 112`) + dumbbell(m(52), 110) + arrow(`M${m(84)} 148Q${m(98)} 118 ${m(80)} 92`))}`,
  hammercurl: () => `
    ${standing(136)}${arm('M136 84L134 122L176 104')}${dumbbell(182, 102, 66)}${arrow('M204 148Q226 116 212 80')}`,
  bizepscurl_kabel: () => `
    ${towerRight(20)}${standing(126)}${cable('M168 92L240 184')}${pivot(242, 186)}
    ${arm('M126 84L124 122L162 92')}${grip('M154 82L172 100')}${arrow('M200 110Q210 84 196 58')}`,
  dips: () => `
    ${both(160, (m) => frame(`M${m(46)} 202V124M${m(62)} 202H${m(30)}`))}
    ${body('M160 70V120M154 124L150 156L156 180M166 124L170 156L164 180')}${head(160, 42)}
    ${both(160, (m) => arm(`M${m(14)} 76L${m(46)} 86L${m(44)} 118`) + grip(`M${m(58)} 122H${m(34)}`))}${arrow('M252 126V74')}`,
  trizeps_maschine: () => `
    ${towerLeft()}${seat}${sitting}${frame('M72 118H100L128 138', 'm-lever')}${pivot(76, 118)}
    ${arm('M120 96L100 118L130 138')}${grip('M118 139H150')}${arrow('M206 94V144')}`,
  trizeps_kabel: () => `
    ${towerRight(20)}${frame('M250 20H176')}${standing(126)}${cable('M176 24V124')}${pivot(176, 22)}
    ${arm('M126 84L122 118L168 130')}${grip('M160 130H192')}${arrow('M214 90V140')}`,
  french_press: () => `
    ${bench}${lying}${arm('M136 126L138 80L104 72')}${disc(98, 70, 15)}${arrow('M104 40Q134 22 164 42')}`,
  crunches: () => `
    ${pad('M46 200H262')}${body('M156 180Q126 180 106 156M156 180L196 128L220 184H234')}${head(92, 132)}
    ${disc(132, 138, 13)}${arm('M108 158L132 164L134 142')}${arrow('M76 104Q98 86 124 98')}`,
  bauchmaschine: () => `
    ${towerLeft()}${seat}${frame('M92 92Q108 32 160 52', 'm-lever')}${body('M134 100Q118 122 120 146L170 148L176 198H190')}${head(144, 76)}${pivot(94, 92)}
    ${arm('M136 104L166 100L166 62')}${grip('M166 46V70')}${arrow('M192 56Q222 84 208 124')}`,
  beinheben: () => `
    ${frame('M76 202V40M50 202H150M76 104H96')}${pad('M96 62V126')}${body('M116 76V134L168 130L172 176')}${head(118, 46)}
    ${pad('M112 112H148')}${arm('M116 82L120 102L150 100')}${grip('M154 80V102')}${arrow('M196 186Q224 162 212 126')}`,
  kabelcrunch: () => `
    ${towerRight(20)}${frame('M250 20H188')}${cable('M188 24V92')}${pivot(188, 22)}
    ${body('M84 196H138L112 150Q114 112 148 104')}${head(168, 118)}${arm('M146 106L180 132L186 100')}${grip('M180 90L188 100L196 90')}${arrow('M222 96Q226 136 196 158')}`,
  hyperextension: () => `
    ${frame('M150 202V138M84 190L150 134M60 202H190M84 190V202')}${body('M80 184L146 116L206 116')}${head(228, 122)}${pad('M132 144L160 130')}${roll(76, 164)}
    ${arm('M200 118L186 136L170 124')}${arrow('M250 92Q246 54 212 44')}`,
  rueckenstrecker: () => `
    ${towerLeft()}${frame('M20 202H226M128 202V168M206 202L214 176')}${pad('M104 160H148')}${frame('M110 148L104 94', 'm-lever')}${pivot(110, 148)}
    ${body('M134 96L126 146L172 142L196 184')}${head(142, 68)}${roll(110, 96)}${frame('M200 192L214 168', 'm-plate-foot')}
    ${arm('M134 100L154 122L136 116')}${arrow('M152 38Q122 26 94 44')}`,
  schraegbrustpresse: () => `
    ${stack(26, 88, 40, 110, 24)}${frame('M20 202V34Q20 24 30 24H150M72 202V24M20 202H196M128 202V168M72 96H88M72 140H100')}
    ${pad('M88 82L110 150')}${pad('M114 160H152')}${body('M106 94L124 146L174 148L180 198H194')}${head(100, 68)}
    ${frame('M150 24Q182 22 190 50', 'm-lever')}${pivot(150, 24)}${arm('M110 98L146 106L190 64')}${grip('M180 46L202 78')}${arrow('M212 54L250 22')}`,
  latzug_eng: () => `
    ${stack(246, 84)}${frame('M240 202V20Q240 14 234 14H164M292 202V20Q292 14 286 14H234M118 202H298M146 202V168M240 134H206')}
    ${cable('M168 18V48M172 14H266V60')}${pivot(168, 16)}${body('M140 98L142 152L198 154L200 198H214')}${head(136, 70)}
    ${pad('M118 166H166')}${roll(196, 134)}${arm('M142 100L182 98L170 62')}${grip('M158 62L168 48L180 62')}${arrow('M210 54V102')}`,
  schulterdruecken_kh: () => `
    ${frame('M160 202V160M126 202H194')}${pad('M160 72V140', 'm-wide')}${pad('M134 160H186')}${frontSit(160)}
    ${both(160, (m) => arm(`M${m(14)} 92L${m(54)} 88L${m(50)} 46`) + dumbbell(m(50), 40) + arrow(`M${m(96)} 92V42`))}`,
  seitheben_kabel: () => `
    ${towerRight(20)}${frontStand(140)}${cable('M60 92L240 184')}${pivot(242, 186)}
    ${arm('M126 80L94 82L62 86')}${arm('M154 80L178 104L154 122')}${grip('M54 76L62 98')}${arrow('M56 156Q34 142 32 112')}`,
  hackenschmidt: () => `
    ${frame('M52 202V36L186 192M36 202H262M226 202V186')}${disc(78, 96, 20)}
    ${pad('M92 66L148 132')}${frame('M198 190L246 164', 'm-plate-foot')}
    ${body('M116 76L160 126L212 104L214 164L230 158')}${head(108, 48)}${pad('M124 62L136 54')}${arm('M120 82L148 92L144 64')}${arrow('M206 70L170 28')}`,
  multipresse_kniebeuge: () => `
    ${frame('M128 202V18H226V202M100 202H246')}${[40, 66, 92, 118, 144].map((y) => `<path class="m-frame" d="M226 ${y}h10v-6"/>`).join('')}${disc(128, 74, 26)}
    ${body('M138 84L108 134L172 130L156 198H172')}${head(154, 58)}${arm('M140 86L156 104L132 78')}${arrow('M70 146V92')}`,
  beinbeuger_liegend: () => `
    ${towerRight(60)}${frame('M72 202V138M176 202V138M56 202H302')}${pad('M44 132H186')}
    ${body('M68 112H140L192 114L226 82L216 72')}${head(44, 110)}${arm('M72 116L88 150L104 142')}
    ${frame('M192 134L208 78', 'm-lever')}${pivot(192, 134)}${roll(206, 74)}${arrow('M226 46Q196 22 164 42')}`,
  gesaessmaschine: () => `
    ${towerRight(60)}${frame('M92 202H302M196 202V104M196 150L64 184L44 172', 'm-lever')}${pivot(196, 150)}
    ${pad('M156 118L182 104')}${body('M162 88L118 116L136 158L130 198H146M118 118L82 148L48 158')}${head(182, 74)}
    ${frame('M34 138L42 182', 'm-plate-foot')}${arm('M160 92L182 120L208 98')}${grip('M208 84V110')}${arrow('M84 108H36')}`,
  wadenheben_sitzend: () => `
    ${frame('M104 202V168M78 202H246M168 202V194H196M234 202V118')}${pad('M78 160H126')}
    ${body('M98 90L102 144L164 142L162 180L176 186')}${head(100, 62)}${frame('M150 118H234', 'm-lever')}${pivot(234, 118)}${disc(206, 108, 20)}
    ${pad('M146 124H176')}${arm('M100 94L120 122L146 112')}${arrow('M268 150V98')}`,
  rumpfrotation: () => `
    ${towerRight(50)}${frame('M130 202V160M90 202H250M130 50H250M130 50V80')}${pad('M130 76V140', 'm-wide')}${pad('M104 160H156')}${frontSit(130)}
    ${pad('M100 112H160')}${both(130, (m) => arm(`M${m(14)} 92L${m(46)} 100L${m(30)} 122`) + grip(`M${m(38)} 108V134`))}${arrow('M66 150Q130 204 198 152')}`,
};

const COLOR = { u_brustpresse_weiss: 'm-white', u_brustpresse_schwarz: 'm-black' };

export function machineSvg(key, exerciseId, name = '') {
  if (!DRAW[key]) return '';
  return `<svg class="machine ${COLOR[exerciseId] ?? ''}" viewBox="0 0 320 214" role="img" aria-label="Zeichnung: ${name}">
    <defs><marker id="m-tip" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path class="m-tip" d="M0 0L10 5L0 10z"/></marker></defs>
    ${floor}${DRAW[key]()}</svg>`;
}

export const hasDrawing = (key) => key in DRAW;
