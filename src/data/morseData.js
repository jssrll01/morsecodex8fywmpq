export const LATIN = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
  K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
  U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..'
};

export const DIGITS = {
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.'
};

export const PUNCT = {
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.',
  '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-',
  '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.', '$': '...-..-', '@': '.--.-.'
};

export const EXTENDED = {
  'À': '.--.-', 'Å': '.--.-', 'Ä': '.-.-', 'Æ': '.-.-', 'Ç': '-.-..', 'Ð': '..--.', 'É': '..-..',
  'È': '.-..-', 'Ñ': '--.--', 'Ö': '---.', 'Ø': '---.', 'Ü': '..--', 'Þ': '.--..'
};

export const CYRILLIC = {
  'А': '.-', 'Б': '-...', 'В': '.--', 'Г': '--.', 'Д': '-..', 'Е': '.', 'Ж': '...-', 'З': '--..', 'И': '..',
  'Й': '.---', 'К': '-.-', 'Л': '.-..', 'М': '--', 'Н': '-.', 'О': '---', 'П': '.--.', 'Р': '.-.', 'С': '...',
  'Т': '-', 'У': '..-', 'Ф': '..-.', 'Х': '....', 'Ц': '-.-.', 'Ч': '---.', 'Ш': '----', 'Щ': '--.-',
  'Ъ': '--.--', 'Ы': '-.--', 'Ь': '-..-', 'Э': '..-..', 'Ю': '..--', 'Я': '.-.-'
};

export const GREEK = {
  'Α': '.-', 'Β': '-...', 'Γ': '--.', 'Δ': '-..', 'Ε': '.', 'Ζ': '--..', 'Η': '....', 'Θ': '-.-.', 'Ι': '..',
  'Κ': '-.-', 'Λ': '.-..', 'Μ': '--', 'Ν': '-.', 'Ξ': '-..-', 'Ο': '---', 'Π': '.--.', 'Ρ': '.-.', 'Σ': '...',
  'Τ': '-', 'Υ': '-.--', 'Φ': '..-.', 'Χ': '----', 'Ψ': '--.-', 'Ω': '.--'
};

export const ERROR_CODE = '........';

export const PROSIGNS = [
  { name: 'SOS', code: '...---...', meaning: 'International distress signal' },
  { name: 'AR', code: '.-.-.', meaning: 'End of message' },
  { name: 'AS', code: '.-...', meaning: 'Wait, stand by' },
  { name: 'BT', code: '-...-', meaning: 'Break, new paragraph' },
  { name: 'CT', code: '-.-.-', meaning: 'Attention, start of message' },
  { name: 'SK', code: '...-.-', meaning: 'End of contact' },
  { name: 'KN', code: '-.--.', meaning: 'Go ahead, named station only' },
  { name: 'VE', code: '...-.', meaning: 'Understood, verified' },
  { name: 'HH', code: '........', meaning: 'Error, correction follows' }
];

export const AMBIGUOUS_PROSIGNS = ['.-.-.', '.-...', '-...-', '-.--.'];

export const KOCH_ORDER = 'KMRSUAPTLOWI.NJEF0Y,VG5/Q9ZH38B?427C1D6X'.split('');

export const QCODES = [
  { c: 'QRG', m: 'Your exact frequency is' },
  { c: 'QRL', m: 'The frequency is busy' },
  { c: 'QRM', m: 'Interference from other stations' },
  { c: 'QRN', m: 'Static or atmospheric noise' },
  { c: 'QRO', m: 'Increase power' },
  { c: 'QRP', m: 'Reduce power, low power operation' },
  { c: 'QRQ', m: 'Send faster' },
  { c: 'QRS', m: 'Send slower' },
  { c: 'QRT', m: 'Stop sending, shutting down' },
  { c: 'QRU', m: 'Nothing further for you' },
  { c: 'QRV', m: 'I am ready' },
  { c: 'QRX', m: 'Wait, stand by' },
  { c: 'QRZ', m: 'Who is calling me?' },
  { c: 'QSB', m: 'Your signal is fading' },
  { c: 'QSK', m: 'Full break-in operation' },
  { c: 'QSL', m: 'I confirm receipt' },
  { c: 'QSO', m: 'A contact between stations' },
  { c: 'QSY', m: 'Change frequency' },
  { c: 'QTH', m: 'My location is' },
  { c: 'QTR', m: 'The correct time is' }
];

export const ABBREVIATIONS = [
  { a: '73', m: 'Best regards' }, { a: '88', m: 'Love and kisses' }, { a: 'AGN', m: 'Again' },
  { a: 'CQ', m: 'Calling any station' }, { a: 'CUL', m: 'See you later' }, { a: 'DE', m: 'From' },
  { a: 'ES', m: 'And' }, { a: 'FB', m: 'Fine business, excellent' }, { a: 'GA', m: 'Good afternoon, go ahead' },
  { a: 'GE', m: 'Good evening' }, { a: 'GM', m: 'Good morning' }, { a: 'GN', m: 'Good night' },
  { a: 'HI', m: 'Laughter' }, { a: 'K', m: 'Over, go ahead' }, { a: 'OM', m: 'Old man, friend' },
  { a: 'PSE', m: 'Please' }, { a: 'R', m: 'Received, roger' }, { a: 'RST', m: 'Readability, strength, tone report' },
  { a: 'TNX', m: 'Thanks' }, { a: 'TU', m: 'Thank you' }, { a: 'UR', m: 'Your, you are' },
  { a: 'WX', m: 'Weather' }, { a: 'YL', m: 'Young lady' }
];

export const PHRASES = [
  { id: 'p1', cat: 'Distress', text: 'SOS SOS SOS' },
  { id: 'p2', cat: 'Distress', text: 'MAYDAY MAYDAY MAYDAY' },
  { id: 'p3', cat: 'Distress', text: 'NEED HELP' },
  { id: 'p4', cat: 'Distress', text: 'HELP' },
  { id: 'p5', cat: 'Distress', text: 'ALL SAFE' },
  { id: 'p6', cat: 'Greetings', text: 'HELLO' },
  { id: 'p7', cat: 'Greetings', text: 'GOOD MORNING' },
  { id: 'p8', cat: 'Greetings', text: 'GOOD EVENING' },
  { id: 'p9', cat: 'Greetings', text: 'HOW ARE YOU' },
  { id: 'p10', cat: 'Greetings', text: 'FINE THANKS' },
  { id: 'p11', cat: 'Greetings', text: 'SEE YOU SOON' },
  { id: 'p12', cat: 'Greetings', text: 'THANK YOU' },
  { id: 'p13', cat: 'Operating', text: 'CQ CQ CQ DE' },
  { id: 'p14', cat: 'Operating', text: 'QRZ' },
  { id: 'p15', cat: 'Operating', text: 'RST 599' },
  { id: 'p16', cat: 'Operating', text: '73' },
  { id: 'p17', cat: 'Operating', text: 'R R' },
  { id: 'p18', cat: 'Operating', text: 'PSE QSY' },
  { id: 'p19', cat: 'Operating', text: 'TNX FER CALL' },
  { id: 'p20', cat: 'Operating', text: 'AGN PSE' },
  { id: 'p21', cat: 'Operating', text: 'MY NAME IS' },
  { id: 'p22', cat: 'Operating', text: 'QTH IS' },
  { id: 'p23', cat: 'Everyday', text: 'YES' },
  { id: 'p24', cat: 'Everyday', text: 'NO' },
  { id: 'p25', cat: 'Everyday', text: 'PLEASE' },
  { id: 'p26', cat: 'Everyday', text: 'SORRY' },
  { id: 'p27', cat: 'Everyday', text: 'WHERE ARE YOU' },
  { id: 'p28', cat: 'Everyday', text: 'I AM FINE' },
  { id: 'p29', cat: 'Everyday', text: 'MEET AT NOON' },
  { id: 'p30', cat: 'Everyday', text: 'GOOD LUCK' },
  { id: 'p31', cat: 'Everyday', text: 'I LOVE YOU' },
  { id: 'p32', cat: 'Everyday', text: 'ALL OK' }
];

export const MOTD = [
  'DOTS AND DASHES', 'RHYTHM BEATS SPEED', 'LISTEN FIRST', 'PRACTICE DAILY', 'KEEP IT SIMPLE',
  'SHORT SIGNALS LONG SPACES', 'SPEED COMES LATER', 'STAY CALM AND COPY', 'ONE CHARACTER AT A TIME',
  'SOUND NOT SHAPES', 'SLOW IS SMOOTH', 'TRUST THE RHYTHM', 'CQ CQ CALLING ALL',
  'EVERY EXPERT WAS A BEGINNER', 'SIGNAL OVER NOISE', 'KEEP THE LINE OPEN', 'SEND CLEAN',
  'COUNT THE BEATS', 'HEAR THE PATTERN', 'WAVES CARRY WORDS', 'MESSAGE RECEIVED',
  'WHISPER ACROSS THE WIRE', 'PATIENCE IS A SIGNAL', 'TAP TAP TAP', 'FIND YOUR FIST',
  'LONG LIVE THE KEY', 'THE WIRE IS ALIVE', 'GOOD COPY', 'SEND IT AGAIN', 'ALL STATIONS STAND BY', 'END OF MESSAGE'
];
