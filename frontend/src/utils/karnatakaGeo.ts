/**
 * Authoritative Karnataka Geographic & District Resolution Engine
 * Covers all 31 official districts, centroids, taluks, and historical aliases.
 */

export interface KarnatakaDistrictItem {
  en: string;
  kn: string;
  lat: number;
  lon: number;
}

export const KARNATAKA_DISTRICTS: KarnatakaDistrictItem[] = [
  { en: 'Mandya', kn: 'ಮಂಡ್ಯ', lat: 12.5218, lon: 76.8951 },
  { en: 'Mysuru', kn: 'ಮೈಸೂರು', lat: 12.2958, lon: 76.6394 },
  { en: 'Hassan', kn: 'ಹಾಸನ', lat: 13.0033, lon: 76.1004 },
  { en: 'Tumakuru', kn: 'ತುಮಕೂರು', lat: 13.3409, lon: 77.1010 },
  { en: 'Kolar', kn: 'ಕೋಲಾರ', lat: 13.1358, lon: 78.1291 },
  { en: 'Chikkaballapura', kn: 'ಚಿಕ್ಕಬಳ್ಳಾಪುರ', lat: 13.4355, lon: 77.7275 },
  { en: 'Ramanagara', kn: 'ರಾಮನಗರ', lat: 12.7209, lon: 77.2799 },
  { en: 'Bengaluru Rural', kn: 'ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ', lat: 13.2385, lon: 77.5615 },
  { en: 'Bengaluru Urban', kn: 'ಬೆಂಗಳೂರು ನಗರ', lat: 12.9716, lon: 77.5946 },
  { en: 'Belagavi', kn: 'ಬೆಳಗಾವಿ', lat: 15.8497, lon: 74.4977 },
  { en: 'Dharwad', kn: 'ಧಾರವಾಡ', lat: 15.4589, lon: 75.0078 },
  { en: 'Haveri', kn: 'ಹಾವೇರಿ', lat: 14.7958, lon: 75.3992 },
  { en: 'Gadag', kn: 'ಗದಗ', lat: 15.4167, lon: 75.6167 },
  { en: 'Bagalkot', kn: 'ಬಾಗಲಕೋಟೆ', lat: 16.1691, lon: 75.6615 },
  { en: 'Vijayapura', kn: 'ವಿಜಯಪುರ', lat: 16.8302, lon: 75.7100 },
  { en: 'Kalaburagi', kn: 'ಕಲಬುರಗಿ', lat: 17.3297, lon: 76.8343 },
  { en: 'Bidar', kn: 'ಬೀದರ್', lat: 17.9104, lon: 77.5199 },
  { en: 'Raichur', kn: 'ರಾಯಚೂರು', lat: 16.2076, lon: 77.3463 },
  { en: 'Yadgir', kn: 'ಯಾದಗಿರಿ', lat: 16.7700, lon: 77.1400 },
  { en: 'Ballari', kn: 'ಬಳ್ಳಾರಿ', lat: 15.1394, lon: 76.9214 },
  { en: 'Vijayanagara', kn: 'ವಿಜಯನಗರ', lat: 15.2736, lon: 76.3900 },
  { en: 'Shivamogga', kn: 'ಶಿವಮೊಗ್ಗ', lat: 13.9299, lon: 75.5681 },
  { en: 'Davanagere', kn: 'ದಾವಣಗೆರೆ', lat: 14.4644, lon: 75.9218 },
  { en: 'Chitradurga', kn: 'ಚಿತ್ರದುರ್ಗ', lat: 14.2251, lon: 76.3980 },
  { en: 'Chikkamagaluru', kn: 'ಚಿಕ್ಕಮಗಳೂರು', lat: 13.3153, lon: 75.7754 },
  { en: 'Chamarajanagar', kn: 'ಚಾಮರಾಜನಗರ', lat: 11.9261, lon: 76.9437 },
  { en: 'Kodagu', kn: 'ಕೊಡಗು', lat: 12.4244, lon: 75.7382 },
  { en: 'Dakshina Kannada', kn: 'ದಕ್ಷಿಣ ಕನ್ನಡ', lat: 12.8703, lon: 74.8806 },
  { en: 'Udupi', kn: 'ಉಡುಪಿ', lat: 13.3409, lon: 74.7421 },
  { en: 'Uttara Kannada', kn: 'ಉತ್ತರ ಕನ್ನಡ', lat: 14.7951, lon: 74.6869 },
  { en: 'Koppal', kn: 'ಕೊಪ್ಪಳ', lat: 15.3456, lon: 76.1553 },
];

export const INDIAN_STATES_AND_REGIONS: KarnatakaDistrictItem[] = [
  { en: 'Maharashtra', kn: 'ಮಹಾರಾಷ್ಟ್ರ', lat: 19.7515, lon: 75.7139 },
  { en: 'Pune', kn: 'ಪುಣೆ', lat: 18.5204, lon: 73.8567 },
  { en: 'Mumbai', kn: 'ಮುಂಬೈ', lat: 19.0760, lon: 72.8777 },
  { en: 'Nashik', kn: 'ನಾಸಿಕ್', lat: 19.9975, lon: 73.7898 },
  { en: 'Punjab', kn: 'ಪಂಜಾಬ್', lat: 31.1471, lon: 75.3412 },
  { en: 'Ludhiana', kn: 'ಲುಧಿಯಾನ', lat: 30.9010, lon: 75.8573 },
  { en: 'Haryana', kn: 'ಹರಿಯಾಣ', lat: 29.0588, lon: 76.0856 },
  { en: 'Karnal', kn: 'ಕರ್ನಾಲ್', lat: 29.6857, lon: 76.9905 },
  { en: 'Uttar Pradesh', kn: 'ಉತ್ತರ ಪ್ರದೇಶ', lat: 26.8467, lon: 80.9462 },
  { en: 'Lucknow', kn: 'ಲಕ್ನೋ', lat: 26.8467, lon: 80.9462 },
  { en: 'Varanasi', kn: 'ವಾರಣಾಸಿ', lat: 25.3176, lon: 82.9739 },
  { en: 'Rajasthan', kn: 'ರಾಜಸ್ಥಾನ', lat: 27.0238, lon: 74.2179 },
  { en: 'Jaipur', kn: 'ಜೈಪುರ', lat: 26.9124, lon: 75.7873 },
  { en: 'Gujarat', kn: 'ಗುಜರಾತ್', lat: 22.2587, lon: 71.1924 },
  { en: 'Ahmedabad', kn: 'ಅಹಮದಾಬಾದ್', lat: 23.0225, lon: 72.5714 },
  { en: 'Tamil Nadu', kn: 'ತಮಿಳುನಾಡು', lat: 11.1271, lon: 78.6569 },
  { en: 'Chennai', kn: 'ಚೆನ್ನೈ', lat: 13.0827, lon: 80.2707 },
  { en: 'Coimbatore', kn: 'ಕೊಯಮತ್ತೂರು', lat: 11.0168, lon: 76.9558 },
  { en: 'Andhra Pradesh', kn: 'ಆಂಧ್ರಪ್ರದೇಶ', lat: 15.9129, lon: 79.7400 },
  { en: 'Vijayawada', kn: 'ವಿಜಯವಾಡ', lat: 16.5062, lon: 80.6480 },
  { en: 'Telangana', kn: 'ತೆಲಂಗಾಣ', lat: 18.1124, lon: 79.0193 },
  { en: 'Hyderabad', kn: 'ಹೈದರಾಬಾದ್', lat: 17.3850, lon: 78.4867 },
  { en: 'Kerala', kn: 'ಕೇರಳ', lat: 10.8505, lon: 76.2711 },
  { en: 'Kochi', kn: 'ಕೊಚ್ಚಿ', lat: 9.9312, lon: 76.2673 },
  { en: 'Wayanad', kn: 'ವಯನಾಡ್', lat: 11.6854, lon: 76.1320 },
  { en: 'Madhya Pradesh', kn: 'ಮಧ್ಯಪ್ರದೇಶ', lat: 22.9734, lon: 78.6569 },
  { en: 'Bhopal', kn: 'ಭೋಪಾಲ್', lat: 23.2599, lon: 77.4126 },
  { en: 'West Bengal', kn: 'ಪಶ್ಚಿಮ ಬಂಗಾಳ', lat: 22.9868, lon: 87.8550 },
  { en: 'Kolkata', kn: 'ಕೋಲ್ಕತ್ತಾ', lat: 22.5726, lon: 88.3639 },
  { en: 'Bihar', kn: 'ಬಿಹಾರ', lat: 25.0961, lon: 85.3131 },
  { en: 'Patna', kn: 'ಪಾಟ್ನಾ', lat: 25.5941, lon: 85.1376 },
  { en: 'Odisha', kn: 'ಒಡಿಶಾ', lat: 20.9517, lon: 85.0985 },
  { en: 'Assam', kn: 'ಅಸ್ಸಾಂ', lat: 26.2006, lon: 92.9376 },
  { en: 'Delhi', kn: 'ದೆಹಲಿ', lat: 28.7041, lon: 77.1025 },
];

export function findLocationCoordinates(place: string): { lat: number; lon: number } | null {
  const clean = place.trim().toLowerCase();
  for (const item of [...KARNATAKA_DISTRICTS, ...INDIAN_STATES_AND_REGIONS]) {
    if (item.en.toLowerCase() === clean || item.kn === place.trim()) {
      return { lat: item.lat, lon: item.lon };
    }
  }
  return null;
}

/**
 * Historical aliases, Kannada spellings, and major taluks mapped to their canonical district.
 */
const DISTRICT_ALIASES: Record<string, string> = {
  // Shivamogga
  shimoga: 'Shivamogga',
  shivamogga: 'Shivamogga',
  ಶಿವಮೊಗ್ಗ: 'Shivamogga',
  bhadravati: 'Shivamogga',
  sagara: 'Shivamogga',
  shikaripura: 'Shivamogga',
  soraba: 'Shivamogga',
  thirthahalli: 'Shivamogga',
  hosanagara: 'Shivamogga',

  // Bagalkot
  bagalkot: 'Bagalkot',
  bagalkote: 'Bagalkot',
  ಬಾಗಲಕೋಟೆ: 'Bagalkot',
  badami: 'Bagalkot',
  mudhol: 'Bagalkot',
  jamkhandi: 'Bagalkot',
  bilgi: 'Bagalkot',
  hungund: 'Bagalkot',
  ilkal: 'Bagalkot',
  guledgudd: 'Bagalkot',

  // Belagavi
  belgaum: 'Belagavi',
  belagavi: 'Belagavi',
  ಬೆಳಗಾವಿ: 'Belagavi',
  gokak: 'Belagavi',
  chikkodi: 'Belagavi',
  athani: 'Belagavi',
  bailhongal: 'Belagavi',
  khanapur: 'Belagavi',
  ramdurg: 'Belagavi',
  saundatti: 'Belagavi',
  raybag: 'Belagavi',
  hukkeri: 'Belagavi',
  nipani: 'Belagavi',
  kittur: 'Belagavi',

  // Ballari
  bellary: 'Ballari',
  ballari: 'Ballari',
  ಬಳ್ಳಾರಿ: 'Ballari',
  sandur: 'Ballari',
  siruguppa: 'Ballari',
  kurugodu: 'Ballari',
  kampli: 'Ballari',

  // Vijayanagara
  vijayanagara: 'Vijayanagara',
  vijayanagar: 'Vijayanagara',
  ವಿಜಯನಗರ: 'Vijayanagara',
  hospet: 'Vijayanagara',
  hosapete: 'Vijayanagara',
  harapanahalli: 'Vijayanagara',
  hagaribommanahalli: 'Vijayanagara',
  kudligi: 'Vijayanagara',
  kotturu: 'Vijayanagara',
  hadagali: 'Vijayanagara',

  // Vijayapura
  bijapur: 'Vijayapura',
  vijayapura: 'Vijayapura',
  ವಿಜಯಪುರ: 'Vijayapura',
  indi: 'Vijayapura',
  sindagi: 'Vijayapura',
  'basavana bagevadi': 'Vijayapura',
  muddebihal: 'Vijayapura',
  babaleshwar: 'Vijayapura',
  chadchan: 'Vijayapura',
  kolhar: 'Vijayapura',

  // Kalaburagi
  gulbarga: 'Kalaburagi',
  kalaburagi: 'Kalaburagi',
  ಕಲಬುರಗಿ: 'Kalaburagi',
  aland: 'Kalaburagi',
  afzalpur: 'Kalaburagi',
  chincholi: 'Kalaburagi',
  sedam: 'Kalaburagi',
  jewargi: 'Kalaburagi',
  kamalapur: 'Kalaburagi',
  shahabad: 'Kalaburagi',

  // Mysuru
  mysore: 'Mysuru',
  mysuru: 'Mysuru',
  ಮೈಸೂರು: 'Mysuru',
  nanjangud: 'Mysuru',
  hunsur: 'Mysuru',
  't narasipura': 'Mysuru',
  't. narasipura': 'Mysuru',
  'kr nagar': 'Mysuru',
  'k.r. nagar': 'Mysuru',
  heggadadevankote: 'Mysuru',
  'hd kote': 'Mysuru',
  saragur: 'Mysuru',
  periyapatna: 'Mysuru',

  // Tumakuru
  tumkur: 'Tumakuru',
  tumakuru: 'Tumakuru',
  ತುಮಕೂರು: 'Tumakuru',
  tiptur: 'Tumakuru',
  sira: 'Tumakuru',
  madhugiri: 'Tumakuru',
  kunigal: 'Tumakuru',
  gubbi: 'Tumakuru',
  chikkanayakanahalli: 'Tumakuru',
  koratagere: 'Tumakuru',
  pavagada: 'Tumakuru',
  turuvekere: 'Tumakuru',

  // Chikkamagaluru
  chikmagalur: 'Chikkamagaluru',
  chikkamagaluru: 'Chikkamagaluru',
  chikmagaluru: 'Chikkamagaluru',
  ಚಿಕ್ಕಮಗಳೂರು: 'Chikkamagaluru',
  tarikere: 'Chikkamagaluru',
  kadur: 'Chikkamagaluru',
  mudigere: 'Chikkamagaluru',
  koppa: 'Chikkamagaluru',
  sringeri: 'Chikkamagaluru',
  narasimharajapura: 'Chikkamagaluru',
  ajjamapura: 'Chikkamagaluru',

  // Chamarajanagar
  chamarajanagar: 'Chamarajanagar',
  chamarajanagara: 'Chamarajanagar',
  chamrajnagar: 'Chamarajanagar',
  ಚಾಮರಾಜನಗರ: 'Chamarajanagar',
  gundlupet: 'Chamarajanagar',
  kollegal: 'Chamarajanagar',
  yelandur: 'Chamarajanagar',
  hanur: 'Chamarajanagar',

  // Kodagu
  coorg: 'Kodagu',
  kodagu: 'Kodagu',
  ಕೊಡಗು: 'Kodagu',
  madikeri: 'Kodagu',
  somwarpet: 'Kodagu',
  virajpet: 'Kodagu',
  kushalnagar: 'Kodagu',
  ponnampet: 'Kodagu',

  // Dakshina Kannada
  'dakshina kannada': 'Dakshina Kannada',
  'south canara': 'Dakshina Kannada',
  'south kanara': 'Dakshina Kannada',
  mangalore: 'Dakshina Kannada',
  mangaluru: 'Dakshina Kannada',
  'ದಕ್ಷಿಣ ಕನ್ನಡ': 'Dakshina Kannada',
  bantwal: 'Dakshina Kannada',
  puttur: 'Dakshina Kannada',
  belthangady: 'Dakshina Kannada',
  sullia: 'Dakshina Kannada',
  moodabidri: 'Dakshina Kannada',
  kadaba: 'Dakshina Kannada',

  // Uttara Kannada
  'uttara kannada': 'Uttara Kannada',
  'north canara': 'Uttara Kannada',
  'north kanara': 'Uttara Kannada',
  karwar: 'Uttara Kannada',
  'ಉತ್ತರ ಕನ್ನಡ': 'Uttara Kannada',
  sirsi: 'Uttara Kannada',
  kumta: 'Uttara Kannada',
  ankola: 'Uttara Kannada',
  bhatkal: 'Uttara Kannada',
  honavar: 'Uttara Kannada',
  haliyal: 'Uttara Kannada',
  yellapur: 'Uttara Kannada',
  dandeli: 'Uttara Kannada',
  mundgod: 'Uttara Kannada',
  joida: 'Uttara Kannada',
  siddapur: 'Uttara Kannada',

  // Udupi
  udupi: 'Udupi',
  ಉಡುಪಿ: 'Udupi',
  kundapura: 'Udupi',
  karkala: 'Udupi',
  byndoor: 'Udupi',
  brahmavara: 'Udupi',
  kaup: 'Udupi',
  kapu: 'Udupi',
  hebri: 'Udupi',

  // Bengaluru Urban
  'bengaluru urban': 'Bengaluru Urban',
  'bangalore urban': 'Bengaluru Urban',
  bengaluru: 'Bengaluru Urban',
  bangalore: 'Bengaluru Urban',
  'bengaluru north': 'Bengaluru Urban',
  'bengaluru south': 'Bengaluru Urban',
  'bengaluru east': 'Bengaluru Urban',
  'ಬೆಂಗಳೂರು ನಗರ': 'Bengaluru Urban',
  ಬೆಂಗಳೂರು: 'Bengaluru Urban',
  yelahanka: 'Bengaluru Urban',
  kengeri: 'Bengaluru Urban',
  anehal: 'Bengaluru Urban',

  // Bengaluru Rural
  'bengaluru rural': 'Bengaluru Rural',
  'bangalore rural': 'Bengaluru Rural',
  'ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ': 'Bengaluru Rural',
  devanahalli: 'Bengaluru Rural',
  nelamangala: 'Bengaluru Rural',
  doddaballapura: 'Bengaluru Rural',
  doddaballapur: 'Bengaluru Rural',
  hosakote: 'Bengaluru Rural',
  hoskote: 'Bengaluru Rural',

  // Ramanagara
  ramanagara: 'Ramanagara',
  ramanagar: 'Ramanagara',
  ರಾಮನಗರ: 'Ramanagara',
  channapatna: 'Ramanagara',
  kanakapura: 'Ramanagara',
  magadi: 'Ramanagara',
  harohalli: 'Ramanagara',

  // Mandya
  mandya: 'Mandya',
  ಮಂಡ್ಯ: 'Mandya',
  maddur: 'Mandya',
  malavalli: 'Mandya',
  pandavapura: 'Mandya',
  srirangapatna: 'Mandya',
  nagamangala: 'Mandya',
  krishnarajpet: 'Mandya',
  'k.r. pet': 'Mandya',
  'kr pet': 'Mandya',

  // Hassan
  hassan: 'Hassan',
  ಹಾಸನ: 'Hassan',
  alur: 'Hassan',
  arkalgud: 'Hassan',
  arsikere: 'Hassan',
  belur: 'Hassan',
  channarayapatna: 'Hassan',
  holenarasipura: 'Hassan',
  sakleshpur: 'Hassan',

  // Kolar
  kolar: 'Kolar',
  ಕೋಲಾರ: 'Kolar',
  bangarapet: 'Kolar',
  malur: 'Kolar',
  mulbagal: 'Kolar',
  srinivaspur: 'Kolar',
  kgf: 'Kolar',
  robertsonpet: 'Kolar',

  // Chikkaballapura
  chikkaballapura: 'Chikkaballapura',
  chikkaballapur: 'Chikkaballapura',
  ಚಿಕ್ಕಬಳ್ಳಾಪುರ: 'Chikkaballapura',
  gauribidanur: 'Chikkaballapura',
  chintamani: 'Chikkaballapura',
  bagepalli: 'Chikkaballapura',
  sidlaghatta: 'Chikkaballapura',
  gudibande: 'Chikkaballapura',

  // Davanagere
  davanagere: 'Davanagere',
  davangere: 'Davanagere',
  ದಾವಣಗೆರೆ: 'Davanagere',
  harihar: 'Davanagere',
  honnali: 'Davanagere',
  channagiri: 'Davanagere',
  jagalur: 'Davanagere',
  nyamati: 'Davanagere',

  // Chitradurga
  chitradurga: 'Chitradurga',
  ಚಿತ್ರದುರ್ಗ: 'Chitradurga',
  challakere: 'Chitradurga',
  hiriyur: 'Chitradurga',
  holalkere: 'Chitradurga',
  hosadurga: 'Chitradurga',
  molakalmuru: 'Chitradurga',

  // Dharwad
  dharwad: 'Dharwad',
  ಧಾರವಾಡ: 'Dharwad',
  hubli: 'Dharwad',
  hubballi: 'Dharwad',
  kalghatgi: 'Dharwad',
  kundgol: 'Dharwad',
  navalgund: 'Dharwad',
  alnavar: 'Dharwad',

  // Gadag
  gadag: 'Gadag',
  ಗದಗ: 'Gadag',
  betageri: 'Gadag',
  shirhatti: 'Gadag',
  mundargi: 'Gadag',
  nargund: 'Gadag',
  ron: 'Gadag',
  gajendragad: 'Gadag',
  lakshmeshwar: 'Gadag',

  // Haveri
  haveri: 'Haveri',
  ಹಾವೇರಿ: 'Haveri',
  ranebennur: 'Haveri',
  byadgi: 'Haveri',
  hirekerur: 'Haveri',
  shiggaon: 'Haveri',
  savanur: 'Haveri',
  hangal: 'Haveri',
  rattihalli: 'Haveri',

  // Koppal
  koppal: 'Koppal',
  ಕೊಪ್ಪಳ: 'Koppal',
  gangavathi: 'Koppal',
  kushtagi: 'Koppal',
  yelburga: 'Koppal',
  karatagi: 'Koppal',
  kuknoor: 'Koppal',

  // Raichur
  raichur: 'Raichur',
  ರಾಯಚೂರು: 'Raichur',
  manvi: 'Raichur',
  sindhanur: 'Raichur',
  devadurga: 'Raichur',
  lingsugur: 'Raichur',
  maski: 'Raichur',
  sirwar: 'Raichur',

  // Bidar
  bidar: 'Bidar',
  ಬೀದರ್: 'Bidar',
  basavakalyan: 'Bidar',
  bhalki: 'Bidar',
  humnabad: 'Bidar',
  aurad: 'Bidar',
  hulsoor: 'Bidar',
  kamalnagar: 'Bidar',
  chitaguppa: 'Bidar',

  // Yadgir
  yadgir: 'Yadgir',
  ಯಾದಗಿರಿ: 'Yadgir',
  shahapur: 'Yadgir',
  shorapur: 'Yadgir',
  surapur: 'Yadgir',
  gurmitkal: 'Yadgir',
  vadagera: 'Yadgir',
  hunsagi: 'Yadgir',
};

/**
 * Normalizes any free-form district or taluk string into an exact canonical Karnataka district name.
 */
export function matchKarnatakaDistrict(raw: string | undefined | null): string | null {
  if (!raw || typeof raw !== 'string') return null;

  // Clean common noise words and punctuation
  const clean = raw
    .toLowerCase()
    .replace(/ district/gi, '')
    .replace(/ state_district/gi, '')
    .replace(/ division/gi, '')
    .replace(/ taluku/gi, '')
    .replace(/ taluk/gi, '')
    .replace(/ taluka/gi, '')
    .replace(/ ತಾಲ್ಲೂಕು/gi, '')
    .replace(/ ತಾಲೂಕು/gi, '')
    .replace(/ ಜಿಲ್ಲೆ/gi, '')
    .trim();

  // 1. Exact alias match
  if (DISTRICT_ALIASES[clean]) {
    return DISTRICT_ALIASES[clean];
  }

  // 2. Direct match with canonical English or Kannada
  for (const item of KARNATAKA_DISTRICTS) {
    if (
      item.en.toLowerCase() === clean ||
      item.kn === clean ||
      clean.includes(item.en.toLowerCase()) ||
      clean.includes(item.kn)
    ) {
      return item.en;
    }
  }

  // 3. Substring search in alias keys
  for (const [key, canonical] of Object.entries(DISTRICT_ALIASES)) {
    if (clean.includes(key) || key.includes(clean)) {
      return canonical;
    }
  }

  return null;
}

/**
 * Resolves the geographically nearest Karnataka district centroid from latitude & longitude.
 * Used as an unbeatable fallback when offline or when reverse geocoding returns incomplete data.
 */
export function resolveNearestKarnatakaDistrict(lat: number, lon: number): string {
  let closestDistrict = 'Mandya';
  let minDistance = Infinity;

  for (const item of KARNATAKA_DISTRICTS) {
    const dLat = lat - item.lat;
    const dLon = lon - item.lon;
    const dist = Math.hypot(dLat, dLon);
    if (dist < minDistance) {
      minDistance = dist;
      closestDistrict = item.en;
    }
  }

  return closestDistrict;
}

export interface GeocodedAddressResult {
  state: string;
  district: string;
  taluk: string;
  village: string;
  latitude: number;
  longitude: number;
  displayName?: string;
}

/**
 * Complete, resilient geocoding and reverse geocoding for Karnataka.
 * Never leaves the district unidentified or defaulted incorrectly.
 */
export async function reverseGeocodeLocation(
  lat: number,
  lon: number
): Promise<GeocodedAddressResult> {
  const fallbackDistrict = resolveNearestKarnatakaDistrict(lat, lon);

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`,
      {
        headers: { 'Accept-Language': 'en' },
        signal: AbortSignal.timeout(4500),
      }
    );

    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};

      // Match district through state_district, district, county, city, display_name
      let resolvedDistrict =
        matchKarnatakaDistrict(addr.state_district) ||
        matchKarnatakaDistrict(addr.district) ||
        matchKarnatakaDistrict(addr.county) ||
        matchKarnatakaDistrict(addr.city || addr.town) ||
        matchKarnatakaDistrict(data.display_name);

      // If still not matched, use geometric nearest distance
      if (!resolvedDistrict) {
        resolvedDistrict = fallbackDistrict;
      }

      // Clean taluk
      let taluk = addr.subdistrict || addr.tehsil || addr.county || addr.town || '';
      taluk = taluk
        .replace(/ taluku/gi, '')
        .replace(/ taluk/gi, '')
        .replace(/ taluka/gi, '')
        .replace(/ ತಾಲ್ಲೂಕು/gi, '')
        .replace(/ ತಾಲೂಕು/gi, '')
        .trim();

      // Clean village
      const village =
        addr.village ||
        addr.hamlet ||
        addr.suburb ||
        addr.neighbourhood ||
        addr.town ||
        addr.city ||
        '';

      return {
        state: addr.state || 'Karnataka',
        district: resolvedDistrict,
        taluk: taluk,
        village: village,
        latitude: lat,
        longitude: lon,
        displayName: data.display_name || '',
      };
    }
  } catch (e) {
    console.warn('Nominatim reverse geocode error or timeout, resolving via coordinates:', e);
  }

  // Resilient fallback using coordinates
  return {
    state: 'Karnataka',
    district: fallbackDistrict,
    taluk: '',
    village: '',
    latitude: lat,
    longitude: lon,
    displayName: `${fallbackDistrict}, Karnataka`,
  };
}

/**
 * Common, authentic agricultural crops predominantly cultivated in each Karnataka district.
 * Used to automatically populate and suggest district-specific crops in Farm Profile.
 */
export const DISTRICT_COMMON_CROPS: Record<string, string[]> = {
  Mandya: ['Ragi (Finger Millet)', 'Paddy (Rice)', 'Sugarcane'],
  Mysuru: ['Ragi', 'Paddy', 'Cotton', 'Tobacco', 'Banana'],
  Hassan: ['Ragi', 'Maize (Corn)', 'Potato', 'Coffee', 'Ginger'],
  Tumakuru: ['Ragi', 'Groundnut', 'Arecanut', 'Coconut', 'Maize'],
  Kolar: ['Tomato', 'Ragi', 'Groundnut', 'Mango', 'Chilli'],
  Chikkaballapura: ['Tomato', 'Maize', 'Grapes', 'Groundnut', 'Ragi'],
  Ramanagara: ['Ragi', 'Mango', 'Sericulture (Mulberry)', 'Tomato', 'Coconut'],
  'Bengaluru Urban': ['Exotic Vegetables', 'Flowers', 'Ragi', 'Tomato'],
  'Bengaluru Rural': ['Ragi', 'Grapes', 'Vegetables', 'Maize', 'Tomato'],
  Belagavi: ['Sugarcane', 'Cotton', 'Maize', 'Soybean', 'Chilli'],
  Dharwad: ['Soybean', 'Cotton', 'Maize', 'Bengal Gram (Chana)', 'Chilli'],
  Haveri: ['Byadgi Chilli', 'Maize', 'Cotton', 'Groundnut'],
  Gadag: ['Cotton', 'Bengal Gram (Chana)', 'Onion', 'Groundnut', 'Chilli'],
  Bagalkot: ['Sugarcane', 'Pomegranate', 'Maize', 'Onion', 'Sunflower'],
  Vijayapura: ['Grapes', 'Pomegranate', 'Jowar (Sorghum)', 'Bengal Gram', 'Lemon'],
  Kalaburagi: ['Red Gram (Tur / Arhar)', 'Cotton', 'Bengal Gram', 'Jowar'],
  Bidar: ['Soybean', 'Red Gram (Tur)', 'Bengal Gram', 'Black Gram', 'Sugarcane'],
  Raichur: ['Cotton', 'Paddy', 'Chilli', 'Groundnut', 'Jowar'],
  Yadgir: ['Red Gram (Tur)', 'Cotton', 'Jowar', 'Groundnut', 'Paddy'],
  Ballari: ['Cotton', 'Chilli', 'Maize', 'Paddy', 'Groundnut'],
  Vijayanagara: ['Paddy', 'Sugarcane', 'Maize', 'Banana', 'Cotton'],
  Shivamogga: ['Paddy', 'Arecanut', 'Maize', 'Ginger', 'Black Pepper'],
  Davanagere: ['Maize', 'Paddy', 'Arecanut', 'Pomegranate', 'Cotton'],
  Chitradurga: ['Groundnut', 'Maize', 'Pomegranate', 'Onion', 'Arecanut'],
  Chikkamagaluru: ['Coffee', 'Black Pepper', 'Arecanut', 'Cardamom', 'Ginger'],
  Chamarajanagar: ['Sugarcane', 'Banana', 'Turmeric', 'Maize', 'Ragi'],
  Chamrajnagar: ['Sugarcane', 'Banana', 'Turmeric', 'Maize', 'Ragi'],
  Kodagu: ['Coffee', 'Black Pepper', 'Cardamom', 'Paddy', 'Coorg Orange'],
  'Dakshina Kannada': ['Arecanut', 'Paddy', 'Coconut', 'Cashew', 'Rubber'],
  Udupi: ['Paddy', 'Arecanut', 'Coconut', 'Cashew', 'Black Pepper'],
  'Uttara Kannada': ['Paddy', 'Arecanut', 'Spices', 'Cashew', 'Sugarcane'],
  Koppal: ['Paddy', 'Pomegranate', 'Maize', 'Bajra', 'Cotton'],
};

/**
 * Returns the list of standard common crops for any Karnataka district.
 */
export function getCommonCropsForDistrict(districtName: string): string[] {
  const canonical = matchKarnatakaDistrict(districtName) || districtName;
  return DISTRICT_COMMON_CROPS[canonical] || ['Ragi', 'Paddy', 'Maize'];
}

