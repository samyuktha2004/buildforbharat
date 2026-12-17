// Keyless recipe understanding: a word list, not a model. Browser speech returns
// native script (Tamil, Devanagari), so every entry carries script and romanised forms.

export type Lang = 'ta' | 'hi'

type Entry = { key: string; en: string; ta: string; hi: string; aliases: string[] }

export const INGREDIENTS: Entry[] = [
  { key: 'mango', en: 'raw mango', ta: 'மாங்காய்', hi: 'कच्चा आम', aliases: ['mango', 'mangoes', 'manga', 'mangai', 'மாங்காய்', 'மாங்கா', 'aam', 'आम'] },
  { key: 'jaggery', en: 'jaggery', ta: 'வெல்லம்', hi: 'गुड़', aliases: ['jaggery', 'vellam', 'வெல்லம்', 'வெல்ல', 'gud', 'gur', 'गुड़'] },
  { key: 'mustard', en: 'mustard seeds', ta: 'கடுகு', hi: 'राई', aliases: ['mustard', 'kadugu', 'கடுகு', 'rai', 'राई', 'sarson', 'सरसों'] },
  { key: 'cumin', en: 'cumin', ta: 'சீரகம்', hi: 'जीरा', aliases: ['cumin', 'jeera', 'jeeragam', 'seeragam', 'சீரகம்', 'சீரக', 'जीरा'] },
  { key: 'sweetpotato', en: 'sweet potato', ta: 'சர்க்கரைவள்ளிக்கிழங்கு', hi: 'शकरकंद', aliases: ['sweet potato', 'sakkaravalli kizhangu', 'sakkaravalli', 'சர்க்கரைவள்ளிக்கிழங்கு', 'சர்க்கரைவள்ளி', 'shakarkandi', 'शकरकंद', 'शकरकंदी'] },
  { key: 'potato', en: 'potato', ta: 'உருளைக்கிழங்கு', hi: 'आलू', aliases: ['potato', 'potatoes', 'aloo', 'आलू', 'urulai', 'உருளைக்கிழங்கு', 'உருளை'] },
  { key: 'cauliflower', en: 'cauliflower', ta: 'காலிஃபிளவர்', hi: 'गोभी', aliases: ['cauliflower', 'gobhi', 'गोभी', 'காலிஃபிளவர்'] },
  // Found missing or split in two by checking Kaggle indian-food-101's ingredient names (facts only) against the parser.
  { key: 'bakingsoda', en: 'baking soda', ta: 'சோடா உப்பு', hi: 'मीठा सोडा', aliases: ['baking soda', 'soda uppu', 'சோடா உப்பு', 'meetha soda', 'मीठा सोडा', 'soda', 'சோடா', 'सोडा'] },
  // Two-word names, so "kala namak" is not plain salt. Tamil "kal uppu" is everyday crystal salt and stays salt.
  { key: 'blacksalt', en: 'black salt', ta: 'கருப்பு உப்பு', hi: 'काला नमक', aliases: ['black salt', 'kala namak', 'kaala namak', 'काला नमक', 'कला नमक', 'karuppu uppu', 'கருப்பு உப்பு'] },
  { key: 'rocksalt', en: 'rock salt', ta: 'இந்துப்பு', hi: 'सेंधा नमक', aliases: ['rock salt', 'sendha namak', 'sendha', 'सेंधा नमक', 'सेंधा', 'induppu', 'இந்துப்பு'] },
  { key: 'salt', en: 'salt', ta: 'உப்பு', hi: 'नमक', aliases: ['salt', 'uppu', 'உப்பு', 'namak', 'नमक'] },
  // Before chilli, so "milagai thool" is the powder. Not "lal mirch": "do sookhi lal mirch" is 2 whole chillies.
  { key: 'chillipowder', en: 'chilli powder', ta: 'மிளகாய்த்தூள்', hi: 'लाल मिर्च पाउडर', aliases: ['chilli powder', 'mirch powder', 'mirchi powder', 'milagai thool', 'milagai podi', 'மிளகாய்த்தூள்', 'மிளகாய் தூள்', 'மிளகாய்ப்பொடி', 'மிளகாய் பொடி', 'मिर्च पाउडर', 'मिर्ची पाउडर'] },
  { key: 'chilli', en: 'chilli', ta: 'மிளகாய்', hi: 'मिर्च', aliases: ['chilli', 'milagai', 'milaga', 'molaga', 'மிளகாய்', 'மொளகாய்', 'பச்சைமிளகாய்', 'வரமிளகாய்', 'mirch', 'mirchi', 'मिर्च', 'मिर्ची'] },
  { key: 'pepper', en: 'black pepper', ta: 'மிளகு', hi: 'काली मिर्च', aliases: ['pepper', 'milagu', 'molagu', 'மிளகு', 'மொளகு', 'kali mirch', 'काली मिर्च'] },
  { key: 'turmeric', en: 'turmeric', ta: 'மஞ்சள்', hi: 'हल्दी', aliases: ['turmeric', 'manjal', 'மஞ்சள்', 'haldi', 'हल्दी', 'manja podi', 'manjal podi', 'manjal thool', 'மஞ்சப்பொடி', 'மஞ்ச பொடி', 'மஞ்சத்தூள்', 'மஞ்சள்பொடி'] },
  { key: 'oil', en: 'oil', ta: 'எண்ணெய்', hi: 'तेल', aliases: ['ellu ennai', 'எள்ளு எண்ணெய்', 'til tel', 'oil', 'ennai', 'ennei', 'எண்ணெய்', 'எண்ணை', 'நல்லெண்ணெய்', 'நல்லெண்ணை', 'nallennai', 'sesame oil', 'tel', 'तेल'] },
  { key: 'ghee', en: 'ghee', ta: 'நெய்', hi: 'घी', aliases: ['ghee', 'nei', 'ney', 'நெய்', 'घी'] },
  // Before onion: chinna vengayam is the small sambar onion, not a big one.
  { key: 'shallot', en: 'shallots (small onions)', ta: 'சின்ன வெங்காயம்', hi: 'छोटा प्याज़', aliases: ['pearl onions', 'pearl onion', 'chinna vengayam', 'chinna venkayam', 'sambar vengayam', 'சின்ன வெங்காயம்', 'சின்னவெங்காயம்', 'சாம்பார் வெங்காயம்', 'shallot', 'shallots', 'small onion', 'small onions', 'छोटा प्याज़', 'छोटा प्याज'] },
  { key: 'onion', en: 'onion', ta: 'வெங்காயம்', hi: 'प्याज़', aliases: ['onion', 'onions', 'vengayam', 'venkayam', 'வெங்காயம்', 'வெங்காயத்தாள்', 'pyaz', 'प्याज', 'प्याज़', 'kanda'] },
  { key: 'tomato', en: 'tomato', ta: 'தக்காளி', hi: 'टमाटर', aliases: ['tomato', 'tomatoes', 'thakkali', 'தக்காளி', 'tamatar', 'टमाटर'] },
  { key: 'tamarind', en: 'tamarind', ta: 'புளி', hi: 'इमली', aliases: ['tamarind', 'puli', 'புளி', 'imli', 'इमली'] },
  { key: 'curryleaf', en: 'curry leaves', ta: 'கறிவேப்பிலை', hi: 'करी पत्ता', aliases: ['curry leaves', 'karuveppilai', 'kariveppilai', 'கறிவேப்பிலை', 'கருவேப்பிலை', 'கறிவேப்பில', 'கருவேப்பில', 'kadi patta', 'curry patta', 'करी पत्ता', 'कड़ी पत्ता'] },
  // Before coriander, so "dhaniya powder" is the powder and "hara dhaniya" the leaves.
  { key: 'corianderpowder', en: 'coriander powder', ta: 'மல்லித்தூள்', hi: 'धनिया पाउडर', aliases: ['coriander powder', 'dhaniya powder', 'dhania powder', 'malli thool', 'malli podi', 'மல்லித்தூள்', 'மல்லி தூள்', 'மல்லிப்பொடி', 'மல்லி பொடி', 'கொத்தமல்லித்தூள்', 'கொத்தமல்லி தூள்', 'धनिया पाउडर'] },
  { key: 'corianderseed', en: 'coriander seeds', ta: 'மல்லி விதை', hi: 'साबुत धनिया', aliases: ['coriander seeds', 'coriander seed', 'sabut dhaniya', 'sabut dhania', 'साबुत धनिया', 'dhaniya beej', 'धनिया बीज', 'malli vidhai', 'மல்லி விதை'] },
  { key: 'coriander', en: 'coriander', ta: 'கொத்தமல்லி', hi: 'धनिया', aliases: ['coriander', 'kothamalli', 'கொத்தமல்லி', 'dhaniya', 'धनिया'] },
  { key: 'garlic', en: 'garlic', ta: 'பூண்டு', hi: 'लहसुन', aliases: ['garlic', 'poondu', 'பூண்டு', 'lehsun', 'lahsun', 'लहसुन'] },
  { key: 'dryginger', en: 'dry ginger', ta: 'சுக்கு', hi: 'सोंठ', aliases: ['dry ginger', 'sonth', 'saunth', 'सोंठ', 'सौंठ', 'sukku', 'சுக்கு'] },
  { key: 'ginger', en: 'ginger', ta: 'இஞ்சி', hi: 'अदरक', aliases: ['ginger', 'inji', 'இஞ்சி', 'adrak', 'अदरक'] },
  { key: 'riceflour', en: 'rice flour', ta: 'அரிசி மாவு', hi: 'चावल का आटा', aliases: ['rice flour', 'arisi maavu', 'அரிசி மாவு', 'அரிசிமாவு'] },
  { key: 'rice', en: 'rice', ta: 'அரிசி', hi: 'चावल', aliases: ['rice', 'arisi', 'அரிசி', 'chawal', 'चावल', 'sadham', 'சாதம்', 'sooru', 'soru', 'சோறு', 'pachcharisi', 'pacharisi', 'பச்சரிசி', 'bhaat', 'भात'] },
  // Two-word dals first, so "kadalai paruppu" is one chana dal, not chana and dal.
  { key: 'moong', en: 'moong dal', ta: 'பாசிப்பருப்பு', hi: 'मूंग दाल', aliases: ['moong dal', 'pasi paruppu', 'pasiparuppu', 'பாசிப்பருப்பு', 'பாசி பருப்பு', 'मूंग दाल', 'moong', 'मूंग'] },
  { key: 'chana', en: 'chana dal', ta: 'கடலைப்பருப்பு', hi: 'चना दाल', aliases: ['chana dal', 'kadalai paruppu', 'kadala paruppu', 'கடலைப்பருப்பு', 'கடலை பருப்பு', 'चना दाल', 'चने की दाल'] },
  { key: 'urad', en: 'urad dal', ta: 'உளுத்தம் பருப்பு', hi: 'उड़द दाल', aliases: ['urad dal', 'ulundhu paruppu', 'ulutham paruppu', 'உளுத்தம் பருப்பு', 'உளுந்தம் பருப்பு', 'உளுத்தம்பருப்பு', 'उड़द दाल', 'urad', 'ulundhu', 'உளுந்து', 'உளுத்தம்', 'उड़द'] },
  { key: 'dal', en: 'dal', ta: 'பருப்பு', hi: 'दाल', aliases: ['dal', 'paruppu', 'பருப்பு', 'दाल'] },
  { key: 'water', en: 'water', ta: 'தண்ணீர்', hi: 'पानी', aliases: ['water', 'thanni', 'thanneer', 'தண்ணீர்', 'தண்ணி', 'pani', 'पानी'] },
  { key: 'milk', en: 'milk', ta: 'பால்', hi: 'दूध', aliases: ['milk', 'paal', 'பால்', 'doodh', 'दूध'] },
  { key: 'sugar', en: 'sugar', ta: 'சர்க்கரை', hi: 'चीनी', aliases: ['sugar', 'sakkarai', 'sakkara', 'சர்க்கரை', 'cheeni', 'चीनी', 'shakkar', 'शक्कर', 'seeni', 'சீனி', 'சக்கரை'] },
  { key: 'coconutoil', en: 'coconut oil', ta: 'தேங்காய் எண்ணெய்', hi: 'नारियल तेल', aliases: ['coconut oil', 'thengai ennai', 'thenga ennai', 'தேங்காய் எண்ணெய்', 'தேங்காயெண்ணெய்', 'nariyal tel', 'नारियल तेल'] },
  { key: 'coconutmilk', en: 'coconut milk', ta: 'தேங்காய்ப் பால்', hi: 'नारियल का दूध', aliases: ['coconut milk', 'thengai paal', 'thenga paal', 'தேங்காய் பால்', 'தேங்காய்ப் பால்', 'தேங்காய்ப்பால்', 'nariyal doodh', 'नारियल दूध'] },
  { key: 'coconut', en: 'coconut', ta: 'தேங்காய்', hi: 'नारियल', aliases: ['coconut', 'thengai', 'thenga', 'தேங்காய்', 'nariyal', 'नारियल'] },
  { key: 'hing', en: 'asafoetida', ta: 'பெருங்காயம்', hi: 'हींग', aliases: ['asafoetida', 'hing', 'perungayam', 'பெருங்காயம்', 'பெருங்காயத்தூள்', 'பெருங்காத்தூள்', 'हींग'] },
  { key: 'flour', en: 'wheat flour', ta: 'கோதுமை மாவு', hi: 'आटा', aliases: ['wheat flour', 'atta', 'आटा', 'godhumai maavu', 'gothumai maavu', 'கோதுமை மாவு', 'கோதுமைமாவு'] },
  // Tamil maavu is any flour or a ground batter; dosa and idli maavu are always batter.
  { key: 'batter', en: 'batter', ta: 'மாவு', hi: 'घोल', aliases: ['dosa maavu', 'dosai maavu', 'idli maavu', 'idly maavu', 'தோசை மாவு', 'தோசைமாவு', 'இட்லி மாவு', 'இட்லிமாவு', 'batter'] },
  { key: 'maavu', en: 'flour or batter', ta: 'மாவு', hi: 'आटा', aliases: ['flour', 'maavu', 'mavu', 'மாவு'] },
  { key: 'masala', en: 'garam masala', ta: 'மசாலா', hi: 'गरम मसाला', aliases: ['masala', 'garam masala', 'மசாலா', 'मसाला', 'गरम मसाला'] },
  { key: 'rasampowder', en: 'rasam powder', ta: 'ரசப்பொடி', hi: 'रसम पाउडर', aliases: ['rasam podi', 'rasapodi', 'rasam powder', 'ரசப்பொடி', 'ரசம் பொடி', 'रसम पाउडर'] },
  { key: 'sambarpowder', en: 'sambar powder', ta: 'சாம்பார் பொடி', hi: 'सांभर पाउडर', aliases: ['sambar podi', 'sambar powder', 'சாம்பார் பொடி', 'சாம்பார்பொடி', 'सांभर पाउडर'] },
  { key: 'methi', en: 'fenugreek', ta: 'வெந்தயம்', hi: 'मेथी', aliases: ['kasuri methi', 'methi', 'fenugreek', 'vendhayam', 'வெந்தயம்', 'मेथी', 'कसूरी मेथी'] },
  { key: 'paneer', en: 'paneer', ta: 'பனீர்', hi: 'पनीर', aliases: ['cottage cheese', 'paneer', 'पनीर', 'பனீர்', 'chhena', 'chenna', 'छेना'] },
  { key: 'curd', en: 'curd', ta: 'தயிர்', hi: 'दही', aliases: ['curd', 'yogurt', 'thayir', 'தயிர்', 'dahi', 'दही'] },
  { key: 'peas', en: 'green peas', ta: 'பட்டாணி', hi: 'मटर', aliases: ['peas', 'matar', 'मटर', 'pattani', 'பட்டாணி'] },
  // Before egg: முட்டைகோஸ் starts with முட்டை.
  { key: 'cabbage', en: 'cabbage', ta: 'முட்டைக்கோஸ்', hi: 'पत्ता गोभी', aliases: ['cabbage', 'muttaikose', 'muttaikos', 'muttakose', 'muttagose', 'muttaikosu', 'முட்டைக்கோஸ்', 'முட்டைகோஸ்', 'முட்டகோஸ்', 'கோஸ்', 'கேபேஜ்', 'patta gobhi', 'band gobhi', 'पत्ता गोभी', 'बंद गोभी', 'पत्तागोभी', 'बंदगोभी'] },
  { key: 'egg', en: 'egg', ta: 'முட்டை', hi: 'अंडा', aliases: ['egg', 'muttai', 'முட்டை', 'anda', 'ande', 'अंडा', 'अंडे'] },
  { key: 'chicken', en: 'chicken', ta: 'கோழி', hi: 'चिकन', aliases: ['chicken', 'kozhi', 'கோழி', 'சிக்கன்', 'चिकन', 'murga', 'murgi', 'मुर्गा', 'मुर्गी'] },
  { key: 'mutton', en: 'mutton', ta: 'ஆட்டுக்கறி', hi: 'मटन', aliases: ['mutton', 'attukari', 'ஆட்டுக்கறி', 'மட்டன்', 'मटन', 'gosht', 'गोश्त'] },
  { key: 'fish', en: 'fish', ta: 'மீன்', hi: 'मछली', aliases: ['fish', 'meen', 'மீன்', 'machli', 'मछली'] },
  // Found missing by running 5 everyday Hindi and 5 Tamil recipes through the parser.
  { key: 'rajma', en: 'kidney beans', ta: 'ராஜ்மா', hi: 'राजमा', aliases: ['rajma', 'राजमा', 'ராஜ்மா', 'kidney beans'] },
  { key: 'bayleaf', en: 'bay leaf', ta: 'பிரிஞ்சி இலை', hi: 'तेज पत्ता', aliases: ['tej patta', 'tejpatta', 'तेज पत्ता', 'तेजपत्ता', 'bay leaf', 'brinji ilai', 'பிரிஞ்சி இலை'] },
  { key: 'ajwain', en: 'carom seeds', ta: 'ஓமம்', hi: 'अजवाइन', aliases: ['ajwain', 'ajwayan', 'अजवाइन', 'अजवायन', 'omam', 'ஓமம்'] },
  { key: 'cardamom', en: 'cardamom', ta: 'ஏலக்காய்', hi: 'इलायची', aliases: ['cardamom', 'elaichi', 'ilaichi', 'इलायची', 'elakkai', 'yelakkai', 'ஏலக்காய்'] },
  { key: 'tea', en: 'tea leaves', ta: 'டீ தூள்', hi: 'चाय पत्ती', aliases: ['chai patti', 'chaipatti', 'चाय पत्ती', 'चायपत्ती', 'tea leaves', 'tea powder', 'tea thool', 'டீ தூள்'] },
  { key: 'sooji', en: 'semolina', ta: 'ரவை', hi: 'सूजी', aliases: ['sooji', 'सूजी', 'rava', 'ravai', 'रवा', 'ரவை', 'ரவா', 'ரவ', 'semolina'] },
  { key: 'cashew', en: 'cashew', ta: 'முந்திரி', hi: 'काजू', aliases: ['cashew', 'cashews', 'kaju', 'काजू', 'munthiri', 'mundhiri', 'முந்திரி'] },
  { key: 'raisin', en: 'raisins', ta: 'உலர் திராட்சை', hi: 'किशमिश', aliases: ['raisins', 'raisin', 'kishmish', 'kismis', 'किशमिश', 'கிஸ்மிஸ்', 'உலர் திராட்சை'] },
  // Keerai is any leafy green, so it is not spinach. Above drumstick: the first exact match wins, so முருங்கை கீரை is greens, not drumstick.
  { key: 'greens', en: 'greens (keerai)', ta: 'கீரை', hi: 'साग', aliases: ['murungai keerai', 'முருங்கைக்கீரை', 'முருங்கை கீரை', 'arai keerai', 'arakeerai', 'அரைக்கீரை', 'mulai keerai', 'முளைக்கீரை', 'siru keerai', 'சிறுகீரை', 'keerai', 'கீரை', 'saag', 'साग', 'greens'] },
  { key: 'drumstick', en: 'drumstick', ta: 'முருங்கைக்காய்', hi: 'सहजन', aliases: ['drumstick', 'drumsticks', 'murungakkai', 'முருங்கைக்காய்', 'முருங்கை', 'sahjan', 'सहजन'] },
  { key: 'brinjal', en: 'brinjal', ta: 'கத்தரிக்காய்', hi: 'बैंगन', aliases: ['brinjal', 'eggplant', 'kathirikkai', 'kathrikai', 'கத்தரிக்காய்', 'கத்திரிக்காய்', 'baingan', 'बैंगन'] },
  // "elumichai alavu puli" is lemon-sized tamarind, not lemon: SIZE_REF skips it before "alavu".
  { key: 'lemon', en: 'lemon', ta: 'எலுமிச்சை', hi: 'नींबू', aliases: ['lemon', 'lemons', 'elumichai', 'எலுமிச்சை', 'எலுமிச்சம்', 'nimbu', 'नींबू', 'निंबू'] },
  { key: 'peanut', en: 'peanuts', ta: 'வேர்க்கடலை', hi: 'मूंगफली', aliases: ['peanut', 'peanuts', 'verkadalai', 'nilakadalai', 'வேர்க்கடலை', 'நிலக்கடலை', 'moongphali', 'mungfali', 'मूंगफली'] },
  { key: 'besan', en: 'gram flour', ta: 'கடலை மாவு', hi: 'बेसन', aliases: ['besan flour', 'chickpea flour', 'besan', 'बेसन', 'kadalai maavu', 'கடலை மாவு', 'gram flour'] },
  { key: 'cinnamon', en: 'cinnamon', ta: 'பட்டை', hi: 'दालचीनी', aliases: ['cinnamon', 'dalchini', 'दालचीनी', 'ilavangapattai', 'ilavangappattai', 'லவங்கப்பட்டை', 'இலவங்கப்பட்டை', 'pattai', 'பட்டை'] },
  { key: 'clove', en: 'cloves', ta: 'கிராம்பு', hi: 'लौंग', aliases: ['laung', 'लौंग', 'krambu', 'kirambu', 'கிராம்பு'] },
  { key: 'fennel', en: 'fennel seeds', ta: 'சோம்பு', hi: 'सौंफ', aliases: ['fennel', 'saunf', 'सौंफ', 'sombu', 'சோம்பு', 'perunjeeragam', 'perunjeerakam', 'பெருஞ்சீரகம்'] },
  { key: 'mint', en: 'mint', ta: 'புதினா', hi: 'पुदीना', aliases: ['mint', 'pudina', 'पुदीना', 'புதினா'] },
  { key: 'spinach', en: 'spinach', ta: 'பசலைக்கீரை', hi: 'पालक', aliases: ['palak keerai', 'பாலக் கீரை', 'spinach', 'palak', 'पालक', 'pasalai keerai', 'pasali keerai', 'பசலைக்கீரை', 'பசலை கீரை', 'பாலக்', 'பாலக்கீரை'] },
  { key: 'okra', en: 'okra', ta: 'வெண்டைக்காய்', hi: 'भिंडी', aliases: ['okra', 'ladies finger', 'bhindi', 'भिंडी', 'vendakkai', 'வெண்டைக்காய்'] },
  { key: 'carrot', en: 'carrot', ta: 'கேரட்', hi: 'गाजर', aliases: ['carrot', 'carrots', 'gajar', 'गाजर', 'கேரட்'] },
  { key: 'capsicum', en: 'capsicum', ta: 'குடைமிளகாய்', hi: 'शिमला मिर्च', aliases: ['bell pepper', 'bell peppers', 'capsicum', 'shimla mirch', 'शिमला मिर्च', 'kudaimilagai', 'kudamilagai', 'kodamilagai', 'குடைமிளகாய்', 'குடமிளகாய்', 'கொடமிளகாய்'] },
  { key: 'butter', en: 'butter', ta: 'வெண்ணெய்', hi: 'मक्खन', aliases: ['butter', 'makhan', 'मक्खन', 'vennai', 'வெண்ணெய்'] },
  { key: 'poha', en: 'flattened rice', ta: 'அவல்', hi: 'पोहा', aliases: ['poha', 'पोहा', 'aval', 'அவல்'] },
  // Found missing by running 50 everyday kitchen words in both languages through the parser.
  { key: 'maida', en: 'maida (refined flour)', ta: 'மைதா', hi: 'मैदा', aliases: ['maida flour', 'all purpose flour', 'refined flour', 'maida', 'மைதா', 'मैदा'] },
  { key: 'beans', en: 'beans', ta: 'பீன்ஸ்', hi: 'बीन्स', aliases: ['beans', 'பீன்ஸ்', 'बीन्स'] },
  { key: 'radish', en: 'radish', ta: 'முள்ளங்கி', hi: 'मूली', aliases: ['radish', 'mooli', 'mullangi', 'முள்ளங்கி', 'मूली'] },
  { key: 'buttermilk', en: 'buttermilk', ta: 'மோர்', hi: 'छाछ', aliases: ['buttermilk', 'mor', 'moru', 'மோர்', 'chaas', 'छाछ', 'mattha', 'मट्ठा'] },
  { key: 'cream', en: 'cream', ta: 'க்ரீம்', hi: 'मलाई', aliases: ['cream', 'malai', 'मलाई', 'க்ரீம்', 'கிரீம்'] },
  // Found missing by checking recipe.harushi.com's Tamil-English word lists against the parser.
  { key: 'broadbeans', en: 'broad beans', ta: 'அவரைக்காய்', hi: 'सेम', aliases: ['broad beans', 'avarakkai', 'avaraikkai', 'avarakai', 'அவரைக்காய்', 'sem', 'सेम'] },
  { key: 'ridgegourd', en: 'ridge gourd', ta: 'பீர்க்கங்காய்', hi: 'तुरई', aliases: ['ridge gourd', 'peerkangai', 'beerkangai', 'peerkankai', 'பீர்க்கங்காய்', 'பீர்க்கை', 'turai', 'tori', 'torai', 'तुरई', 'तोरी'] },
  { key: 'snakegourd', en: 'snake gourd', ta: 'புடலங்காய்', hi: 'चिचिंडा', aliases: ['snake gourd', 'pudalangai', 'pudalankai', 'புடலங்காய்', 'புடலை', 'chichinda', 'चिचिंडा'] },
  { key: 'bottlegourd', en: 'bottle gourd', ta: 'சுரைக்காய்', hi: 'लौकी', aliases: ['bottle gourd', 'suraikkai', 'suraikai', 'soraikkai', 'சுரைக்காய்', 'சொரைக்காய்', 'lauki', 'ghiya', 'doodhi', 'लौकी', 'घीया'] },
  { key: 'bittergourd', en: 'bitter gourd', ta: 'பாகற்காய்', hi: 'करेला', aliases: ['bitter gourd', 'pavakkai', 'paavakkai', 'pagarkai', 'பாகற்காய்', 'பாவக்காய்', 'karela', 'करेला'] },
  { key: 'rawbanana', en: 'raw banana', ta: 'வாழைக்காய்', hi: 'कच्चा केला', aliases: ['raw banana', 'plantain', 'vazhakkai', 'valakkai', 'vazhaikkai', 'வாழைக்காய்', 'kachcha kela', 'कच्चा केला'] },
  { key: 'cucumber', en: 'cucumber', ta: 'வெள்ளரிக்காய்', hi: 'खीरा', aliases: ['cucumber', 'vellarikkai', 'vellari', 'வெள்ளரிக்காய்', 'வெள்ளரி', 'kheera', 'khira', 'खीरा'] },
  { key: 'taro', en: 'taro (colocasia)', ta: 'சேப்பங்கிழங்கு', hi: 'अरबी', aliases: ['taro', 'colocasia', 'seppankizhangu', 'seppankilangu', 'சேப்பங்கிழங்கு', 'arbi', 'arvi', 'अरबी', 'अरवी'] },
  { key: 'yam', en: 'elephant yam', ta: 'கருணைக்கிழங்கு', hi: 'जिमीकंद', aliases: ['elephant yam', 'yam', 'karunaikizhangu', 'karunai kizhangu', 'கருணைக்கிழங்கு', 'jimikand', 'suran', 'जिमीकंद', 'सूरन'] },
  // No common Hindi name: the Hindi field is the Tamil word in Devanagari, for the native-speaker check.
  { key: 'turkeyberry', en: 'turkey berry', ta: 'சுண்டைக்காய்', hi: 'सुंडैक्काय', aliases: ['turkey berry', 'sundakkai', 'sundaikkai', 'சுண்டைக்காய்'] },
  // Also a size ("nellikai alavu puli"): SIZE_REF skips it before "alavu".
  { key: 'amla', en: 'amla (gooseberry)', ta: 'நெல்லிக்காய்', hi: 'आंवला', aliases: ['amla', 'gooseberry', 'nellikkai', 'nellikai', 'நெல்லிக்காய்', 'aonla', 'आंवला', 'आँवला'] },
  { key: 'guava', en: 'guava', ta: 'கொய்யாக்காய்', hi: 'अमरूद', aliases: ['guava', 'koyyakkai', 'koyya', 'கொய்யாக்காய்', 'கொய்யா', 'amrood', 'amrud', 'अमरूद'] },
  // Sesame below oil: "ellu ennai" is oil.
  { key: 'sesame', en: 'sesame seeds', ta: 'எள்ளு', hi: 'तिल', aliases: ['sesame seeds', 'sesame', 'ellu', 'எள்ளு', 'எள்', 'til', 'तिल'] },
  { key: 'saffron', en: 'saffron', ta: 'குங்குமப்பூ', hi: 'केसर', aliases: ['saffron', 'kesar', 'केसर', 'kungumapoo', 'kungumappoo', 'குங்குமப்பூ'] },
  { key: 'pistachio', en: 'pistachios', ta: 'பிஸ்தா', hi: 'पिस्ता', aliases: ['pistachio', 'pistachios', 'pista', 'पिस्ता', 'பிஸ்தா'] },
  { key: 'poppy', en: 'poppy seeds', ta: 'கசகசா', hi: 'खसखस', aliases: ['poppy seeds', 'khus khus', 'khuskhus', 'खसखस', 'kasakasa', 'கசகசா'] },
  { key: 'amchur', en: 'dry mango powder', ta: 'ஆம்சூர் பொடி', hi: 'अमचूर', aliases: ['amchur powder', 'amchur', 'amchoor', 'अमचूर', 'आमचूर'] },
  { key: 'staranise', en: 'star anise', ta: 'அன்னாசிப்பூ', hi: 'चक्र फूल', aliases: ['star anise', 'annachi poo', 'annasi poo', 'அன்னாசிப்பூ', 'chakra phool', 'चक्र फूल'] },
  { key: 'chickpeas', en: 'chickpeas', ta: 'கொண்டைக்கடலை', hi: 'छोले', aliases: ['chickpeas', 'kabuli chana', 'chole', 'chhole', 'छोले', 'काबुली चना', 'kondakadalai', 'konda kadalai', 'கொண்டைக்கடலை', 'chana', 'चना'] },
  { key: 'nigella', en: 'nigella seeds', ta: 'கருஞ்சீரகம்', hi: 'कलौंजी', aliases: ['nigella seeds', 'kalonji', 'कलौंजी', 'karunjeeragam', 'கருஞ்சீரகம்'] },
  { key: 'banana', en: 'banana', ta: 'வாழைப்பழம்', hi: 'केला', aliases: ['banana', 'bananas', 'vazhaipazham', 'valaipalam', 'வாழைப்பழம்', 'kela', 'kele', 'केला', 'केले'] },
  { key: 'pomegranate', en: 'pomegranate', ta: 'மாதுளை', hi: 'अनार', aliases: ['pomegranate', 'anar', 'अनार', 'maadhulai', 'mathulai', 'மாதுளை'] },
  { key: 'prawns', en: 'prawns', ta: 'இறால்', hi: 'झींगा', aliases: ['prawns', 'prawn', 'shrimp', 'eral', 'iral', 'இறால்', 'jhinga', 'झींगा'] },
  // Found missing by checking a 7-language spice table against the parser. Not "then" for honey: it is an English word.
  { key: 'nutmeg', en: 'nutmeg', ta: 'ஜாதிக்காய்', hi: 'जायफल', aliases: ['nutmeg', 'jaiphal', 'जायफल', 'jathikai', 'jathikkai', 'ஜாதிக்காய்'] },
  { key: 'shahjeera', en: 'caraway (shahi jeera)', ta: 'ஷாஹி ஜீரா', hi: 'शाही जीरा', aliases: ['caraway', 'shahi jeera', 'shah jeera', 'shahjeera', 'शाही जीरा', 'शाहजीरा'] },
  { key: 'honey', en: 'honey', ta: 'தேன்', hi: 'शहद', aliases: ['honey', 'shahad', 'shehad', 'शहद', 'thaen', 'தேன்'] },
  { key: 'almond', en: 'almonds', ta: 'பாதாம்', hi: 'बादाम', aliases: ['almond', 'almonds', 'badam', 'பாதாம்', 'बादाम'] },
]
// Words that start like a food and are not one: புளிப்பு is sour, உப்புமா is upma (not salt).
const NOT_FOOD = ['புளிப', 'pulippu', 'உப்புமா', 'upma']
// Tanglish and Hinglish: the speaker says the English name, and speech recognition writes it in the
// language's script. Script aliases match as prefixes, so short or double-meaning words stay out ("பீஸ்" is also pieces).
const LOAN: Record<string, string[]> = {
  capsicum: ['கேப்சிகம்', 'காப்சிகம்', 'கேப்ஸிகம்', 'कैप्सिकम'],
  tomato: ['டொமேட்டோ', 'டொமாட்டோ', 'டமேட்டோ', 'टोमैटो', 'टोमाटो'],
  onion: ['ஆனியன்', 'ஆனியன்ஸ்', 'ओनियन'],
  potato: ['பொட்டேட்டோ', 'பொட்டாட்டோ', 'पोटैटो'],
  oil: ['ஆயில்', 'ऑयल'],
  butter: ['பட்டர்', 'बटर'],
  milk: ['மில்க்', 'मिल्क'],
  sugar: ['சுகர்', 'शुगर'],
  garlic: ['கார்லிக்', 'गार्लिक'],
  ginger: ['ஜிஞ்சர்', 'जिंजर'],
  chilli: ['சில்லி', 'चिली'],
  lemon: ['லெமன்', 'लेमन'],
  coriander: ['கொரியாண்டர்', 'कोरियंडर'],
  cashew: ['கேஷ்யூ', 'கேஷு', 'कैश्यू'],
  mint: ['மின்ட்', 'मिंट'],
  spinach: ['ஸ்பினாச்', 'स्पिनच'],
  cauliflower: ['காலிபிளவர்', 'காலிஃப்ளவர்', 'कॉलीफ्लावर'],
  rice: ['ரைஸ்', 'राइस'],
  water: ['வாட்டர்', 'वॉटर'],
  carrot: ['காரட்', 'कैरेट'],
}
for (const e of INGREDIENTS) e.aliases.push(...(LOAN[e.key] ?? []))
// How the app asks about a vague amount, so tomatoes are counted and water is in cups. Default: spoons.
export type AskIn = 'spoon' | 'count' | 'cup' | 'handful' | 'much'
const ASK_IN: Record<string, AskIn> = {
  mango: 'count', potato: 'count', cauliflower: 'count', onion: 'count', tomato: 'count', chilli: 'count', egg: 'count', lemon: 'count',
  drumstick: 'count', brinjal: 'count', ridgegourd: 'count', snakegourd: 'count', bottlegourd: 'count', bittergourd: 'count', rawbanana: 'count', cucumber: 'count', taro: 'count', amla: 'count', guava: 'count', sweetpotato: 'count', banana: 'count', pomegranate: 'count', staranise: 'count', cabbage: 'count', radish: 'count', almond: 'count', carrot: 'count', capsicum: 'count', cardamom: 'count', clove: 'count', bayleaf: 'count', cashew: 'count', okra: 'count',
  water: 'cup', milk: 'cup', curd: 'cup', rice: 'cup', dal: 'cup', moong: 'cup', flour: 'cup', sooji: 'cup', besan: 'cup', rajma: 'cup', poha: 'cup', maida: 'cup', buttermilk: 'cup', maavu: 'cup', batter: 'cup', riceflour: 'cup', coconutmilk: 'cup', chickpeas: 'cup',
  coriander: 'handful', curryleaf: 'handful', shallot: 'handful', turkeyberry: 'handful', mint: 'handful', spinach: 'handful', peanut: 'handful', raisin: 'handful',
  tamarind: 'much', ginger: 'much', garlic: 'much', chicken: 'much', mutton: 'much', fish: 'much', paneer: 'much', butter: 'much', coconut: 'much', beans: 'much', broadbeans: 'much', yam: 'much', greens: 'much', saffron: 'much', prawns: 'much', pistachio: 'handful',
}
// An ingredient we do not know could be counted or measured, so it gets "how much".
export const askIn = (key: string): AskIn => ASK_IN[key] ?? (key.startsWith('unlisted-') ? 'much' : 'spoon')
/** Whether a line in English letters still names an ingredient, in any spelling we know ("vengaayam", "ennaiyil"). */
export const namedIn = (text: string, key: string) => {
  const e = INGREDIENTS.find(x => x.key === key)
  return !!e && has(text, e.aliases.filter(a => /^[a-z ]+$/.test(a)).map(a => `${a}-`))
}
// Foods in src/lib/recipes.test.ts, most used first, so a capped hint list (Sarvam: 50) keeps that language's staples.
const STAPLES: Record<Lang, string[]> = {
  ta: ['salt', 'mustard', 'curryleaf', 'water', 'turmeric', 'oil', 'tamarind', 'hing', 'tomato', 'coriander', 'rice', 'dal', 'methi', 'onion', 'shallot', 'drumstick', 'brinjal', 'sambarpowder', 'pepper', 'cumin', 'ghee', 'ginger', 'chilli', 'rasampowder', 'garlic', 'moong', 'cashew', 'curd', 'milk', 'urad', 'chana', 'peanut', 'lemon'],
  hi: ['water', 'salt', 'chilli', 'turmeric', 'ghee', 'cumin', 'onion', 'tomato', 'ginger', 'coriander', 'dal', 'hing', 'garlic', 'rajma', 'oil', 'bayleaf', 'corianderpowder', 'masala', 'cardamom', 'sugar', 'flour', 'potato', 'ajwain', 'tea', 'milk', 'sooji', 'cashew', 'raisin'],
}
const rank = (lang: Lang, key: string) => { const r = STAPLES[lang].indexOf(key); return r < 0 ? STAPLES[lang].length : r }
/** Ingredient names in one language's script: a spelling hint for cloud speech. The asked dish goes first. */
export const vocab = (lang: Lang, dish = '') =>
  [...(dish.trim() ? [dish.trim()] : []), ...[...INGREDIENTS].sort((a, b) => rank(lang, a.key) - rank(lang, b.key)).map(e => e[lang])]
// The unit a bare answer ("moonu") takes; none for a count or "how much".
const ANSWER_UNIT: Record<AskIn, string | undefined> = { spoon: 'spoon', count: undefined, cup: 'cup', handful: 'handful', much: undefined }
const ASK_EN: Record<AskIn, (en: string) => string> = {
  spoon: en => `Roughly how many spoons of ${en}?`,
  count: en => `Roughly how many: ${en}?`,
  cup: en => `Roughly how many cups of ${en}?`,
  handful: en => `Roughly how many handfuls of ${en}?`,
  much: en => `Roughly how much ${en}?`,
}

// Size words, not ingredients, when followed by "alavu" or "jitna" ("elumichai alavu", "nimbu jitna").
const SIZE_REF = new Set(['lemon', 'peas', 'amla'])
// "daal ke", "daal do": the Hindi verb "put in", not dal.
const PUT = new Set(['ke', 'kar', 'kr', 'do', 'de', 'dena', 'dijiye', 'diya', 'dein', 'dete', 'deti'])

const NUMBERS: Record<string, number> = {
  one: 1, oru: 1, onnu: 1, ek: 1, 'ஒரு': 1, 'ஒன்னு': 1, 'ஒன்று': 1, 'एक': 1,
  two: 2, rendu: 2, irandu: 2, do: 2, 'இரண்டு': 2, 'ரெண்டு': 2, 'दो': 2,
  three: 3, moonu: 3, teen: 3, 'மூணு': 3, 'மூன்று': 3, 'तीन': 3,
  four: 4, naalu: 4, char: 4, chaar: 4, 'நாலு': 4, 'நான்கு': 4, 'चार': 4,
  five: 5, anju: 5, paanch: 5, panch: 5, 'அஞ்சு': 5, 'ஐந்து': 5, 'पांच': 5, 'पाँच': 5,
  six: 6, aaru: 6, chhe: 6, chhah: 6, 'ஆறு': 6, 'छह': 6, 'छः': 6,
  seven: 7, ezhu: 7, yezhu: 7, saat: 7, 'ஏழு': 7, 'सात': 7,
  eight: 8, ettu: 8, aath: 8, 'எட்டு': 8, 'आठ': 8,
  nine: 9, onbadhu: 9, ombodhu: 9, nau: 9, 'ஒன்பது': 9, 'नौ': 9,
  // Not "paathu": in Tamil it also means "carefully".
  ten: 10, pathu: 10, patthu: 10, das: 10, 'பத்து': 10, 'दस': 10,
  eleven: 11, gyarah: 11, 'ग्यारह': 11, pathinonnu: 11, 'பதினொன்னு': 11, 'பதினொன்று': 11,
  twelve: 12, panniranda: 12, baarah: 12, barah: 12, 'பன்னிரண்டு': 12, 'बारह': 12,
  thirteen: 13, terah: 13, 'तेरह': 13, padhimoonu: 13, 'பதிமூணு': 13, 'பதின்மூன்று': 13,
  fourteen: 14, chaudah: 14, 'चौदह': 14, padhinaalu: 14, 'பதினாலு': 14, 'பதினான்கு': 14,
  fifteen: 15, padhinanju: 15, pathinanju: 15, pandrah: 15, 'பதினஞ்சு': 15, 'பதினைந்து': 15, 'पंद्रह': 15,
  sixteen: 16, solah: 16, 'सोलह': 16, padhinaaru: 16, 'பதினாறு': 16,
  seventeen: 17, satrah: 17, 'सत्रह': 17, padhinezhu: 17, 'பதினேழு': 17,
  eighteen: 18, atharah: 18, athara: 18, 'अठारह': 18, padhinettu: 18, 'பதினெட்டு': 18,
  nineteen: 19, unnis: 19, 'उन्नीस': 19, pathonbadhu: 19, 'பத்தொன்பது': 19,
  thirtyfive: 35, paintis: 35, 'पैंतीस': 35, 'முப்பத்தஞ்சு': 35, fortyfive: 45, paintalis: 45, 'पैंतालीस': 45, 'நாப்பத்தஞ்சு': 45,
  // Not romanised "saath": in Hindi it also means "with".
  sixty: 60, 'साठ': 60, arubadhu: 60, 'அறுபது': 60,
  // "sava kilo" is 1¼ kg; before a number, PLUS reads "sava do" as 2¼ instead.
  sava: 1.25, sawa: 1.25, 'सवा': 1.25,
  twenty: 20, irupadhu: 20, bees: 20, 'இருபது': 20, 'बीस': 20,
  thirty: 30, muppadhu: 30, tees: 30, 'முப்பது': 30, 'तीस': 30,
  half: 0.5, arai: 0.5, aadha: 0.5, aadhi: 0.5, 'அரை': 0.5, 'आधा': 0.5, 'आधी': 0.5,
  quarter: 0.25, kaal: 0.25, 'கால்': 0.25,
  mukkal: 0.75, 'முக்கால்': 0.75, paune: 0.75, 'पौना': 0.75,
  dedh: 1.5, 'डेढ़': 1.5, dhai: 2.5, 'ढाई': 2.5, onnarai: 1.5, 'ஒன்றரை': 1.5, rendarai: 2.5, 'இரண்டரை': 2.5, 'ரெண்டரை': 2.5,
  fifty: 50, pachas: 50, 'पचास': 50, aimbadhu: 50, 'ஐம்பது': 50, hundred: 100, sau: 100, 'सौ': 100, nooru: 100, 'நூறு': 100,
  pachees: 25, 'पच्चीस': 25, 'இருபத்தஞ்சு': 25, 'இருபத்தைந்து': 25, chalis: 40, 'चालीस': 40, 'நாப்பது': 40, 'நாற்பது': 40, 'அம்பது': 50,
  // Gram amounts. Spoken Tamil joins a hundred to the next number: இரநூத்தி ஐம்பது is 250.
  'நூத்தி': 100, 'நூற்று': 100, irunooru: 200, 'இருநூறு': 200, 'இருநூத்தி': 200, 'இரநூத்தி': 200, 'இருநூற்று': 200,
  munnooru: 300, 'முன்னூறு': 300, 'முன்னூத்தி': 300, 'நானூறு': 400, 'நானூத்தி': 400, ainooru: 500, 'ஐநூறு': 500, 'ஐநூத்தி': 500,
  thousand: 1000, aayiram: 1000, 'ஆயிரம்': 1000, hazaar: 1000, hazar: 1000, 'हज़ार': 1000, 'हजार': 1000,
}
// "do sau" is 200 and "dhai sau" 250: a hundred or thousand multiplies the number before it. A smaller
// number after a round hundred adds on (200 50 → 250). "oru irunooru", "oru 5 nimisham": "about", so that "one" is dropped.
// Not before 2: "oru rendu" and "ek do" are "one or two".
const ABOUT = new Set(['oru', 'ஒரு', 'ek', 'एक'])
const combine = (toks: string[]) =>
  toks.reduce<string[]>((out, t) => {
    const prev = out[out.length - 1], p = prev === undefined ? undefined : num(prev), n = num(t)
    if (p === undefined || n === undefined || RANGE.test(prev) || RANGE.test(t)) out.push(t)
    else if ((n === 100 || n === 1000) && NUMBERS[t] !== undefined && p < n) out[out.length - 1] = String(p * n)
    else if (p >= 100 && p % 100 === 0 && n < p) out[out.length - 1] = String(p + n)
    else if (ABOUT.has(prev) && n >= 3) out[out.length - 1] = t
    else out.push(t)
    return out
  }, [])
// "saade teen" is 3½, "sava do" 2¼, "paune do" 1¾: a word that changes the number after it.
const PLUS: Record<string, number> = { saade: 0.5, sade: 0.5, saadhe: 0.5, 'साढ़े': 0.5, 'साढे': 0.5, sava: 0.25, sawa: 0.25, 'सवा': 0.25, paune: -0.25, 'पौने': -0.25 }
const joinNums = (toks: string[]) => combine(
  toks.flatMap((t, k) => (PLUS[toks[k - 1]] !== undefined && num(t) !== undefined ? [String(num(t)! + PLUS[toks[k - 1]])] : PLUS[t] !== undefined && num(toks[k + 1]) !== undefined ? [] : [t])))
// "rendu moonu thakkali" is 2 to 3 tomatoes, not 3: two rising numbers in a row become one "2-3" word.
// Up to double only, so "do sau gram" is not a range. Cost: a silent self-correction ("rendu, moonu") also shows 2-3.
const RANGE = /^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/
const JOIN = new Set(['to', 'or', 'ya', 'या', 'se', 'से', 'அல்லது'])
const ranges = (toks: string[]) =>
  toks.reduce<string[]>((out, t, k) => {
    const prev = out[out.length - 1] ?? '', a = RANGE.test(prev) ? undefined : num(prev), b = RANGE.test(t) ? undefined : num(t)
    // "bhigo do teen ghante": after a word that is no ingredient, Hindi "do" is the verb "give", not 2.
    const verb = ['do', 'दो'].includes(prev) && k > 1 && !matchAt(toks, k - 2)
    // "2 to 3", "do ya teen", "do se teen": a joining word between two rising numbers makes a range of any width.
    const a2 = out.length > 1 && JOIN.has(prev) && !RANGE.test(out[out.length - 2]) ? num(out[out.length - 2]) : undefined
    if (a2 !== undefined && b !== undefined && a2 < b) out.splice(-2, 2, `${a2}-${b}`)
    else if (a !== undefined && b !== undefined && a < b && b <= a * 2 && !verb) out[out.length - 1] = `${a}-${b}`
    else out.push(t)
    return out
  }, [])

const UNITS: Record<string, string> = {
  spoon: 'spoon', spoons: 'spoon', tsp: 'tsp', tbsp: 'tbsp', teaspoon: 'tsp', tablespoon: 'tbsp',
  chammach: 'spoon', chamach: 'spoon', 'चम्मच': 'spoon', 'ஸ்பூன்': 'spoon', spoonu: 'spoon',
  // In cooking a karandi is a ladle (dosa batter); a spoon is ஸ்பூன். The compounds are the written spoon words.
  karandi: 'ladle', 'கரண்டி': 'ladle', 'தேக்கரண்டி': 'tsp', 'மேசைக்கரண்டி': 'tbsp',
  karchi: 'ladle', karchhi: 'ladle', kalchi: 'ladle', 'करछी': 'ladle', 'कलछी': 'ladle', 'करछुल': 'ladle',
  // A chamcha is the serving spoon, bigger than a chammach; no exact size, so not tbsp.
  chamcha: 'big spoon', chamche: 'big spoon', 'चमचा': 'big spoon', 'चमचे': 'big spoon',
  // "oru suthu ennai": one round of oil poured around a dosa.
  suthu: 'round', sutthu: 'round', 'சுத்து': 'round', 'சுற்று': 'round',
  kopai: 'cup', koppai: 'cup', 'கோப்பை': 'cup', thamlar: 'glass', tumlar: 'glass', 'தம்ளர்': 'glass',
  tin: 'tin', tins: 'tin', 'டின்': 'tin', 'टिन': 'tin',
  dabba: 'box', dabbi: 'box', dibba: 'box', dappa: 'box', 'डब्बा': 'box', 'डिब्बा': 'box', 'டப்பா': 'box',
  cup: 'cup', cups: 'cup', kap: 'cup', 'कप': 'cup', 'கப்': 'cup', glass: 'glass', tumbler: 'glass', gilaas: 'glass', 'டம்ளர்': 'glass', 'गिलास': 'glass',
  mug: 'mug', mugs: 'mug', 'मग': 'mug', 'மக்': 'mug', teaspoons: 'tsp', tablespoons: 'tbsp', 'स्पून': 'spoon',
  ladle: 'ladle', ladles: 'ladle', kadchi: 'ladle', kadchhi: 'ladle', 'कड़छी': 'ladle',
  dozen: 'dozen', darjan: 'dozen', 'दर्जन': 'dozen', 'டஜன்': 'dozen',
  // Old weights differ by region (a ser is 0.64 to 0.93 kg), so they stay as said, like padi.
  ser: 'ser', seer: 'ser', 'सेर': 'ser', tola: 'tola', tole: 'tola', 'तोला': 'tola', 'तोले': 'tola',
  chhatak: 'chhatak', chhatank: 'chhatak', chatank: 'chhatak', 'छटांक': 'chhatak', 'छटाक': 'chhatak',
  kg: 'kg', kilo: 'kg', 'கிலோ': 'kg', 'किलो': 'kg', gram: 'g', grams: 'g', 'கிராம்': 'g', 'ग्राम': 'g',
  litre: 'litre', liter: 'litre', 'லிட்டர்': 'litre', 'लीटर': 'litre', whistle: 'whistle', whistles: 'whistle',
  katori: 'bowl', 'कटोरी': 'bowl', bowl: 'bowl', kinnam: 'bowl', 'கிண்ணம்': 'bowl',
  // The water pot. Romanised "sombu" is also fennel, so tokens() rewrites it here only before water or milk.
  'சொம்பு': 'sombu', chombu: 'sombu',
  pyala: 'cup', pyali: 'cup', 'प्याला': 'cup', 'प्याली': 'cup',
  inch: 'inch', 'इंच': 'inch', 'இஞ்ச்': 'inch',
  // Typed short forms (WhatsApp, Flow text).
  gm: 'g', gms: 'g', g: 'g', kgs: 'kg', ltr: 'litre', ltrs: 'litre',
  dumbler: 'glass', tamlar: 'glass', gilas: 'glass', glasses: 'glass', lota: 'lota', 'लोटा': 'lota',
  // Old rice measures stay as she said them: converting would guess.
  padi: 'padi', 'படி': 'padi', aazhakku: 'aazhakku', azhakku: 'aazhakku', 'ஆழாக்கு': 'aazhakku', ulakku: 'ulakku', uzhakku: 'ulakku', 'உழக்கு': 'ulakku',
  // Only right after a number, so "kattu" (tie), "kothu" (minced) and "sottu" (drip) are safe elsewhere.
  kattu: 'bunch', 'கட்டு': 'bunch', gaddi: 'bunch', 'गड्डी': 'bunch', kothu: 'sprig', 'கொத்து': 'sprig',
  sottu: 'drop', 'சொட்டு': 'drop', boond: 'drop', 'बूंद': 'drop', 'बूँद': 'drop',
  packet: 'packet', packets: 'packet', paakettu: 'packet', pakket: 'packet', 'பாக்கெட்': 'packet', 'पैकेट': 'packet',
  ml: 'ml', millilitre: 'ml', milliliter: 'ml', 'மில்லி': 'ml', 'मिली': 'ml', 'मिलीलीटर': 'ml',
  // Jaggery comes in lumps and blocks: "oru katti vellam", "ek dali gud". Only right after a number, so "aachu" (done) is safe elsewhere.
  katti: 'piece', 'கட்டி': 'piece', achu: 'piece', 'அச்சு': 'piece', dali: 'piece', 'डली': 'piece', urundai: 'ball', 'உருண்டை': 'ball',
  // Garlic cloves: "chaar kali lehsun", "naalu pal poondu".
  kali: 'clove', 'कली': 'clove', 'कलियां': 'clove', pal: 'clove', 'பல்': 'clove', 'பல்லு': 'clove',
  piece: 'piece', pieces: 'piece', tukda: 'piece', tukde: 'piece', 'टुकड़ा': 'piece', 'टुकड़े': 'piece', thundu: 'piece', 'துண்டு': 'piece',
}
// Written spoon words split in two; "கரண்டி" alone is a ladle, so the pair must win.
const TWO_UNITS: Record<string, string> = { 'மேஜை கரண்டி': 'tbsp', 'மேசை கரண்டி': 'tbsp', 'தேக் கரண்டி': 'tsp', 'table spoon': 'tbsp', 'tea spoon': 'tsp' }
// "do bada chammach" is 2 tablespoons: a size word between the number and the unit.
// Kuzhi karandi: the deep ladle.
const BIG = new Set(['bada', 'badi', 'bade', 'बड़ा', 'बड़ी', 'बड़े', 'periya', 'பெரிய', 'kuzhi', 'குழி'])
const SMALL = new Set(['chhota', 'chota', 'chhoti', 'choti', 'छोटा', 'छोटी', 'chinna', 'சின்ன'])
/** The unit right after a number, and how many words it takes. */
// Pav is 250 g ("ek pav dahi") but also bread ("chaar pav"): a weight only before an ingredient, or ending an answer.
// ponytail: "do pav butter mein seko" (toast 2 pav in butter) still reads 500 g butter; add a locative check if it shows up.
const PAV = new Set(['pav', 'paav', 'pao', 'पाव'])
function unitAt(toks: string[], k: number, answer = false): { unit: string; len: number } | null {
  if (PAV.has(toks[k])) return matchAt(toks, k + 1) || (answer && k === toks.length - 1) ? { unit: 'pav', len: 1 } : null
  const two = TWO_UNITS[`${toks[k]} ${toks[k + 1]}`]
  if (two) return { unit: two, len: 2 }
  const u = UNITS[toks[k]] ?? SIZES[toks[k]]
  if (u) return { unit: u, len: 1 }
  const v = UNITS[toks[k + 1]]
  if (!v || !(BIG.has(toks[k]) || SMALL.has(toks[k]))) return null
  // Big or small spoons have names (tbsp, tsp); any other unit keeps the size word: "chinna karandi" is a small ladle.
  return { unit: v === 'spoon' ? (BIG.has(toks[k]) ? 'tbsp' : 'tsp') : `${BIG.has(toks[k]) ? 'big' : 'small'} ${v}`, len: 2 }
}

// Approximate amounts the app asks about: the heart of "ask, never guess".
const VAGUE = new Set([
  'konjam', 'கொஞ்சம்', 'pidi', 'பிடி', 'thoda', 'thodi', 'thoda sa', 'थोड़ा', 'थोड़ी', 'थोडा', 'थोडी',
  'andaza', 'andaz', 'andaaz', 'अंदाज़ा', 'अंदाजा', 'अंदाज़', 'pinch', 'chutki', 'चुटकी', 'chitikai', 'சிட்டிகை', 'mutthi', 'muthi', 'मुट्ठी',
  'little', 'some', 'handful', 'bit',
  // "elumichai alavu puli" (lemon-sized tamarind), "swad anusar" (to taste): sizes, not amounts.
  'alavu', 'அளவு', 'anusar', 'अनुसार', 'taste', 'ruchikku', 'ருசிக்கு', 'thevaikku', 'தேவைக்கு',
  'jitna', 'jitni', 'जितना', 'जितनी', 'zara', 'jara', 'ज़रा', 'जरा', 'andaaze', 'अंदाज़े', 'अंदाजे',
  'konja', 'கொஞ்ச', 'கொஞ்சமா', 'konjoondu', 'கொஞ்சூண்டு',
  // "chammach ki nok", "spoon nuni": a spoon's tip. "ek dhaar tel": a drizzle.
  'nok', 'नोक', 'nuni', 'நுனி', 'dhaar', 'dhar', 'धार',
  'sittikai', 'sitikai', 'chittikai',
  // Written Tamil, as typed: "சிறிதளவு மஞ்சள்", "கைப்பிடி கொத்தமல்லி", "காரத்திற்கேற்ப" (to your spice level).
  'siridhu', 'siridhalavu', 'சிறிது', 'சிறிதளவு', 'kaipidi', 'கைப்பிடி', 'karathukku', 'kaarathukku', 'காரத்துக்கு', 'காரத்திற்கேற்ப',
])
const LIKE = new Set(['alavu', 'அளவு', 'jitna', 'jitni', 'जितना', 'जितनी'])
// "thodi der pakao", "konjam neram": a little time, not a little of something. Exact pairs, because
// "der" is feminine: masculine "थोड़ा देर" is Safari mishearing "thoda jeera", so it is still asked about.
const WHILE = new Set(['thodi der', 'थोड़ी देर', 'zara der', 'ज़रा देर', 'jara der', 'जरा देर', 'konjam neram', 'கொஞ்சம் நேரம்', 'konja neram', 'கொஞ்ச நேரம்'])
const awhile = (toks: string[], k: number) => WHILE.has(`${toks[k]} ${toks[k + 1]}`)

// Amounts of time, not of food: "rendu nimisham" is 2 minutes, not 2 of something.
export const TIME: Record<string, 'sec' | 'min' | 'hour' | 'night' | 'whistle' | 'boil'> = {
  // "do ubaal aane do", "rendu kodhi": count of boils.
  ubaal: 'boil', ubal: 'boil', 'उबाल': 'boil', 'उबाले': 'boil', kodhi: 'boil', 'கொதி': 'boil',
  minute: 'min', minutes: 'min', min: 'min', mins: 'min', nimisham: 'min', nimidam: 'min', 'நிமிஷம்': 'min', 'நிமிடம்': 'min', 'நிமிஷத்துக்கு': 'min', 'मिनट': 'min',
  hour: 'hour', hours: 'hour', ghanta: 'hour', ghante: 'hour', ghanton: 'hour', 'घंटा': 'hour', 'घंटे': 'hour', 'घंटों': 'hour', mani: 'hour', 'மணி': 'hour',
  second: 'sec', seconds: 'sec', sec: 'sec', secs: 'sec', 'सेकंड': 'sec', 'செகண்ட்': 'sec', nodi: 'sec', 'நொடி': 'sec',
  // Soaks: "ek raat bhigo do", "oru rathiri ooravechu".
  night: 'night', nights: 'night', raat: 'night', 'रात': 'night', rathiri: 'night', 'ராத்திரி': 'night', iravu: 'night', 'இரவு': 'night',
  whistle: 'whistle', whistles: 'whistle', visil: 'whistle', 'விசில்': 'whistle', seeti: 'whistle', 'सीटी': 'whistle',
}
// Words beside a number that are never an ingredient name.
const NOT_NAMES = new Set([
  'times', 'baar', 'बार', 'thadavai', 'தடவை', 'people', 'log', 'लोग', 'peru', 'பேரு', 'pan', 'cooker', 'kukkar',
  'athula', 'adhula', 'அதுல', 'usme', 'isme', 'उसमें', 'इसमें', 'innaiku', 'இன்னைக்கு', 'aaj', 'आज', 'appuram', 'அப்புறம்',
  'phir', 'फिर', 'aur', 'और', 'and', 'then', 'mein', 'में', 'la', 'ku',
  // Common cooking verbs, so "oru spoon podunga" is not an ingredient called podunga.
  'podu', 'podunga', 'podanum', 'pottu', 'podavum', 'போடுங்க', 'போடணும்', 'போட்டு', 'sethu', 'serthu', 'சேர்த்து', 'vidunga', 'vidanum', 'vittu', 'vechu', 'vachu', 'வெச்சு', 'வச்சு', 'வைத்து',
  'daalo', 'dalo', 'daal', 'daalein', 'डालो', 'डालें', 'डाल', 'milao', 'मिलाओ', 'karo', 'करो', 'lo', 'लो', 'pakao', 'पकाओ',
  'kaat', 'kaato', 'काट', 'काटो', 'narukku', 'narukkunga', 'நறுக்கு', 'நறுக்குங்க', 'போடு',
  'narukki', 'நறுக்கி', 'vadhakku', 'vadhakki', 'வதக்கு', 'வதக்கி', 'arachu', 'அரைச்சு', 'oothu', 'oothi', 'ஊத்து', 'ஊத்தி',
  'kilaru', 'கிளறு', 'kilari', 'கிளறி', 'bhuno', 'भूनो', 'bhun', 'भून', 'pees', 'पीस', 'ubalo', 'उबालो', 'chalao', 'चलाओ',
  // Elders talk to the asker ("arai spoon, thambi") and link steps ("oru spoon vanthuttu").
  'thambi', 'தம்பி', 'kanna', 'கண்ணா', 'chellam', 'செல்லம்', 'da', 'டா', 'di', 'டி', 'pa', 'பா',
  'der', 'देर', 'neram', 'நேரம்',
  'vanthu', 'vandhu', 'vanthuttu', 'vandhuttu', 'vanditu', 'வந்து', 'வந்துட்டு',
  'beta', 'बेटा', 'beti', 'बेटी', 'bhai', 'भाई', 'ji', 'जी', 're', 'रे',
])
// "oru paathiram la thanni": the 1 counts the vessel, not the water. Prefixes, so "kadaila" matches.
// "pan" is exact, or it would catch "paneer".
const vessel = (w?: string) => !!w && (w === 'pan' || w === 'பேன்' || w === 'पैन'
  || /^(kadai|kadhai|கடாய|कढ़ाई|paathiram|pathiram|பாத்திர|bartan|बर्तन|vanali|vaanali|வாணலி|cooker|kukkar|குக்கர்|कुकर|tawa|tava|தவா|तवा|mixie|mixi|மிக்ஸி|मिक्सी|patila|patile|पतील|bhagona|bhagone|भगोन)/.test(w))
const notName = (w?: string) => !w || num(w) !== undefined || !!UNITS[w] || !!TIME[w] || VAGUE.has(w) || NOT_NAMES.has(w) || FILLER.has(w) || OOPS.has(w) || vessel(w)

// A number answered with a size word ("oru pidi") keeps that size; it is not a spoon.
const SIZES: Record<string, string> = {
  pidi: 'handful', 'பிடி': 'handful', mutthi: 'handful', muthi: 'handful', 'मुट्ठी': 'handful', handful: 'handful',
  chitikai: 'pinch', 'சிட்டிகை': 'pinch', chutki: 'pinch', 'चुटकी': 'pinch', pinch: 'pinch',
  sittikai: 'pinch', sitikai: 'pinch', chittikai: 'pinch',
}

// Cook mode commands. Tamil-script forms too, because ta-IN speech writes English words in Tamil script.
const NEXT = ['next', 'aduthu', 'adutha', 'அடுத்து', 'அடுத்தது', 'நெக்ஸ்ட்', 'aage', 'agla', 'आगे', 'अगला', 'नेक्स्ट']
const BACK = ['back', 'previous', 'munnadi', 'pinnadi', 'முன்னாடி', 'பின்னாடி', 'பேக்', 'peeche', 'pichla', 'पीछे', 'पिछला', 'बैक']
const REPEAT = ['repeat', 'again', // திரும்பச்: the joined form of "திரும்ப சொல்லுங்க", else its சொல்லுங்க reads as carry on.
  'thirumba', 'திரும்ப', 'திரும்பச்', 'ரிப்பீட்', 'phir se', 'dobara', 'फिर से', 'दोबारा', 'रिपीट']
// Not பாஸ் for "pause": it is also "boss", and these match anywhere in a line.
const PAUSE = ['stop', 'wait', 'pause', 'ruko', 'ruk jao', 'thehro', 'रुको', 'रुक जाओ', 'ठहरो', 'nillu', 'nillunga', 'நில்லு', 'நில்லுங்க', 'ஸ்டாப்', 'வெயிட்', 'स्टॉप', 'वेट', 'पॉज़', 'पॉज']
// Checked last, so "thirumba sollunga" stays repeat and "chalo aage" stays next.
const RESUME = ['continue', 'resume', 'play', 'chalo', 'चलो', 'bolo', 'बोलो', 'sollunga', 'sollu', 'சொல்லுங்க', 'சொல்லு', 'கண்டினியூ', 'ப்ளே', 'कंटिन्यू', 'प्ले']
const COMMANDS = { pause: PAUSE, resume: RESUME, next: NEXT, back: BACK, repeat: REPEAT }
// Mid-call "wait a moment", said to a visitor or into the phone. Whole line only: "konjam irunga" was read as a vague
// amount of an ingredient "irunga". Not "oru nimisham" or "ek minute" alone: those are also cooking times.
const HOLD = ['konjam irunga', 'konjo irunga', 'irunga', 'oru nimisham irunga', 'கொஞ்சம் இருங்க', 'இருங்க', 'ஒரு நிமிஷம் இருங்க',
  'rukiye', 'thoda rukiye', 'ek minute rukiye', 'ruko', 'ruk jao', 'रुकिए', 'थोड़ा रुकिए', 'एक मिनट रुकिए', 'रुको', 'रुक जाओ',
  'wait', 'one minute wait', 'வெயிட்', 'वेट']
const ADDRESS = ['pa', 'da', 'ma', 'ji', 'beta', 'kanna', 'பா', 'மா', 'கண்ணா', 'बेटा']
// "Hello hello, kekkudha?": elders check the line before they talk. Whole line only, so it never becomes step 1.
const HELLO = ['hello', 'helo', 'hallo', 'ஹலோ', 'ஹெலோ', 'हेलो', 'हैलो', 'हलो']
const HEAR = ['kekkudha', 'kekudha', 'kekkutha', 'kekutha', 'கேக்குதா', 'கேட்குதா', 'கேக்குதா இல்லையா', 'en voice kekkudha', 'என் வாய்ஸ் கேக்குதா',
  'aawaz aa rahi hai', 'awaaz aa rahi hai', 'awaz aa rahi hai', 'aawaz aa rahi', 'awaaz aa rahi', 'आवाज़ आ रही है', 'आवाज आ रही है', 'आवाज़ आ रही', 'आवाज आ रही',
  'meri aawaz aa rahi hai', 'meri awaaz aa rahi hai', 'मेरी आवाज़ आ रही है', 'मेरी आवाज आ रही है', 'sunai de raha hai', 'सुनाई दे रहा है', 'sun rahe ho', 'सुन रहे हो',
  'can you hear me', 'audible']
// Both sides drop fillers the same way: FILLER holds "hai" (from "theek hai").
const bare = (s: string) => tokens(s).filter(t => !FILLER.has(t) && !ADDRESS.map(norm).includes(t) && t !== 'kya' && t !== 'क्या')
export const checksLine = (text: string) => {
  const w = bare(text), rest = w.filter(t => !HELLO.map(norm).includes(t))
  return (rest.length < w.length && !rest.length) || HEAR.some(h => bare(h).join(' ') === rest.join(' '))
}
/** A whole line asking the call to wait, with fillers and one word to the listener allowed ("haan, rukiye beta"). */
export const holds = (text: string) => {
  const w = tokens(text).filter(t => !FILLER.has(t))
  if (w.length > 1 && ADDRESS.map(norm).includes(w[w.length - 1])) w.pop()
  return HOLD.map(norm).includes(w.join(' '))
}
/** Whether a line holds a command's word anywhere: a step that says "aduthu" can echo it. */
export const mentions = (text: string, c: keyof typeof COMMANDS | 'done') => hasPhrase(text, c === 'done' ? DONE : COMMANDS[c])
/** Cook mode's last step: "ho gaya" ends the cook. A short line only, as in the call; not "bas", which also means stop. */
export const finished = (text: string) => isCommand(text, DONE)
export const command = (text: string): 'pause' | 'resume' | 'next' | 'back' | 'repeat' | null =>
  hasPhrase(text, PAUSE) ? 'pause' : hasPhrase(text, REPEAT) ? 'repeat' : hasPhrase(text, NEXT) ? 'next' : hasPhrase(text, BACK) ? 'back' : hasPhrase(text, RESUME) ? 'resume' : null
// Cook mode: the reader asks the card for an amount instead of scrolling back with wet hands.
const HOW_MUCH = ['evvalavu', 'evlo', 'evvlo', 'ethana', 'எவ்வளவு', 'எவ்ளோ', 'எத்தனை', 'kitna', 'kitni', 'kitne', 'कितना', 'कितनी', 'कितने', 'how much', 'how many']
/** "uppu evvalavu?": the key of the card ingredient asked about, or null. */
export function amountAsked(text: string, lang: Lang, keys: string[]): string | null {
  if (!hasPhrase(text, HOW_MUCH)) return null
  return extract(text, lang, 0).map(x => x.key).find(k => keys.includes(k)) ?? null
}
/** How many stop words a line holds, so cook mode can tell the elder's "ruko" from the asker's. */
export const pauses = (text: string) => {
  const t = ` ${norm(text)} `
  let n = 0
  for (const p of PAUSE) {
    const needle = ` ${norm(p)} `
    // Step back one char so "ruko ruko" shares its middle space and counts twice.
    for (let i = t.indexOf(needle); i >= 0; i = t.indexOf(needle, i + needle.length - 1)) n++
  }
  return n
}

// English words appear in each script too: speech engines write "ok" as ஓகே or ओके.
const DONE = ['done', 'finish', 'finished', 'டன்', 'डन', 'mudinjidhu', 'mudinjathu', 'mudinchidhu', 'mudinjiduchu', 'mudinjichu', 'mudinjuchu', 'mudinjiruchu', 'mudinjuduchu', 'முடிஞ்சது', 'முடிஞ்சிச்சு', 'முடிஞ்சிடுச்சு', 'முடிஞ்சிருச்சு', 'முடிஞ்சுடுச்சு', 'முடிஞ்சுது', 'முடிந்தது', 'முடிஞ்சிது', 'bas ho gaya', 'ho gaya', 'ho gayi', 'ho gai', 'khatam', 'हो गया', 'हो गई', 'हो गयी', 'बस हो गया', 'खत्म', 'ख़त्म', 'that is all', "that's all"]
const YES = ['yes', 'ok', 'okay', 'எஸ்', 'ஓகே', 'यस', 'ओके', 'aama', 'aamaa', 'aamam', 'ama', 'aam', 'ஆம்', 'ஆமாங்க', 'ஆமா', 'ஆமாம்', 'sari', 'சரி', 'haan', 'haa', 'ha', 'bilkul', 'बिल्कुल', 'han', 'हाँ', 'हां', 'हा', 'ji', 'जी', 'theek hai', 'ठीक है']
const NO = ['no', 'நோ', 'नो', 'illa', 'illai', 'இல்ல', 'இல்லை', 'innum', 'இன்னும்', 'nahi', 'nahin', 'नहीं', 'नही', 'abhi nahi', 'अभी नहीं']
// End words that are also common mid-recipe ("bas do minute aur"), so they count only as the whole line.
const DONE_ALONE = ['bas', 'बस', 'bas itna hi', 'itna hi', 'बस इतना ही', 'इतना ही', 'avlo dhaan', 'avlo dhan', 'avvalavu dhaan', 'அவ்வளவு தான்', 'அவ்வளவுதான்', 'அவ்ளோ தான்', 'அவ்ளோதான்', 'அவ்வளோ தான்', 'அவ்வளோதான்', 'avvalo dhaan']
// Can also open a sentence after the last step. Not "bas" or "itna hi": "itna hi namak" is "this much salt".
const DONE_END = DONE_ALONE.filter(d => !['bas', 'बस', 'itna hi', 'इतना ही'].includes(d))
// "That's all" is said many ways: அவ்ளோ தா, அவ்வளவு தான், avlo thaan, avalo dha. The shape is matched, not each spelling,
// and a word to the asker may follow ("avlo thaan pa").
const THATS_ALL = /^(அவ்(ள|வள)(ோ|வு) ?தா(ன்)?|avv?a?l(o|avu) ?(dh|th)aa?n?)( (pa|da|di|ma|thambi|kanna|பா|டா|டி|மா|தம்பி|கண்ணா))?$/
const thatsAll = (text: string) => THATS_ALL.test(tokens(text).filter(w => !FILLER.has(w)).join(' '))
// "ore oru spoon" (just one spoon): words that can sit in a line that is only an amount.
const ONLY = new Set(['ore', 'ஒரே', 'just', 'only', 'sirf', 'सिर्फ', 'bas', 'बस', 'mattum', 'மட்டும்'])
// "oru elumichai alavu" as an answer: the size is a thing, not a spoon.
const SIZE_NAME: Record<string, string> = { elumichai: 'lemon', 'எலுமிச்சை': 'lemon', 'எலுமிச்சம்': 'lemon', nimbu: 'lemon', neembu: 'lemon', 'नींबू': 'lemon', 'निंबू': 'lemon', nellikai: 'gooseberry', 'நெல்லிக்காய்': 'gooseberry', supari: 'betel nut', 'सुपारी': 'betel nut',
  paaku: 'betel nut', 'பாக்கு': 'betel nut', matar: 'pea', 'मटर': 'pea', pattani: 'pea', 'பட்டாணி': 'pea', akhrot: 'walnut', 'अखरोट': 'walnut' }
// Not bare "change" or "wrong": "colour change aagum" would delete the last line.
const CHANGE = ['change that', 'maathu', 'maattu', 'mathu', 'மாத்து', 'மாற்று', 'badlo', 'बदलो', 'badal do', 'बदल दो', 'galat', 'गलत']

const norm = (s: string) =>
  // A full stop splits words but not "1.5". Engines and typing write amounts many ways: Devanagari and Tamil
  // digits, "2tsp", "1/2", "½", "1 1/2". All become plain digits ("1 1/2" is 1.5, not ½).
  s.normalize('NFC').toLowerCase()
    .replace(/[०-९]/g, d => String(d.charCodeAt(0) - 0x0966)).replace(/[௦-௯]/g, d => String(d.charCodeAt(0) - 0x0be6))
    .replace(/(\d)(tsp|tbsp|gms?|g|kgs?|ml|ltrs?|cups?|spoons?)\b/g, '$1 $2')
    .replace(/(\d+)\/(\d+)/g, (m, a: string, b: string) => (+b ? String(+a / +b) : m))
    .replace(/(\d*)([¼½¾])/g, (_, d: string, f: string) => ` ${(d ? +d : 0) + ({ '¼': 0.25, '½': 0.5, '¾': 0.75 } as Record<string, number>)[f]} `)
    .replace(/\b(\d+)\s+(0\.\d+)\b/g, (_, a: string, b: string) => String(+a + +b)).replace(/[,!?;:"'()।॥\-–]/g, ' ').replace(/\.(?!\d)|(?<!\d)\./g, ' ').replace(/\s+/g, ' ').trim()

// "oru kai pidi" is "oru pidi": the "hand" word is dropped before a handful word.
// Pav is ¼ only in "pav kilo"; elsewhere it is a unit or bread (see PAV).
// Gnani hears "சிட்டிகை" (a pinch) as "city கை".
// Engines split "teaspoon" in two: "tea spoon", "டீ ஸ்பூன்", "टी स्पून".
const tokens = (s: string) => norm(s).replace(/(^| )city (?:கை|kai)(?= |$)/g, '$1சிட்டிகை')
  .replace(/(^| )(tea|டீ|टी|table|டேபிள்|टेबल) ?(spoons?|ஸ்பூன்|स्पून)(?= |$)/g, (_, b: string, w: string) => `${b}${/^(tea|டீ|टी)$/.test(w) ? 'tsp' : 'tbsp'}`).split(' ')
  .filter((w, k, a) => w && !((w === 'kai' || w === 'கை') && SIZES[a[k + 1]] === 'handful'))
  // "ek chammach bhar ke", "one heaped spoon": a fullness word beside a unit is dropped, so the amount fits the window.
  // ponytail: the card loses "heaped"; keep it in the unit if cooks rely on it.
  .filter((w, k, a) => !(FULL.has(w) && (UNITS[a[k - 1]] || UNITS[a[k + 1]])) && !((w === 'ke' || w === 'के') && FULL.has(a[k - 1]) && UNITS[a[k - 2]]))
  .map((w, k, a) => (PAV.has(w) && UNITS[a[k + 1]] === 'kg' ? '0.25' : w === 'sombu' && ['water', 'milk'].includes(matchAt(a, k + 1)?.entry.key ?? '') ? 'சொம்பு' : w))
const FULL = new Set(['bhar', 'bhara', 'bhari', 'bhare', 'भर', 'भरा', 'भरी', 'भरे', 'level', 'heaped', 'heaping', 'full', 'fulla', 'nirambi', 'நிரம்பி'])
const FILLER = new Set([...YES, ...NO, 'umm', 'um', 'hmm', 'hm', 'ம்ம்', 'ம்', 'accha', 'acha', 'achha', 'अच्छा', 'हम्म', 'toh', 'तो'].flatMap(p => norm(p).split(' ')))
// Not "innum": "rendu spoon innum oru spoon" adds a spoon, it does not correct one.
const NEG = new Set(['no', 'illa', 'illai', 'இல்ல', 'இல்லை', 'nahi', 'nahin', 'नहीं', 'नही'])
// Wispr Flow's "backtrack" words, as elders mix them in: "rendu spoon sorry moonu spoon" is 3.
const OOPS = new Set([...NEG, 'actually', 'sorry', 'wait', 'i', 'mean', 'matlab', 'मतलब', 'सॉरी', 'एक्चुअली', 'वेट', 'சாரி', 'ஸாரி', 'ஆக்சுவலி', 'வெயிட்'])

// "moonu spoon illa illa naalu spoon" is a spoken self-correction: the later amount wins.
function unsay(toks: string[]): string[] {
  for (let j = 0; j < toks.length; j++) {
    if (num(toks[j]) === undefined) continue
    const neg = j + 1 + (unitAt(toks, j + 1)?.len ?? 0)
    let k = neg
    while (OOPS.has(toks[k])) k++
    if (k > neg && num(toks[k]) !== undefined) return unsay([...toks.slice(0, j), ...toks.slice(k)])
  }
  return toks
}

const hasPhrase = (text: string, list: string[]) => {
  const t = ` ${norm(text)} `
  return list.some(p => t.includes(` ${norm(p)} `))
}

// Cooks say "pyaaz ho gaya, ab tamatar daalo" mid-recipe, so a command counts only as a short
// line of its own: the phrase, fillers ("sari, mudinjathu"), and at most 2 other words.
const isCommand = (text: string, list: string[]) => {
  const t = ` ${norm(text)} `
  const p = list.map(norm).find(x => t.includes(` ${x} `))
  return !!p && tokens(t.replace(` ${p} `, ' ')).filter(w => !FILLER.has(w)).length <= 2
}
const isAlone = (text: string, list: string[]) => list.map(norm).includes(tokens(text).filter(w => !FILLER.has(w)).join(' '))

// Speech engines spell a word as it is said: Gnani wrote ஜீரகம் for சீரகம், பன்னீர் for பனீர், மிளகாத்தூள் for மிளகாய்த்தூள்.
// Spoken Tamil drops a final ய் (மிளகா, தேங்கா) and a mid-word ை (கடலப்பருப்பு, வெண்டக்கா).
// A final ை stays: எண்ணை would fold to என்ன (what).
// Both sides fold to one spelling before they are compared. Vowels stay, so கொடமிளகாய் still needs its own alias.
// English letters too, after indic-soundex's rewrites: aloo, aalu and alu are one word, so are dhaniya and daniya.
// Not g/k: JioSaavn found that swap Tamil-only. NO_FOLD keeps three foods apart from words they would become:
// paal (milk) from pal (garlic clove), meen (fish) from min (minute), illai (no) from ilai (leaf).
const NO_FOLD = new Set(['paal', 'meen', 'illai'])
const latinFold = (w: string) => w.replace(/zh/g, 'l').replace(/w/g, 'v').replace(/q/g, 'k').replace(/z/g, 'j').replace(/chh/g, 'ch')
  .replace(/([bdtkgjp])h/g, '$1').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/([a-z])\1/g, '$1')
const fold = (w: string) => /^[a-z]+$/.test(w) ? (NO_FOLD.has(w) ? w : latinFold(w)) : w
  .replace(/[ஜஸஷ]/g, 'ச').replace(/[ணந]/g, 'ன').replace(/[ளழ]/g, 'ல').replace(/ற/g, 'ர')
  .replace(/ய்(?=[க-ஹ]|$)/g, '').replace(/ை(?=[க-ஹ])/g, '').replace(/([க-ஹ])்\1/g, '$1')
  .replace(/़/g, '').replace(/ँ/g, 'ं')

// Tamil script inflects (வெல்லத்தை), so script aliases of 3+ letters match as prefixes.
function matchAt(toks: string[], i: number): { entry: Entry; len: number } | null {
  const tok = toks[i]
  if (!tok) return null
  if ((tok === 'daal' || tok === 'dal') && PUT.has(toks[i + 1])) return null
  const ftok = fold(tok)
  if (NOT_FOOD.some(w => ftok.startsWith(fold(w)))) return null
  // Exact and two-word matches beat prefixes, so "दालचीनी" is cinnamon, not "दाल".
  for (const entry of INGREDIENTS) {
    for (const alias of entry.aliases) {
      const a = alias.normalize('NFC').split(' ').map(fold)
      if (a.length === 2 ? ftok === a[0] && fold(toks[i + 1] ?? '') === a[1] : ftok === a[0]) return { entry, len: a.length }
    }
  }
  // The longest prefix wins, so பாலக்கீரை is palak (பாலக்), not milk (பால்), whatever the list order.
  let best: { entry: Entry; len: number } | null = null, bestLen = 0
  for (const entry of INGREDIENTS) {
    for (const alias of entry.aliases) {
      const a = alias.normalize('NFC')
      if (a.includes(' ') || a.length <= bestLen) continue
      // Romanised: plurals only, so "daalo" (put in) is not "daal".
      const isScript = /[^a-z0-9 ]/.test(a)
      // Plus Tamil "in" endings: "neyyila" is in ghee, "ennaila" in oil.
      // Tamil drops the final ் before an ending (எண்ணெய் → எண்ணெயில), so the prefix leaves it off.
      const stem = isScript && a.endsWith('்') ? a.slice(0, -1) : a
      // A folded stem is shorter, so it needs 4 letters: "வெல" (from வெல்ல) would catch வெள்ளை (white).
      const fstem = fold(stem)
      if (isScript ? (stem.length >= 3 && tok.startsWith(stem)) || (fstem.length >= 4 && ftok.startsWith(fstem)) : ftok === fstem + 's' || ftok === fstem + 'es' || (fstem.length >= 3 && /^(y?ila|la|le|il|yil)$/.test(ftok.slice(fstem.length)) && ftok.startsWith(fstem))) { best = { entry, len: 1 }; bestLen = a.length }
    }
  }
  return best
}

// A range counts as its upper number, so plurals and "is this an amount?" checks still work.
const num = (t: string) => (/^\d+(\.\d+)?$/.test(t) ? Number(t) : RANGE.test(t) ? Number(t.split('-')[1]) : NUMBERS[t])
const showQty = (t: string, unit?: string) => {
  const r = RANGE.exec(t)
  // A fixed weight, so it is converted: "aadha pav" is 125 g.
  if (unit === 'pav') return r ? `${Number(r[1]) * 250}-${Number(r[2]) * 250} g` : `${num(t)! * 250} g`
  return r ? `${formatQty(Number(r[1]))}-${formatQty(Number(r[2]), unit)}` : formatQty(num(t)!, unit)
}

/** Every number in a line: digits in any of our scripts, fractions, and spoken number words. */
/** A line that only lists foods and amounts ("5 urulaikizhangu"): the ingredient list already holds all of it. */
export function listOnly(text: string): boolean {
  const t = ranges(joinNums(tokens(text)))
  for (let k = 0; k < t.length; k++) {
    const m = matchAt(t, k)
    if (m) { k += m.len - 1; continue }
    if (num(t[k]) === undefined && !UNITS[t[k]] && !FILLER.has(t[k]) && !ONLY.has(t[k])) return false
  }
  return t.length > 0
}

export function numbersIn(text: string): Set<number> {
  // norm() reads digits the way the parser does: "1/4" is 0.25, not 1 and 4, so a tidied "1/4 spoon" matches "kaal spoon".
  const out = new Set<number>()
  for (const m of norm(text).matchAll(/\d+(\.\d+)?/g)) out.add(Number(m[0]))
  // Words, and "saade teen" joined into 3.5; plain digits came from the line above.
  for (const w of joinNums(tokens(text))) if (NUMBERS[w] !== undefined) out.add(NUMBERS[w]); else if (/^\d+(\.\d+)?$/.test(w)) out.add(Number(w))
  return out
}

type Qty = { std: string | null; vague: boolean; from: number }

// A bare number after the ingredient counts only right after it ("thakkali rendu")
// and not before another ingredient, so "manga pachadi, rendu maanga" stays right.
// ponytail: "aloo do gobhi ek" stays ambiguous (speech has no commas); number-first wins.
function qtyIn(toks: string[], start: number, end: number, forward: boolean): Qty | null {
  for (let k = start; k < end; k++) {
    // Before the ingredient, the nearest amount wins: "paneer 200 gram, 2 tamatar" is 2 tomatoes.
    const j = forward ? k : start + end - 1 - k
    const t = toks[j]
    // "elumichai alavu": the word before "alavu" is the size, so the quote keeps it.
    // "do chutki": a number before a size word makes it an amount, read on the next pass.
    // "aadha pav": a unit that is also a number word, after a number, is the unit.
    if (!forward && SIZES[t] && j > start && num(toks[j - 1]) !== undefined) continue
    if (awhile(toks, j)) continue
    if (VAGUE.has(t)) return forward && matchAt(toks, j + 1) ? null : { std: null, vague: true, from: !forward && LIKE.has(t) && j > start ? j - 1 : j }
    const n = num(t)
    if (n !== undefined) {
      // Before an ingredient, the word after the number may be the ingredient itself ("chaar kali mirch").
      const unit = forward || j + 1 < end ? unitAt(toks, j + 1)?.unit : undefined
      if (TIME[toks[j + 1]] || vessel(toks[j + 1])) continue
      if (forward && !unit && (j !== start || matchAt(toks, j + 1) || VAGUE.has(toks[j + 1]))) continue
      // "beans pottu arai spoon manjal": past a verb, an amount right before another food is that food's.
      if (forward && j !== start && matchAt(toks, j + 1 + (unitAt(toks, j + 1)?.len ?? 0))) continue
      return { std: showQty(t, unit), vague: false, from: j }
    }
  }
  return null
}

const TIME_LABEL = { sec: 'sec', min: 'min', hour: 'hour', night: 'night', whistle: 'whistle', boil: 'boil' } as const
/** Timings said in a line ("teen seeti" → "3 whistles"), shown beside the step so a mistake elsewhere cannot hide them. */
export function timesIn(text: string): { n: number; label: string }[] {
  const toks = ranges(joinNums(tokens(text)))
  return toks.flatMap((w, k) => {
    const n = num(w), t = TIME[toks[k + 1]]
    return n !== undefined && t ? [{ n, label: showQty(w, TIME_LABEL[t]) }] : []
  })
}

// Heat and doneness signs: often worth more than the amount. "said" are the speaker's words, narrow so a
// stray word ("kammi namak") is no cue; "kept" adds what a tidied step may say instead, in any reading.
const CUES: Record<string, { said: string[]; kept: string[] }> = {
  low: { said: ['sim', 'सिम', 'சிம்', 'dheemi', 'dhimi', 'dheeme', 'dhime', 'धीमी', 'धीमे', 'low flame', 'low heat', 'slow flame', 'siru thee', 'சிறு தீ', 'சிறுதீ'],
    kept: ['simmer-', 'low', 'slow-', 'gentle-', 'குறைந்த', 'குறைவான'] },
  high: { said: ['tez aanch', 'tej aanch', 'तेज़ आंच', 'तेज आंच', 'तेज़ आँच', 'तेज आँच', 'high flame', 'full flame', 'periya thee', 'பெரிய தீ', 'அதிக தீ'],
    kept: ['high', 'tez', 'tej', 'तेज़', 'तेज', 'அதிக'] },
  oil: { said: ['tel chhod-', 'tel chod-', 'तेल छोड़', 'तेल छोड', 'oil separat-', 'oil leaves', 'tel alag', 'तेल अलग', 'ennai pirin-', 'ennai thaniya-', 'எண்ணெய் பிரி', 'எண்ணெய் தனியா'],
    kept: ['separat-', 'releas-', 'alag', 'अलग', 'chhod-', 'chod-', 'छोड़', 'छोड', 'pirin-', 'பிரி', 'தனியா'] },
  raw: { said: ['pacha vasan-', 'pachai vasan-', 'பச்சை வாசனை', 'பச்ச வாசனை', 'kachi mehak', 'kachchi mehak', 'kacchi mahak', 'कच्ची महक', 'kachapan-', 'कच्चापन', 'raw smell'],
    kept: ['raw', 'smell-', 'vasan-', 'வாசனை', 'mehak-', 'mahak-', 'महक', 'gandh', 'गंध'] },
  splutter: { said: ['vedich-', 'vedikk-', 'vedi-', 'வெடிக்க', 'வெடிச்', 'வெடித்', 'chatakn-', 'चटकन', 'चटकने', 'tadakn-', 'तड़कन', 'तड़कने', 'phootn-', 'phutn-', 'फूटन', 'फूटने', 'splutter-', 'crackl-'],
    kept: ['sputter-', 'pop-', 'burst-', 'chatak-', 'चटक', 'tadak-', 'तड़क', 'phoot-', 'फूट', 'வெடி'] },
  string: { said: ['ek taar', 'एक तार', 'do taar', 'दो तार', 'kambi padh-', 'kambi pad-', 'கம்பி பதம்', 'கம்பி பத', 'one string', 'string consistency'],
    kept: ['string-', 'thread-', 'taar', 'तार', 'kambi', 'கம்பி'] },
  colour: { said: ['golden', 'sunehr-', 'sunahr-', 'सुनहर', 'ponniram', 'pon niram', 'பொன்னிற', 'பொன் நிற'],
    kept: ['gold-', 'brown-', 'सुनहर', 'ponn-', 'பொன்', 'colour', 'color', 'niram', 'நிற', 'रंग', 'rang'] },
  // Written Tamil recipes say these where English ones give minutes: "மிதமான தீ", "வாசனை வரும்", "கெட்டி ஆகும் வரை".
  medium: { said: ['medium flame', 'medium heat', 'madhyam aanch', 'मध्यम आंच', 'मध्यम आँच', 'mithamana thee', 'மிதமான'],
    kept: ['medium', 'moderate', 'madhyam', 'मध्यम', 'மிதமான', 'நடுத்தர'] },
  aroma: { said: ['vasanai vara-', 'vaasanai vara-', 'vasanai van-', 'vaasanai van-', 'வாசனை வர', 'வாசனை வந்', 'manam vara-', 'மணம் வர', 'khushboo aa-', 'khushbu aa-', 'खुशबू आ', 'aroma comes', 'till fragrant',
    // Hebbar's Hindi: "dal ko khushbudar hone tak bhunein".
    'khushbudar', 'khushboodar', 'खुशबूदार', 'ख़ुशबू आ', 'ख़ुशबूदार', 'aromatic'],
    kept: ['aroma-', 'fragran-', 'khushb-', 'खुशबू', 'vasan-', 'vaasan-', 'வாசனை', 'மணம்', 'manam'] },
  thick: { said: ['ketti-', 'கெட்டி', 'gaadha', 'gadha', 'gaadhi', 'गाढ़ा', 'गाढ़ी', 'गाढा'],
    kept: ['thick-', 'gaadh-', 'गाढ़', 'गाढ', 'கெட்டி', 'ketti-'] },
}
// A spelling matches at a word start. A Latin one must end the word too, or "sim" would catch "simla mirch";
// a trailing "-" marks a stem ("tel chhod-" for chhodne). Script inflects, so it is always a stem.
// Romanised spelling varies ("vaasanai", "vasanai"), so both sides fold like ingredient names.
const foldAll = (s: string) => s.split(' ').map(w => fold(w.replace(/-$/, '')) + (w.endsWith('-') ? '-' : '')).join(' ')
const has = (text: string, list: string[]) => {
  const t = foldAll(` ${norm(text)} `)
  return list.map(foldAll).some(w => (w.endsWith('-') ? t.includes(` ${w.slice(0, -1)}`) : /^[a-z ]+$/.test(w) ? t.includes(` ${w} `) : t.includes(` ${w}`)))
}
/** Heat and doneness signs said in a line ("dheemi aanch pe", "tel chhodne tak"). */
export const cuesIn = (text: string) => Object.keys(CUES).filter(c => has(text, CUES[c].said))
/** Whether a tidied step still carries a sign, in its own words or another reading's. */
export const keepsCue = (text: string, cue: string) => has(text, [...CUES[cue].said, ...CUES[cue].kept])

/** A typed amount in the card's style: "1/2 spoon" → "½ spoon", "1 1/2 cup" → "1½ cup". Other fractions stay as typed. */
const GLYPH: Record<string, string> = { '1/2': '½', '1/4': '¼', '3/4': '¾' }
export const typedQty = (s: string) =>
  s.replace(/(?:\b(\d+)\s+)?\b(1\/2|1\/4|3\/4)\b/g, (_, whole: string | undefined, f: string) => `${whole ?? ''}${GLYPH[f]}`)
    .replace(/\b(\d+)\.(5|25|75)\b/g, (_, whole: string, f: string) => `${whole === '0' ? '' : whole}${GLYPH[{ 5: '1/2', 25: '1/4', 75: '3/4' }[f as '5' | '25' | '75']]}`)

export function formatQty(n: number, unit?: string) {
  const whole = Math.floor(n)
  const part = ({ 0.25: '¼', 0.5: '½', 0.75: '¾' } as Record<number, string>)[n - whole]
  const shown = part ? `${whole || ''}${part}` : String(n)
  if (!unit) return shown
  return `${shown} ${unit}${n > 1 && !['g', 'kg', 'ml', 'tsp', 'tbsp', 'padi', 'aazhakku', 'ulakku', 'lota', 'sombu', 'ser', 'tola', 'chhatak', 'dozen'].includes(unit) ? (/(ch|ss|x)$/.test(unit) ? 'es' : 's') : ''}`
}

export type Ingredient = {
  key: string
  en: string
  native: string
  spoken: string
  std: string | null
  vague: boolean
  asked: boolean
  step: number
}

// unlisted: also turn amounts no known ingredient claimed into "check" rows (new steps only,
// so an answer like "थोड़ा मतलब एक चम्मच" never becomes a row).
export function extract(text: string, lang: Lang, step: number, unlisted = false): Ingredient[] {
  // Typed and Wispr Flow text has commas: an amount never crosses one ("vengayam rendu, thakkali moonu").
  // ponytail: browser speech sends no commas, so there the number-first reading still wins.
  const parts = text.split(/[,;।]|\.\s/)
  if (parts.length > 1) return parts.flatMap(p => extract(p, lang, step, unlisted))
  const toks = unsay(ranges(joinNums(tokens(text))))
  const found: Ingredient[] = []
  const used = new Set<number>()
  const claim = (a: number, b: number) => { for (let k = a; k < b; k++) used.add(k) }
  let lastEnd = 0
  const hits: { i: number; m: { entry: Entry; len: number } }[] = []
  for (let i = 0; i < toks.length; i++) {
    const m = matchAt(toks, i)
    if (m && SIZE_REF.has(m.entry.key) && LIKE.has(toks[i + m.len])) continue
    if (m) { hits.push({ i, m }); i += m.len - 1 }
  }
  hits.forEach(({ i, m }, h) => {
    const nextHit = hits[h + 1]?.i ?? toks.length
    const back = qtyIn(toks, Math.max(lastEnd, i - 3), i, false)
    const fwd = back ? null : qtyIn(toks, i + m.len, Math.min(nextHit, i + m.len + 2), true)
    const q = back ?? fwd
    const spokenFrom = back ? back.from : i
    const spokenTo = fwd ? Math.min(nextHit, fwd.from + 1 + (fwd.vague ? 0 : unitAt(toks, fwd.from + 1)?.len ?? 0)) : i + m.len
    found.push({
      key: m.entry.key,
      en: m.entry.en,
      native: m.entry[lang],
      spoken: toks.slice(spokenFrom, spokenTo).join(' '),
      std: q?.std ?? null,
      vague: q?.vague ?? false,
      asked: false,
      step,
    })
    lastEnd = fwd ? spokenTo : i + m.len
    claim(Math.min(spokenFrom, i), Math.max(spokenTo, i + m.len))
  })
  if (!unlisted) return found

  // Names are an open set, amounts a closed one: a number nobody claimed names its
  // neighbour. Word before wins ("pattai rendu"), else the word after ("rendu pattai").
  // ponytail: a filler word beside a number can still become a row; it is marked "check".
  for (let j = 0; j < toks.length; j++) {
    const n = num(toks[j])
    if (n === undefined || used.has(j) || TIME[toks[j + 1]]) continue
    const u = unitAt(toks, j + 1)
    const unit = u?.unit
    const end = j + 1 + (u?.len ?? 0)
    // "bhigo do", "dhak do": after a word, Hindi "do" is the verb "give", not 2.
    const before = !['do', 'दो'].includes(toks[j]) && !used.has(j - 1) && !notName(toks[j - 1])
    const at = before ? j - 1 : !used.has(end) && !notName(toks[end]) ? end : -1
    if (at < 0) continue
    const name = toks[at]
    claim(Math.min(at, j), Math.max(at + 1, end))
    if (found.some(f => f.native === name)) continue
    const [a, b] = at < j ? [at, end] : [j, end + 1]
    found.push({ key: `unlisted-${name}`, en: 'new word, please check', native: name, spoken: toks.slice(a, b).join(' '), std: showQty(toks[j], unit), vague: false, asked: true, step })
  }
  return found
}

// An answer to "how much?" must carry a number; "moonu spoon" → "3 spoons", and a bare
// "moonu" takes the unit the question asked in ("how many tomatoes?" → 3).
export function parseAnswer(text: string, ask: AskIn = 'spoon'): string | null {
  const toks = unsay(ranges(joinNums(tokens(text))))
  for (let j = 0; j < toks.length; j++) {
    const n = num(toks[j])
    // "naalu visil" is how long to cook, not how much.
    if (n !== undefined && LIKE.has(toks[j + 2]) && toks[j + 1]) return `${showQty(toks[j])} ${SIZE_NAME[toks[j + 1]] ?? toks[j + 1]}-sized`
    if (n !== undefined && !TIME[toks[j + 1]] && !vessel(toks[j + 1])) return showQty(toks[j], unitAt(toks, j + 1, true)?.unit ?? ANSWER_UNIT[ask])
  }
  return null
}

export type Session = {
  lang: Lang
  steps: string[]
  ingredients: Ingredient[]
  pending: string | null
  unclear: string | null
  // "Is the recipe finished?" was asked; the next line answers it.
  ending: boolean
  // How many steps the last spoken line became, so "change that" removes the whole line.
  parts?: number
  // The last line was a bare "illa": a cook who pauses after it gives the right amount in the next line.
  oops?: boolean
}

// One breath can hold the whole recipe. A long line becomes steps at sentence ends and at the words
// a speaker uses to move on ("appuram", "phir"). Short pieces stay with the step before.
const MOVE_ON: Record<Lang, string[]> = {
  ta: ['அப்புறம்', 'அதுக்கப்புறம்', 'அதுக்கு', 'பிறகு', 'அடுத்தது', 'appuram', 'apram', 'aprom', 'adhukkappuram', 'piragu', 'then'],
  hi: ['फिर', 'उसके', 'इसके', 'phir', 'fir', 'uske', 'iske', 'then'],
}
export function splitStep(text: string, lang: Lang, typed = false): string[] {
  // Typed text has full stops on purpose, so each sentence is a step at any length. A 1-word piece ("Done.") stays with the one before.
  if (typed) return text.trim().split(/(?<=[.।?!])\s+/).reduce<string[]>((acc, p) => (acc.length && p.split(/\s+/).length < 2 ? [...acc.slice(0, -1), `${acc[acc.length - 1]} ${p}`] : [...acc, p]), []).flatMap(p => splitStep(p, lang))
  const words = text.trim().split(/\s+/)
  if (words.length <= 12) return [text.trim()]
  const parts: string[][] = [[]]
  words.forEach((w, i) => {
    const cur = parts[parts.length - 1]
    const t = norm(w), next = norm(words[i + 1] ?? '')
    // "phir se" is "again", "uske" alone is "his", "adhukku" alone is "for that": only "uske baad", "adhukku appuram" move on.
    const move = MOVE_ON[lang].includes(t) && !(['फिर', 'phir', 'fir'].includes(t) && ['से', 'se'].includes(next))
      && (!['उसके', 'इसके', 'uske', 'iske'].includes(t) || ['बाद', 'baad'].includes(next))
      && (t !== 'அதுக்கு' || next.startsWith('அப்புறம்') || next.startsWith('பிறகு'))
    if (move && cur.length >= 4) parts.push([w])
    else cur.push(w)
    if (/[.।]$/.test(w) && !/\d\.$/.test(w) && cur.length >= 4 && i < words.length - 1) parts.push([])
  })
  const out = parts.filter(p => p.length).reduce<string[][]>((acc, p) => (acc.length && p.length < 4 ? (acc[acc.length - 1].push(...p), acc) : [...acc, p]), [])
  return out.map(p => p.join(' '))
}

export type Reply = { say: string; show: string } | null

export const newSession = (lang: Lang): Session => ({ lang, steps: [], ingredients: [], pending: null, unclear: null, ending: false })

// The amount question is two recorded clips, the name and the ending, so it needs no phone voice.
// A listed ingredient says its own name; a new word repeats the cook's words.
const askName = (i: Ingredient) => (i.key.startsWith('unlisted-') || i.key.startsWith('unclear-') ? i.spoken : i.native)
export const ASK_END: Record<Lang, Record<AskIn, string>> = {
  ta: { spoon: 'எத்தனை ஸ்பூன் இருக்கும்?', count: 'எத்தனை?', cup: 'எத்தனை கப் இருக்கும்?', handful: 'எத்தனை பிடி?', much: 'எவ்வளவு?' },
  hi: { spoon: 'लगभग कितने चम्मच?', count: 'कितने?', cup: 'लगभग कितने कप?', handful: 'कितनी मुट्ठी?', much: 'लगभग कितना?' },
}

export const PROMPTS = {
  ta: {
    greet: (to: string, from: string, dish: string) =>
      from ? `வணக்கம் ${to}! ${from} உங்க ${dish} ரெசிபி கேக்குறாங்க. சொல்லுங்க.` : `வணக்கம் ${to}! இன்னைக்கு என்ன சமையல்? சொல்லுங்க.`,
    ask: (i: Ingredient) => `${askName(i)}, ${ASK_END.ta[askIn(i.key)]}`,
    what: (w: string) => `${w}, எது, எவ்வளவு?`,
    got: 'சரி, எழுதிட்டேன்.',
    again: 'சரி, மறுபடி சொல்லுங்க.',
    thanks: 'நன்றி! ரெசிபி சேமிச்சாச்சு.',
    over: 'ரெசிபி முடிஞ்சதா? ஆமான்னு சொல்லுங்க.',
    more: 'சரி, சொல்லுங்க.',
    hear: 'கேக்குது, சொல்லுங்க.',
    // After a fresh greeting: how to end. The quoted word must stay in DONE. Draft, pending a native-speaker check.
    finish: 'முடிஞ்சதும் "முடிஞ்சது"ன்னு சொல்லுங்க.',
    // Recorded once per name in COOKS, so it leaves out the asker and the dish.
    hello: (to: string) => `வணக்கம் ${to}! உங்க ரெசிபி சொல்லுங்க.`,
    helloAny: 'வணக்கம்! உங்க ரெசிபி சொல்லுங்க.',
    replay: 'கடைசியா சொன்னது…',
    micOff: 'மைக் அனுமதி இல்லை. கீழே எழுதலாம்.',
    allow: 'ஃபோன் மைக் கேக்கும். Allow-ஐ தொடுங்க.',
    // Draft, pending a native-speaker check: no voice reached the mic, and a turn lost to the network.
    silent: 'கேக்கலை. ஃபோனை கிட்ட வெச்சு பேசுங்க.',
    offline: 'இணையம் இல்லை. கொஞ்ச நேரம் கழிச்சு திரும்ப சொல்லுங்க.',
  },
  hi: {
    greet: (to: string, from: string, dish: string) =>
      from ? `नमस्ते ${to}! ${from} आपकी ${dish} की रेसिपी पूछ रहे हैं। बताइए।` : `नमस्ते ${to}! आज क्या बना रहे हैं? बताइए।`,
    ask: (i: Ingredient) => `${askName(i)}, ${ASK_END.hi[askIn(i.key)]}`,
    what: (w: string) => `${w}, क्या, और कितना?`,
    got: 'ठीक है, लिख लिया।',
    again: 'ठीक है, फिर से बोलिए।',
    thanks: 'धन्यवाद! रेसिपी सेव हो गई।',
    over: 'रेसिपी पूरी हो गई? हाँ बोलिए।',
    more: 'ठीक है, बोलिए।',
    hear: 'हाँ, आवाज़ आ रही है। बोलिए।',
    finish: 'पूरा होने पर "हो गया" बोलिए।',
    hello: (to: string) => `नमस्ते ${to}! अपनी रेसिपी बताइए।`,
    helloAny: 'नमस्ते! अपनी रेसिपी बताइए।',
    replay: 'आपने आखिर में बताया था…',
    micOff: 'माइक बंद है। नीचे लिख सकते हैं।',
    allow: 'फ़ोन माइक के लिए पूछेगा। Allow दबाइए।',
    silent: 'आवाज़ नहीं आ रही। फ़ोन पास रखकर बोलिए।',
    offline: 'इंटरनेट नहीं है। थोड़ी देर में फिर से बोलिए।',
  },
}

// Names suggested on the ask form, each with its native spelling: the recorded greeting speaks native script.
export const COOKS: Record<Lang, Record<string, string>> = {
  ta: { Amma: 'அம்மா', Appa: 'அப்பா', Paati: 'பாட்டி', Thatha: 'தாத்தா', Akka: 'அக்கா', Anna: 'அண்ணா' },
  hi: { Maa: 'माँ', Papa: 'पापा', Dadi: 'दादी', Dada: 'दादा', Nani: 'नानी', Nana: 'नाना', Didi: 'दीदी', Bhaiya: 'भैया' },
}

// "Recipe saved" only when a step was said; ingredients alone are not a recipe. Plain thanks has no clip.
const BYE: Record<Lang, string> = { ta: 'நன்றி!', hi: 'धन्यवाद!' }
export const thanks = (s: Session): NonNullable<Reply> =>
  s.steps.length ? { say: PROMPTS[s.lang].thanks, show: 'Saved. Thank you!' } : { say: BYE[s.lang], show: 'Thank you. No steps were heard.' }

export const endAsk = (lang: Lang): Reply => ({ say: PROMPTS[lang].over, show: 'Is the recipe finished? Say yes, or keep talking.' })
// An amount still open, asked again: after "konjam vellam" names the food, and on "No, continue" at End.
export const askOpen = (s: Session, key?: string): { session: Session; reply: NonNullable<Reply> } | null => {
  const i = s.ingredients.find(x => (!key || x.key === key) && x.vague && !x.std)
  return i ? { session: { ...s, pending: i.key }, reply: { say: PROMPTS[s.lang].ask(i), show: ASK_EN[askIn(i.key)](i.en) } } : null
}

/** The next vague amount never asked yet, now asked: typed mode asks each in turn, never one twice. */
export const askNext = (s: Session, step?: number): { session: Session; reply: NonNullable<Reply> } | null => {
  const i = s.ingredients.find(x => x.vague && !x.std && !x.asked && (step === undefined || x.step === step))
  const a = i && askOpen(s, i.key)
  return a ? { ...a, session: { ...a.session, ingredients: a.session.ingredients.map(x => (x === i ? { ...x, asked: true } : x)) } } : null
}

// A corrected amount replaces the old one in the step's own words, so the card and cook mode say it once.
// The step's voice still plays both, as the cook said it.
const CHANGE_WORDS = new Set(CHANGE.filter(c => !c.includes(' ')).map(norm))
const amountWord = (w: string) => num(w) !== undefined || !!UNITS[w] || ONLY.has(w) || BIG.has(w) || SMALL.has(w)
const clauseEnd = (w?: string) => !!w && /[.,!?;:।]$/.test(w)
const keyOf = (w: string) => matchAt([norm(w)], 0)?.entry.key

/** Puts the amount in `said` in place of the number nearest word `at`, or the last number when `at` is the end. */
function amend(w: string[], at: number, said: string[]): string[] | null {
  const isNum = (k: number) => num(norm(w[k] ?? '')) !== undefined && !TIME[norm(w[k + 1] ?? '')]
  let b = -1
  if (at >= w.length) for (let k = w.length - 1; k >= 0 && b < 0; k--) b = isNum(k) ? k : -1
  else {
    // Near an ingredient: its own clause only, and never past another ingredient.
    for (let k = at - 1; k >= 0 && b < 0 && !clauseEnd(w[k]) && (k === at || !keyOf(w[k])); k--) b = isNum(k) ? k : -1
    for (let k = at + 1; k < w.length && b < 0 && !clauseEnd(w[k - 1]) && !keyOf(w[k]); k++) b = isNum(k) ? k : -1
  }
  const nums = said.filter(x => num(norm(x)) !== undefined), units = said.filter(x => UNITS[norm(x)])
  if (b < 0 || !nums.length) return null
  let a = b, e = b
  while (a > 0 && !clauseEnd(w[a - 1]) && num(norm(w[a - 1])) !== undefined) a--
  while (e < w.length - 1 && !clauseEnd(w[e]) && num(norm(w[e + 1])) !== undefined) e++
  const oldUnit = !clauseEnd(w[e]) && !!UNITS[norm(w[e + 1] ?? '')]
  // The old unit is re-put (or replaced), so it is always cut from the rest of the line.
  const end = oldUnit ? e + 1 : e
  const trail = w[end].match(/[.,!?;:।]+$/)?.[0] ?? ''
  const put = [...nums, ...(units.length ? units : oldUnit ? [w[e + 1].replace(/[.,!?;:।]+$/, '')] : [])]
  put[put.length - 1] += trail
  return [...w.slice(0, a), ...put, ...w.slice(end + 1)]
}

/** "oru milagai podu, illa rendu": a no-word, then only an amount to the end of the clause, corrects the amount before it. */
function resay(text: string): string {
  const w = text.trim().split(/\s+/)
  for (let i = 1; i < w.length; i++) {
    if (!OOPS.has(norm(w[i]))) continue
    let k = i
    while (k < w.length && OOPS.has(norm(w[k]))) k++
    const from = k
    while (k < w.length && (amountWord(norm(w[k])) || keyOf(w[k]))) if (clauseEnd(w[k++])) break
    const tail = w.slice(from, k)
    if (!tail.some(x => num(norm(x)) !== undefined) || (k < w.length && !clauseEnd(w[k - 1]))) continue
    const key = tail.map(keyOf).find(Boolean)
    const prefix = w.slice(0, i)
    const anchor = key ? prefix.findLastIndex(x => keyOf(x) === key) : -1
    // "do teen chammach nahi chaar chammach tel": the food comes after, so unsay() reads it.
    if (key && anchor < 0) continue
    const fixed = amend(prefix, anchor < 0 ? prefix.length : anchor, tail)
    if (fixed) return resay([...fixed, ...w.slice(k)].join(' ').replace(/[,;:]$/, ''))
  }
  return text
}

/** "illa, rendu" or "maathu, anju cup thanni" on its own line: fixes that amount in the last spoken line. */
function amendLast(s: Session, text: string, afterNo = false): { session: Session; reply: Reply; done: boolean } | null {
  const cw = text.trim().split(/\s+/)
  let j = 0
  while (j < cw.length && (OOPS.has(norm(cw[j])) || FILLER.has(norm(cw[j])) || CHANGE_WORDS.has(norm(cw[j])))) j++
  const lead = cw.slice(0, j).map(norm), rest = cw.slice(j)
  if (!(afterNo || lead.some(x => NEG.has(x) || CHANGE_WORDS.has(x) || OOPS.has(x))) || !s.steps.length) return null
  if (!rest.some(x => num(norm(x)) !== undefined) || !rest.every(x => amountWord(norm(x)) || keyOf(x) || NOT_NAMES.has(norm(x)) || FILLER.has(norm(x)))) return null
  const key = rest.map(keyOf).find(Boolean)
  const first = s.steps.length - (s.parts ?? 1)
  let t = s.steps.length - 1, at = Infinity
  if (key) {
    t = -1
    for (let k = s.steps.length - 1; k >= first && t < 0; k--) {
      const i = s.steps[k].split(/\s+/).findLastIndex(x => keyOf(x) === key)
      if (i >= 0) { t = k; at = i }
    }
    if (t < 0) return null
  }
  // A trailing "illa" from the line before is part of this correction, so it leaves the step.
  const words = s.steps[t].split(/\s+/)
  while (afterNo && words.length > 1 && OOPS.has(norm(words[words.length - 1]))) words.pop()
  if (afterNo) words[words.length - 1] = words[words.length - 1].replace(/[,;:]$/, '')
  const fixed = amend(words, Math.min(at, words.length), rest)
  if (!fixed) return null
  const steps = s.steps.map((x, k) => (k === t ? fixed.join(' ') : x))
  const changed: string[] = []
  // A named food takes the amount from the correction itself, in case the step never tied one to it.
  const said = key ? extract(rest.join(' '), s.lang, t, true).find(x => x.key === key && x.std) : undefined
  const ingredients = s.ingredients.map(i => {
    const f = key ? i.key === key && said : i.step === t && extract(steps[t], s.lang, t, true).find(x => x.key === i.key && x.std)
    if (!f || f.std === i.std) return i
    changed.push(`${f.en}, ${f.std}`)
    return { ...i, std: f.std, spoken: f.spoken, vague: false }
  })
  return { session: { ...s, steps, ingredients, pending: null, unclear: null }, reply: { say: PROMPTS[s.lang].got, show: changed.length ? `Changed: ${changed.join('; ')}` : 'Changed the last line.' }, done: false }
}

// Two foods that sound like one when said side by side. "illa, thenga vera paal vera" splits the row back.
const PARTS: Record<string, [string, string]> = { coconutmilk: ['coconut', 'milk'], coconutoil: ['coconut', 'oil'], riceflour: ['rice', 'maavu'] }
const SEPARATE = new Set(['vera', 'veru', 'வேற', 'வேறு', 'thaniya', 'தனியா', 'alag', 'अलग', 'separate', 'separately'].map(norm))
function splitCompound(s: Session, text: string): { session: Session; reply: Reply; done: boolean } | null {
  if (!tokens(text).some(w => SEPARATE.has(w))) return null
  const named = new Set(extract(text, s.lang, 0).map(f => f.key))
  const at = s.ingredients.map(i => !!PARTS[i.key]?.every(k => named.has(k))).lastIndexOf(true)
  if (at < 0) return null
  const was = s.ingredients[at]
  // The amount was said for the pair, so neither part keeps it; a vague pair makes both parts vague, to be asked.
  const parts = PARTS[was.key].map(key => {
    const e = INGREDIENTS.find(x => x.key === key)!
    return { ...was, key, en: e.en, native: e[s.lang], std: null, asked: false }
  })
  const next: Session = { ...s, ingredients: [...s.ingredients.slice(0, at), ...parts, ...s.ingredients.slice(at + 1)], pending: null }
  const heard = `${parts.map(x => x.en).join(' and ')}, separately.`
  const ask = was.vague ? askNext(next, was.step) : null
  return ask
    ? { session: ask.session, reply: { ...ask.reply, show: `${heard[0].toUpperCase()}${heard.slice(1)} ${ask.reply.show}` }, done: false }
    : { session: next, reply: { say: PROMPTS[s.lang].got, show: `Got it: ${heard}` }, done: false }
}

export function handle(s: Session, text: string, typed = false): { session: Session; reply: Reply; done: boolean } {
  const p = PROMPTS[s.lang]
  if (!norm(text)) return { session: s, reply: null, done: false }
  text = resay(text)
  // Ending loses nothing said later but cannot be undone, so it is confirmed out loud first.
  const wasEnding = s.ending
  if (s.ending) {
    if (isCommand(text, YES) || isCommand(text, DONE) || isAlone(text, DONE_ALONE) || thatsAll(text)) return { session: s, reply: thanks(s), done: true }
    s = { ...s, ending: false }
    if (isCommand(text, NO)) return { session: s, reply: { say: p.more, show: 'Not finished. Keep talking.' }, done: false }
  }
  // "Aama", "haan ji" on their own are listening noises, not recipe steps.
  if (tokens(text).every(w => FILLER.has(w))) return { session: { ...s, oops: tokens(text).some(w => OOPS.has(w)) }, reply: null, done: false }
  const afterNo = !!s.oops
  if (afterNo) s = { ...s, oops: false }
  if (checksLine(text)) return { session: s, reply: { say: p.hear, show: 'Yes, we can hear you. Go on.' }, done: false }
  // Speech engines often send the same final line twice.
  if (s.steps.length && norm(s.steps.slice(-(s.parts ?? 1)).join(' ')) === norm(text)) return { session: s, reply: null, done: false }
  // With no step yet there is nothing to save, so "that's all" gets "go on", as the End button does.
  if (isCommand(text, DONE) || isAlone(text, DONE_ALONE) || thatsAll(text))
    return s.steps.length ? { session: { ...s, ending: true }, reply: endAsk(s.lang), done: false } : { session: s, reply: { say: p.more, show: 'Nothing heard yet. Start talking.' }, done: false }
  // After "is it finished?", "illa, moonu thakkali" is more recipe, not a correction.
  const amended = wasEnding ? null : amendLast(s, text, afterNo)
  if (amended) return amended
  const split = wasEnding ? null : splitCompound(s, text)
  if (split) return split

  // "illa illa, maathu, ...": leading fillers do not hide a change word.
  const toks = tokens(text)
  const t = toks.slice(Math.max(0, toks.findIndex(w => !FILLER.has(w)))).join(' ')
  const fix = CHANGE.map(norm).find(x => t === x || t.startsWith(`${x} `)) ?? (isCommand(text, CHANGE) ? CHANGE.map(norm).find(x => ` ${t} `.includes(` ${x} `)) : undefined)
  if (fix) {
    const last = s.steps.length - 1
    const keep = Math.max(0, s.steps.length - (s.parts ?? 1))
    const undone = last < 0 ? s : { ...s, steps: s.steps.slice(0, keep), ingredients: s.ingredients.filter(i => i.step < keep), pending: null, parts: 1 }
    // "galat, tel do chammach": the right amount often comes in the same breath.
    const rest = ` ${t} `.replace(` ${fix} `, ' ').trim()
    if (extract(rest, s.lang, 0, true).length) {
      const r = handle(undone, rest, typed)
      return { ...r, reply: r.reply ?? { say: p.got, show: 'Changed the last line.' } }
    }
    if (last < 0) return { session: s, reply: null, done: false }
    return { session: undone, reply: { say: p.again, show: 'Removed the last line. Please say it again.' }, done: false }
  }

  const fresh = extract(text, s.lang, s.steps.length)
  const last = s.steps.length - 1

  // "illa illa, anju cup thanni" on its own line corrects an amount from the line before.
  // ponytail: only the previous line; an older correction needs "maathu" and a re-say.
  const lead = toks.slice(0, Math.max(0, toks.findIndex(w => !FILLER.has(w))))
  if (!wasEnding && lead.some(w => NEG.has(w))) {
    const fixed = fresh.filter(f => f.std && s.ingredients.some(i => i.key === f.key && i.step === last))
    if (fixed.length) {
      const ingredients = s.ingredients.map(i => {
        const f = fixed.find(x => x.key === i.key)
        return f ? { ...i, std: f.std, spoken: f.spoken, vague: false } : i
      })
      return { session: { ...s, steps: [...s.steps, text.trim()], ingredients, pending: null, parts: 1 }, reply: { say: p.got, show: `Changed: ${fixed.map(f => `${f.en}, ${f.std}`).join('; ')}` }, done: false }
    }
  }

  // A line with no number and more than 3 words is the next step, not a reply: dropping it loses the recipe.
  const long = (n: number) => tokens(text).length > n && parseAnswer(text) === null

  // Answer to "a little of what?": the ingredients it names are not a new step.
  if (s.pending === '?' && !long(3) && tokens(text).length <= 4) {
    // "aadha chammach" then "namak": the amount came first, in the line that was asked about.
    const std = parseAnswer(text) ?? (fresh.length && s.unclear ? parseAnswer(s.unclear) : null)
    const ingredients = [...s.ingredients]
    for (const f of fresh) {
      const add = { ...f, std: f.std ?? std, vague: !(f.std ?? std), asked: true, step: s.steps.length - 1 }
      const at = ingredients.findIndex(i => i.key === f.key)
      if (at < 0) ingredients.push(add)
      else ingredients[at] = { ...add, step: ingredients[at].step }
    }
    if (!fresh.length && std && s.unclear) {
      ingredients.push({ key: `unclear-${s.steps.length}`, en: 'unclear word: check the voice clip', native: s.unclear, spoken: s.unclear, std, vague: false, asked: true, step: s.steps.length - 1 })
    }
    const next = { ...s, ingredients, pending: null, unclear: null }
    // "konjam vellam" names the food but still no amount: ask it, never "Got it" over a "?" slip.
    const open = fresh.find(f => ingredients.some(i => i.key === f.key && i.vague))
    if (open) return { ...askOpen(next, open.key)!, done: false }
    const got = fresh.map(f => f.en).join(', ') || (std && s.unclear ? `"${s.unclear}"` : '')
    return { session: next, reply: got ? { say: p.got, show: `Got it: ${got}${std ? `, ${std}` : ''}` } : null, done: false }
  }

  // "uppu ruchikku", "konjo", "unaku porthu": the elder pushed back, so say so and move on, never ask twice.
  // ponytail: only a short reply may repeat the ingredient, so "uppu pottu kothikka vidunga" stays a step.
  // "teen seeti aane do" is the next step, not an answer: a number with a time word never answers "how much?".
  const timed = tokens(text).some((w, k, a) => num(w) !== undefined && !!TIME[a[k + 1]])
  if (s.pending && s.pending !== '?' && !timed && !(fresh.length === 0 && long(3)) && (fresh.length === 0 || (fresh.every(f => f.key === s.pending) && tokens(text).length <= 3))) {
    const std = parseAnswer(text, askIn(s.pending))
    const ingredients = s.ingredients.map(i => (i.key === s.pending && std ? { ...i, std, vague: false } : i))
    return { session: { ...s, ingredients, pending: null }, reply: std ? { say: p.got, show: `Got it: ${std}` } : { say: p.more, show: 'OK. Moving on.' }, done: false }
  }

  // "Ore oru spoon", "aadha chammach", "konjam" alone: the amount of something said a line ago.
  // One ingredient without an amount there takes it, read back aloud; otherwise ask, never guess.
  const words = toks.filter(w => !FILLER.has(w))
  const amountOnly = !fresh.length && words.length <= 3 && words.every((w, k) => num(w) !== undefined || ONLY.has(w) || VAGUE.has(w) || !!unitAt(words, k) || BIG.has(w) || SMALL.has(w))
  const bare = s.ingredients.filter(i => i.step === last && !i.std && !i.key.startsWith('unlisted'))
  const std = amountOnly ? parseAnswer(text, bare.length === 1 ? askIn(bare[0].key) : 'spoon') : null
  if (amountOnly && bare.length === 1) {
    const one = bare[0]
    if (std) {
      const ingredients = s.ingredients.map(i => (i === one ? { ...i, std, vague: false, asked: true } : i))
      return { session: { ...s, ingredients, pending: null }, reply: { say: p.got, show: `Got it: ${one.en}, ${std}` }, done: false }
    }
    if (words.some(w => VAGUE.has(w))) {
      const asked = { ...one, vague: true, asked: true, spoken: `${one.spoken} ${words.join(' ')}` }
      return { session: { ...s, ingredients: s.ingredients.map(i => (i === one ? asked : i)), pending: one.key }, reply: { say: p.ask(asked), show: ASK_EN[askIn(one.key)](one.en) }, done: false }
    }
  }
  // Kept as a step so the amount is never lost, even if the answer to "of what?" never comes.
  if (amountOnly && std) {
    const said = words.join(' ')
    return { session: { ...s, steps: [...s.steps, text.trim()], pending: '?', unclear: said, parts: 1 }, reply: { say: p.what(said), show: `"${said}": of what?` }, done: false }
  }

  const ingredients = [...s.ingredients]
  // "of what?" went unanswered: the amount stays on the card as a row to check against the voice.
  const lost = s.pending === '?' && s.unclear ? parseAnswer(s.unclear) : null
  if (lost) ingredients.push({ key: `unclear-${last}`, en: 'unclear word: check the voice clip', native: s.unclear!, spoken: s.unclear!, std: lost, vague: false, asked: true, step: last })
  const parts = splitStep(text, s.lang, typed)
  // Each ingredient belongs to the part that says it, so cook mode shows it on the right step.
  // The whole phrase first: "கொஞ்சம் உப்பு" by its first word alone matched an earlier "கொஞ்சம் கடுகு".
  const partIn = (w: string) => parts.findIndex(pt => ` ${norm(pt)} `.includes(` ${w} `))
  const partOf = (spoken: string) => Math.max(0, [partIn(norm(spoken)), partIn(norm(spoken).split(' ')[0])].find(k => k >= 0) ?? 0)
  for (const f0 of extract(text, s.lang, s.steps.length, true)) {
    const f = { ...f0, step: s.steps.length + partOf(f0.spoken) }
    const at = ingredients.findIndex(i => i.key === f.key)
    if (at < 0) ingredients.push(f)
    else if (f.std && !ingredients[at].std) ingredients[at] = { ...f, asked: ingredients[at].asked }
  }
  // "...thoovidu. Avlo dhaan, paneer ready": the end words open a sentence after a step. The step stays, and the end is asked.
  const over = text.split(/[.,!?।]/).slice(1).some(c => DONE_END.some(d => ` ${norm(c)} `.startsWith(` ${norm(d)} `)) || [1, 2].some(n => thatsAll(tokens(c).slice(0, n).join(' '))))
  let pending: string | null = null
  let unclear: string | null = null
  let reply: Reply = null
  const at = ingredients.findIndex(i => i.vague && !i.asked)
  if (at >= 0) {
    const vague = (ingredients[at] = { ...ingredients[at], asked: true })
    pending = vague.key
    reply = { say: p.ask(vague), show: ASK_EN[askIn(vague.key)](vague.en) }
  } else {
    // A vague word with no ingredient we know, often a misheard one ("थोड़ा जरा"): ask, never guess.
    const toks = tokens(text)
    const at = toks.findIndex((t, k) => VAGUE.has(t) && !awhile(toks, k) && !(SIZES[t] && num(toks[k - 1]) !== undefined))
    // "beetroot konjam" or "konjam beetroot": a word we do not know is still named; only the amount is asked.
    // Tamil mostly puts the food first, Hindi after, so each looks that way first.
    const near = s.lang === 'ta' ? [at - 1, at + 1] : [at + 1, at - 1]
    const k = at >= 0 ? near.find(n => n >= 0 && !notName(toks[n]) && !matchAt(toks, n) && !ingredients.some(i => i.native === toks[n])) : undefined
    const name = k !== undefined ? toks[k] : undefined
    if (at >= 0 && !fresh.some(f => f.vague) && name) {
      const spoken = k! < at ? `${name} ${toks[at]}` : `${toks[at]} ${name}`
      const row: Ingredient = { key: `unlisted-${name}`, en: 'new word, please check', native: name!, spoken, std: null, vague: true, asked: true, step: s.steps.length + partOf(spoken) }
      if (!ingredients.some(i => i.key === row.key)) ingredients.push(row)
      pending = row.key
      reply = { say: p.ask(row), show: ASK_EN.much(name!) }
    } else if (at >= 0 && !fresh.some(f => f.vague)) {
      const orphan = toks[at]
      pending = '?'
      unclear = toks.slice(at, at + 2).join(' ')
      reply = { say: p.what(orphan), show: `"${orphan}": a little of what, and how much?` }
    }
  }
  const asksEnd = over && !reply
  // "...arai spoon seeragam, illa" then a pause: the next line can carry the right amount.
  const oops = OOPS.has(toks[toks.length - 1] ?? '')
  return { session: { ...s, steps: [...s.steps, ...parts], ingredients, pending, unclear, parts: parts.length, ending: asksEnd, oops }, reply: asksEnd ? endAsk(s.lang) : reply, done: false }
}

/** Moves step `from` to `to`; each ingredient keeps pointing at its own step. */
export function moveStep(s: Session, from: number, to: number): Session {
  if (from === to || to < 0 || to >= s.steps.length) return s
  const order = s.steps.map((_, k) => k)
  order.splice(to, 0, ...order.splice(from, 1))
  // parts: 1, so "change that" after a move removes only the last step, not a line that is no longer last.
  return { ...s, steps: order.map(k => s.steps[k]), ingredients: s.ingredients.map(i => ({ ...i, step: i.step < 0 ? i.step : order.indexOf(i.step) })), parts: 1 }
}

/** A step typed again. Amounts already answered stay; a known food no longer named leaves; a new one joins. Emptied, the step goes. */
export function editStep(s: Session, n: number, text: string): Session {
  const t = text.trim()
  if (n < 0 || n >= s.steps.length) return s
  if (!t) {
    const ingredients = s.ingredients.filter(i => i.step !== n).map(i => (i.step > n ? { ...i, step: i.step - 1 } : i))
    const pending = s.pending === '?' || ingredients.some(i => i.key === s.pending && !i.std) ? s.pending : null
    return { ...s, steps: s.steps.filter((_, k) => k !== n), ingredients, pending, parts: 1 }
  }
  const found = extract(t, s.lang, n, true)
  const known = (key: string) => INGREDIENTS.some(e => e.key === key)
  const ingredients = s.ingredients
    .filter(i => i.step !== n || !known(i.key) || found.some(f => f.key === i.key))
    .map(i => { const f = found.find(x => x.key === i.key && x.std); return f && i.step === n ? { ...i, std: f.std, spoken: f.spoken, vague: false } : i })
  for (const f of found) if (!ingredients.some(i => i.key === f.key)) ingredients.push(f)
  // The question being asked stays open only while its amount is still missing: the edit may have said it.
  const pending = s.pending === '?' || ingredients.some(i => i.key === s.pending && !i.std) ? s.pending : null
  return { ...s, steps: s.steps.map((x, k) => (k === n ? t : x)), ingredients, pending, parts: 1 }
}
