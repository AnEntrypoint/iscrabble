export const RULES = [
  { title: "The Aim", body: "Two players build crossing words on a 15×15 board from lettered tiles. Each tile carries points; bonus squares multiply them. The higher total when play ends wins." },
  { title: "The Tiles", body: "100 tiles in the bag: 98 letters and 2 blanks. A 1 · E, A, I, O, N, R, T, L, S, U. D 2 · G 2. B, C, M, P 3. F, H, V, W, Y 4. K 5. J, X 8. Q, Z 10. Blanks score 0." },
  { title: "Setup", body: "The bag is shaken and each player draws seven tiles onto a rack, hidden from the other. Whoever draws the letter nearest A goes first; here you start, and PURL answers." },
  { title: "A Turn", body: "On your turn do one of three things: play a word, exchange tiles, or pass. After a play, draw from the bag until your rack holds seven again, or until the bag is empty." },
  { title: "Placing a Word", body: "All tiles laid in one turn go in a single row or a single column, with no gaps, reading left to right or top to bottom. Every new run of two or more letters they form, across and down, must be a word." },
  { title: "The First Move", body: "The first word is at least two letters and must cover the center star. The star is a double word square, so the opening word scores double." },
  { title: "Joining On", body: "Every later play must touch tiles already on the board: add to a word, cross it, hook a letter onto its end, or lay a parallel word beside it so each touching pair also spells a word." },
  { title: "Scoring", body: "A word scores the sum of its letters. Letter bonuses apply first, then word bonuses. Every word a play makes scores in full, so a tile shared by two new words counts in both." },
  { title: "Premium Squares", body: "DL doubles one letter. TL triples one letter. DW doubles the whole word, and the center star is one. TW triples the whole word. Two word squares in one word multiply together: 4× or 9×. A bonus square counts only on the turn a tile is first laid on it." },
  { title: "Blank Tiles", body: "A blank stands for any letter you name as you lay it, and keeps that letter for the rest of the game. It scores zero, even on a bonus square, though a word bonus under it still multiplies the word." },
  { title: "The Bingo", body: "Lay all seven tiles from your rack in one turn and earn a 50-point bonus on top of the play's score. Bingos win games." },
  { title: "Exchanging", body: "Instead of playing, you may trade any number of your tiles for fresh ones, while at least seven remain in the bag. Set the tiles aside, draw the same number, then return yours to the bag. You score nothing that turn." },
  { title: "Passing", body: "You may pass instead of playing or exchanging. You score nothing, and play moves on." },
  { title: "Challenges", body: "In club play a word may be challenged against the dictionary; a phony is taken back and the turn is lost. In LEXIDOME every word is judged at once against the 172,000-word ENABLE list, so no phony ever lands and nobody loses a turn to a challenge." },
  { title: "The Dictionary", body: "Words found in a standard English dictionary are allowed, except those always capitalized, abbreviations, prefixes and suffixes standing alone, and words needing a hyphen or apostrophe. Inflections count: plurals, tenses, comparatives." },
  { title: "Ending the Game", body: "Play ends when the bag is empty and one player uses their last tile, or when six scoreless turns in a row pass (exchanges, passes, or both players stuck)." },
  { title: "Final Count", body: "Each player subtracts the value of the tiles left on their rack. A player who went out adds the sum of every other rack's tiles to their score. Highest total wins; on a tie, the higher score before these adjustments wins." }
];
export const TIPS = [
  "Learn the two-letter words. They let you lay parallel plays that score in two directions at once.",
  "Keep a balanced rack: about three or four vowels to three or four consonants is the sweet spot for bingos.",
  "The letters of RETAINS, SATIRE and SENIOR form the deepest bingo stems. Keep them; play off the rest.",
  "An S is worth roughly 8 points of future value. Don't spend it on a play that gains only a few points.",
  "A blank is worth about 25-30 points over a game. Save it for a bingo unless the play is huge.",
  "Score is not everything: the tiles you keep (your leave) matter as much as the points you take.",
  "Duplicate letters hurt. Two U's or three I's on a rack choke your next turns; play them off together.",
  "Q without U? Play QAT, QAID, QOPH, FAQIR or TRANQ, or exchange it if the board is closed.",
  "Put high-value letters on double and triple letter squares that also count in two directions.",
  "A J, X or Z on a triple letter square with a word both ways scores that letter nine times as a crossing pays twice.",
  "Look for hooks: one letter added to the front or end of a word on the board, making a word both ways.",
  "Watch the triple word lanes. Don't open one for your opponent unless you can use it better.",
  "If you're ahead late, close the board: block the bingo lines and leave no open triple word squares.",
  "If you're behind, open the board: make long open lanes where a bingo can land.",
  "Track the tiles. Knowing which letters are left tells you what your opponent can do and what you'll draw.",
  "Exchanging is no failure. A bad rack held for three turns costs more than one zero-point swap.",
  "Fish for a bingo: play one or two awkward tiles for a modest score and keep a strong six-tile leave.",
  "Endgame: when the bag is empty, count your opponent's rack. Going out first can be worth 20 points or more.",
  "In the endgame, dump your high-value letters first so they don't count against you.",
  "-ING, -ED, -ER and -IER endings turn many racks into bingos; keep them in mind before you break them up.",
  "RE-, UN- and OUT- at the front of words make long plays from short ones.",
  "Vowel-heavy rack? Dump with AA, AE, OE, AIDE, AREA, AURA, EAU, OBOE or OLEO.",
  "Consonant-heavy rack? HM, MM, SH and the vowelless words like CRWTH and NTH help, or play the Y as a vowel.",
  "X is a great tile: AX, EX, OX, XI and XU let it score both ways on a double or triple letter square.",
  "Each word bonus counts once. A word stretching across two double word squares scores four times.",
  "Before you play, check what your move opens: a new hook spot, a vowel next to a premium, a lane to a triple word.",
  "Rack tiles in alphabetical order or by pattern; seeing them anew often shows a word you missed.",
  "Don't play an E or an S just to score a few more points; they make your next rack better.",
  "Parallel plays are the quiet scorers: a short word laid along another can score five or six small words at once.",
  "The center row and column hold the most chances; your first word's placement shapes the whole game.",
  "Count both scores of a crossing play: the main word and every short word it forms.",
  "Memorize the Q words without U and the three-letter J, X and Z words: they rescue whole turns.",
  "Know your hooks for common words: CARE takes S, D, R, and S- in front; a well-known hook is an open door.",
  "In this game's dictionary QI and ZA aren't words. Lean on QAT, ZAX, ADZ, AZO and FEZ instead."
];
export const FACTS = [
  "Scrabble was invented by Alfred Mosher Butts, an out-of-work architect, during the Great Depression in 1933.",
  "Butts first called the game Lexiko. It had no board; players simply built words from drawn tiles.",
  "By 1938 Butts had added a board and renamed the game Criss-Crosswords.",
  "Butts set the letter counts by counting letters on the front page of The New York Times.",
  "In 1948 James Brunot bought the rights, reworked the bonus squares and rules, and named the game Scrabble.",
  "Brunot and his wife made the first sets by hand in an old schoolhouse in Connecticut, about 12 a day.",
  "In 1952 the president of Macy's played it on holiday, found his store had none, and ordered sets. Demand exploded.",
  "Alfred Butts earned about three cents royalty per set sold. He kept playing, and admitted he wasn't very good at spelling.",
  "Over 150 million Scrabble sets have been sold in more than 120 countries.",
  "The highest single play in a club game in North America: QUIXOTRY for 365 points, by Michael Cresta in 2006.",
  "In that same 2006 game, Cresta scored 830 points, the highest North American game. The combined total was 1,320.",
  "The highest recorded single play under international rules: CAZIQUES for 392 points, by Karl Khoshnaw.",
  "The highest possible opening move is MUZJIKS: 128 points. Sam Kantimathi once opened with BEZIQUE for 124.",
  "Toh Weibin of Singapore scored 850 in a 2012 tournament, including BEAUXITE for 275.",
  "The highest tie on record: 502 to 502, by John Chew and Zev Kaufman in Toronto, 1997.",
  "There are 100 tiles in an English set. E is the most common letter with 12 tiles.",
  "Only one each of J, K, Q, X and Z are in the bag. Q and Z are worth 10.",
  "Nigel Richards, who does not speak French, won the French World Scrabble Championship in 2015 after studying the dictionary for nine weeks.",
  "The ENABLE word list this game uses was built for word games and is in the public domain.",
  "A 'triple-triple' is a word that spans two triple word squares, scoring nine times its letters.",
  "The two blank tiles are worth zero points, but top players value each at about 25 to 30 points.",
  "OXYPHENBUTAZONE is famous as the highest-scoring possible single play on paper: over 1,700 points, if the board allowed it."
];
export const TWO = ["AA", "AB", "AD", "AE", "AG", "AH", "AI", "AL", "AM", "AN", "AR", "AS", "AT", "AW", "AX", "AY", "BA", "BE", "BI", "BO", "BY", "DE", "DO", "ED", "EF", "EH", "EL", "EM", "EN", "ER", "ES", "ET", "EX", "FA", "GO", "HA", "HE", "HI", "HM", "HO", "ID", "IF", "IN", "IS", "IT", "JO", "KA", "LA", "LI", "LO", "MA", "ME", "MI", "MM", "MO", "MU", "MY", "NA", "NE", "NO", "NU", "OD", "OE", "OF", "OH", "OM", "ON", "OP", "OR", "OS", "OW", "OX", "OY", "PA", "PE", "PI", "RE", "SH", "SI", "SO", "TA", "TI", "TO", "UH", "UM", "UN", "UP", "US", "UT", "WE", "WO", "XI", "XU", "YA", "YE", "YO"];
export const TWO_HOOKS = { AA: ["B", "HLS"], AB: ["CDGJKLNSTW", "AOSY"], AD: ["BCDFGHLMPRSTW", "DOSZ"], AE: ["GHKMNSTW", ""], AG: ["BDFGHJLMNRSTWZ", "AEO"], AH: ["ABDHNPRY", "A"], AI: ["", "DLMNRST"], AL: ["ABDGPS", "ABELPST"], AM: ["BCDGHJLNPRTY", "AIPU"], AN: ["BCFGMNPRTVW", "ADEITY"], AR: ["BCEFGJLMOPTVWY", "BCEFKMST"], AS: ["ABFGHKLMPRTVW", "HKPS"], AT: ["BCEFGHKLMOPQRSTVW", "ET"], AW: ["CDHJLMNPRSTVWY", "AELN"], AX: ["FLMPRSTWZ", "E"], AY: ["BCDFGHJKLMNPRSWY", "ES"], BA: ["A", "ADGHLMNPRSTY"], BE: ["O", "DEGLNTY"], BI: ["O", "BDGNOSTZ"], BO: ["A", "ABDGOPSTWXY"], BY: ["A", "ES"], DE: ["O", "BELNVWXY"], DO: ["AU", "CEGLMNRSTW"], ED: ["BFGLMPRTWZ", "H"], EF: ["KR", "FST"], EH: ["FHPY", ""], EL: ["BCDEGMST", "DFKLMS"], EM: ["FGHMR", "EFSU"], EN: ["BDFGHKMPSTWY", "DGS"], ER: ["FHPS", "AEGNRS"], ES: ["HOPRY", "S"], ET: ["BFGHJLMNPRSTVWY", "AH"], EX: ["DHKLRSV", ""], FA: ["", "DGNRSTXY"], GO: ["AE", "ABDORTXY"], HA: ["ASW", "DEGHJMOPSTWY"], HE: ["ST", "HMNPRSTWXY"], HI: ["CGKP", "CDEMNPST"], HM: ["O", "M"], HO: ["MORTW", "BDEGNPTWY"], ID: ["ABDFGHKLMRY", "S"], IF: ["KR", "FS"], IN: ["ABDFGHJKLPRSTWYZ", "KNS"], IS: ["ABCDHLMPSTVWX", "M"], IT: ["ABDFGHKLNPSTWZ", "S"], JO: ["", "BEGTWY"], KA: ["OS", "BEFSTY"], LA: ["A", "BCDGMPRSTVWXY"], LI: ["", "BDENPST"], LO: ["", "BGOPTWX"], MA: ["A", "CDEGNPRSTWXY"], ME: ["E", "DLMNTW"], MI: ["A", "BDGLMRSX"], MM: ["HU", ""], MO: ["", "ABCDGLMNOPRSTW"], MU: ["AE", "DGMNST"], MY: ["", ""], NA: ["A", "BEGHMNPWY"], NE: ["AO", "BETW"], NO: ["", "BDGHMORSTW"], NU: ["G", "BNST"], OD: ["BCGHMNPRSTY", "DES"], OE: ["DFHJRTVW", "S"], OF: ["", "FT"], OH: ["FNOP", "MOS"], OM: ["DMNPRTY", "S"], ON: ["CDEFHIMSTWY", "ES"], OP: ["BCFHKLMPSTW", "EST"], OR: ["CDFGKMNT", "ABCEST"], OS: ["BCDKMNSW", "E"], OW: ["BCDHJLMNPRSTVWY", "ELN"], OX: ["BCFGLPSV", "OY"], OY: ["BCFGHJST", ""], PA: ["S", "CDHLMNPRSTWXY"], PE: ["AO", "ACDEGHNPRSTW"], PI: ["", "ACEGNPSTUX"], RE: ["AEIO", "BCDEFGIMPSTVX"], SH: ["A", "AEHY"], SI: ["P", "BCMNPRSTX"], SO: ["", "BDLNPSTUWXY"], TA: ["EU", "BDEGJMNOPRSTUVWX"], TI: ["", "CELNPST"], TO: ["", "DEGMNOPRTWY"], UH: ["H", ""], UM: ["BCGHLMRSY", "MP"], UN: ["BDFGHJMNPRST", "S"], UP: ["CDHPSTY", "OS"], US: ["BJMNP", "E"], UT: ["BCGHJMNOPRT", "AS"], WE: ["AEO", "BDENT"], WO: ["T", "EGKNOPSTW"], XI: ["", "S"], XU: ["", ""], YA: ["PR", "HKMPRWY"], YE: ["ABDELPRTW", "AHNPSTW"], YO: ["", "BDKMNUW"] };
export const THREE = ["AAH", "AAL", "AAS", "ABA", "ABO", "ABS", "ABY", "ACE", "ACT", "ADD", "ADO", "ADS", "ADZ", "AFF", "AFT", "AGA", "AGE", "AGO", "AHA", "AID", "AIL", "AIM", "AIN", "AIR", "AIS", "AIT", "ALA", "ALB", "ALE", "ALL", "ALP", "ALS", "ALT", "AMA", "AMI", "AMP", "AMU", "ANA", "AND", "ANE", "ANI", "ANT", "ANY", "APE", "APT", "ARB", "ARC", "ARE", "ARF", "ARK", "ARM", "ARS", "ART", "ASH", "ASK", "ASP", "ASS", "ATE", "ATT", "AUK", "AVA", "AVE", "AVO", "AWA", "AWE", "AWL", "AWN", "AXE", "AYE", "AYS", "AZO", "BAA", "BAD", "BAG", "BAH", "BAL", "BAM", "BAN", "BAP", "BAR", "BAS", "BAT", "BAY", "BED", "BEE", "BEG", "BEL", "BEN", "BET", "BEY", "BIB", "BID", "BIG", "BIN", "BIO", "BIS", "BIT", "BIZ", "BOA", "BOB", "BOD", "BOG", "BOO", "BOP", "BOS", "BOT", "BOW", "BOX", "BOY", "BRA", "BRO", "BRR", "BUB", "BUD", "BUG", "BUM", "BUN", "BUR", "BUS", "BUT", "BUY", "BYE", "BYS", "CAB", "CAD", "CAM", "CAN", "CAP", "CAR", "CAT", "CAW", "CAY", "CEE", "CEL", "CEP", "CHI", "CIS", "COB", "COD", "COG", "COL", "CON", "COO", "COP", "COR", "COS", "COT", "COW", "COX", "COY", "COZ", "CRY", "CUB", "CUD", "CUE", "CUM", "CUP", "CUR", "CUT", "CWM", "DAB", "DAD", "DAG", "DAH", "DAK", "DAL", "DAM", "DAP", "DAW", "DAY", "DEB", "DEE", "DEL", "DEN", "DEV", "DEW", "DEX", "DEY", "DIB", "DID", "DIE", "DIG", "DIM", "DIN", "DIP", "DIS", "DIT", "DOC", "DOE", "DOG", "DOL", "DOM", "DON", "DOR", "DOS", "DOT", "DOW", "DRY", "DUB", "DUD", "DUE", "DUG", "DUI", "DUN", "DUO", "DUP", "DYE", "EAR", "EAT", "EAU", "EBB", "ECU", "EDH", "EEL", "EFF", "EFS", "EFT", "EGG", "EGO", "EKE", "ELD", "ELF", "ELK", "ELL", "ELM", "ELS", "EME", "EMF", "EMS", "EMU", "END", "ENG", "ENS", "EON", "ERA", "ERE", "ERG", "ERN", "ERR", "ERS", "ESS", "ETA", "ETH", "EVE", "EWE", "EYE", "FAD", "FAG", "FAN", "FAR", "FAS", "FAT", "FAX", "FAY", "FED", "FEE", "FEH", "FEM", "FEN", "FER", "FET", "FEU", "FEW", "FEY", "FEZ", "FIB", "FID", "FIE", "FIG", "FIL", "FIN", "FIR", "FIT", "FIX", "FIZ", "FLU", "FLY", "FOB", "FOE", "FOG", "FOH", "FON", "FOP", "FOR", "FOU", "FOX", "FOY", "FRO", "FRY", "FUB", "FUD", "FUG", "FUN", "FUR", "GAB", "GAD", "GAE", "GAG", "GAL", "GAM", "GAN", "GAP", "GAR", "GAS", "GAT", "GAY", "GED", "GEE", "GEL", "GEM", "GEN", "GET", "GEY", "GHI", "GIB", "GID", "GIE", "GIG", "GIN", "GIP", "GIT", "GNU", "GOA", "GOB", "GOD", "GOO", "GOR", "GOT", "GOX", "GOY", "GUL", "GUM", "GUN", "GUT", "GUV", "GUY", "GYM", "GYP", "HAD", "HAE", "HAG", "HAH", "HAJ", "HAM", "HAO", "HAP", "HAS", "HAT", "HAW", "HAY", "HEH", "HEM", "HEN", "HEP", "HER", "HES", "HET", "HEW", "HEX", "HEY", "HIC", "HID", "HIE", "HIM", "HIN", "HIP", "HIS", "HIT", "HMM", "HOB", "HOD", "HOE", "HOG", "HON", "HOP", "HOT", "HOW", "HOY", "HUB", "HUE", "HUG", "HUH", "HUM", "HUN", "HUP", "HUT", "HYP", "ICE", "ICH", "ICK", "ICY", "IDS", "IFF", "IFS", "ILK", "ILL", "IMP", "INK", "INN", "INS", "ION", "IRE", "IRK", "ISM", "ITS", "IVY", "JAB", "JAG", "JAM", "JAR", "JAW", "JAY", "JEE", "JET", "JEU", "JEW", "JIB", "JIG", "JIN", "JOB", "JOE", "JOG", "JOT", "JOW", "JOY", "JUG", "JUN", "JUS", "JUT", "KAB", "KAE", "KAF", "KAS", "KAT", "KAY", "KEA", "KEF", "KEG", "KEN", "KEP", "KEX", "KEY", "KHI", "KID", "KIF", "KIN", "KIP", "KIR", "KIT", "KOA", "KOB", "KOI", "KOP", "KOR", "KOS", "KUE", "LAB", "LAC", "LAD", "LAG", "LAM", "LAP", "LAR", "LAS", "LAT", "LAV", "LAW", "LAX", "LAY", "LEA", "LED", "LEE", "LEG", "LEI", "LEK", "LET", "LEU", "LEV", "LEX", "LEY", "LEZ", "LIB", "LID", "LIE", "LIN", "LIP", "LIS", "LIT", "LOB", "LOG", "LOO", "LOP", "LOT", "LOW", "LOX", "LUG", "LUM", "LUV", "LUX", "LYE", "MAC", "MAD", "MAE", "MAG", "MAN", "MAP", "MAR", "MAS", "MAT", "MAW", "MAX", "MAY", "MED", "MEL", "MEM", "MEN", "MET", "MEW", "MHO", "MIB", "MID", "MIG", "MIL", "MIM", "MIR", "MIS", "MIX", "MOA", "MOB", "MOC", "MOD", "MOG", "MOL", "MOM", "MON", "MOO", "MOP", "MOR", "MOS", "MOT", "MOW", "MUD", "MUG", "MUM", "MUN", "MUS", "MUT", "NAB", "NAE", "NAG", "NAH", "NAM", "NAN", "NAP", "NAW", "NAY", "NEB", "NEE", "NET", "NEW", "NIB", "NIL", "NIM", "NIP", "NIT", "NIX", "NOB", "NOD", "NOG", "NOH", "NOM", "NOO", "NOR", "NOS", "NOT", "NOW", "NTH", "NUB", "NUN", "NUS", "NUT", "OAF", "OAK", "OAR", "OAT", "OBE", "OBI", "OCA", "ODD", "ODE", "ODS", "OES", "OFF", "OFT", "OHM", "OHO", "OHS", "OIL", "OKA", "OKE", "OLD", "OLE", "OMS", "ONE", "ONS", "OOH", "OOT", "OPE", "OPS", "OPT", "ORA", "ORB", "ORC", "ORE", "ORS", "ORT", "OSE", "OUD", "OUR", "OUT", "OVA", "OWE", "OWL", "OWN", "OXO", "OXY", "PAC", "PAD", "PAH", "PAL", "PAM", "PAN", "PAP", "PAR", "PAS", "PAT", "PAW", "PAX", "PAY", "PEA", "PEC", "PED", "PEE", "PEG", "PEH", "PEN", "PEP", "PER", "PES", "PET", "PEW", "PHI", "PHT", "PIA", "PIC", "PIE", "PIG", "PIN", "PIP", "PIS", "PIT", "PIU", "PIX", "PLY", "POD", "POH", "POI", "POL", "POM", "POP", "POT", "POW", "POX", "PRO", "PRY", "PSI", "PUB", "PUD", "PUG", "PUL", "PUN", "PUP", "PUR", "PUS", "PUT", "PYA", "PYE", "PYX", "QAT", "QUA", "RAD", "RAG", "RAH", "RAJ", "RAM", "RAN", "RAP", "RAS", "RAT", "RAW", "RAX", "RAY", "REB", "REC", "RED", "REE", "REF", "REG", "REI", "REM", "REP", "RES", "RET", "REV", "REX", "RHO", "RIA", "RIB", "RID", "RIF", "RIG", "RIM", "RIN", "RIP", "ROB", "ROC", "ROD", "ROE", "ROM", "ROT", "ROW", "RUB", "RUE", "RUG", "RUM", "RUN", "RUT", "RYA", "RYE", "SAB", "SAC", "SAD", "SAE", "SAG", "SAL", "SAP", "SAT", "SAU", "SAW", "SAX", "SAY", "SEA", "SEC", "SEE", "SEG", "SEI", "SEL", "SEN", "SER", "SET", "SEW", "SEX", "SHA", "SHE", "SHH", "SHY", "SIB", "SIC", "SIM", "SIN", "SIP", "SIR", "SIS", "SIT", "SIX", "SKA", "SKI", "SKY", "SLY", "SOB", "SOD", "SOL", "SON", "SOP", "SOS", "SOT", "SOU", "SOW", "SOX", "SOY", "SPA", "SPY", "SRI", "STY", "SUB", "SUE", "SUM", "SUN", "SUP", "SUQ", "SYN", "TAB", "TAD", "TAE", "TAG", "TAJ", "TAM", "TAN", "TAO", "TAP", "TAR", "TAS", "TAT", "TAU", "TAV", "TAW", "TAX", "TEA", "TED", "TEE", "TEG", "TEL", "TEN", "TET", "TEW", "THE", "THO", "THY", "TIC", "TIE", "TIL", "TIN", "TIP", "TIS", "TIT", "TOD", "TOE", "TOG", "TOM", "TON", "TOO", "TOP", "TOR", "TOT", "TOW", "TOY", "TRY", "TSK", "TUB", "TUG", "TUI", "TUN", "TUP", "TUT", "TUX", "TWA", "TWO", "TYE", "UDO", "UGH", "UKE", "ULU", "UMM", "UMP", "UNS", "UPO", "UPS", "URB", "URD", "URN", "USE", "UTA", "UTS", "VAC", "VAN", "VAR", "VAS", "VAT", "VAU", "VAV", "VAW", "VEE", "VEG", "VET", "VEX", "VIA", "VIE", "VIG", "VIM", "VIS", "VOE", "VOW", "VOX", "VUG", "WAB", "WAD", "WAE", "WAG", "WAN", "WAP", "WAR", "WAS", "WAT", "WAW", "WAX", "WAY", "WEB", "WED", "WEE", "WEN", "WET", "WHA", "WHO", "WHY", "WIG", "WIN", "WIS", "WIT", "WIZ", "WOE", "WOG", "WOK", "WON", "WOO", "WOP", "WOS", "WOT", "WOW", "WRY", "WUD", "WYE", "WYN", "XIS", "YAH", "YAK", "YAM", "YAP", "YAR", "YAW", "YAY", "YEA", "YEH", "YEN", "YEP", "YES", "YET", "YEW", "YID", "YIN", "YIP", "YOB", "YOD", "YOK", "YOM", "YON", "YOU", "YOW", "YUK", "YUM", "YUP", "ZAG", "ZAP", "ZAX", "ZED", "ZEE", "ZEK", "ZIG", "ZIN", "ZIP", "ZIT", "ZOA", "ZOO"];
export const Q_NO_U = ["BUQSHA", "BUQSHAS", "FAQIR", "FAQIRS", "QAID", "QAIDS", "QANAT", "QANATS", "QAT", "QATS", "QINDAR", "QINDARKA", "QINDARS", "QINTAR", "QINTARS", "QIVIUT", "QIVIUTS", "QOPH", "QOPHS", "QWERTY", "QWERTYS", "SHEQALIM", "SHEQEL", "SUQ", "SUQS", "TRANQ", "TRANQS", "UMIAQ", "UMIAQS"];
export const JXZ_SHORT = ["ADZ", "AX", "AXE", "AZO", "BIZ", "BOX", "COX", "COZ", "DEX", "EX", "FAX", "FEZ", "FIX", "FIZ", "FOX", "GOX", "HAJ", "HEX", "JAB", "JAG", "JAM", "JAR", "JAW", "JAY", "JEE", "JET", "JEU", "JEW", "JIB", "JIG", "JIN", "JO", "JOB", "JOE", "JOG", "JOT", "JOW", "JOY", "JUG", "JUN", "JUS", "JUT", "KEX", "LAX", "LEX", "LEZ", "LOX", "LUX", "MAX", "MIX", "NIX", "OX", "OXO", "OXY", "PAX", "PIX", "POX", "PYX", "RAJ", "RAX", "REX", "SAX", "SEX", "SIX", "SOX", "TAJ", "TAX", "TUX", "VEX", "VOX", "WAX", "WIZ", "XI", "XIS", "XU", "ZAG", "ZAP", "ZAX", "ZED", "ZEE", "ZEK", "ZIG", "ZIN", "ZIP", "ZIT", "ZOA", "ZOO"];
export const VOWEL_DUMPS = ["AALII", "ADIEU", "AECIA", "AEON", "AERIE", "AERO", "AGEE", "AGIO", "AGUE", "AIDE", "AIOLI", "AJEE", "AKEE", "ALAE", "ALEE", "ALOE", "AMIA", "AMIE", "ANOA", "AQUA", "AQUAE", "AREA", "AREAE", "ARIA", "ASEA", "AUDIO", "AURA", "AURAE", "AUREI", "AUTO", "AWEE", "BEAU", "CIAO", "COOEE", "EASE", "EAU", "EAUX", "EAVE", "EERIE", "EIDE", "EMEU", "EPEE", "ETUI", "EURO", "IDEA", "ILEA", "ILIA", "INIA", "IOTA", "IXIA", "JIAO", "LIEU", "LOOIE", "LOUIE", "LUAU", "MEOU", "MIAOU", "MOUE", "NAOI", "OBIA", "OBOE", "ODEA", "OGEE", "OHIA", "OIDIA", "OLEA", "OLEO", "OLIO", "OORIE", "OOZE", "OURIE", "OUZO", "QUAI", "QUEUE", "RAIA", "ROUE", "TOEA", "UNAI", "UNAU", "URAEI", "UREA", "UVEA", "ZOEA", "ZOEAE"];
export const NO_VOWELS = ["BRR", "BRRR", "BY", "BYRL", "BYRLS", "BYS", "CRWTH", "CRY", "CRYPT", "CWM", "CWMS", "CYST", "CYSTS", "DRY", "DRYLY", "DRYS", "FLY", "FLYBY", "FRY", "GHYLL", "GLYPH", "GYM", "GYMS", "GYP", "GYPS", "GYPSY", "HM", "HMM", "HYMN", "HYMNS", "HYP", "HYPS", "LYMPH", "LYNCH", "LYNX", "MM", "MY", "MYRRH", "MYTH", "MYTHS", "MYTHY", "NTH", "NYMPH", "PFFT", "PHPHT", "PHT", "PLY", "PRY", "PSST", "PSYCH", "PYGMY", "PYX", "RYND", "RYNDS", "SCRY", "SH", "SHH", "SHY", "SHYLY", "SKY", "SLY", "SLYLY", "SPRY", "SPY", "STY", "STYMY", "SYLPH", "SYN", "SYNC", "SYNCH", "SYNCS", "SYNTH", "SYPH", "SYPHS", "THY", "THYMY", "TRY", "TRYST", "TSK", "TSKS", "TYPP", "TYPPS", "TYPY", "WHY", "WHYS", "WRY", "WRYLY", "WYCH", "WYN", "WYND", "WYNDS", "WYNN", "WYNNS", "WYNS", "XYLYL", "XYST", "XYSTS"];
export const STEMS = { SATIRE: "A B C D E F G H I L M N P R S T V W", RETAIN: "C D E F G H I K L M N P R S T U W", SENIOR: "A C D G H I J L M O P R S T U V W", TISANE: "A B C D E F G H I K L M N O P R S T U V W X Z", ARSINE: "C D F G H I K L M N O P R S T V", ATONER: "B C G H M P S U", SALTIE: "B C D F G H I K L N O P R S V Z" };
export const PURL_LINES = {
  start: [
    "Needles up. Let's cast on.",
    "Seven tiles, one skein. Let's see what I can knit.",
    "I've got my yarn and my wits. Your move, dear.",
    "Mind the board. I tend to unravel opponents."
  ],
  good: [
    "Knit one, score plenty.",
    "Oh, that one came off the needle beautifully.",
    "A cable stitch right through your lane. Sorry, not sorry.",
    "Pearl of a play, if I say so myself. Purl, rather.",
    "Look at that pattern. Not a stitch out of place.",
    "Triple word? I'd call that a triple wool.",
    "That's what we call a tight weave.",
    "Seven stitches in a row. Bingo, darling.",
    "I purled that one with my eyes closed.",
    "Measure twice, knit once."
  ],
  bad: [
    "Oops. Dropped a stitch.",
    "Well, that's a bit of a tangle.",
    "Hmm. My yarn's in knots today.",
    "Not my finest row. I'll frog it in my head later.",
    "A loose stitch. It happens to the best of us.",
    "That play's a bit moth-eaten, isn't it?",
    "Small row. Every scarf starts somewhere.",
    "I've lost count of my stitches. Again."
  ],
  exchange: [
    "These tiles are all purl and no knit. Swapping.",
    "Back in the basket with you. Fresh yarn, please.",
    "My rack's a hairball. Trading it in."
  ],
  waiting: [
    "Take your time. I'll just finish this sleeve.",
    "Click, click, click. That's my needles, not my patience.",
    "Still thinking? I've cast on a whole mitten.",
    "No rush. Good words, like good sweaters, take a while.",
    "I'm counting rows while you count tiles.",
    "Hmm-hmm-hmm. Just humming a little knitting tune."
  ],
  yourGood: [
    "Ooh, that's a fine bit of needlework.",
    "Show-off. I mean that kindly.",
    "Well stitched. I'll be keeping an eye on you.",
    "That one pulled my yarn tight."
  ],
  winning: [
    "I'm ahead by a few rows, it seems.",
    "My scarf is longer than yours. Just saying.",
    "Cozy lead. Like a warm cardigan.",
    "I'd sit back, but I've got more stitches to drop on you."
  ],
  losing: [
    "You're unraveling me, stitch by stitch.",
    "Fine. You've got the better pattern today.",
    "I'll knit you a trophy. A small one. Lumpy.",
    "Back to the pattern book for me.",
    "Well played. I'm off to untangle my pride."
  ],
  won: [
    "And that's the final stitch. Bind off!",
    "Game, set, sweater.",
    "A perfect finish. Not a loose end in sight."
  ],
  lost: [
    "You won fair and square. Pass me my yarn, I need comfort.",
    "Bound off and beaten. Rematch?",
    "Well knit, champion. I'll get you next skein."
  ]
};
export const PURL_ALL = Object.values(PURL_LINES).flat();
const lastLine = {};
export function purlLine(kind) {
  const list = PURL_LINES[kind] || PURL_ALL;
  let k = Math.floor(Math.random() * list.length);
  if (list.length > 1 && k === lastLine[kind])
    k = (k + 1) % list.length;
  lastLine[kind] = k;
  return list[k];
}
export const KEYS = [
  ["Click a square", "Set the arrow there (it points across)"],
  ["Click it again", "Turn the arrow to point down"],
  ["A–Z", "Lay that letter from your rack at the arrow"],
  ["Shift + letter", "Lay a blank as that letter"],
  ["Backspace", "Lift the last tile you laid"],
  ["Enter", "Play your word"],
  ["Esc", "Recall the tiles on the board"],
  ["↑", "Shuffle your rack"],
  ["↓", "Recall all tiles to your rack"]
];
export const STAR_LINES = {
  1: [
    "A dropped stitch. We all do it.",
    "Points were hiding elsewhere, dear.",
    "That one's a little lumpy.",
    "Unpick it in your head. Next row.",
    "Bold choice. Not a great one.",
    "Even scarves start with knots."
  ],
  2: [
    "Loose tension, but it holds.",
    "There was a cozier spot.",
    "Serviceable. Like a dishcloth.",
    "Half a sleeve. Keep going.",
    "Not bad, not a sweater yet.",
    "I'd have purled that differently."
  ],
  3: [
    "Neat little row, that.",
    "Solid stitching. Room to grow.",
    "Good yarn, plainer pattern.",
    "A sensible play. Very wool.",
    "Steady hands make warm mittens.",
    "Middle of the skein. Fine work."
  ],
  4: [
    "Ooh, tidy needlework!",
    "Nearly the best stitch available.",
    "That pulled my yarn tight.",
    "Lovely tension. Almost perfect.",
    "You've been practicing, haven't you?",
    "A fine cable knit, that one."
  ],
  5: [
    "Not a single loose end!",
    "The best play. I'm impressed.",
    "Flawless. Bind off and bow.",
    "I'd frame that one, honestly.",
    "Perfect pattern. Show-off.",
    "Even I couldn't knit better.",
    "That's prize-ribbon work, dear."
  ]
};
export const REVIEW_LINES = {
  great: [
    "You found nearly every best stitch. I'm knitting you a medal.",
    "Hardly a dropped word all game. Are you sure you're not me?",
    "That was a master pattern, start to finish.",
    "Look at these rows: tight, even, clever. Bravo.",
    "I came to teach and ended up taking notes."
  ],
  good: [
    "A warm, sturdy game with a few loose loops.",
    "Good knitting. A handful of bigger plays slipped past.",
    "You played well. Let's peek at the ones that got away.",
    "Solid work. A few rows want unpicking, that's all.",
    "Nicely done. The best plays were close, mostly."
  ],
  learning: [
    "Every great knitter starts with a tangle. Let's untangle.",
    "Lots of bigger words were hiding. Come, I'll show you.",
    "Plenty to learn here, and that's the fun part.",
    "Rough rows, but you finished the scarf. That counts.",
    "Let's walk through it together, one stitch at a time."
  ]
};
export const RADAR_LINES = [
  "Sweeping the board for open spots...",
  "Every highlighted square takes a word.",
  "Look where the yarn can reach.",
  "Lots of room out there. Pick a square.",
  "My needles point here, here and here."
];
