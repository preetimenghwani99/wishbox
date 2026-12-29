'use strict';
/* Wishbox: lists are kept in this phone's own storage.
   Two things are looked up online: the name of a saved place with no area, using OpenStreetMap's free search (Photon), and the title of a book, using Open Library.
   If automatic saving is turned on, the app also collects shared reels from the owner's private GitHub inbox. */

const KEY = 'wishbox.v1', OLD_KEY = 'someday.v1'; // the app was first called Someday
const COLORS = [ // [tile, ink]
  ['#F0997B', '#4A1B0C'], ['#5DCAA5', '#04342C'], ['#FAC775', '#412402'], ['#AFA9EC', '#26215C'],
  ['#85B7EB', '#042C53'], ['#ED93B1', '#4B1528'], ['#C0DD97', '#173404'], ['#F5C4B3', '#4A1B0C'],
];
const ICONS = {
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.500c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500V20"/>',
  pin: '<path d="M12 21c4.500-4.500 7-8 7-11a7 7 0 1 0-14 0c0 3 2.500 6.500 7 11z"/><circle cx="12" cy="10" r="2.500"/>',
  cup: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10.500h1a2.500 2.500 0 0 1 0 5h-1.200M8 3v2.500M12.500 3v2.500"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  film: '<path d="M4 10h16v9.500H4zM4 10l-.6-3.500L18.800 3.500l.7 3.400L4 10M8.500 5.500l2.300 3.100M13.500 4.500l2.300 3.100"/>',
  music: '<circle cx="7" cy="17.500" r="2.800"/><circle cx="17" cy="15.500" r="2.800"/><path d="M9.800 17.500V6l10-2v11.500"/>',
  sing: '<circle cx="15.500" cy="8.500" r="4.500"/><path d="M11.500 10.500L4 19.500l1 1 9-7.500M12 5.500l6.500 6.500"/>',
  dance: '<circle cx="13.500" cy="4.500" r="2"/><path d="M5 7l4.500 2.500L13 9l3.500 2.500L20 9M13 9l-1.500 5.500 4 2.500-.5 4.500M11.500 14.500L10 18l-4 2"/>',
  tv: '<rect x="3.500" y="7" width="17" height="12" rx="2"/><path d="M8.500 3l3.500 4 3.500-4"/>',
  pot: '<path d="M5 10h14v6a3.500 3.500 0 0 1-3.500 3.500h-7A3.500 3.500 0 0 1 5 16zM2.500 12H5M19 12h2.500M4 7h16M12 7V4.500"/>',
  gift: '<path d="M4 11h16v9H4zM3 7.500h18V11H3zM12 7.500V20M12 7.500C9 7.500 7 6 8 4.300 9.200 2.500 12 4 12 7.500zm0 0c3 0 5-1.500 4-3.200C14.800 2.500 12 4 12 7.500z"/>',
  bulb: '<path d="M9 17.500c0-2.500-3-4-3-7.500a6 6 0 0 1 12 0c0 3.500-3 5-3 7.500zM10 21h4"/>',
  plane: '<path d="M21 3L3 10.500l6.500 3L12.500 20 21 3zM9.500 13.500L21 3"/>',
  bag: '<path d="M5 8h14l1 12.500H4zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500"/>',
  quote: '<path d="M4 5h16v11h-8l-4.500 4v-4H4zM8 9h8M8 12h5"/>',
  heart: '<path d="M12 20C6 15.500 3.500 12.500 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 3.500-2.500 6.500-8.500 11z"/>',
  tent: '<path d="M12 5L3 20h18zM12 5l-1.500-2M12 5l1.500-2M12 12l-4 8M12 12l4 8"/>',
  star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
};
/* Big filled pictures for the tiles, drawn on a 120 x 100 canvas. K is the tile's own dark ink. */
const K = 'var(--ink)', W = '#FFF8EF';
const flat = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/><path d="M${x + w} ${y + 4}h-15a${h / 2 - 4} ${h / 2 - 4} 0 0 0 0 ${h - 8}h15z" fill="${W}"/><path d="M${x + 12} ${y}v${h}M${x + 18} ${y}v${h}" stroke="${W}" stroke-width="2" opacity=".6"/>`;
const ART = {
  book: flat(6, 76, 108, 20, '#712B13') + flat(16, 56, 94, 20, '#0F6E56') + flat(4, 37, 96, 19, '#FAC775') + flat(18, 18, 84, 19, '#534AB7')
    + '<path d="M58 37h11v25l-5.500-5-5.500 5z" fill="#D4537E"/>',
  cup: `<path d="M12 8v18M19 8v18M26 8v18M12 25c0 9 14 9 14 0M19 30v64" fill="none" stroke="${K}" stroke-width="4"/>
    <path d="M98 50h6a11 11 0 0 1 0 22H94" fill="none" stroke="${W}" stroke-width="7"/><path d="M42 42h58v20a26 26 0 0 1-26 26h-6a26 26 0 0 1-26-26z" fill="${W}"/>
    <ellipse cx="71" cy="42" rx="29" ry="7" fill="#712B13"/><path d="M71 46c-7-3-8-7-4-7 2 0 4 2 4 2s2-2 4-2c4 0 3 4-4 7z" fill="#FAC775"/>
    <rect x="36" y="89" width="70" height="7" rx="3.500" fill="#D85A30"/><path d="M60 28c-5-6 5-9 0-16M72 26c-5-7 5-11 0-19M84 28c-5-6 5-9 0-16" fill="none" stroke="${K}" stroke-width="3.500"/>`,
  mic: `<path d="M20 28c-9 12-9 26 0 38M100 28c9 12 9 26 0 38" fill="none" stroke="${W}" stroke-width="5"/><path d="M32 36c-4 7-4 15 0 22M88 36c4 7 4 15 0 22" fill="none" stroke="${W}" stroke-width="5"/>
    <path d="M36 44a24 24 0 0 0 48 0M60 68v22" fill="none" stroke="${K}" stroke-width="6"/><rect x="38" y="88" width="44" height="8" rx="4" fill="${K}"/>
    <rect x="43" y="4" width="34" height="56" rx="17" fill="#D4537E"/><path d="M43 34h34v9a17 17 0 0 1-34 0z" fill="#712B13"/><path d="M52 16h16M52 25h16" stroke="${W}" stroke-width="3.500"/>`,
  film: `<rect x="4" y="46" width="74" height="50" rx="6" fill="${K}"/><path d="M14 62h42M14 73h52M14 84h30" stroke="${W}" stroke-width="3.500" opacity=".75"/>
    <g transform="rotate(-13 6 44)"><rect x="4" y="29" width="74" height="15" rx="3" fill="${W}"/><path d="M14 29h11l-8 15H6zM37 29h11l-8 15H29zM60 29h11l-8 15H52z" fill="${K}"/></g>
    <g fill="#FAEEDA"><circle cx="78" cy="51" r="9"/><circle cx="91" cy="44" r="10"/><circle cx="105" cy="51" r="9"/><circle cx="98" cy="54" r="9"/><circle cx="85" cy="55" r="8"/></g><circle cx="90" cy="45" r="3" fill="#FAC775"/><circle cx="104" cy="52" r="3" fill="#FAC775"/>
    <path d="M69 56h46l-6 40H75z" fill="${W}"/><path d="M69 56h9l2.500 40H75zM87.500 56h9l-1 40h-7zM106 56h9l-6 40h-5.500z" fill="#D85A30"/>`,
  sing: `<g transform="rotate(38 60 50)"><path d="M49 42h22l-5 54H54z" fill="#4B1528"/><rect x="56" y="54" width="8" height="12" rx="4" fill="#FAC775"/><circle cx="60" cy="24" r="21" fill="${W}"/><path d="M42 14h36M39 24h42M42 34h36M50 6v36M60 3v42M70 6v36" stroke="#993556" stroke-width="2" opacity=".55"/><rect x="42" y="38" width="36" height="9" rx="4.500" fill="#534AB7"/></g>
    <path d="M22 50V22l20-5v27" fill="none" stroke="${K}" stroke-width="4.500"/><path d="M22 22l20-5v7l-20 5z" fill="${K}"/><ellipse cx="16" cy="51" rx="8" ry="6.500" fill="${K}"/><ellipse cx="36" cy="45" rx="8" ry="6.500" fill="${K}"/>
    <path d="M94 88V68l12 7" fill="none" stroke="${K}" stroke-width="4.500"/><ellipse cx="88" cy="89" rx="8" ry="6.500" fill="${K}"/>`,
  dance: `<path d="M62 70l-6 25M72 70l17 13 11-6" fill="none" stroke="#8A3E20" stroke-width="6"/><path d="M60 34L38 24 30 6M70 34l20-4 14-15" fill="none" stroke="#8A3E20" stroke-width="6"/>
    <path d="M57 30h16l-1 18c14 8 26 14 34 27-14 5-24 2-34 5-13 4-29 3-44-6 12-7 24-14 30-26z" fill="#D4537E"/><path d="M58 47h14v5H57z" fill="#FAC775"/>
    <path d="M34 72c12-4 20-10 26-18M97 74c-11-4-20-11-26-20M66 56v22" fill="none" stroke="#993556" stroke-width="2.500"/>
    <circle cx="65" cy="17" r="10" fill="#8A3E20"/><path d="M54 17a11 11 0 0 1 22-2c-7 1-13-1-15-4-1 4-4 6-7 6z" fill="#2B1208"/><circle cx="75" cy="7" r="5.500" fill="#2B1208"/>
    <path d="M14 40v18M14 40l9-3v17" fill="none" stroke="${K}" stroke-width="3"/><circle cx="11" cy="58" r="4" fill="${K}"/><circle cx="20" cy="54" r="4" fill="${K}"/>`,
  pin: `<path d="M6 56l34-10 38 10 36-10v40L78 96 40 86 6 96z" fill="${W}"/><path d="M40 46v40M78 56v40" stroke="${K}" stroke-width="2.500" opacity=".4"/><path d="M62 78C44 58 36 46 36 32a26 26 0 0 1 52 0c0 14-8 26-26 46z" fill="#D85A30"/><circle cx="62" cy="31" r="10" fill="${W}"/>`,
  music: `<path d="M40 80V20l58-12v58" fill="none" stroke="${K}" stroke-width="7"/><path d="M40 20l58-12v14L40 34z" fill="${K}"/><ellipse cx="28" cy="82" rx="16" ry="13" fill="#534AB7"/><ellipse cx="86" cy="69" rx="16" ry="13" fill="#534AB7"/>`,
  tv: `<path d="M42 6l18 20L80 6" fill="none" stroke="${K}" stroke-width="5"/><rect x="8" y="24" width="104" height="66" rx="10" fill="${K}"/><rect x="17" y="33" width="68" height="48" rx="6" fill="#85B7EB"/><path d="M44 46v22l19-11z" fill="${W}"/><circle cx="98" cy="45" r="5" fill="#FAC775"/><circle cx="98" cy="61" r="5" fill="#D85A30"/><path d="M28 90v6M92 90v6" stroke="${K}" stroke-width="6"/>`,
  pot: `<path d="M44 20c-5-6 5-9 0-16M60 20c-5-6 5-9 0-16M76 20c-5-6 5-9 0-16" fill="none" stroke="${K}" stroke-width="3.500"/><path d="M18 60H6M102 60h12" stroke="${K}" stroke-width="7"/><path d="M18 46h84v32a18 18 0 0 1-18 18H36a18 18 0 0 1-18-18z" fill="#D85A30"/><path d="M20 42a40 16 0 0 1 80 0z" fill="${W}"/><rect x="14" y="40" width="92" height="9" rx="4.500" fill="#712B13"/>`,
  gift: `<path d="M60 32C36 34 28 20 36 11s22 2 24 21c2-19 16-30 24-21s0 23-24 21z" fill="none" stroke="${K}" stroke-width="6"/><rect x="16" y="50" width="88" height="46" rx="5" fill="#534AB7"/><rect x="9" y="32" width="102" height="20" rx="5" fill="#7F77DD"/><path d="M52 32h16v64H52z" fill="#FAC775"/>`,
  bulb: `<path d="M22 14l8 7M98 14l-8 7M12 42h10M108 42H98" stroke="${K}" stroke-width="5"/><path d="M46 74c0-12-15-17-15-36a29 29 0 0 1 58 0c0 19-15 24-15 36z" fill="#FAC775"/><path d="M53 72V46l7 6 7-6v26" fill="none" stroke="#854F0B" stroke-width="3.500"/><path d="M46 76h28v8a12 12 0 0 1-12 12h-4a12 12 0 0 1-12-12z" fill="${K}"/>`,
  plane: `<path d="M4 88c16 8 30 2 34-10" fill="none" stroke="${K}" stroke-width="4" stroke-dasharray="6 9"/><path d="M114 6L14 44l34 14z" fill="${W}"/><path d="M114 6L48 58l4 30 16-20z" fill="#D85A30"/><path d="M114 6L68 68l26 16z" fill="${W}"/>`,
  bag: `<path d="M42 40V26a18 18 0 0 1 36 0v14" fill="none" stroke="${K}" stroke-width="6"/><path d="M20 32h80l8 64H12z" fill="#D4537E"/><path d="M60 80C42 68 40 60 43 55s12-5 17 3c5-8 14-8 17-3s1 13-17 25z" fill="${W}"/>`,
  quote: `<path d="M8 14h104v58H56L34 94V72H8z" fill="${W}"/><path d="M34 54V42c0-8 4-13 12-14v7c-4 1-5 3-5 7h6v12zM66 54V42c0-8 4-13 12-14v7c-4 1-5 3-5 7h6v12z" fill="#534AB7"/>`,
  heart: `<path d="M60 95C22 68 12 52 14 33 17 8 48 4 60 28 72 4 103 8 106 33c2 19-8 35-46 62z" fill="#D4537E"/><path d="M29 36c1-9 7-13 14-13" fill="none" stroke="${W}" stroke-width="5"/>`,
  tent: `<circle cx="97" cy="19" r="13" fill="#FAC775"/><path d="M4 90L38 22l22 40 14-20 42 48z" fill="#0F6E56"/><path d="M38 22l-13 26 8-4 6 6 6-6 7 4z" fill="${W}"/>
    <path d="M57 38l6 8M69 38l-6 8" stroke="${K}" stroke-width="4"/><path d="M63 44L26 94h74z" fill="#D85A30"/><path d="M63 44L46 94h34z" fill="#FAC775"/><path d="M63 60L52 94h22z" fill="${K}"/><path d="M8 95h104" stroke="${K}" stroke-width="5"/>`,
  star: `<path d="M60 5l14 30 33 4-24 23 6 33-29-16-29 16 6-33L13 39l33-4z" fill="#FAC775" stroke="${K}" stroke-width="5"/>`,
};
const art = k => `<svg class="art" viewBox="0 0 120 100" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">${ART[k]}</svg>`;
const UI = {
  plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M14.500 5l-7 7 7 7"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>', link: '<path d="M13 5h6v6M19 5l-9 9M10 6H5v13h13v-5"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.500v7l5.500-3.500z" fill="currentColor"/>',
  paste: '<rect x="5" y="5" width="14" height="16" rx="2.500"/><path d="M9 3h6v4H9zM12 11v6M9 14h6"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 8.500h.01M15.500 15.500h.01M12 12h.01" stroke-width="3"/>',
};
const T = (id, name, icon, color, noun, detail, todo, done, types = [], areas = false) => ({ id, name, icon, color, noun, detail, todo, done, types, areas });
const AREAS = ['Banashankari', 'Basavanagudi', 'Bellandur', 'BTM Layout', 'Church Street', 'Domlur', 'Electronic City', 'Frazer Town', 'Hebbal', 'HSR Layout', 'Indiranagar', 'Jayanagar', 'JP Nagar', 'Kalyan Nagar', 'Kammanahalli', 'Koramangala', 'Malleshwaram', 'Marathahalli', 'MG Road', 'Rajajinagar', 'Sadashivanagar', 'Sarjapur Road', 'Ulsoor', 'Whitefield', 'Yelahanka',
  'Ashok Nagar', 'Bannerghatta Road', 'Basaveshwaranagar', 'Benson Town', 'Brigade Road', 'Brookefield', 'Cooke Town', 'Cox Town', 'Cunningham Road', 'CV Raman Nagar', 'Devanahalli', 'Hennur', 'Kanakapura Road', 'KR Puram', 'Lavelle Road', 'Mahadevapura', 'Nagarbhavi', 'Old Airport Road', 'Residency Road', 'Richmond Town', 'RR Nagar', 'RT Nagar', 'Sahakar Nagar', 'Seshadripuram', 'Shivajinagar', 'St Marks Road', 'Thanisandra', 'Vasanth Nagar', 'Vijayanagar', 'Yeshwanthpur'];
const CITY = 'Bangalore';
const BOOK_TYPES = ['Psychology', 'Self-help', 'Relationships', 'Money and business', 'Biographies and memoirs', 'History', 'Spirituality', 'Fiction', 'Romance', 'Mystery and thriller', 'Fantasy and sci-fi', 'Non-fiction', 'Audiobooks'];
const FILM_TYPES = ['Feel-good', 'Comedy', 'Romance', 'Action', 'Thriller and mystery', 'Drama', 'Sci-fi and fantasy', 'Horror', 'Animation', 'True stories and documentaries'];
const DANCE_TYPES = ['Semi-classical', 'Bollywood', 'Tamil and Telugu', 'Contemporary', 'Classical', 'Hip-hop', 'Folk', 'Salsa'];
const START = [
  T('books', 'Books', 'book', 0, 'a book', 'Author', 'to read', 'Read', BOOK_TYPES),
  T('food', 'Restaurants and cafes', 'cup', 2, 'a restaurant or cafe', 'What to order', 'to try', 'Tried',
    ['Cafes', 'North Indian', 'South Indian', 'Pan Asian', 'Italian', 'Chinese', 'Mexican', 'Middle Eastern', 'Continental', 'Desserts', 'Live music'], true),
  T('podcasts', 'Podcasts', 'mic', 3, 'a podcast', 'Host or episode', 'to hear', 'Listened'),
  T('movies', 'Movies', 'film', 4, 'a movie', 'Where to watch', 'to watch', 'Watched',
    FILM_TYPES),
  T('songs', 'Songs to sing', 'sing', 5, 'a song', 'Singer or movie', 'to sing', 'Learned',
    ['Bollywood', 'Old classics', 'Ghazals and Sufi', 'Classical', 'Duets', 'English', 'Regional']),
  T('dance', 'Dance moves', 'dance', 6, 'a dance move', 'Song', 'to learn', 'Learned',
    DANCE_TYPES),
  T('activities', 'Activities to do', 'tent', 1, 'an activity', 'What or when', 'to do', 'Done',
    ['Workshops', 'Arts and crafts', 'Outdoors', 'Adventure', 'Sports', 'Games', 'Shows and events', 'Day trips'], true),
];
const IDEAS = [
  T('shows', 'Shows', 'tv', 7, 'a show', 'Where to watch', 'to watch', 'Watched', FILM_TYPES),
  T('recipes', 'Recipes', 'pot', 2, 'a recipe', 'Cuisine or source', 'to cook', 'Cooked'),
  T('gifts', 'Gift ideas', 'gift', 5, 'a gift idea', 'Who is it for?', 'to give', 'Given'),
  T('skills', 'Skills', 'bulb', 4, 'a skill', 'How to learn it', 'to learn', 'Learned'),
  T('trips', 'Trips', 'plane', 1, 'a trip', 'When', 'to take', 'Done'),
  T('wishlist', 'Wishlist', 'bag', 0, 'something you want', 'Price or shop', 'to buy', 'Bought'),
  T('quotes', 'Quotes', 'quote', 3, 'a quote', 'Who said it', 'saved', 'Done'),
];
const ACTIVITY = /things\s*to\s*do|\bactivit(?:y|ies)\b|\bworkshops?\b|pottery|\bpainting\b|paint (?:and|&|n) sip|\btufting\b|candle.?making|(?<!star )\btrek(?:s|king)?\b|\bhik(?:e|es|ing)\b|kayak|\brafting\b|\bcamp(?:ing|site)\b|zip.?lin(?:e|ing)|rock climbing|\bbouldering\b|go.?kart|paintball|laser tag|\bbowling\b|escape room|board ?games?|\barcade\b|trampoline|pickleball|badminton|\barchery\b|ice.?skating|scuba|snorkel|paraglid|skydiv|horse.?riding|stand.?up comedy|open mic|\bmuseum\b|\bexhibitions?\b|flea market|day trip|weekend getaway|\bevents?\b|\bfest(?:ival)?\b|\bconcerts?\b|fun games|christmas market|\bwaterfalls?\b|\b(?:road )?trips?\b|\bsafari\b|national park|\bitinerary\b/gi;
// Words that point to a list. The list with the most different matches wins, and ties go to the earlier one.
const HINTS = [
  ['food', /zomato|swiggy|caf[eé]|restaurant|coffee(?! table)|matcha|cappuccino|brunch|bakery|food|cuisine|cocktails?|eatery|\bmenu\b|\bdishes\b|dining|biryani|dosa|pizza|dessert|\breservations?\b|\bdrinks?\b|\bdrinking\b|\bpub\b|brewery/gi],
  ['dance', /dance|dancing|choreo|hook ?step|kathak|bharat ?a?natyam|semi.?classical|\bsteps\b|\b(?:the|my|these|those|smooth) moves\b|\bgrooves?\b|\bgrooving\b|\bthumkas?\b|garba|bhangra|dandiya|lavani|\bsalsa\b|bachata|hip.?hop|\bballet\b/gi],
  ['activities', ACTIVITY],
  ['songs', /karaoke|\bsing(?:ing|er)?\b|\bvocals?\b|\blyrics\b|\bsongs?\b|\bcover song\b|\briyaa?z\b|\braag\b/gi],
  ['podcasts', /podcast|spotify\.com\/(?:episode|show)|\bepisode\b/gi],
  ['recipes', /\brecipes?\b|\bingredients\b|\btbsp\b|\btsp\b/gi],
  ['movies', /imdb\.com|letterboxd|\bmovies?\b|\bfilms?\b|\bcinema\b|\bott\b|netflix|prime video/gi],
  ['shows', /\bweb ?series\b|\bbinge\b|\bk-?dramas?\b|\bseries (?:to|you|that|worth)\b|\btv show\b|\bseason \d/gi],
  ['books', /goodreads|(?<!face|note|mac)books|#(?!\w*facebook|\w*notebook|\w*macbook)\w*book(?!now|your|ing|a|us)\w*|\be-?book\b|\bbook (?:links?|learning|summar\w+)\b|\bnovels?\b|\bauthors?\b|bookstagram|\bbooks\b|\bbook (?:review|rec|club)|\bmust.?read\b|\b(?:this|my|favou?rite|good|great|best|new|next) book\b|audiobook|\bbook.?club\b|\b(?:reading|read) (?:list|this month|next)\b|\breading [A-Z][^\n]{3,60} by @/gi],
];
// What an account posts about, going by its name. Used only when nothing else says.
const ACCOUNTS = [['movies', /film|movie|cinema/i], ['books', /book|novels?|reads\b/i], ['podcasts', /podcast|(?:^|[._])pod/i], ['dance', /danc|choreo|hookstep/i], ['food', /cafe|foodie|food|\beats\b/i], ['activities', /things.?to.?do/i], ['songs', /karaoke|songs|singing/i]];
// Other words that mean the same as a type. A type's own name always counts too.
const TYPE_WORDS = {
  'Cafes': /caf[eé]|(?<!filter )coffee(?! table)|matcha|cappuccino|latte/i, 'North Indian': /punjabi|butter chicken|dal makhani|tandoor|chole|paratha/i,
  'South Indian': /dosa|idli|filter coffee|andhra|kerala|chettinad|udupi/i, 'Pan Asian': /\basian\b|sushi|ramen|japanese|korean|\bthai\b|dim ?sum|vietnamese/i,
  'Italian': /pizza|pasta|risotto|tiramisu/i, 'Chinese': /hakka|schezwan|sichuan/i, 'Mexican': /tacos?\b|burrito|quesadilla|nachos/i,
  'Middle Eastern': /shawarma|lebanese|arabic|turkish|hummus|falafel/i, 'Continental': /european|burger|steak/i,
  'Desserts': /dessert|\bcakes?\b|ice ?cream|gelato|pastr(?:y|ies)|waffle|croissant|bakery/i, 'Live music': /live (?:band|gig|jazz|performance)|acoustic night|jazz bar/i,
  'Semi-classical': /semi.?classical|kathak fusion/i, 'Classical': /(?<!semi.?)classical|kathak|bharat ?a?natyam|odissi|kuchipudi|hindustani|carnatic/i,
  'Bollywood': /bollywood|hindi song|tauba tauba/i, 'Tamil and Telugu': /tamil|telugu|kollywood|tollywood|[\u0B80-\u0BFF\u0C00-\u0C7F]{3}/i, 'Contemporary': /lyrical/i, 'Folk': /garba|bhangra|dandiya|ghoomar|lavani/i, 'Salsa': /bachata/i,
  'Ghazals and Sufi': /ghazal|sufi|qawwali/i, 'Old classics': /old song|retro|kishore kumar|lata mangeshkar|\brafi\b/i, 'Duets': /duet/i, 'Regional': /tamil|telugu|kannada|malayalam|marathi|punjabi|[\u0B80-\u0D7F]{3}/i,
  'Feel-good': /feel.?good|heart.?warming|comfort (?:movie|film|watch)/i, 'Romance': /romantic|rom.?com|love story/i, 'Comedy': /comedies|funny|hilarious/i,
  'Thriller and mystery': /thriller|myster(?:y|ies)|suspense|whodunit/i, 'Sci-fi and fantasy': /sci.?fi|fantasy/i, 'True stories and documentaries': /true story|documentar|biopic/i,
  'Arts and crafts': /pottery|painting|paint (?:and|&|n) sip|tufting|candle.?making|\bcrafts?\b/i, 'Outdoors': /\btrek|\bhik(?:e|es|ing)\b|\bcamp(?:ing|site)\b|\blakes?\b|\bnature\b/i,
  'Adventure': /kayak|rafting|zip.?lin|rock climbing|bouldering|scuba|paraglid|skydiv|go.?kart/i, 'Sports': /pickleball|badminton|archery|skating|\bcricket\b|\bfootball\b|\btennis\b|horse.?riding/i,
  'Games': /bowling|escape room|board ?game|arcade|laser tag|paintball|trampoline/i, 'Shows and events': /stand.?up comedy|open mic|museum|exhibition|flea market|\bevents?\b/i, 'Day trips': /weekend getaway/i,
  'Psychology': /psycholog|mindset|habits/i, 'Audiobooks': /audible/i, 'Self-help': /self.?(?:help|improvement|growth)|personal (?:growth|development)|productivity/i, 'Money and business': /personal finance|\binvest(?:ing|ment|or)|\bwealth|entrepreneur|\bbusiness books?\b/i,
  'Biographies and memoirs': /biograph|memoir/i, 'Spirituality': /spiritual/i, 'Mystery and thriller': /thriller|whodunit|murder myster/i, 'Fantasy and sci-fi': /\bfantasy\b|sci.?fi/i,
};
const AREA_ALSO = { 'HSR Layout': ['HSR'], 'BTM Layout': ['BTM'], 'Malleshwaram': ['Malleswaram'], 'Ulsoor': ['Halasuru'], 'Koramangala': ['Kormangala'], 'Sarjapur Road': ['Sarjapur', 'Sarjapura'], 'Electronic City': ['Ecity', 'E-city'], 'JP Nagar': ['J P Nagar', 'J.P. Nagar'], 'MG Road': ['M G Road', 'M.G. Road'], 'Marathahalli': ['Marathalli'], 'Vasanth Nagar': ['Vasant Nagar'], 'Domlur': ['Domluru'], 'Kalyan Nagar': ['Kalyanagar'], 'Ashok Nagar': ['Ashokanagar'], 'RR Nagar': ['Rajarajeshwari Nagar'], 'Brookefield': ['Brookfield'] };

const $ = (s, el = document) => el.querySelector(s);
const app = $('#app'), sheet = $('#sheet'), toastEl = $('#toast');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const paint = l => `--c:${COLORS[l.color][0]};--ink:${COLORS[l.color][1]}`;
const safeLink = s => { try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch { return ''; } };

const isMap = link => /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.|maps\.apple\.com|(www\.)?google\.[a-z.]+\/maps)/i.test(link);
const isReel = link => /^https:\/\/(www\.)?instagram\.com\/([\w.]+\/)?reels?\//i.test(link);
// Instagram's own free embed, so a saved reel can be watched without leaving the app.
const embedOf = link => { const m = link.match(/^https:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/i); return m ? `https://www.instagram.com/${m[1].toLowerCase() === 'p' ? 'p' : 'reel'}/${m[2]}/embed/` : ''; };
const codeOf = link => embedOf(link || '').match(/\/([\w-]+)\/embed/)?.[1] || '';
const mapSearch = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
// A saved location if there is one, otherwise a Google Maps search for the name.
const mapFor = i => i.map || mapSearch([i.title, i.area, CITY].filter(Boolean).join(', '));

/* ---------- Storage ---------- */
function clean(d) {
  if (!d || !Array.isArray(d.lists) || !Array.isArray(d.items)) return null;
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  const strs = (v, n) => Array.isArray(v) ? [...new Set(v.map(x => str(x, 40).trim()).filter(Boolean))].slice(0, n) : [];
  const okId = v => typeof v === 'string' && /^[\w-]{1,40}$/.test(v);
  const lists = d.lists.filter(l => l && okId(l.id) && str(l.name, 40).trim()).map(l => ({
    id: l.id, name: str(l.name, 40), icon: Object.hasOwn(ICONS, l.icon) ? l.icon : 'star',
    color: Number.isInteger(l.color) && COLORS[l.color] ? l.color : 0, noun: str(l.noun, 40) || 'something',
    detail: str(l.detail, 40) || 'Detail', todo: str(l.todo, 30) || 'saved', done: str(l.done, 30) || 'Done',
    types: strs(l.types, 40), areas: !!l.areas,
  }));
  const ids = new Set(lists.map(l => l.id));
  const items = d.items.filter(i => i && okId(i.id) && ids.has(i.list) && str(i.title, 300).trim()).map(i => ({
    id: i.id, list: i.list, title: str(i.title, 300), detail: str(i.detail, 300), note: str(i.note, 5000),
    types: strs(i.types, 40), area: str(i.area, 60), map: safeLink(i.map),
    link: safeLink(i.link), done: !!i.done, looked: !!i.looked, typed: !!i.typed, check: ['cover', 'none'].includes(i.check) ? i.check : '', created: +i.created || 0, updated: +i.updated || 0,
  }));
  return { v: [2, 3, 4].includes(d.v) ? d.v : 1, lists, items };
}
const fresh = () => ({ v: 4, lists: START.map(l => ({ ...l })), items: [] });
/* The Unsorted list is only there while something is in it. */
const tidyLists = d => { d.lists = d.lists.filter(l => l.id !== 'unsorted' || l.name !== 'Unsorted' || d.items.some(i => i.list === 'unsorted')); return d; };
function upgrade(d) { // new lists are given once to people who already have lists: version 2 Songs to sing, version 3 Activities to do
  if (d.v < 2 && !d.lists.some(l => l.id === 'songs')) {
    const at = d.lists.findIndex(l => l.id === 'dance');
    d.lists.splice(at < 0 ? d.lists.length : at, 0, { ...START.find(l => l.id === 'songs') });
  }
  if (d.v < 3 && !d.lists.some(l => l.id === 'activities' || /activit/i.test(l.name))) {
    const at = d.lists.findIndex(l => l.id === 'unsorted');
    d.lists.splice(at < 0 ? d.lists.length : at, 0, { ...START.find(l => l.id === 'activities') });
  }
  if (d.v < 4) { // version 4: more kinds of books and dances, unless the owner changed the types themselves
    const books = d.lists.find(l => l.id === 'books');
    if (books?.types.join() === 'Psychology,Fiction,Non-fiction,Audiobooks') books.types = [...BOOK_TYPES];
    const dance = d.lists.find(l => l.id === 'dance');
    if (dance?.types.join() === DANCE_TYPES.filter(t => t !== 'Tamil and Telugu').join()) dance.types = [...DANCE_TYPES];
  }
  d.v = 4;
  return tidyLists(d);
}
function load() {
  const raw = localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY);
  if (raw === null) return fresh();
  let d = null;
  try { d = clean(JSON.parse(raw)); } catch { /* handled below */ }
  if (d) return upgrade(d);
  localStorage.setItem(KEY + '.damaged', raw); // never throw away data we could not read
  return fresh();
}
let state = load(), areaTimer;
const pics = new Map(); // reel code -> its cover picture, ready to show
let held = null; // a backup with things this phone does not have, waiting for a yes or no
function commit(change, message) {
  const before = JSON.stringify(state);
  change();
  tidyLists(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch {
    state = JSON.parse(before);
    render();
    toast('Could not save. Your phone storage may be full.');
    return false;
  }
  render();
  queueBackup();
  clearTimeout(areaTimer);
  areaTimer = setTimeout(() => { fillAreas(); fillTypes(); }, 1500);
  if (message) toast(message, () => { state = JSON.parse(before); localStorage.setItem(KEY, before); render(); queueBackup(); });
  return true;
}
const listOf = id => state.lists.find(l => l.id === id);
const itemOf = id => state.items.find(i => i.id === id);
const openIn = id => state.items.filter(i => !i.done && (!id || i.list === id));

let toastTimer;
function toast(text, undo) {
  clearTimeout(toastTimer);
  toastEl.innerHTML = `<span>${esc(text)}</span>${undo ? '<button>Undo</button>' : ''}`;
  if (undo) $('button', toastEl).onclick = () => { toastEl.className = ''; undo(); };
  toastEl.className = 'show';
  toastTimer = setTimeout(() => { toastEl.className = ''; }, undo ? 6000 : 4000);
}

/* ---------- Screens ---------- */
const thumb = (i, l) => { const pic = pics.get(codeOf(i.link)); return `<span class="thumb" style="${paint(l)}">${pic ? `<img src="${pic}" alt="">` : svg(ICONS[l.icon])}</span>`; };
/* A new reel without a name yet: the inbox helper needs a minute or two to read its video. */
const stillReading = i => isReel(i.link) && i.updated === i.created && Date.now() - i.created < 24e4 && / reel, \d{1,2} \p{L}+$/u.test(i.title) && !!localStorage.getItem('wishbox.inboxkey');
const CHECKS = { cover: 'Read from the reel, please check', none: 'Name not found, watch the reel' };
const rowHtml = (i, showList) => {
  const l = listOf(i.list);
  const sub = [CHECKS[i.check] || (stillReading(i) && 'Still reading this reel…'), showList && l.name, l.areas && i.area, i.types.filter(t => l.types.includes(t)).join(', '), i.detail, i.note.split('\n')[0]].filter(Boolean).join(' · ');
  return `<div class="row ${i.done ? 'done' : ''}" style="${paint(l)}">
    <button class="check" data-do="toggle" data-id="${i.id}" aria-pressed="${i.done}" aria-label="${esc(l.done)}: ${esc(i.title)}"><span>${svg(UI.check)}</span></button>
    <button class="body" data-do="view" data-id="${i.id}">${thumb(i, l)}<span><b>${esc(i.title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>
    ${i.link && !embedOf(i.link) ? `<a class="icon-btn" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer" aria-label="Open link: ${esc(i.title)}">${svg(UI.link)}</a>` : ''}
    ${l.areas ? `<a class="icon-btn" href="${esc(mapFor(i))}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(i.title)} in Google Maps">${svg(ICONS.pin)}</a>` : ''}
  </div>`;
};
/* The newest things, so it is easy to see where a shared reel went. Several titles from one reel make one card. */
function recentHtml() {
  const groups = new Map();
  for (const i of state.items.filter(i => !i.done && i.created > Date.now() - 7 * 864e5).sort((a, b) => b.created - a.created)) {
    const key = i.link ? i.list + ' ' + (embedOf(i.link) || i.link) : i.id;
    groups.set(key, [...(groups.get(key) || []), i]);
  }
  const cards = [...groups.values()].slice(0, 8).map(g => {
    const [i] = g, l = listOf(i.list), many = g.length > 1;
    return `<button class="card" data-do="${many ? 'go' : 'view'}" data-id="${many ? l.id : i.id}">${thumb(i, l)}<span><b>${esc(many ? `${g.length} from one reel` : i.title)}</b><small>${esc(l.name)}</small></span></button>`;
  });
  return cards.length ? `<h2 class="mini">Just added</h2><div class="scroll recent">${cards.join('')}</div>` : '';
}
const heldHtml = () => held ? `<div class="notice"><b>Backup found</b><span>Your backup has ${held.missing} saved ${held.missing === 1 ? 'thing that is' : 'things that are'} not on this phone. Put ${held.missing === 1 ? 'it' : 'them'} back?</span>
  <div><button class="primary" data-do="putback">Put back</button><button class="second" data-do="skipback">No, leave out</button></div></div>` : '';
const route = () => location.hash.slice(1);

function render() {
  const r = route();
  if (r === 'search') return renderSearch();
  const l = listOf(r);
  if (l) return renderList(l);
  document.title = 'Wishbox';
  app.innerHTML = `
    <header><h1>Wishbox</h1>
      <button class="icon-btn" data-do="pick" aria-label="Pick something for me">${svg(UI.dice)}</button>
      <button class="icon-btn" data-do="go" data-id="search" aria-label="Search">${svg(UI.search)}</button>
      <button class="icon-btn" data-do="settings" aria-label="Backup and settings">${svg(UI.more)}</button></header>
    ${heldHtml()}${recentHtml()}
    <div class="tiles">${state.lists.map(l => {
      const n = openIn(l.id).length;
      return `<button class="tile" style="${paint(l)}" data-do="go" data-id="${l.id}"><span class="name">${esc(l.name)}</span>
        <span class="count">${n ? `${n} ${esc(l.todo)}` : ''}</span>${art(l.icon)}</button>`;
    }).join('')}
      <button class="tile new ${state.lists.length % 2 ? '' : 'wide'}" data-do="newlist"><span class="name">New list</span><span class="foot"><span></span>${svg(UI.plus)}</span></button></div>
    <div class="bar two"><button class="primary" data-do="add">${svg(UI.plus)}Save something</button>
      <button class="second" data-do="pastenew">Paste link</button></div>`;
}

const filters = {}; // what each list is currently narrowed to: { type, area }
const matches = (i, f) => (!f.type || i.types.includes(f.type)) && (!f.area || i.area === f.area);
function filterHtml(l, mine, f) {
  const areas = [...new Set(mine.map(i => i.area).filter(Boolean))].sort();
  const used = l.types.filter(t => t === f.type || mine.some(i => i.types.includes(t))); // a tab for every type that has something in it
  return `${used.length ? `<div class="scroll" role="group" aria-label="Type" style="${paint(l)}">${['', ...used].map(t =>
    `<button class="chip" data-do="type" data-id="${l.id}" data-value="${esc(t)}" aria-pressed="${t === f.type}">${esc(t || 'All')}</button>`).join('')}</div>` : ''}
    ${l.areas ? `<label class="area ${f.area ? 'on' : ''}" style="${paint(l)}">${svg(ICONS.pin)}<span>Area</span><select data-area="${l.id}"><option value="">All areas</option>${areas.map(a =>
      `<option value="${esc(a)}" ${a === f.area ? 'selected' : ''}>${esc(a)} (${mine.filter(i => i.area === a).length})</option>`).join('')}${areas.length ? '' : '<option disabled>Areas you save will show here</option>'}</select></label>` : ''}`;
}

function renderList(l) {
  document.title = l.name;
  const all = state.items.filter(i => i.list === l.id);
  const f = filters[l.id] ||= { type: '', area: '' };
  if (f.type && !l.types.includes(f.type)) f.type = '';
  if (f.area && !all.some(i => i.area === f.area)) f.area = '';
  const mine = all.filter(i => matches(i, f));
  const scrolled = $('.scroll', app)?.scrollLeft || 0;
  const open = mine.filter(i => !i.done).sort((a, b) => b.created - a.created);
  const done = mine.filter(i => i.done).sort((a, b) => b.updated - a.updated);
  const wasOpen = $('details', app)?.open, draft = $('.quick input', app)?.value || '';
  app.innerHTML = `
    <div class="banner" style="${paint(l)}"><header>
      <button class="icon-btn" data-do="back" aria-label="Back">${svg(UI.back)}</button><h1>${esc(l.name)}</h1>
      <button class="icon-btn" data-do="editlist" data-id="${l.id}" aria-label="Edit this list">${svg(UI.more)}</button></header>
      <div class="sub"><span>${open.length ? `${open.length} ${esc(l.todo)}` : ''}</span>
      ${open.length > 1 ? `<button class="pick" data-do="pick" data-id="${l.id}">Pick one for me</button>` : ''}</div></div>
    ${filterHtml(l, all, f)}
    <div class="grow" style="display:flex;flex-direction:column">
      ${open.map(i => rowHtml(i)).join('')}
      ${open.length ? '' : `<div class="empty" style="${paint(l)}"><span class="plate">${art(l.icon)}</span><b>${done.length ? 'All done here' : f.type || f.area ? `Nothing in ${esc([f.type, f.area].filter(Boolean).join(', '))} yet` : 'Nothing saved yet'}</b><span>Type a name or paste a link below.</span></div>`}
      ${done.length ? `<details ${wasOpen ? 'open' : ''}><summary>${esc(l.done)} (${done.length})</summary>${done.map(i => rowHtml(i)).join('')}</details>` : ''}
    </div>
    <div class="bar"><form class="quick" style="${paint(l)}" data-form="quick" data-id="${l.id}">
      <input name="title" maxlength="2000" autocomplete="off" enterkeyhint="done" placeholder="Add ${esc(l.noun)}" aria-label="Add ${esc(l.noun)}">
      <button type="button" class="ghost" data-do="pastenew" data-id="${l.id}" aria-label="Paste a copied link">${svg(UI.paste)}</button>
      <button aria-label="Add">${svg(UI.plus)}</button></form></div>`;
  $('.quick input', app).value = draft;
  if ($('.scroll', app)) $('.scroll', app).scrollLeft = scrolled;
}

function renderSearch() {
  document.title = 'Search';
  const q = $('#q')?.value || '';
  app.innerHTML = `<header><button class="icon-btn" data-do="back" aria-label="Back">${svg(UI.back)}</button>
    <input id="q" type="search" placeholder="Search everything" aria-label="Search everything" autocomplete="off"></header><div id="results"></div>`;
  $('#q').value = q;
  $('#q').oninput = results;
  $('#q').focus();
  results();
}
function results() {
  const words = $('#q').value.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = words.length ? state.items.filter(i => {
    const hay = [i.title, i.detail, i.note, i.link, i.area, ...i.types, listOf(i.list).name].join(' ').toLowerCase();
    return words.every(w => hay.includes(w));
  }) : [];
  $('#results').innerHTML = hits.map(i => rowHtml(i, true)).join('') || (words.length ? '<p class="soft">Nothing matches that.</p>' : '');
}

/* ---------- Bottom sheets ---------- */
function openSheet(title, html) {
  sheet.innerHTML = `<div class="sheet-head"><h2 id="sheet-title" tabindex="-1">${esc(title)}</h2><button class="icon-btn" data-do="close" aria-label="Close">${svg(UI.close)}</button></div>${html}`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  $('#sheet-title').focus(); // keeps the keyboard down until a field is tapped
}
const press = btn => btn.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === btn));
const chosen = group => $(`[data-group=${group}] [aria-pressed=true]`, sheet)?.dataset.value;
const err = m => { const e = $('.error', sheet); if (!e) return; e.textContent = m; if (m) e.scrollIntoView({ block: 'nearest' }); };

/* Pull the first web link out of pasted or shared words. */
function splitLink(text) {
  const m = text.match(/https?:\/\/[^\s<>"]+/i);
  if (!m) return { title: text.trim(), link: '' };
  const raw = m[0].replace(/[.,;!)]+$/, '');
  return { title: text.replace(raw, ' ').replace(/\s+/g, ' ').trim(), link: safeLink(raw) };
}
function linkName(link) {
  const u = new URL(link), host = u.hostname.replace(/^(www|m)\./, '');
  if (host === 'instagram.com') return isReel(link) ? 'Instagram reel' : 'Instagram post';
  return 'Link from ' + host;
}
/* A name for something saved without one, e.g. "Bollywood reel, 27 Dec". */
function autoName(link, list, types) {
  if (!isReel(link)) return linkName(link);
  return `${types[0] || listOf(list).name} reel, ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`;
}
/* ---------- Reading a shared reel ---------- */
/* What gets pasted is a link, sometimes with words. The iPhone Shortcut adds the reel's public page
   after the link (as base64), which is where the creator and full caption are. */
function openShared(text) {
  const raw = text.match(/https?:\/\/[^\s<>"]+/i)?.[0] || '';
  const rest = text.slice(raw ? text.indexOf(raw) + raw.length : 0).trim();
  let page = /<meta/i.test(rest) ? rest : '';
  if (rest.length > 2000 && !page && /^[A-Za-z0-9+/=\s]+$/.test(rest)) {
    try { page = new TextDecoder().decode(Uint8Array.from(atob(rest.replace(/\s/g, '')), c => c.charCodeAt(0))); } catch { /* not a page after all */ }
    if (!page) return { link: splitLink(raw).link, words: '', failed: true };
  }
  if (!page || !/<(meta|div|html)/i.test(page)) return { link: splitLink(text).link, words: raw ? text.replace(raw, ' ').trim() : text.trim() };
  const doc = new DOMParser().parseFromString(page, 'text/html'); // inert: runs nothing, loads nothing
  const cover = [...doc.querySelectorAll('.CoverText p')].map(p => ({ text: p.textContent.trim(), conf: +p.dataset.conf, y: +p.dataset.y, h: +p.dataset.h, seen: +p.dataset.seen, video: p.dataset.from === 'video' }));
  const kind = doc.querySelector('.CoverTitles')?.dataset.kind || '';
  const seenTitles = [...doc.querySelectorAll('.CoverTitles p')].map(p => ({ title: p.textContent.trim(), detail: p.dataset.by || '' })).filter(b => b.title);
  const user = doc.querySelector('.UsernameText')?.textContent.trim();
  if (user) { // Instagram's player page: creator, caption, song and tagged place
    const box = doc.querySelector('.Caption')?.cloneNode(true);
    box?.querySelectorAll('.CaptionUsername, .CaptionComments').forEach(e => e.remove());
    box?.querySelectorAll('br').forEach(e => e.replaceWith('\n'));
    const place = doc.querySelector('.Location')?.textContent.trim() || '';
    const audio = [...doc.querySelectorAll('.HeaderSecondaryContent > span:not(.LocationAndSponsor)')].map(e => e.textContent.trim()).find(t => t.includes(' · ')) || '';
    return { link: splitLink(raw).link, words: `${user} on Instagram: "${(box?.textContent || '').trim()}"`, user, place, song: songFrom(audio), cover, kind, seenTitles };
  }
  const meta = n => doc.querySelector(`meta[property="og:${n}"]`)?.content || '';
  const words = meta('title') || (/^(www\.)?instagram/i.test(doc.title) ? '' : doc.title);
  return { link: splitLink(raw).link || safeLink(meta('url')), words, user: meta('url').match(/instagram\.com\/([\w.]+)\/(?:reel|p)\//)?.[1] || '', failed: !words };
}
/* "Singer One, Singer Two · Song Name (From "Film")" */
const HINDI = /sunidhi chauhan|shreya ghoshal|arijit singh|neha kakkar|jubin nautiyal|badshah|pritam|vishal.?shekhar|a\.? ?r\.? rahman|sonu nigam|udit narayan|alka yagnik|kumar sanu|lata mangeshkar|asha bhosle|kishore kumar|mohammed rafi|sachin.?jigar|amit trivedi|shankar.?ehsaan|darshan raval|armaan malik|kk\b|mika singh|sukhwinder|rekha bhardwaj|jonita gandhi|irshad kamil|amitabh bhattacharya|gulzar|javed akhtar|karan aujla|tanishk bagchi|himesh reshammiya|divya kumar/i;
const SOUTH = /anirudh|devi sri prasad|\bdsp\b|thaman|sid sriram|susheela|ghantasala|ilaiyaraaja|yesudas|s\. ?p\. ?balasubrahmanyam|k\. ?s\. ?chithra|vijay prakash|hombale|harris jayaraj|g\. ?v\. ?prakash|mani sharma|yuvan|santhosh narayanan|hip ?hop tamizha|vidyasagar|\bimman\b|haricharan|saindhavi|madhan karky|m\. ?m\. ?keeravani|gopi sundar/i;
function songFrom(audio) {
  const at = audio.lastIndexOf(' · ');
  if (at < 0 || /original (audio|sound)/i.test(audio)) return null;
  const by = audio.slice(0, at), full = audio.slice(at + 3), film = full.match(/\(From ["“”']?(.+?)["“”']?\)/i)?.[1] || '';
  return { title: full.replace(/\s*[([].*$/, '').trim() || full, by, film, hindi: HINDI.test(by) || (!!film && !SOUTH.test(by)) };
}
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function areaIn(text) {
  let best = null;
  for (const area of new Set([...AREAS, ...state.items.map(i => i.area).filter(Boolean)])) for (const name of [area, ...(AREA_ALSO[area] || [])]) {
    const body = escRe(name).replace(/ /g, '\\s*');
    const at = text.search(new RegExp(name.length < 6 ? `(?<!\\p{L})${body}(?!\\p{L})` : body, 'iu'));
    if (at >= 0 && (!best || at < best.at)) best = { at, area };
  }
  return best?.area || '';
}
const typesIn = (l, text) => {
  const t = text.normalize('NFKC').replace(/\bfolks\b/gi, '');
  return l.types.filter(n => TYPE_WORDS[n]?.test(t) || new RegExp(`(?<![\\p{L}-]|non )${escRe(n.replace(/s$/, ''))}`, 'iu').test(t));
};
// A Hindi song under a post about something else does not make it a dance.
const OTHER = /#\w*watch(?:es|collect|fam)\w*|\bseiko\b|\bcasio\b|\boutfits?\b|\bootd\b|skin.?care|make.?up|\bhaul\b|\bgym\b|work.?out|\bvlog\b|\bunboxing\b/i;
function suggest(text, only) {
  let best = null;
  for (const [id, re] of HINTS) {
    if (id === 'shows' && !listOf(id)) { if (re.test(text) && !best) best = { id: 'movies', n: 1 }; re.lastIndex = 0; if (!listOf('movies') && best?.id === 'movies') best = null; continue; }
    if (!listOf(id) || (only && !only.includes(id))) continue;
    let n = new Set((text.match(re) || []).map(w => w.toLowerCase())).size;
    const site = text.match(/https?:\/\/\S*?(goodreads|imdb|letterboxd|spotify|zomato|swiggy)/i)?.[1].toLowerCase();
    if (n && site && re.source.includes(site)) n += 5;
    if (id === 'food') { const dishes = typesIn(listOf(id), text).length; if (n || dishes > 1 || /📍/u.test(text)) n += dishes; } // dish names count too, but one alone can mean something else: "Arabic numerals"
    if (id === 'food') n += isMap(splitLink(text).link) ? 9 : /📍/u.test(text) && areaIn(text) && text.search(ACTIVITY) < 0 ? 1 : 0;
    if (n && (!best || n > best.n)) best = { id, n };
  }
  return best?.id;
}
/* The place named in a caption, e.g. "📍Gato House, HSR Layout". Lists of several places give no single name. */
function placeIn(caption) {
  const spots = [...caption.matchAll(/(?:📍|\b(?:location|address|venue|where)\s*:)[\s:📍-]*(?:(?:location|address|venue)\s*[:–-]+\s*)?([^\n📍#]+)/giu)].map(m => m[1].trim());
  const names = [...new Set(spots.map(s => s.split(/[,|•(]|\s[-–—]\s|\.\s|\.$/)[0].replace(/[^\p{L}\p{N})!?]+$/u, '').trim()).filter(n =>
    n.length > 1 && n.length <= 60 && !/^(no\.?\s*)?\d|link|\bbio\b|\bdm\b|^(bangalore|bengaluru|blr|india)$/i.test(n) &&
    !(areaIn(n) && n.replace(/\s/g, '').length <= areaIn(n).replace(/\s/g, '').length + 2)))];
  return { spots: spots.join('\n'), names, all: names.map(n => ({ title: n, area: areaIn(spots.find(s => s.includes(n)) || '') })), name: names.length === 1 ? names[0] : '', many: names.length > 1 };
}
/* Every title a caption names: numbered or bulleted lines first, then "Title by Person", then words in quotes. */
const TAG = /^(?:book|title|film|movie|show|series)\s*[:–-]\s*/i;
const NAMED = ['books', 'podcasts', 'movies', 'shows', 'songs'];
function titlesIn(caption, list) {
  const screen = list === 'movies' || list === 'shows'; // "Stand by Me" is one title, not "Stand" by "Me"
  caption = caption.replace(/\b(?:comment|type|dm)(?: me)?\s*["“”'‘][^"“”'‘’\n]{1,30}["“”'’]/gi, ''); // Comment “book” for the link
  const junk = /\b(follow|save|share|comment|link|bio|dm|tag|subscribe|part \d|like (?:this|if|and|for))\b|^(?:directed|written|produced|starring|cast|music|songs?|based on|choreograph\w*|shot|edited|filmed|video|credits?|of course)\b(?!\s+\p{Lu}\p{Ll}+\s+\p{Lu})/iu;
  const tidy = t => t.replace(/#[\p{L}\p{N}_]+/gu, '').replace(/[\p{Extended_Pictographic}\uFE0F\u20E3]/gu, '').replace(/\s+/g, ' ').trim();
  const edge = t => t.replace(/^[\s"'“”‘’*:–—-]+|[\s"'“”‘’*:,.–—-]+$/gu, '');
  const make = t => {
    const when = t.match(/^(.{1,80}?)\s*[([]((?:19|20)\d\d)[)\]]/); // "Begin Again (2013)"
    if (when) return { title: edge(tidy(when[1]).replace(TAG, '')), detail: when[2] };
    t = tidy(t).replace(/\s+(?:and|&) (?:many )?more\W*$/i, '').replace(TAG, '');
    if (screen && !/^["“]/.test(t)) return { title: edge(t.length > 60 ? t.split(/\s*[:(]|\.\s/)[0] : t.split(/\s+[-–—|]\s+/)[0]), detail: '' };
    const quoted = t.match(/^["“]([^"“”]{2,70})["”]\s*(?:,?\s*by\s+|[-–—|:]\s*)?(.*)$/i); // “Surrounded by Psychopaths” by Thomas Erikson
    let [, title, by] = quoted || t.match(/^(.+?)["”’*]*\s*(?:,?\s+by\s+|\s+[-–—|]\s+)(.+)$/i) || [, t, ''];
    // After a dash comes either the author or a remark about the book. Keep only what looks like a name.
    if (by && !/\sby\s/i.test(quoted ? t.slice(title.length) : t) && (/^["“]?(?:the|a|an|it|it['’]s|how|why|what|this|for|your)\b/i.test(by) || !/^\p{Lu}[\p{L}.'’-]*(?:,?\s+(?:&|and|de|van|von|\p{Lu}[\p{L}.'’-]*)){0,6}\W*$/u.test(by.split(/\s+[-–—|(]\s*/)[0]))) by = '';
    const short = title.length > 60 ? title.split(/\s*[:(]|\.\s/)[0] : title; // leave a long description out of the name
    return { title: edge(short), detail: edge(by.split(/\s+[-–—|]\s+|\s*[:(]|(?<=\p{Ll}{2})\.\s/u)[0]).slice(0, 80) };
  };
  const ok = list => {
    const seen = new Set();
    return list.filter(n => n.title.length > 1 && n.title.length <= 70 && !junk.test(n.title) && !seen.has(n.title.toLowerCase()) && seen.add(n.title.toLowerCase())).slice(0, 20);
  };
  const numbered = ok([...caption.matchAll(/^\s*(?:\d{1,2}\s*[.):\]-]|\d\uFE0F?\u20E3|🔟)\s*(.+)$/gmu)].map(m => make(m[1])));
  const run = [...caption.matchAll(/(?:^|\s)(?:(\d{1,2})[.)]|(\d)\uFE0F?\u20E3)\s*(\S[^\n]*?)(?=\s+(?:\d{1,2}[.)]|\d\uFE0F?\u20E3)\s*\S|\n|$)/gu)]; // "1. One 2. Two" on one line
  if (run.length > 1 && run.length > numbered.length && +(run[0][1] || run[0][2]) === 1) { const inline = ok(run.map(m => make(m[3]))); if (inline.length > 1) return inline; }
  if (numbered.length) return numbered;
  const bullets = ok([...caption.matchAll(/^\s*(?:[•▪●*➡👉✨⭐✅📚📖📕📗📘📙🎧🎙🎬🎥🍿🎵🎶🎤-]\uFE0F?\s*)+(.+)$/gmu)].filter(m => m[1].split(/\s+/).length <= 12 && /^[^\p{L}\p{N}]*[\p{Lu}\p{N}\p{Lo}]/u.test(m[1])).map(m => make(m[1])));
  if (bullets.length > 1) return bullets;
  const rows = caption.split('\n').map(r => r.trim());
  const marks = rows.map(r => r.match(/^(\p{Extended_Pictographic})\uFE0F?\s*(.+)$/u)).filter(Boolean); // the same emoji starting several lines
  const mark = marks.map(m => m[1]).find((e, _, all) => all.filter(x => x === e).length > 1);
  if (mark) { const same = ok(marks.filter(m => m[1] === mark && m[2].split(/\s+/).length <= 12).map(m => make(m[2]))); if (same.length > 1) return same; }
  const pairs = screen ? [] : ok(rows.filter(r => r.length <= 110 && /^["“']?[\p{Lu}\p{N}].{1,60}?["”']?,?\s+(?:by|[-–—|])\s+\p{Lu}[\p{L}.'’-]*(?:\s+\p{Lu}[\p{L}.'’-]*){0,3}\W*$/u.test(r)).map(make));
  if (pairs.length > 1) return pairs;
  const head = rows.findIndex(r => /\b(?:books?|titles|reads|movies|films|songs|podcasts)\b[^:\n]{0,40}:/i.test(r) && !/https?:/.test(r)); // "Books mentioned: A, B, C"
  if (head >= 0) {
    const after = rows[head].slice(rows[head].indexOf(':') + 1).trim(), below = rows.slice(head + 1), end = below.findIndex((r, k) => (k > 0 && !r) || /^#/.test(r));
    const parts = after ? after.split(/\s*[,;|•]\s*(?:and\s+)?|\s+&\s+/).flatMap((p, k, all) => k && k === all.length - 1 && all.length > 2 ? p.split(/\s+and\s+(?=\p{Lu})/u) : [p]) : below.slice(0, end < 0 ? below.length : end).filter(Boolean);
    const named = ok(parts.filter(p => p.split(/\s+/).length <= 10).map(make));
    if (named.length > 1) return named;
  }
  const W = "[\\p{Lu}\\p{N}][\\p{L}\\p{N}'’&:.-]*";
  const P = "(?:\\p{Lu}\\.|\\p{Lu}[\\p{L}'’-]+|@[\\w.]+)";
  const tagged = screen && rows.find(r => /^[^\p{L}\p{N}]*(?:film|movie|show|series)(?: name)?\s*[:–-]\s*\S/iu.test(r)); // "Film: Laapataa Ladies"
  if (tagged) { const one = ok([make(tagged.replace(/^[^\p{L}\p{N}]+/u, '').replace(/^(film|movie|show|series) name/i, '$1'))]); if (one.length) return one; }
  const now = !screen && caption.match(/\b[Rr]eading ["“]?(\p{Lu}[^\n"“”]{2,70}?)["”]? by (@[\w.]+|\p{Lu}[\p{L}.'’-]+(?: \p{Lu}[\p{L}.'’-]+){0,2})/u);
  if (now) return ok([{ title: edge(now[1]), detail: edge(now[2]) }]);
  const dated = ok([...caption.matchAll(new RegExp(`(${W}(?:[ ](?:${W}|of|the|and|a|an|in|to|for|with|on|is|at|from|&))*)\\s*\\(((?:19|20)\\d\\d)\\)`, 'gu'))].map(m => ({ title: edge(m[1].replace(TAG, '').replace(/^(?:In|I adore|I love|Watch|From|And|But)\s+(?=\p{Lu})/u, '')), detail: m[2] }))); // "In The Holdovers (2023), …"
  if (dated.length) return dated;
  const out = ok([...caption.matchAll(new RegExp(`\\b[Ww]atch (${W}(?:[ ](?:${W}|of|the|and|a|an|in|to|for|with|on|&))*),? (?:out now|now (?:streaming|playing)|streaming|only on|in (?:cinemas|theatres))`, 'gu'))].map(m => ({ title: edge(m[1]), detail: '' })));
  if (out.length) return out;
  const by = ok([...caption.matchAll(new RegExp(`["“]?(${W}(?:[ ](?:${W}|of|the|and|a|an|in|to|for|with|on|is|be|at|from|as|your|you|who|that|like|not|it|or))*)["”]?,? by (${P}(?: ${P}){0,2})`, 'gu'))].map(m => ({ title: edge(m[1]), detail: edge(m[2]) })));
  if (by.length && !screen) return by;
  return ok([...caption.matchAll(/[“"]([^“”"\n]{2,60})[”"]/gu)].map(m => ({ title: edge(tidy(m[1])), detail: '' })).filter(n => /^[^\p{L}\p{N}]*[\p{Lu}\p{N}\p{Lo}]/u.test(n.title))); // “club” in the middle of a sentence is not a name
}
/* "Comment “location”", "Follow for more": asks aimed at viewers, never the name of anything. */
const isAsk = s => /^[^\p{L}\p{N}]*(?:(?:comment|type|dm)\b(?=\s*["“'‘]|\s+(?:me|us|for|to|below|down|and|[A-Z]{3,})\b)|(?:follow|save|share|tag)\b.*\b(?:this|for|me|us|more|post|reel|friends?|someone|your)\b|link in (?:my |the )?bio)/iu.test(s);
/* The first line of a caption that says something. */
function firstLine(caption) {
  const lines = caption.split('\n').map(s => s.replace(/https?:\/\/\S+/g, '').replace(/#[\p{L}\p{N}_]+/gu, '').replace(/\s*📍.*$/u, '').replace(/\s+/g, ' ').trim()).filter(s => /[\p{L}\p{N}]/u.test(s));
  const line = lines.find(s => !isAsk(s)) || '';
  if (!line) return lines.length ? '' : caption.replace(/https?:\/\/\S+/g, '').replace(/#/g, '').replace(/\s+/g, ' ').trim();
  if (line === lines[0]) return line;
  const plain = line.replace(/^[^\p{L}\p{N}]+|[)\]\s]+$/gu, '').replace(/^(?:bangalore|banglore|bengaluru|blr)\s*[,|:–-]\s*/i, ''); // "(Banglore, late night cafe)"
  return plain.charAt(0).toUpperCase() + plain.slice(1);
}
/* A name on a sign in the cover picture: one or two lines in capitals, e.g. "SHELBY" over "THE BARISTA". Slogans are left out. */
const SLOGAN = /\b(?:bangalore|bengaluru|blr|india|best|top|must|visit|places?|spots?|food|date|dates|cozy|cosy|hidden|gems?|for|to|in|of|till|open|comment|follow|save|location|part|day|vlog|pov|new|this|that|you|your|menu|welcome|exit|sale|free|coffee|cafes?|restaurants?|bar|pizza|only|when|with|say)\b/i;
function signIn(cover) {
  const ok = l => l.conf >= 80 && l.h >= 30 && /^[^a-z]*$/.test(l.text) && /[A-Z]{3}/.test(l.text) && l.text.split(/\s+/).length <= 4 && !/\d{3}/.test(l.text) && !SLOGAN.test(l.text);
  const runs = [];
  for (const l of cover.filter(l => !l.video && l.seen > 1 && ok(l))) {
    const last = runs.at(-1)?.at(-1);
    if (last && l.y - (last.y + last.h) < Math.max(last.h, l.h) * 1.2) runs.at(-1).push(l); else runs.push([l]);
  }
  const names = runs.filter(run => run.length <= 2).map(run => run.map(l => l.text.replace(/[^A-Z0-9&'’ -]/g, '').trim()).join(' ')).filter(n => n.replace(/[^A-Z]/g, '').length >= 5);
  return names.length === 1 ? names[0].toLowerCase().replace(/(^|[\s-])\p{L}/gu, c => c.toUpperCase()) : '';
}
/* Turn copied or shared words into form fields. Instagram titles read: Creator on Instagram: "caption". */
function readShared(text, listId) {
  let { link, words, failed, user = '', place: tagged = '', song, cover = [], kind = '', seenTitles = [] } = openShared(text), check = '';
  const ig = words.match(/^\s*(.{1,150}?) on Instagram:\s*["“]?([\s\S]*)/);
  const by = ig ? ig[1].normalize('NFKC').trim() : '';
  const caption = (ig ? ig[2].replace(/["”]\s*$/, '') : words).normalize('NFKC').trim();
  if (!song) {
    const said = caption.match(/(?:[🎵🎶]|\b(?:song|music|track|audio)(?: name| credits?)?\s*[:–-])[\s:–-]*([^\n#@🎵🎶]{2,80})/iu)?.[1].replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim();
    const [, name, singer] = said?.match(/^["“']?(.+?)["”']?(?:\s+(?:by|[-–—|·])\s+(.+))?$/i) || [];
    if (name && /\p{L}/u.test(name) && !/original (audio|sound)/i.test(name)) song = { title: name, by: singer || '', film: '', hindi: HINDI.test(singer || '') };
  }
  const seenList = [kind === 'films' ? 'movies' : kind, 'movies'].find(id => listOf(id)); // where titles read from the reel belong
  const all = [by, user, caption, link].join('\n'), 
    // A film or Hindi song and no other clue is taken as a dance: many dance captions never mention dancing.
    // Words shown in the reel count when the caption gives no clue, and the account's own subject comes last.
    screen = [...new Set(cover.filter(c => c.conf >= 80).map(c => c.text))].join('\n'), filmi = song && (song.hindi || song.film) && !OTHER.test(caption) && listOf('dance') ? 'dance' : undefined,
    list = listId || suggest(all) || (seenTitles.length > 1 ? seenList : undefined) || suggest(screen, ['movies', 'shows', 'books', 'podcasts']) || filmi || (seenTitles.length ? seenList : undefined) || suggest(screen, ['food', 'dance', 'activities']) || ACCOUNTS.find(([id, re]) => re.test(user || by) && listOf(id))?.[0], l = listOf(list);
  const first = firstLine(caption);
  let title = first.length > 70 ? first.slice(0, 70).replace(/\s+\S*$/, '') + '…' : first;
  let area = '', detail = '', names = [];
  if (list === 'podcasts') title = caption.match(/\b(?:[Ll]isten(?:ing)? to|on|from) ((?:The )?\p{Lu}[\p{L}\p{N}'’&]*(?: (?:\p{Lu}[\p{L}\p{N}'’&]*|of|and|the|&|in|with|to))*) [Pp]odcast\b/u)?.[1] || title.replace(/\s*[([].*$/, '').replace(/\s+[-–—|]\s+(?:no |spoiler|episode|ep\b|review).*$/i, '').trim() || title; // "The Agent - No spoilers!"
  if (NAMED.includes(list) && caption) {
    names = titlesIn(caption, list);
    if (list === 'podcasts' && title && title.length < 45 && !/podcasts|episodes|\d/i.test(title)) names = []; // the name comes first, then a review
    if (names.length === 1 && !(list === 'songs' && song)) { title = names[0].title; detail = names[0].detail; }
  }
  if (list === seenList && seenTitles.length > names.length && names.length < 2) { // the caption lists no titles, but the reel shows them
    const [b] = seenTitles, several = /\b(?:\d+|two|three|four|five|six|seven|eight|nine|ten|these)\b[^\n]{0,30}\b(?:books|films|movies|shows|series)\b/i.test([caption, ...cover.map(c => c.text)].join('\n'));
    if (seenTitles.length > 1) { names = seenTitles; check = 'cover'; }
    else if (!names.length) {
      check = 'cover';
      if (several) detail = 'Includes ' + b.title;
      else { title = b.title; detail = b.detail; }
    }
  }
  if (song && (list === 'dance' || list === 'songs') && names.length < 2) {
    title = song.title;
    detail = song.film || song.by.split(',').slice(0, 2).join(',');
  }
  if (l?.areas && (caption || tagged)) {
    const place = placeIn(caption);
    area = place.many ? areaIn(first) : areaIn(place.spots) || areaIn(tagged) || areaIn(caption) || areaIn(user) || areaIn(by);
    if (place.many) names = place.all;
    // A restaurant's own post often leaves its name out, because the account is the name.
    const own = list === 'food' && /\b(we|we're|our|us|reservations?|now open)\b/i.test(caption) && !/food|eat|blog|vlog|explor|travel|bangalore|bengaluru|\bblr\b|guide|diar/i.test(by);
    const what = title;
    title = place.name || (!place.many && tagged && placeIn('📍' + tagged).name) || (own && !place.many && by) || (list === 'food' && !place.many && spoken(caption)) || '';
    const seen = cover.filter(c => c.conf >= 80), sign = !title && !place.many && signIn(cover);
    if (sign) { title = sign; check = 'cover'; }
    if (!area && !place.many && areaIn(seen.map(c => c.text).join('\n'))) { area = areaIn(seen.map(c => c.text).join('\n')); check = 'cover'; }
    if (!title && !place.many && list === 'food' && (caption || cover.length)) check ||= 'none';
    if (!title && !place.many && list === 'food' && check === 'cover') check = 'none';
    title ||= what;
    if (list === 'activities' && title !== what) detail = what;
  }
  const note = [by && 'By ' + by, song && `Song: ${song.title}${song.by ? ' · ' + song.by : ''}`, caption !== title && caption].filter(Boolean).join('\n').slice(0, 5000);
  return { link, list, title: title.slice(0, 300), detail, names: names.length > 1 ? names : [], check, note, area, types: l ? [...new Set([...(caption ? typesIn(l, all) : []), ...(song?.hindi && ['dance', 'songs'].includes(list) && l.types.includes('Bollywood') ? ['Bollywood'] : [])])] : [], failed };
}

/* The parts of the form that depend on which list is chosen. */
function extraHtml(l, i) {
  if (!l) return '';
  const known = [...new Set([...AREAS, ...state.items.map(x => x.area), i.area].filter(Boolean))].sort((a, b) => a.localeCompare(b));
  return `${l.types.length ? `<div><div class="label">Type (pick any that fit)</div><div class="chips" data-group="types" style="${paint(l)}">${l.types.map(t =>
    `<button type="button" class="chip" data-do="tick" data-value="${esc(t)}" aria-pressed="${!!i.types?.includes(t)}">${esc(t)}</button>`).join('')}</div></div>` : ''}
    ${l.areas ? `<div><label>Area<select name="area"><option value="">Not set</option>${known.map(a =>
      `<option ${a === i.area ? 'selected' : ''}>${esc(a)}</option>`).join('')}<option value="+">Another area…</option></select></label>
      <input name="newarea" maxlength="60" autocomplete="off" placeholder="Area name" aria-label="Area name" hidden style="margin-top:8px"></div>
    <div><label for="map">Google Maps location</label><div class="with-btn"><input id="map" name="map" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="Paste a Google Maps link" value="${esc(i.map || '')}">
      <button type="button" class="second" data-do="paste" data-id="map">Paste</button></div>
      <div class="chips"><button type="button" class="chip" data-do="findmap">${svg(UI.search)}Find on Google Maps</button><button type="button" class="chip" data-do="here">${svg(ICONS.pin)}I'm here now</button></div></div>` : ''}
    <label>${esc(l.detail)}<input name="detail" maxlength="300" autocomplete="off" value="${esc(i.detail || '')}"></label>`;
}
/* "…at Champaca Bookstore": a capitalised name after at, called or visit, when there is no 📍. */
function spoken(caption) {
  const n = caption.match(/\b(?:at|called|named|visit|visited|cafe name\s*:)\s+["“]?((?:The\s+)?\p{Lu}[\p{L}\p{N}'’&]*(?:[ ](?:\p{Lu}[\p{L}\p{N}'’&]*|of|and|&))*)/u)?.[1].replace(/\s+(?:of|and|&)$/, '') || '';
  return n.length > 2 && !/^(?:the|this|our|my|bangalore|bengaluru|blr|india|home|night|instagram)$/i.test(n) && !(areaIn(n) && n.length <= areaIn(n).length + 2) ? n : '';
}
const ticked = () => [...sheet.querySelectorAll('[data-group=types] [aria-pressed=true]')].map(b => b.dataset.value);
function formArea(f) {
  const a = f.elements.area;
  return a ? (a.value === '+' ? f.elements.newarea.value.trim() : a.value) : '';
}

let found = []; // separate titles the open form will save
function itemSheet(i, shared) {
  found = i.names || [];
  const isNew = !i.id;
  if (!state.lists.length) return listSheet();
  const l = listOf(i.list);
  openSheet(isNew ? (!shared ? 'Save something' : i.list && i.note ? 'Does this look right?' : 'Where should this go?') : 'Edit', `<form data-form="item" data-id="${i.id || ''}">
    <div><div class="label" id="lb">List</div><div class="chips" data-group="list" role="group" aria-labelledby="lb">${state.lists.map(x =>
      `<button type="button" class="chip" style="${paint(x)}" data-do="press" data-value="${x.id}" aria-pressed="${x.id === i.list}">${svg(ICONS[x.icon])}${esc(x.name)}</button>`).join('')}</div></div>
    ${i.names?.length ? `<div id="found"><div class="label">Found in this reel (tap to leave one out)</div><div class="chips" data-group="names" style="--c:var(--go);--ink:var(--go-ink)">${i.names.map((n, k) =>
      `<button type="button" class="chip" data-do="tick" data-value="${k}" aria-pressed="true">${esc([n.title, n.detail || n.area].filter(Boolean).join(' · '))}</button>`).join('')}</div>
      <button type="button" class="plain" data-do="asone">Save as one entry instead</button></div>` : ''}
    <label id="namebox" ${i.names?.length ? 'hidden' : ''}>Name<input name="title" maxlength="300" autocomplete="off" placeholder="${shared ? 'Optional, e.g. the step or place name' : 'What is it?'}" value="${esc(i.title || '')}"></label>
    <div><label for="link">Link</label><div class="with-btn"><input id="link" name="link" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="Paste an Instagram or web link" value="${esc(i.link || '')}">
      <button type="button" class="second" data-do="paste" data-id="link">Paste</button></div></div>
    <div class="stack" id="extra">${extraHtml(l, i)}</div>
    <label>Note<textarea name="note" maxlength="5000">${esc(i.note || '')}</textarea></label>
    <p class="error" role="alert"></p>
    <button class="primary">Save</button>
    ${isNew ? '' : `<button type="button" class="danger" data-do="delitem" data-id="${i.id}">Delete</button>`}</form>`);
}

function listSheet(l) {
  const ideas = l ? [] : [...START, ...IDEAS].filter(x => !listOf(x.id));
  openSheet(l ? 'Edit list' : 'New list', `<form data-form="list" data-id="${l ? l.id : ''}">
    ${ideas.length ? `<div><div class="label">Tap an idea to add it</div><div class="chips">${ideas.map(x =>
      `<button type="button" class="chip" data-do="idea" data-id="${x.id}">${svg(ICONS[x.icon])}${esc(x.name)}</button>`).join('')}</div></div>` : ''}
    <label>${l ? 'Name' : 'Or make your own'}<input name="name" maxlength="40" autocomplete="off" placeholder="List name" value="${esc(l ? l.name : '')}"></label>
    <label>Types, separated by commas<textarea name="types" maxlength="1200" placeholder="Optional, e.g. Short, Long">${esc(l ? l.types.join(', ') : '')}</textarea></label>
    <div><div class="label">Colour</div><div class="chips" data-group="color">${COLORS.map((c, n) =>
      `<button type="button" class="swatch" style="--c:${c[0]};--ink:${c[1]}" data-do="press" data-value="${n}" aria-label="Colour ${n + 1}" aria-pressed="${n === (l ? l.color : state.lists.length % COLORS.length)}">${svg(UI.check)}</button>`).join('')}</div></div>
    <div><div class="label">Picture</div><div class="chips" data-group="icon">${Object.keys(ICONS).map(k =>
      `<button type="button" class="pic" data-do="press" data-value="${k}" aria-label="${k}" aria-pressed="${k === (l ? l.icon : 'star')}">${svg(ICONS[k])}</button>`).join('')}</div></div>
    <p class="error" role="alert"></p>
    <button class="primary">${l ? 'Save' : 'Create list'}</button>
    ${l ? `<button type="button" class="danger" data-do="dellist" data-id="${l.id}">Delete list</button>` : ''}</form>`);
}

function pickSheet(listId, notId) {
  const all = openIn(listId).filter(i => !listId || matches(i, filters[listId] || {}));
  if (!all.length) return toast('Save a few things first, then I can pick one.');
  const pool = all.length > 1 ? all.filter(i => i.id !== notId) : all;
  const i = pool[Math.floor(Math.random() * pool.length)], l = listOf(i.list);
  openSheet('How about this?', `<div class="stack"><div class="picked" style="${paint(l)}">${esc(i.title)}<small>${esc([l.name, i.area, i.detail].filter(Boolean).join(' · '))}</small></div>
    ${l.areas ? `<a class="second" href="${esc(mapFor(i))}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>` : ''}
    ${embedOf(i.link) ? `<button class="second" data-do="watch" data-id="${i.id}">Watch the reel</button>` : i.link ? `<a class="second" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer">Open link</a>` : ''}
    ${all.length > 1 ? `<button class="primary" data-do="pick" data-id="${listId || ''}" data-not="${i.id}">Pick another</button>` : ''}</div>`);
}

/* What a tap on something opens. Editing is one step further in. */
function viewSheet(i) {
  const l = listOf(i.list), pic = pics.get(codeOf(i.link)), reel = embedOf(i.link);
  const tags = [l.name, l.areas && i.area, ...i.types.filter(t => l.types.includes(t))].filter(Boolean);
  openSheet(i.title, `<div class="stack view" style="${paint(l)}">
    ${pic ? `<button class="cover" data-do="watch" data-id="${i.id}" aria-label="Play the reel here"><img src="${pic}" alt="">${svg(UI.play)}</button>` : `<span class="plate">${art(l.icon)}</span>`}
    ${i.check ? `<div class="checkme"><span>${CHECKS[i.check]}</span>${i.check === 'cover' ? `<button data-do="looksright" data-id="${i.id}">It's right</button>` : ''}<button data-do="edit" data-id="${i.id}">Fix it</button></div>` : ''}
    ${i.detail ? `<p class="by">${esc(i.detail)}</p>` : ''}
    <div class="tags">${tags.map((t, k) => `<span class="${k ? '' : 'on'}">${esc(t)}</span>`).join('')}</div>
    ${reel ? `<a class="primary" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer">Watch on Instagram</a>` : i.link ? `<a class="primary" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer">Open link</a>` : ''}
    <div class="pair">${l.areas ? `<a class="second" href="${esc(mapFor(i))}" target="_blank" rel="noopener noreferrer">${svg(ICONS.pin)}Map</a>` : ''}
      <button class="second" data-do="viewdone" data-id="${i.id}">${i.done ? 'Move back' : svg(UI.check) + esc(l.done)}</button></div>
    ${i.note ? `<p class="note">${esc(i.note.replace(/\n[\s.•_-]*(?=\n|$)/g, ''))}</p>` : ''}
    <div class="pair"><button class="plain" data-do="moveto" data-id="${i.id}">Wrong list? Move it</button><button class="plain" data-do="edit" data-id="${i.id}">Edit</button></div>
    <div class="chips" id="moves" hidden>${state.lists.filter(x => x !== l && x.id !== 'unsorted').map(x => `<button class="chip" data-do="move" data-id="${i.id}" data-to="${x.id}">${svg(ICONS[x.icon])}${esc(x.name)}</button>`).join('')}</div></div>`);
}

function watchSheet(i) {
  openSheet(i.title, `<div class="stack"><iframe class="reel" src="${esc(embedOf(i.link))}" title="Instagram: ${esc(i.title)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>
    ${navigator.onLine ? '' : '<p class="error">You are offline. Reels need internet to play.</p>'}
    <a class="second" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer">Open in Instagram</a></div>`);
}
sheet.addEventListener('close', () => { if (!sheet.open) sheet.innerHTML = ''; }); // also stops a playing reel

function settingsSheet() {
  openSheet('Your data', `<div class="stack"><p class="soft">${localStorage.getItem(INBOX_KEY) ? `Your lists are on this phone, and a copy is saved in your private GitHub inbox whenever something changes. ${esc(backupSays())}` : 'Your lists are stored only on this phone. If you lose the phone, remove the app or clear its data, your lists go too. Turn on automatic saving below and a copy is kept for you.'}</p>
    <p class="soft">If a saved place has no area, its name is looked up on OpenStreetMap to find it. A book's title is looked up on Open Library to find what kind of book it is.</p>
    ${localStorage.getItem(INBOX_KEY) ? '<button class="primary" data-do="getbackup">Restore from automatic backup</button>' : ''}
    <button class="second" data-do="backup">Save a backup file</button>
    <button class="second" data-do="restore">Restore from a file</button>
    <h2>Automatic saving</h2>
    ${localStorage.getItem(INBOX_KEY) ? `<p class="soft">On. Reels you share with the Shortcut are collected from your private inbox when you open Wishbox.</p>
      <button class="second" data-do="checkinbox">Check inbox now</button><button class="danger" data-do="disconnect">Turn off</button>`
    : `<p class="soft">Share a reel with your Shortcut and it is sorted and saved the next time you open Wishbox.</p>
      <form data-form="key"><label>GitHub access key<input name="key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Starts with github_pat_"></label>
      <p class="error" role="alert"></p><button class="second">Turn on</button></form>
      <a class="plain" href="${NEW_KEY}" target="_blank" rel="noopener noreferrer">Make an access key</a>`}
    <p class="soft">Wishbox version 16</p>
    <input type="file" id="file" accept=".json,application/json" hidden></div>`);
  $('#file').onchange = e => e.target.files[0] && restore(e.target.files[0]);
}
async function backup() {
  const name = `wishbox-backup-${new Date().toLocaleDateString('en-CA')}.json`;
  const file = new File([JSON.stringify(state, null, 1)], name, { type: 'application/json' });
  if (navigator.maxTouchPoints && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function restore(file) {
  let d = null;
  try { d = clean(JSON.parse(await file.text())); } catch { /* handled below */ }
  sheet.close();
  if (!d) return toast('That file is not a Wishbox backup.');
  merge(d);
}
function merge(d) {
  // Merge: nothing already on the phone is removed, and the newer copy of an item wins.
  commit(() => {
    for (const l of d.lists) if (!listOf(l.id)) state.lists.push(l);
    for (const i of d.items) {
      const mine = itemOf(i.id);
      if (!mine) state.items.push(i);
      else if (i.updated > mine.updated) Object.assign(mine, i);
    }
  }, 'Backup restored');
}

/* Sort and save a shared reel without asking anything. Undo, or tapping the entry, fixes a wrong guess. */
function saveShared(text, listId, quiet) {
  const got = readShared(text, listId), f = filters[listId] || {}, id = got.list || 'unsorted';
  const map = isMap(got.link) && listOf(id)?.areas;
  const base = { list: id, link: map ? '' : got.link, map: map ? got.link : '', note: got.note, check: got.check || '', types: [...new Set([...(f.type ? [f.type] : []), ...got.types])] };
  const wanted = (got.names.length ? got.names : [got]).map(n => ({ ...base, title: n.title, detail: n.detail || '', area: n.area || got.area || f.area || '' }));
  const linkKey = l => embedOf(l) || l;
  const fresh = wanted.filter(w => !state.items.some(i => linkKey(i.link || i.map) === linkKey(got.link) && (!w.title || wanted.length === 1 || i.title === w.title)));
  if (!fresh.length && wanted.length === 1) { // shared again with better details: improve the entry if it was never edited
    const [w] = wanted, same = state.items.filter(i => linkKey(i.link || i.map) === linkKey(got.link)), [i] = same;
    const song = /^Song: /m, better = got.list && i.updated === i.created && w.title && (i.list !== got.list || (isAsk(i.title) && !isAsk(w.title)) || (w.check === 'cover' && i.check !== 'cover') || (song.test(w.note) && !song.test(i.note)) || (w.area && !i.area));
    if (same.length === 1 && better) {
      if (!commit(() => Object.assign(i, w, { area: w.area || i.area, typed: false }))) return '';
      const said = `${w.title.slice(0, 40)} updated`;
      if (!quiet) toast(said);
      return said;
    }
  }
  // The plain page gave one entry, and the fuller details name several: swap it, unless it was edited.
  const single = wanted.length > 1 ? state.items.filter(i => linkKey(i.link || i.map) === linkKey(got.link)) : [], swap = single.length === 1 && single[0].updated === single[0].created && !single[0].done && !wanted.some(w => w.title === single[0].title) ? single[0].id : '';
  if (!fresh.length) { if (!quiet) toast('You already saved this one.'); return 'dup'; }
  const ok = commit(() => {
    if (!listOf(id)) state.lists.push(T('unsorted', 'Unsorted', 'star', 7, 'something', 'Detail', 'to sort', 'Done'));
    if (swap) state.items = state.items.filter(i => i.id !== swap);
    fresh.forEach(w => state.items.push(newItem({ ...w, title: w.title || (map ? 'Place from Google Maps' : autoName(got.link, id, w.types)) })));
  }, quiet ? '' : 'Saved');
  if (!ok) return '';
  const said = `${fresh.length > 1 ? fresh.length + ' saved' : state.items.at(-1).title.slice(0, 40) + ' saved'} to ${listOf(id).name}`;
  if (!quiet) $('span', toastEl).textContent = said;
  return said;
}

/* ---------- Finding the type of a book, movie or show ---------- */
/* Movies and shows: a list that comes with the app, made from Wikidata (public domain). Books: Open Library's free search, which is sent only the title. */
const FILM_LETTERS = { F: 'Feel-good', C: 'Comedy', R: 'Romance', A: 'Action', T: 'Thriller and mystery', D: 'Drama', S: 'Sci-fi and fantasy', H: 'Horror', N: 'Animation', B: 'True stories and documentaries' };
const BOOK_SUBJECTS = [ // the first matches win, and three types are plenty
  ['Psychology', /psycholog|cognit|\bhabit|emotions?\b|psychiatr|behaviou?r|mental health|decision making|body language/i], ['Self-help', /self.?help|self.?actualization|self.?improvement|personal growth|conduct of life|motivational|time management|\bsuccess\b/i],
  ['Relationships', /interpersonal|man-woman|marriage|\bdating\b|family & relationships|couples/i], ['Money and business', /finance|investment|\bmoney\b|business|entrepreneur|economics|management|\brich people/i],
  ['Biographies and memoirs', /biograph|memoir|diaries/i], ['History', /^(?:world |ancient |modern )?history$|^civilization$|world war|\bhistory \/ (?!modern)/i], ['Spirituality', /spiritual|meditation|mindfulness|buddhis|hindu|yoga|\bzen\b/i],
];
const NOVEL_SUBJECTS = [['Romance', /romance|love stories/i], ['Mystery and thriller', /thriller|suspense|mystery|detective|\bmurder|crime fiction/i], ['Fantasy and sci-fi', /fantasy|science fiction|\bmagic\b|dystopia/i]];
const sameTitle = t => t.normalize('NFKD').toLowerCase().replace(/&/g, 'and').replace(/['’\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/^the /, '');
const screenLists = {};
async function screenTypes(title, year, kind) {
  screenLists[kind] ||= fetch(`data/${kind}.txt`).then(r => { if (!r.ok) throw new Error('list'); return r.text(); }).then(text => {
    const known = new Map();
    for (const row of text.split('\n')) { const [name, when, letters] = row.split('|'), k = sameTitle(name), film = [when, letters, /^the /i.test(name)]; if (known.has(k)) known.get(k).push(film); else known.set(k, [film]); }
    return known;
  });
  screenLists[kind].catch(() => { delete screenLists[kind]; });
  const all = (await screenLists[kind]).get(sameTitle(title)) || [], [, letters = ''] = all.find(([when]) => when === year) || (year ? [] : all.find(f => f[2] === /^the /i.test(title)) || all[0]) || []; // the best known comes first
  const types = [...'NHSBTAFCRD'].filter(c => letters.includes(c)).map(c => FILM_LETTERS[c]); // the most telling first
  return types.length > 2 ? types.filter(t => t !== 'Drama').slice(0, 3) : types;
}
async function bookTypes(title, author) {
  const search = async q => {
    const res = await fetch('https://openlibrary.org/search.json?limit=5&fields=title,author_name,subject&' + q, { signal: AbortSignal.timeout(WAIT) });
    if (!res.ok) throw new Error('lookup');
    return (await res.json()).docs;
  };
  const want = sameTitle(title), by = sameTitle(author).split(' ').pop();
  const books = (await search('title=' + encodeURIComponent(title.slice(0, 100)))).filter(d => d.subject?.length && (sameTitle(d.title) === want || sameTitle(d.title.split(/[:(]/)[0]) === want));
  const book = books.find(d => by && sameTitle((d.author_name || []).join(' ')).includes(by)) || books[0];
  if (!book && by) return bookSubjects((await search('q=' + encodeURIComponent(`${title.slice(0, 100)} ${author.slice(0, 60)}`))).slice(0, 1).find(d => d.subject?.length && sameTitle((d.author_name || []).join(' ')).includes(by))); // listed under a title in another language
  return bookSubjects(book);
}
function bookSubjects(book) {
  if (!book) return [];
  const has = re => book.subject.filter(s => re.test(s)).length;
  const novel = has(/fiction|novel|fantasy|love stories/i) - has(/non.?fiction|history and criticism/i) * 2 > 0;
  return novel ? ['Fiction', ...NOVEL_SUBJECTS.filter(([, re]) => has(re)).map(([t]) => t)].slice(0, 3) : [...BOOK_SUBJECTS.filter(([, re]) => has(re)).map(([t]) => t).slice(0, 2), 'Non-fiction'];
}
let sorting = false;
async function fillTypes() {
  const busy = () => document.hidden || sheet.open || document.activeElement?.matches?.('input');
  if (sorting || !navigator.onLine || busy()) return;
  sorting = true;
  const found = [];
  try {
    // Anything the owner gave a type is left alone.
    for (const { id } of state.items.filter(i => !i.typed && ['books', 'movies', 'shows'].includes(i.list) && (!i.types.length || i.updated === i.created)).slice(0, 30)) {
      const i = itemOf(id), list = i.list, title = i.title, types = list === 'books' ? await bookTypes(title, i.detail) : await screenTypes(title, i.detail.match(/^(?:19|20)\d\d$/)?.[0] || '', list === 'movies' ? 'films' : 'shows');
      if (list === 'books') await new Promise(r => setTimeout(r, 1000)); // be gentle with a free service
      if (busy()) break;
      found.push({ id, list, title, types });
    }
  } catch { /* offline or busy: tried again next time */ }
  if (found.length) commit(() => {
    for (const f of found) {
      const now = itemOf(f.id), l = now && listOf(now.list);
      if (!now || now.list !== f.list || now.title !== f.title) continue;
      const alone = state.items.filter(i => i.link && i.link === now.link).length < 2, types = f.types.filter(t => l.types.includes(t));
      now.typed = true;
      if (types.length) now.types = [...new Set([...(alone ? now.types : []), ...types])]; // words about a whole list say little about each title in it
    }
  });
  sorting = false;
}

/* ---------- Finding the area of a saved place ---------- */
/* When neither the reel nor its caption says which part of Bangalore a place is in, look its name up on
   OpenStreetMap (Photon: free, no account). Only the place's name is sent. A name with branches in several areas is left alone. */
const placeWords = t => new Set((t.normalize('NFKD').toLowerCase().replace(/['’\u0300-\u036f]/g, '').match(/[\p{L}\p{N}]+/gu) || []).filter(w => !/^(the|and|cafe|restaurant|bangalore|bengaluru)$/.test(w)));
async function lookUpArea(name, food) {
  const mine = placeWords(name);
  if (!mine.size || mine.size > 8) return '';
  const res = await fetch('https://photon.komoot.io/api/?limit=8&lat=12.97&lon=77.59&bbox=77.3,12.7,77.9,13.3&q=' + encodeURIComponent(name.slice(0, 80)), { signal: AbortSignal.timeout(WAIT) });
  if (!res.ok) throw new Error('lookup');
  const spots = (await res.json()).features.map(f => f.properties).filter(p => p.name && !/^(highway|place|boundary|landuse|railway)$/.test(p.osm_key) &&
    (!food || /cafe|restaurant|pub|bar|food|bakery|books|ice_cream|biergarten|confectionery|pastry|coffee|tea|club|deli|hotel|brewery/.test(p.osm_value)))
    .map(p => ({ words: placeWords(p.name), area: areaIn([p.district, p.locality, p.street].filter(Boolean).join('\n')) || (p.district || '').slice(0, 40) }))
    .filter(p => p.area && [...mine].every(w => p.words.has(w)));
  const exact = spots.filter(p => p.words.size === mine.size), areas = new Set((exact.length ? exact : spots).map(p => p.area));
  return areas.size === 1 ? [...areas][0] : '';
}
let looking = false;
async function fillAreas() {
  const busy = () => document.hidden || sheet.open || document.activeElement?.matches?.('input');
  if (looking || !navigator.onLine || busy()) return;
  looking = true;
  try {
    for (const { id } of state.items.filter(i => !i.area && !i.looked && !i.map && ['food', 'activities'].includes(i.list)).slice(0, 10)) {
      const i = itemOf(id), said = placeIn(i.note);
      let area = '';
      for (const name of new Set([said.many ? '' : said.spots.split('\n')[0], i.title])) {
        if (!name || area) continue;
        area = await lookUpArea(name, i.list === 'food');
        await new Promise(r => setTimeout(r, 1200)); // be gentle with a free service
      }
      const now = itemOf(id);
      if (!now || now.area) continue;
      if (busy()) break;
      if (commit(() => { now.looked = true; now.area = area; }) && area) toast(`${now.title.slice(0, 40)} is in ${area}`);
    }
  } catch { /* offline or busy: tried again next time */ } finally { looking = false; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { fillAreas(); fillTypes(); } });

/* ---------- Private inbox (optional) ---------- */
/* The iPhone Shortcut puts each shared reel's public page in this private repository. Wishbox collects it,
   saves it here, then removes it. The access key stays on this phone and is left out of backups. */
const WAIT = 45000; // a phone can pause the app in the middle of a request, which then never ends: give up, so the next check can run
const INBOX = 'https://api.github.com/repos/preetimenghwani99/wishbox-inbox', INBOX_KEY = 'wishbox.inboxkey';
const NEW_KEY = 'https://github.com/settings/personal-access-tokens/new?name=Wishbox&description=Lets+Wishbox+collect+shared+reels&expires_in=365&contents=write';
async function inbox(path, options = {}, type = 'json') {
  const res = await fetch(INBOX + path, { cache: 'no-store', signal: AbortSignal.timeout(WAIT), ...options, headers: {
    Authorization: 'Bearer ' + localStorage.getItem(INBOX_KEY), Accept: `application/vnd.github.${type === 'json' ? '' : 'raw+'}json` } });
  if (!res.ok) throw Object.assign(new Error('inbox'), { status: res.status });
  return res[type]();
}
let collecting = false, waiting = false;
async function collect(tell) {
  if (tell && !navigator.onLine) toast('You are offline. Connect to the internet and try again.');
  else if (tell && collecting) toast('Already checking. New things will appear in a moment.');
  if (collecting || !localStorage.getItem(INBOX_KEY) || !navigator.onLine) return;
  collecting = true;
  const saved = [];
  try {
    const files = (await inbox('/contents/')).filter(f => f.type === 'file' && /\.(txt|reel|read)$/i.test(f.name)); // .read holds words read from the reel; versions before 14 leave it waiting
    for (const f of files) {
      let page;
      try { page = await inbox('/contents/' + encodeURIComponent(f.name), {}, 'text'); } catch (e) { if (e.status === 404) continue; throw e; } // the helper just replaced it
      const sent = await inbox(`/commits?per_page=1&path=${encodeURIComponent(f.name)}`);
      const link = splitLink(sent[0]?.commit.message || '').link || openShared(page).link;
      if (link) {
        const said = saveShared(link + '\n' + page, '', true);
        if (!said) break; // could not be saved here, so leave it in the inbox
        if (said !== 'dup') saved.push(said);
      }
      await inbox('/contents/' + encodeURIComponent(f.name), { method: 'DELETE', body: JSON.stringify({ message: 'Collected', sha: f.sha }) }).catch(e => { if (![404, 409].includes(e.status)) throw e; });
    }
    if (tell && !saved.length) toast('Connected. Nothing new in your inbox.');
  } catch (e) {
    if (e.status === 401) toast('Your access key has stopped working. Open "..." to add a new one.');
    else if (e.status === 403 || e.status === 404) toast('That key cannot open your inbox. Check it was made for wishbox-inbox.');
    else if (tell) toast('Could not reach your inbox. Try again in a moment.');
  } finally { collecting = false; }
  if (saved.length && !tell) lookAgain(); // the inbox helper sends the song, tagged place and picture a little later
  if (saved.length) toast(saved.length === 1 ? saved[0] : `${saved.length} shared reels sorted and saved`);
}
function lookAgain() {
  if (waiting) return;
  waiting = true;
  for (const s of [25, 50, 90, 150, 220]) setTimeout(() => { if (s === 220) waiting = false; if (!document.hidden) collect().then(fetchPics); }, s * 1000);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) collect().then(fetchPics).then(saveBackup); });

/* ---------- Cover pictures ---------- */
/* The inbox helper saves each reel's cover as pics/<reel code>.jpg. Copies are kept on this phone so they show offline. */
const picStore = (mode, use) => new Promise((ok, no) => {
  const open = indexedDB.open('wishbox', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('pics');
  open.onerror = () => no(open.error);
  open.onsuccess = () => {
    const tx = open.result.transaction('pics', mode), req = use(tx.objectStore('pics'));
    tx.oncomplete = () => { ok(req.result); open.result.close(); };
    tx.onerror = tx.onabort = () => { no(tx.error); open.result.close(); };
  };
});
const showPic = (code, data) => pics.set(code, URL.createObjectURL(new Blob([data], { type: 'image/jpeg' })));
const redraw = () => { if (!sheet.open && route() !== 'search') render(); };
async function loadPics() {
  try {
    const [codes, data] = [await picStore('readonly', s => s.getAllKeys()), await picStore('readonly', s => s.getAll())];
    codes.forEach((c, n) => showPic(c, data[n]));
    if (codes.length) redraw();
  } catch { /* pictures are only decoration */ }
}
/* Ask the helper about a reel that did not come through the Shortcut. "Picture" means only the cover is wanted. */
const ask = (link, only) => inbox(`/contents/${codeOf(link)}.link`, { method: 'PUT', body: JSON.stringify({ message: (only ? 'Picture ' : '') + embedOf(link).replace(/embed\/$/, ''), content: btoa('Wishbox') }) });
let fetching = false;
async function fetchPics() {
  const wanted = new Map(state.items.filter(i => codeOf(i.link) && !pics.has(codeOf(i.link))).map(i => [codeOf(i.link), i]));
  if (fetching || !wanted.size || !navigator.onLine || !localStorage.getItem(INBOX_KEY)) return;
  fetching = true;
  try {
    const there = new Set((await inbox('/contents/pics').catch(e => { if (e.status === 404) return []; throw e; })).map(f => f.name));
    let got = 0, asked = {};
    try { asked = JSON.parse(localStorage.getItem('wishbox.asked')) || {}; } catch { /* start again */ }
    for (const code of wanted.keys()) if (there.has(code + '.jpg')) {
      const data = await (await inbox(`/contents/pics/${code}.jpg`, {}, 'blob')).arrayBuffer();
      showPic(code, data);
      got++;
      await picStore('readwrite', s => s.put(data, code)).catch(() => {});
    }
    if (got) redraw();
    const missing = [...wanted].filter(([c, i]) => !there.has(c + '.jpg') && !asked[c] && i.created < Date.now() - 3e5).slice(0, 5);
    for (const [c, i] of missing) {
      await ask(i.link, true).catch(e => { if (![409, 422].includes(e.status)) throw e; });
      asked[c] = Date.now();
      localStorage.setItem('wishbox.asked', JSON.stringify(asked));
    }
    if (missing.length) lookAgain();
  } catch { /* tried again next time */ } finally { fetching = false; }
}

/* ---------- Automatic backup ---------- */
/* A copy of the lists goes to backup/wishbox.json in the private inbox a few seconds after any change. GitHub keeps the earlier copies.
   A phone that has never seen the backup reads it first, so a new, empty phone can never overwrite it. */
const BACKUP = 'wishbox.backup', DIRTY = 'wishbox.dirty';
let backing = false, backupTimer, held0 = '';
const known = sha => localStorage.setItem(BACKUP, JSON.stringify({ sha, at: Date.now() }));
const lastBackup = () => { try { return JSON.parse(localStorage.getItem(BACKUP)); } catch { return null; } };
const backupSays = () => { const b = lastBackup(); return !b ? 'The first copy has not been saved yet.' : localStorage.getItem(DIRTY) ? 'The latest change is still waiting to be copied.' : `Last saved ${new Date(b.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}.`; };
function queueBackup(wait = 3000) {
  localStorage.setItem(DIRTY, '1');
  clearTimeout(backupTimer);
  backupTimer = setTimeout(saveBackup, wait);
}
async function readBackup() {
  const file = (await inbox('/contents/backup').catch(e => { if (e.status === 404) return []; throw e; })).find(f => f.name === 'wishbox.json');
  return file ? { sha: file.sha, d: clean(JSON.parse(await inbox('/contents/backup/wishbox.json', {}, 'text'))) } : null;
}
async function saveBackup() {
  if (backing || held || !localStorage.getItem(INBOX_KEY) || !navigator.onLine) return;
  let sha = lastBackup()?.sha;
  if (sha && !localStorage.getItem(DIRTY)) return;
  backing = true;
  try {
    if (!sha) {
      const old = await readBackup(), missing = old?.d?.items.filter(i => !itemOf(i.id)).length;
      if (missing) { held = { d: old.d, missing }; held0 = old.sha; redraw(); return; }
      if (!old && !state.items.length) return;
      sha = old?.sha;
    }
    const text = JSON.stringify(state), bytes = new TextEncoder().encode(text);
    let raw = '';
    for (let n = 0; n < bytes.length; n += 8192) raw += String.fromCharCode(...bytes.subarray(n, n + 8192));
    const res = await inbox('/contents/backup/wishbox.json', { method: 'PUT', body: JSON.stringify({ message: 'Backup [skip ci]', content: btoa(raw), sha }) });
    known(res.content.sha);
    if (JSON.stringify(state) === text) localStorage.removeItem(DIRTY); else queueBackup();
  } catch (e) {
    if (e.status === 409 || e.status === 422) { localStorage.removeItem(BACKUP); queueBackup(8000); } // the copy there is not the one we knew: look at it first
  } finally { backing = false; }
}
window.addEventListener('online', () => collect().then(fetchPics).then(saveBackup));

/* ---------- Actions ---------- */
let cameFromHome = false;
const actions = {
  go: id => { cameFromHome = true; location.hash = id; },
  back: () => { if (cameFromHome) { cameFromHome = false; history.back(); } else location.hash = ''; },
  close: () => sheet.close(),
  add: () => itemSheet({}),
  // iPhone route for Instagram: copy the link there, then one tap here.
  pastenew: async id => {
    let text = '';
    try { text = await navigator.clipboard.readText(); } catch { /* the form still opens */ }
    if (!openShared(text).link) {
      itemSheet({ list: id });
      return err('No link was pasted. Copy one first, or press and hold in the Link box and choose Paste.');
    }
    if (saveShared(text, id) === 'dup' || !localStorage.getItem(INBOX_KEY) || !codeOf(openShared(text).link)) return;
    ask(openShared(text).link, !!id).then(lookAgain, () => {}); // the helper adds the song, place and picture
  },
  type: (id, btn) => { filters[id].type = btn.dataset.value; render(); },
  asone: () => { found = []; $('#found').remove(); $('#namebox').hidden = false; },
  tick: (_, btn) => btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') !== 'true'),
  findmap: () => {
    const f = $('form', sheet), name = f.elements.title.value.trim();
    if (!name) return err('Type the name first, then I can look it up.');
    window.open(mapSearch([name, formArea(f), CITY].filter(Boolean).join(', ')), '_blank', 'noopener');
  },
  here: () => {
    if (!navigator.geolocation) return err('This phone does not share its location with the app.');
    err('Finding where you are…');
    navigator.geolocation.getCurrentPosition(p => {
      const box = $('[name=map]', sheet);
      if (!box) return;
      box.value = mapSearch(`${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`);
      err('');
    }, () => $('.error', sheet) && err('Could not get your location. Allow location for this app, or paste a Google Maps link.'), { enableHighAccuracy: true, timeout: 15000 });
  },
  edit: id => itemSheet(itemOf(id)),
  watch: id => watchSheet(itemOf(id)),
  view: id => viewSheet(itemOf(id)),
  looksright: id => { commit(() => { itemOf(id).check = ''; itemOf(id).updated = Date.now(); }); viewSheet(itemOf(id)); },
  viewdone: id => { sheet.close(); actions.toggle(id); },
  moveto: (_, btn) => { const m = $('#moves'); m.hidden = !m.hidden; if (!m.hidden) m.scrollIntoView({ block: 'nearest' }); btn.setAttribute('aria-expanded', !m.hidden); },
  move: (id, btn) => {
    const i = itemOf(id), l = listOf(btn.dataset.to), text = [i.title, i.note].join('\n');
    sheet.close();
    commit(() => { i.list = l.id; i.types = typesIn(l, text); if (l.areas) i.area ||= areaIn(text); i.updated = Date.now(); }, `Moved to ${l.name}`);
  },
  putback: () => { const d = held.d; held = null; merge(d); known(held0); fetchPics(); },
  skipback: () => { held = null; known(held0); render(); queueBackup(); },
  getbackup: async () => {
    sheet.close();
    try { const d = await readBackup(); if (d) merge(d.d); else toast('There is no backup in your inbox yet.'); }
    catch { toast('Could not reach your backup. Try again in a moment.'); }
  },
  newlist: () => listSheet(),
  editlist: id => listSheet(listOf(id)),
  settings: settingsSheet,
  checkinbox: () => { sheet.close(); collect(true); },
  disconnect: () => { localStorage.removeItem(INBOX_KEY); sheet.close(); toast('Automatic saving is off.'); },
  backup, restore: () => $('#file').click(),
  pick: (id, btn) => pickSheet(id, btn.dataset.not),
  press: (_, btn) => {
    press(btn);
    if (btn.parentElement.dataset.group === 'list') {
      const f = $('form', sheet), old = f.elements;
      $('#extra').innerHTML = extraHtml(listOf(btn.dataset.value), { types: ticked().length ? ticked() : typesIn(listOf(btn.dataset.value), old.note.value), area: formArea(f) || areaIn(old.note.value), map: old.map?.value, detail: old.detail?.value });
    }
    err('');
  },
  paste: async box => {
    try {
      const got = splitLink(await navigator.clipboard.readText());
      if (!got.link) return err('There is no link copied yet. Copy one, then tap Paste.');
      $(`[name=${box}]`, sheet).value = got.link;
      err('');
    } catch { err('Press and hold in the box, then choose Paste.'); }
  },
  toggle: id => {
    const i = itemOf(id), l = listOf(i.list);
    commit(() => { i.done = !i.done; i.updated = Date.now(); }, i.done ? 'Moved back' : `${l.done}: ${i.title.slice(0, 40)}`);
  },
  delitem: id => { sheet.close(); commit(() => { state.items = state.items.filter(i => i.id !== id); }, 'Deleted'); },
  idea: id => { sheet.close(); commit(() => state.lists.push({ ...[...START, ...IDEAS].find(x => x.id === id) }), 'List added'); },
  dellist: id => {
    const l = listOf(id), n = state.items.filter(i => i.list === id).length;
    if (n && !confirm(`Delete "${l.name}" and the ${n} saved in it?`)) return;
    sheet.close();
    if (commit(() => {
      state.lists = state.lists.filter(x => x.id !== id);
      state.items = state.items.filter(i => i.list !== id);
    }, `${l.name} deleted`)) actions.back();
  },
};
document.addEventListener('click', e => {
  if (e.target === sheet) return sheet.close();
  const b = e.target.closest('[data-do]');
  if (b) actions[b.dataset.do](b.dataset.id, b);
});

document.addEventListener('change', e => {
  if (e.target.dataset.area) { filters[e.target.dataset.area].area = e.target.value; render(); }
  if (e.target.name === 'area') {
    const box = e.target.form.elements.newarea;
    box.hidden = e.target.value !== '+';
    if (!box.hidden) box.focus();
  }
});
document.addEventListener('touchstart', () => {}, { passive: true }); // lets iPhone show button presses

const newItem = f => ({ id: uid(), types: [], area: '', map: '', detail: '', note: '', link: '', done: false, created: Date.now(), updated: Date.now(), ...f });
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, id = f.dataset.id, val = n => f.elements[n].value.trim();
  if (f.dataset.form === 'key') {
    if (!/^github_pat_\w{20,}$/.test(val('key'))) return err('That does not look like a GitHub access key. It starts with github_pat_');
    localStorage.setItem(INBOX_KEY, val('key'));
    sheet.close();
    collect(true).then(fetchPics).then(saveBackup);
  } else if (f.dataset.form === 'quick') {
    const { title, link } = splitLink(val('title'));
    if (!title && !link) return;
    const typed = f.elements.title.value, now = filters[id], l = listOf(id), map = l.areas && isMap(link);
    const data = { list: id, title: title.slice(0, 300), link: map ? '' : link, map: map ? link : '', types: now.type ? [now.type] : [], area: now.area };
    // With no type chosen yet, open the form so it can be sorted. Otherwise add it straight away.
    if (l.types.length && !now.type) return itemSheet(data);
    f.elements.title.value = '';
    if (!commit(() => state.items.push(newItem({ ...data, title: data.title || autoName(link, id, data.types) })))) $('.quick input').value = typed;
    $('.quick input').focus();
  } else if (f.dataset.form === 'item') {
    const readLink = s => s && (splitLink(s).link || (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s) ? safeLink('https://' + s) : null));
    const link = readLink(val('link')), map = f.elements.map ? readLink(val('map')) : '';
    if (link === null || map === null) return err('That link does not look right. Check it or clear it.');
    const list = chosen('list');
    const picks = found.filter((_, k) => $(`[data-group=names] [data-value="${k}"]`, sheet)?.getAttribute('aria-pressed') === 'true');
    if (found.length && !picks.length) return err('Tap at least one name, or save it as one entry.');
    if (!val('title') && map && !link) return err('Add the name of the place.');
    if (!val('title') && !link) return err('Add a name or a link.');
    if (!list) return err('Choose a list.');
    const title = val('title') || autoName(link, list, ticked());
    const data = { list, title, link, map, types: ticked(), area: formArea(f), detail: val('detail'), note: val('note') };
    const quick = $('.quick input', app);
    if (quick && !id) quick.value = '';
    const several = picks.map(n => newItem({ ...data, title: n.title, detail: n.detail || data.detail, area: n.area || data.area }));
    const ok = commit(() => several.length ? state.items.push(...several) : id ? Object.assign(itemOf(id), data, { updated: Date.now(), check: '', looked: itemOf(id).looked && itemOf(id).title === data.title }) : state.items.push(newItem(data)), id ? 'Saved' : `${several.length ? several.length + ' saved' : 'Saved'} to ${listOf(list).name}`);
    if (ok) sheet.close(); else err('Could not save. Your phone storage may be full.');
  } else if (f.dataset.form === 'list') {
    const name = val('name');
    if (!name) return err('Give your list a name.');
    const types = [...new Set(val('types').split(/[,\n]/).map(t => t.trim().slice(0, 40)).filter(Boolean))].slice(0, 40);
    const look = { name, types, color: Number(chosen('color')), icon: chosen('icon') };
    if (commit(() => id ? Object.assign(listOf(id), look) : state.lists.push({ ...T(uid(), '', '', 0, 'something', 'Detail', 'saved', 'Done'), ...look }), id ? 'Saved' : 'List added')) sheet.close();
    else err('Could not save. Your phone storage may be full.');
  }
});

window.addEventListener('hashchange', () => { if (sheet.open) sheet.close(); app.innerHTML = ''; render(); scrollTo(0, 0); });
window.addEventListener('storage', e => { if (e.key === KEY) { state = load(); render(); } });

/* ---------- Start ---------- */
const shared = new URLSearchParams(location.search);
const words = ['title', 'text', 'url'].map(k => shared.get(k)).filter(Boolean).join(' ');
if (location.search) history.replaceState(null, '', location.pathname);
render();
if (words) {
  // Arrived from another app's Share menu (for example Instagram).
  if (openShared(words).link) saveShared(words); else itemSheet(readShared(words), true);
}
/* As Wishbox learns more words, look again at anything it could not sort before. */
function resort() {
  const asks = state.items.filter(i => isAsk(i.title) && i.updated === i.created && i.note.includes(i.title)).map(i => [i, firstLine(i.note.replace(/^(?:By|Song:) .*\n?/gm, '')).slice(0, 70) || (i.link && autoName(i.link, i.list, i.types))]).filter(([, name]) => name);
  if (asks.length) commit(() => asks.forEach(([i, name]) => { i.title = name; }));
  const moves = state.items.filter(i => i.list === 'unsorted' && i.note).map(i => [i, suggest([i.title, i.note].join('\n'))]).filter(([, to]) => to);
  if (!moves.length) return;
  commit(() => {
    for (const [i, to] of moves) { i.list = to; i.types = typesIn(listOf(to), [i.title, i.note].join('\n')); if (listOf(to).areas) i.area ||= areaIn(i.note); }
  }, moves.length === 1 ? `Moved to ${listOf(moves[0][1]).name}` : `${moves.length} moved out of Unsorted`);
}
/* Once: a reel that was saved as one entry although it names several books, movies or songs becomes separate entries. */
function splitOld() {
  if (localStorage.getItem('wishbox.split')) return;
  const made = [], gone = new Set();
  for (const i of state.items) {
    if (!NAMED.includes(i.list) || i.done || i.updated !== i.created || !i.link || !i.note || state.items.filter(x => x.link === i.link).length > 1) continue;
    const names = titlesIn(i.note.replace(/^By .*\n?/, ''));
    if (names.length < 2) continue;
    gone.add(i.id);
    made.push(...names.map(n => ({ ...i, id: uid(), title: n.title, detail: n.detail })));
  }
  if (made.length && !commit(() => { state.items = [...state.items.filter(i => !gone.has(i.id)), ...made]; }, `${made.length} titles saved separately`)) return;
  localStorage.setItem('wishbox.split', '1');
}
resort();
splitOld();
loadPics();
collect().then(fetchPics).then(saveBackup).then(() => { fillAreas(); fillTypes(); });
navigator.storage?.persist?.(); // ask the phone not to clear this data
/* Pick up a new version by itself, but never while something is being typed or collected. */
let stale = false;
const refresh = () => { if (stale && !collecting && !backing && !fetching && !sheet.open && !$('.quick input', app)?.value) location.reload(); };
if ('serviceWorker' in navigator) {
  let had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { stale ||= had; had = true; refresh(); });
  navigator.serviceWorker.register('sw.js').then(reg => document.addEventListener('visibilitychange', () => {
    refresh();
    if (!document.hidden) reg.update().catch(() => {});
  })).catch(() => {});
}
