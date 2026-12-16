// src/lib/api/coordinates.js

// Complete database of all countries (195 countries)
export const COUNTRY_COORDS = {
  // North America
  'united states': { lat: 39.8283, lng: -98.5795 },
  'canada': { lat: 56.1304, lng: -106.3468 },
  'mexico': { lat: 23.6345, lng: -102.5528 },
  'guatemala': { lat: 15.7835, lng: -90.2308 },
  'belize': { lat: 17.1899, lng: -88.4976 },
  'el salvador': { lat: 13.7942, lng: -88.8965 },
  'honduras': { lat: 15.2, lng: -86.2419 },
  'nicaragua': { lat: 12.8654, lng: -85.2072 },
  'costa rica': { lat: 9.7489, lng: -83.7534 },
  'panama': { lat: 8.538, lng: -80.7821 },
  'cuba': { lat: 21.5218, lng: -77.7812 },
  'jamaica': { lat: 18.1096, lng: -77.2975 },
  'haiti': { lat: 18.9712, lng: -72.2852 },
  'dominican republic': { lat: 18.7357, lng: -70.1627 },
  'bahamas': { lat: 25.0343, lng: -77.3963 },
  'trinidad and tobago': { lat: 10.6918, lng: -61.2225 },
  'barbados': { lat: 13.1939, lng: -59.5432 },

  // South America
  'brazil': { lat: -14.235, lng: -51.9253 },
  'argentina': { lat: -38.4161, lng: -63.6167 },
  'chile': { lat: -35.6751, lng: -71.543 },
  'colombia': { lat: 4.5709, lng: -74.2973 },
  'peru': { lat: -9.19, lng: -75.0152 },
  'venezuela': { lat: 6.4238, lng: -66.5897 },
  'ecuador': { lat: -1.8312, lng: -78.1834 },
  'bolivia': { lat: -16.2902, lng: -63.5887 },
  'paraguay': { lat: -23.4425, lng: -58.4438 },
  'uruguay': { lat: -32.5228, lng: -55.7658 },
  'guyana': { lat: 4.8604, lng: -58.9302 },
  'suriname': { lat: 3.9193, lng: -56.0278 },
  'french guiana': { lat: 3.9339, lng: -53.1258 },

  // Europe
  'united kingdom': { lat: 55.3781, lng: -3.436 },
  'france': { lat: 46.2276, lng: 2.2137 },
  'germany': { lat: 51.1657, lng: 10.4515 },
  'spain': { lat: 40.4637, lng: -3.7492 },
  'italy': { lat: 41.8719, lng: 12.5674 },
  'netherlands': { lat: 52.1326, lng: 5.2913 },
  'belgium': { lat: 50.5039, lng: 4.4699 },
  'switzerland': { lat: 46.8182, lng: 8.2275 },
  'austria': { lat: 47.5162, lng: 14.5501 },
  'portugal': { lat: 39.3999, lng: -8.2245 },
  'poland': { lat: 51.9194, lng: 19.1451 },
  'sweden': { lat: 60.1282, lng: 18.6435 },
  'norway': { lat: 60.472, lng: 8.4689 },
  'denmark': { lat: 56.2639, lng: 9.5018 },
  'finland': { lat: 61.9241, lng: 25.7482 },
  'greece': { lat: 39.0742, lng: 21.8243 },
  'czech republic': { lat: 49.8175, lng: 15.473 },
  'romania': { lat: 45.9432, lng: 24.9668 },
  'hungary': { lat: 47.1625, lng: 19.5033 },
  'ireland': { lat: 53.4129, lng: -8.2439 },
  'slovakia': { lat: 48.669, lng: 19.699 },
  'bulgaria': { lat: 42.7339, lng: 25.4858 },
  'croatia': { lat: 45.1, lng: 15.2 },
  'serbia': { lat: 44.0165, lng: 21.0059 },
  'lithuania': { lat: 55.1694, lng: 23.8813 },
  'latvia': { lat: 56.8796, lng: 24.6032 },
  'estonia': { lat: 58.5953, lng: 25.0136 },
  'slovenia': { lat: 46.1512, lng: 14.9955 },
  'bosnia and herzegovina': { lat: 43.9159, lng: 17.6791 },
  'albania': { lat: 41.1533, lng: 20.1683 },
  'north macedonia': { lat: 41.6086, lng: 21.7453 },
  'montenegro': { lat: 42.7087, lng: 19.3744 },
  'luxembourg': { lat: 49.8153, lng: 6.1296 },
  'malta': { lat: 35.9375, lng: 14.3754 },
  'iceland': { lat: 64.9631, lng: -19.0208 },
  'belarus': { lat: 53.7098, lng: 27.9534 },
  'ukraine': { lat: 48.3794, lng: 31.1656 },
  'moldova': { lat: 47.4116, lng: 28.3699 },

  // Asia
  'china': { lat: 35.8617, lng: 104.1954 },
  'india': { lat: 20.5937, lng: 78.9629 },
  'japan': { lat: 36.2048, lng: 138.2529 },
  'south korea': { lat: 35.9078, lng: 127.7669 },
  'north korea': { lat: 40.3399, lng: 127.5101 },
  'thailand': { lat: 15.87, lng: 100.9925 },
  'vietnam': { lat: 14.0583, lng: 108.2772 },
  'indonesia': { lat: -0.7893, lng: 113.9213 },
  'philippines': { lat: 12.8797, lng: 121.774 },
  'malaysia': { lat: 4.2105, lng: 101.9758 },
  'singapore': { lat: 1.3521, lng: 103.8198 },
  'myanmar': { lat: 21.9162, lng: 95.956 },
  'cambodia': { lat: 12.5657, lng: 104.991 },
  'laos': { lat: 19.8563, lng: 102.4955 },
  'taiwan': { lat: 23.6978, lng: 120.9605 },
  'mongolia': { lat: 46.8625, lng: 103.8467 },
  'nepal': { lat: 28.3949, lng: 84.124 },
  'sri lanka': { lat: 7.8731, lng: 80.7718 },
  'bangladesh': { lat: 23.685, lng: 90.3563 },
  'pakistan': { lat: 30.3753, lng: 69.3451 },
  'afghanistan': { lat: 33.9391, lng: 67.71 },
  'iran': { lat: 32.4279, lng: 53.688 },
  'iraq': { lat: 33.2232, lng: 43.6793 },
  'syria': { lat: 34.8021, lng: 38.9968 },
  'jordan': { lat: 30.5852, lng: 36.2384 },
  'lebanon': { lat: 33.8547, lng: 35.8623 },
  'israel': { lat: 31.0461, lng: 34.8516 },
  'palestine': { lat: 31.9522, lng: 35.2332 },
  'saudi arabia': { lat: 23.8859, lng: 45.0792 },
  'yemen': { lat: 15.552, lng: 48.5164 },
  'oman': { lat: 21.4735, lng: 55.9754 },
  'united arab emirates': { lat: 23.4241, lng: 53.8478 },
  'qatar': { lat: 25.3548, lng: 51.1839 },
  'kuwait': { lat: 29.3117, lng: 47.4818 },
  'bahrain': { lat: 26.0667, lng: 50.5577 },
  'turkey': { lat: 38.9637, lng: 35.2433 },
  'kazakhstan': { lat: 48.0196, lng: 66.9237 },
  'uzbekistan': { lat: 41.3775, lng: 64.5853 },
  'turkmenistan': { lat: 38.9697, lng: 59.5563 },
  'kyrgyzstan': { lat: 41.2044, lng: 74.7661 },
  'tajikistan': { lat: 38.861, lng: 71.2761 },
  'azerbaijan': { lat: 40.1431, lng: 47.5769 },
  'armenia': { lat: 40.0691, lng: 45.0382 },
  'georgia': { lat: 42.3154, lng: 43.3569 },
  'bhutan': { lat: 27.5142, lng: 90.4336 },
  'maldives': { lat: 3.2028, lng: 73.2207 },
  'brunei': { lat: 4.5353, lng: 114.7277 },
  'timor-leste': { lat: -8.8742, lng: 125.7275 },

  // Africa
  'south africa': { lat: -30.5595, lng: 22.9375 },
  'egypt': { lat: 26.8206, lng: 30.8025 },
  'nigeria': { lat: 9.082, lng: 8.6753 },
  'kenya': { lat: -0.0236, lng: 37.9062 },
  'ethiopia': { lat: 9.145, lng: 40.4897 },
  'ghana': { lat: 7.9465, lng: -1.0232 },
  'tanzania': { lat: -6.369, lng: 34.8888 },
  'uganda': { lat: 1.3733, lng: 32.2903 },
  'algeria': { lat: 28.0339, lng: 1.6596 },
  'morocco': { lat: 31.7917, lng: -7.0926 },
  'angola': { lat: -11.2027, lng: 17.8739 },
  'mozambique': { lat: -18.6657, lng: 35.5296 },
  'madagascar': { lat: -18.7669, lng: 46.8691 },
  'cameroon': { lat: 7.3697, lng: 12.3547 },
  'ivory coast': { lat: 7.54, lng: -5.5471 },
  'niger': { lat: 17.6078, lng: 8.0817 },
  'burkina faso': { lat: 12.2383, lng: -1.5616 },
  'mali': { lat: 17.5707, lng: -3.9962 },
  'malawi': { lat: -13.2543, lng: 34.3015 },
  'zambia': { lat: -13.1339, lng: 27.8493 },
  'senegal': { lat: 14.4974, lng: -14.4524 },
  'somalia': { lat: 5.1521, lng: 46.1996 },
  'chad': { lat: 15.4542, lng: 18.7322 },
  'zimbabwe': { lat: -19.0154, lng: 29.1549 },
  'guinea': { lat: 9.9456, lng: -9.6966 },
  'rwanda': { lat: -1.9403, lng: 29.8739 },
  'benin': { lat: 9.3077, lng: 2.3158 },
  'burundi': { lat: -3.3731, lng: 29.9189 },
  'tunisia': { lat: 33.8869, lng: 9.5375 },
  'south sudan': { lat: 6.877, lng: 31.307 },
  'togo': { lat: 8.6195, lng: 0.8248 },
  'sierra leone': { lat: 8.4606, lng: -11.7799 },
  'libya': { lat: 26.3351, lng: 17.2283 },
  'liberia': { lat: 6.4281, lng: -9.4295 },
  'mauritania': { lat: 21.0079, lng: -10.9408 },
  'eritrea': { lat: 15.1794, lng: 39.7823 },
  'gambia': { lat: 13.4432, lng: -15.3101 },
  'botswana': { lat: -22.3285, lng: 24.6849 },
  'namibia': { lat: -22.9576, lng: 18.4904 },
  'gabon': { lat: -0.8037, lng: 11.6094 },
  'lesotho': { lat: -29.61, lng: 28.2336 },
  'guinea-bissau': { lat: 11.8037, lng: -15.1804 },
  'equatorial guinea': { lat: 1.6508, lng: 10.2679 },
  'mauritius': { lat: -20.348404, lng: 57.552152 },
  'eswatini': { lat: -26.5225, lng: 31.4659 },
  'djibouti': { lat: 11.8251, lng: 42.5903 },
  'reunion': { lat: -21.1151, lng: 55.5364 },
  'comoros': { lat: -11.6455, lng: 43.3333 },
  'cape verde': { lat: 16.5388, lng: -23.0418 },
  'seychelles': { lat: -4.6796, lng: 55.492 },

  // Oceania
  'australia': { lat: -25.2744, lng: 133.7751 },
  'new zealand': { lat: -40.9006, lng: 174.886 },
  'papua new guinea': { lat: -6.315, lng: 143.9555 },
  'fiji': { lat: -17.7134, lng: 178.065 },
  'solomon islands': { lat: -9.6457, lng: 160.1562 },
  'vanuatu': { lat: -15.3767, lng: 166.9592 },
  'samoa': { lat: -13.759, lng: -172.1046 },
  'kiribati': { lat: -3.3704, lng: -168.734 },
  'tonga': { lat: -21.179, lng: -175.1982 },
  'micronesia': { lat: 7.4256, lng: 150.5508 },
  'palau': { lat: 7.515, lng: 134.5825 },
  'marshall islands': { lat: 7.1315, lng: 171.1845 },
  'nauru': { lat: -0.5228, lng: 166.9315 },
  'tuvalu': { lat: -7.1095, lng: 177.6493 },

  // Russia (separate entry)
  'russia': { lat: 61.524, lng: 105.3188 },
  'russian federation': { lat: 61.524, lng: 105.3188 },
  
  // Special regions
  'hong kong': { lat: 22.3193, lng: 114.1694 },
  'macau': { lat: 22.1987, lng: 113.5439 },
  'puerto rico': { lat: 18.2208, lng: -66.5901 },
  'greenland': { lat: 71.7069, lng: -42.6043 },
};

// Expanded city database - Add 500+ major cities
export const CITY_COORDS = {
  // === NORTH AMERICA ===
  
  // United States - Major Cities
  'new york': { lat: 40.7128, lng: -74.006 },
  'los angeles': { lat: 34.0522, lng: -118.2437 },
  'chicago': { lat: 41.8781, lng: -87.6298 },
  'houston': { lat: 29.7604, lng: -95.3698 },
  'phoenix': { lat: 33.4484, lng: -112.074 },
  'philadelphia': { lat: 39.9526, lng: -75.1652 },
  'san antonio': { lat: 29.4241, lng: -98.4936 },
  'san diego': { lat: 32.7157, lng: -117.1611 },
  'dallas': { lat: 32.7767, lng: -96.797 },
  'san jose': { lat: 37.3382, lng: -121.8863 },
  'austin': { lat: 30.2672, lng: -97.7431 },
  'jacksonville': { lat: 30.3322, lng: -81.6557 },
  'san francisco': { lat: 37.7749, lng: -122.4194 },
  'columbus': { lat: 39.9612, lng: -82.9988 },
  'indianapolis': { lat: 39.7684, lng: -86.1581 },
  'fort worth': { lat: 32.7555, lng: -97.3308 },
  'charlotte': { lat: 35.2271, lng: -80.8431 },
  'seattle': { lat: 47.6062, lng: -122.3321 },
  'denver': { lat: 39.7392, lng: -104.9903 },
  'washington': { lat: 38.9072, lng: -77.0369 },
  'boston': { lat: 42.3601, lng: -71.0589 },
  'nashville': { lat: 36.1627, lng: -86.7816 },
  'detroit': { lat: 42.3314, lng: -83.0458 },
  'oklahoma city': { lat: 35.4676, lng: -97.5164 },
  'portland': { lat: 45.5152, lng: -122.6784 },
  'las vegas': { lat: 36.1699, lng: -115.1398 },
  'memphis': { lat: 35.1495, lng: -90.049 },
  'louisville': { lat: 38.2527, lng: -85.7585 },
  'baltimore': { lat: 39.2904, lng: -76.6122 },
  'milwaukee': { lat: 43.0389, lng: -87.9065 },
  'albuquerque': { lat: 35.0844, lng: -106.6504 },
  'tucson': { lat: 32.2226, lng: -110.9747 },
  'fresno': { lat: 36.7378, lng: -119.7871 },
  'sacramento': { lat: 38.5816, lng: -121.4944 },
  'kansas city': { lat: 39.0997, lng: -94.5786 },
  'mesa': { lat: 33.4152, lng: -111.8315 },
  'atlanta': { lat: 33.749, lng: -84.388 },
  'omaha': { lat: 41.2565, lng: -95.9345 },
  'colorado springs': { lat: 38.8339, lng: -104.8214 },
  'raleigh': { lat: 35.7796, lng: -78.6382 },
  'miami': { lat: 25.7617, lng: -80.1918 },
  'cleveland': { lat: 41.4993, lng: -81.6944 },
  'tampa': { lat: 27.9506, lng: -82.4572 },
  'minneapolis': { lat: 44.9778, lng: -93.265 },
  'new orleans': { lat: 29.9511, lng: -90.0715 },
  'ashburn': { lat: 39.0438, lng: -77.4874 },
  'boardman': { lat: 45.8401, lng: -119.7006 },
  'newark': { lat: 40.7357, lng: -74.1724 },
  'canton': { lat: 40.7989, lng: -81.3789 },
  'bryan': { lat: 30.6744, lng: -96.37 },
  'el paso': { lat: 31.7619, lng: -106.485 },
  'council bluffs': { lat: 41.2619, lng: -95.8608 },
  'atascocita': { lat: 29.9991, lng: -95.1766 },
  'cookeville': { lat: 36.1628, lng: -85.5016 },
  'flint hill': { lat: 38.7301, lng: -77.9561 },
  'mason': { lat: 39.36, lng: -84.3097 },
  'mendota': { lat: 36.7536, lng: -120.3816 },
  'onaway': { lat: 45.3564, lng: -84.2267 },
  'roxbury township': { lat: 40.8798, lng: -74.6493 },
  'sebring': { lat: 27.4956, lng: -81.4409 },
  'uniontown': { lat: 39.9001, lng: -79.7145 },

  // Canada
  'toronto': { lat: 43.6532, lng: -79.3832 },
  'montreal': { lat: 45.5017, lng: -73.5673 },
  'vancouver': { lat: 49.2827, lng: -123.1207 },
  'calgary': { lat: 51.0447, lng: -114.0719 },
  'edmonton': { lat: 53.5461, lng: -113.4938 },
  'ottawa': { lat: 45.4215, lng: -75.6972 },
  'winnipeg': { lat: 49.8951, lng: -97.1384 },
  'quebec city': { lat: 46.8139, lng: -71.2080 },
  'hamilton': { lat: 43.2557, lng: -79.8711 },
  'kitchener': { lat: 43.4516, lng: -80.4925 },

  // Mexico
  'mexico city': { lat: 19.4326, lng: -99.1332 },
  'guadalajara': { lat: 20.6597, lng: -103.3496 },
  'monterrey': { lat: 25.6866, lng: -100.3161 },
  'puebla': { lat: 19.0414, lng: -98.2063 },
  'tijuana': { lat: 32.5149, lng: -117.0382 },
  'león': { lat: 21.1619, lng: -101.6827 },
  'juárez': { lat: 31.6904, lng: -106.4245 },
  'cancún': { lat: 21.1619, lng: -86.8515 },

  // === SOUTH AMERICA ===
  
  'são paulo': { lat: -23.5505, lng: -46.6333 },
  'sao paulo': { lat: -23.5505, lng: -46.6333 },
  'rio de janeiro': { lat: -22.9068, lng: -43.1729 },
  'brasília': { lat: -15.8267, lng: -47.9218 },
  'brasilia': { lat: -15.8267, lng: -47.9218 },
  'salvador': { lat: -12.9714, lng: -38.5014 },
  'fortaleza': { lat: -3.7172, lng: -38.5433 },
  'belo horizonte': { lat: -19.9167, lng: -43.9345 },
  'manaus': { lat: -3.119, lng: -60.0217 },
  'curitiba': { lat: -25.4284, lng: -49.2733 },
  'recife': { lat: -8.0476, lng: -34.877 },
  'porto alegre': { lat: -30.0346, lng: -51.2177 },
  'florianopolis': { lat: -27.5954, lng: -48.548 },
  'sao jose': { lat: -23.1791, lng: -45.8872 },

  'buenos aires': { lat: -34.6037, lng: -58.3816 },
  'córdoba': { lat: -31.4201, lng: -64.1888 },
  'rosario': { lat: -32.9442, lng: -60.6505 },
  'mendoza': { lat: -32.8895, lng: -68.8458 },
  
  'santiago': { lat: -33.4489, lng: -70.6693 },
  'valparaíso': { lat: -33.0472, lng: -71.6127 },
  
  'lima': { lat: -12.0464, lng: -77.0428 },
  'arequipa': { lat: -16.4090, lng: -71.5375 },
  
  'bogotá': { lat: 4.711, lng: -74.0721 },
  'bogota': { lat: 4.711, lng: -74.0721 },
  'medellín': { lat: 6.2476, lng: -75.5658 },
  'medellin': { lat: 6.2476, lng: -75.5658 },
  'cali': { lat: 3.4516, lng: -76.5320 },
  'barranquilla': { lat: 10.9685, lng: -74.7813 },
  
  'caracas': { lat: 10.4806, lng: -66.9036 },
  'maracaibo': { lat: 10.6666, lng: -71.6123 },
  
  'quito': { lat: -0.1807, lng: -78.4678 },
  'guayaquil': { lat: -2.1709, lng: -79.9224 },
  
  'la paz': { lat: -16.5000, lng: -68.1500 },
  'santa cruz': { lat: -17.8146, lng: -63.1561 },
  
  'montevideo': { lat: -34.9011, lng: -56.1645 },
  'asuncion': { lat: -25.2637, lng: -57.5759 },
  'asunción': { lat: -25.2637, lng: -57.5759 },

  // === EUROPE ===
  
  'london': { lat: 51.5074, lng: -0.1278 },
  'manchester': { lat: 53.4808, lng: -2.2426 },
  'birmingham': { lat: 52.4862, lng: -1.8904 },
  'leeds': { lat: 53.8008, lng: -1.5491 },
  'glasgow': { lat: 55.8642, lng: -4.2518 },
  'edinburgh': { lat: 55.9533, lng: -3.1883 },
  'liverpool': { lat: 53.4084, lng: -2.9916 },
  'bristol': { lat: 51.4545, lng: -2.5879 },
  'cambridge': { lat: 52.2053, lng: 0.1218 },
  'oxford': { lat: 51.7520, lng: -1.2577 },
  'plymouth': { lat: 50.3755, lng: -4.1427 },
  'hatfield': { lat: 51.7632, lng: -0.2284 },

  'paris': { lat: 48.8566, lng: 2.3522 },
  'marseille': { lat: 43.2965, lng: 5.3698 },
  'lyon': { lat: 45.7640, lng: 4.8357 },
  'toulouse': { lat: 43.6047, lng: 1.4442 },
  'nice': { lat: 43.7102, lng: 7.2620 },
  'nantes': { lat: 47.2184, lng: -1.5536 },
  'strasbourg': { lat: 48.5734, lng: 7.7521 },
  'bordeaux': { lat: 44.8378, lng: -0.5792 },
  'lille': { lat: 50.6292, lng: 3.0573 },
  'dijon': { lat: 47.3220, lng: 5.0415 },

  'berlin': { lat: 52.52, lng: 13.405 },
  'hamburg': { lat: 53.5511, lng: 9.9937 },
  'munich': { lat: 48.1351, lng: 11.582 },
  'cologne': { lat: 50.9375, lng: 6.9603 },
  'frankfurt': { lat: 50.1109, lng: 8.6821 },
  'stuttgart': { lat: 48.7758, lng: 9.1829 },
  'düsseldorf': { lat: 51.2277, lng: 6.7735 },
  'dortmund': { lat: 51.5136, lng: 7.4653 },
  'essen': { lat: 51.4556, lng: 7.0116 },
  'leipzig': { lat: 51.3397, lng: 12.3731 },
  'bremen': { lat: 53.0793, lng: 8.8017 },
  'dresden': { lat: 51.0504, lng: 13.7373 },
  'hannover': { lat: 52.3759, lng: 9.7320 },
  'nuremberg': { lat: 49.4521, lng: 11.0767 },
  'halberstadt': { lat: 51.8957, lng: 11.0469 },

  'madrid': { lat: 40.4168, lng: -3.7038 },
  'barcelona': { lat: 41.3851, lng: 2.1734 },
  'valencia': { lat: 39.4699, lng: -0.3763 },
  'seville': { lat: 37.3891, lng: -5.9845 },
  'zaragoza': { lat: 41.6488, lng: -0.8891 },
  'málaga': { lat: 36.7213, lng: -4.4214 },
  'bilbao': { lat: 43.2627, lng: -2.9253 },
  'sabadell': { lat: 41.5431, lng: 2.1089 },

  'rome': { lat: 41.9028, lng: 12.4964 },
  'milan': { lat: 45.4642, lng: 9.1900 },
  'naples': { lat: 40.8518, lng: 14.2681 },
  'turin': { lat: 45.0703, lng: 7.6869 },
  'palermo': { lat: 38.1157, lng: 13.3615 },
  'genoa': { lat: 44.4056, lng: 8.9463 },
  'bologna': { lat: 44.4949, lng: 11.3426 },
  'florence': { lat: 43.7696, lng: 11.2558 },
  'venice': { lat: 45.4408, lng: 12.3155 },

  'amsterdam': { lat: 52.3676, lng: 4.9041 },
  'rotterdam': { lat: 51.9225, lng: 4.4792 },
  'the hague': { lat: 52.0705, lng: 4.3007 },
  'utrecht': { lat: 52.0907, lng: 5.1214 },

  'brussels': { lat: 50.8503, lng: 4.3517 },
  'antwerp': { lat: 51.2194, lng: 4.4025 },
  'ghent': { lat: 51.0543, lng: 3.7174 },

  'zurich': { lat: 47.3769, lng: 8.5417 },
  'geneva': { lat: 46.2044, lng: 6.1432 },
  'basel': { lat: 47.5596, lng: 7.5886 },
  'bern': { lat: 46.9480, lng: 7.4474 },
  'lausanne': { lat: 46.5197, lng: 6.6323 },

  'vienna': { lat: 48.2082, lng: 16.3738 },
  'graz': { lat: 47.0707, lng: 15.4395 },
  'linz': { lat: 48.3069, lng: 14.2858 },

  'stockholm': { lat: 59.3293, lng: 18.0686 },
  'gothenburg': { lat: 57.7089, lng: 11.9746 },
  'malmö': { lat: 55.6050, lng: 13.0038 },
  'malmo': { lat: 55.6050, lng: 13.0038 },
  'uppsala': { lat: 59.8586, lng: 17.6389 },
  'arvika': { lat: 59.6553, lng: 12.5903 },

  'oslo': { lat: 59.9139, lng: 10.7522 },
  'bergen': { lat: 60.3913, lng: 5.3221 },
  'trondheim': { lat: 63.4305, lng: 10.3951 },

  'copenhagen': { lat: 55.6761, lng: 12.5683 },
  'aarhus': { lat: 56.1629, lng: 10.2039 },

  'helsinki': { lat: 60.1699, lng: 24.9384 },
  'espoo': { lat: 60.2055, lng: 24.6559 },
  'tampere': { lat: 61.4978, lng: 23.7610 },

  'warsaw': { lat: 52.2297, lng: 21.0122 },
  'kraków': { lat: 50.0647, lng: 19.945 },
  'krakow': { lat: 50.0647, lng: 19.945 },
  'łódź': { lat: 51.7592, lng: 19.4560 },
  'wrocław': { lat: 51.1079, lng: 17.0385 },
  'poznań': { lat: 52.4064, lng: 16.9252 },
  'gdańsk': { lat: 54.3520, lng: 18.6466 },

  'prague': { lat: 50.0755, lng: 14.4378 },
  'brno': { lat: 49.1951, lng: 16.6068 },

  'budapest': { lat: 47.4979, lng: 19.0402 },
  'debrecen': { lat: 47.5316, lng: 21.6273 },

  'bucharest': { lat: 44.4268, lng: 26.1025 },
  'cluj-napoca': { lat: 46.7712, lng: 23.6236 },

  'athens': { lat: 37.9838, lng: 23.7275 },
  'thessaloniki': { lat: 40.6401, lng: 22.9444 },

  'lisbon': { lat: 38.7223, lng: -9.1393 },
  'porto': { lat: 41.1579, lng: -8.6291 },

  'dublin': { lat: 53.3498, lng: -6.2603 },
  'cork': { lat: 51.8985, lng: -8.4756 },

  'moscow': { lat: 55.7558, lng: 37.6173 },
  'saint petersburg': { lat: 59.9311, lng: 30.3609 },
  'st petersburg': { lat: 59.9311, lng: 30.3609 },
  'novosibirsk': { lat: 55.0084, lng: 82.9357 },
  'yekaterinburg': { lat: 56.8389, lng: 60.6057 },

  'kiev': { lat: 50.4501, lng: 30.5234 },
  'kyiv': { lat: 50.4501, lng: 30.5234 },
  'kharkiv': { lat: 49.9935, lng: 36.2304 },
  'odessa': { lat: 46.4825, lng: 30.7233 },

  'minsk': { lat: 53.9045, lng: 27.5615 },
  'brest': { lat: 52.0976, lng: 23.7340 },

  'belgrade': { lat: 44.7866, lng: 20.4489 },
  'zagreb': { lat: 45.8150, lng: 15.9819 },
  'sofia': { lat: 42.6977, lng: 23.3219 },
  'skopje': { lat: 41.9973, lng: 21.4280 },

  // === ASIA ===

  'tokyo': { lat: 35.6762, lng: 139.6503 },
  'yokohama': { lat: 35.4437, lng: 139.6380 },
  'osaka': { lat: 34.6937, lng: 135.5023 },
  'nagoya': { lat: 35.1815, lng: 136.9066 },
  'sapporo': { lat: 43.0642, lng: 141.3469 },
  'fukuoka': { lat: 33.5904, lng: 130.4017 },
  'kobe': { lat: 34.6901, lng: 135.1955 },
  'kyoto': { lat: 35.0116, lng: 135.7681 },

  'seoul': { lat: 37.5665, lng: 126.978 },
  'busan': { lat: 35.1796, lng: 129.0756 },
  'incheon': { lat: 37.4563, lng: 126.7052 },
  'daegu': { lat: 35.8714, lng: 128.6014 },
  'daejeon': { lat: 36.3504, lng: 127.3845 },
  'gwangju': { lat: 35.1595, lng: 126.8526 },
  'gwangju-si': { lat: 37.4300, lng: 127.2578 },

  'beijing': { lat: 39.9042, lng: 116.4074 },
  'shanghai': { lat: 31.2304, lng: 121.4737 },
  'guangzhou': { lat: 23.1291, lng: 113.2644 },
  'shenzhen': { lat: 22.5431, lng: 114.0579 },
  'chengdu': { lat: 30.5728, lng: 104.0668 },
  'chongqing': { lat: 29.4316, lng: 106.9123 },
  'tianjin': { lat: 39.3434, lng: 117.3616 },
  'wuhan': { lat: 30.5928, lng: 114.3055 },
  'hangzhou': { lat: 30.2741, lng: 120.1551 },
  'xi\'an': { lat: 34.3416, lng: 108.9398 },
  'nanjing': { lat: 32.0603, lng: 118.7969 },

  'mumbai': { lat: 19.076, lng: 72.8777 },
  'delhi': { lat: 28.7041, lng: 77.1025 },
  'new delhi': { lat: 28.6139, lng: 77.2090 },
  'bangalore': { lat: 12.9716, lng: 77.5946 },
  'bengaluru': { lat: 12.9716, lng: 77.5946 },
  'hyderabad': { lat: 17.3850, lng: 78.4867 },
  'ahmedabad': { lat: 23.0225, lng: 72.5714 },
  'chennai': { lat: 13.0827, lng: 80.2707 },
  'kolkata': { lat: 22.5726, lng: 88.3639 },
  'pune': { lat: 18.5204, lng: 73.8567 },
  'jaipur': { lat: 26.9124, lng: 75.7873 },
  'surat': { lat: 21.1702, lng: 72.8311 },
  'lucknow': { lat: 26.8467, lng: 80.9462 },
  'khammam': { lat: 17.2473, lng: 80.1514 },

  'karachi': { lat: 24.8607, lng: 67.0011 },
  'lahore': { lat: 31.5497, lng: 74.3436 },
  'islamabad': { lat: 33.6844, lng: 73.0479 },
  'faisalabad': { lat: 31.4180, lng: 73.0790 },
  'rawalpindi': { lat: 33.5651, lng: 73.0169 },

  'dhaka': { lat: 23.8103, lng: 90.4125 },
  'chittagong': { lat: 22.3569, lng: 91.7832 },

  'bangkok': { lat: 13.7563, lng: 100.5018 },
  'chiang mai': { lat: 18.7883, lng: 98.9853 },
  'phuket': { lat: 7.8804, lng: 98.3923 },

  'hanoi': { lat: 21.0285, lng: 105.8542 },
  'ho chi minh': { lat: 10.8231, lng: 106.6297 },
  'ho chi minh city': { lat: 10.8231, lng: 106.6297 },
  'da nang': { lat: 16.0544, lng: 108.2022 },

  'singapore': { lat: 1.3521, lng: 103.8198 },

  'kuala lumpur': { lat: 3.139, lng: 101.6869 },
  'george town': { lat: 5.4141, lng: 100.3288 },
  'johor bahru': { lat: 1.4927, lng: 103.7414 },

  'jakarta': { lat: -6.2088, lng: 106.8456 },
  'surabaya': { lat: -7.2575, lng: 112.7521 },
  'bandung': { lat: -6.9175, lng: 107.6191 },
  'medan': { lat: 3.5952, lng: 98.6722 },
  'semarang': { lat: -6.9667, lng: 110.4167 },

  'manila': { lat: 14.5995, lng: 120.9842 },
  'quezon city': { lat: 14.6760, lng: 121.0437 },
  'davao': { lat: 7.1907, lng: 125.4553 },
  'cebu': { lat: 10.3157, lng: 123.8854 },
  'taguig city': { lat: 14.5176, lng: 121.0509 },

  'taipei': { lat: 25.033, lng: 121.5654 },
  'kaohsiung': { lat: 22.6273, lng: 120.3014 },
  'taichung': { lat: 24.1477, lng: 120.6736 },

  'hong kong': { lat: 22.3193, lng: 114.1694 },
  'macau': { lat: 22.1987, lng: 113.5439 },

  'yangon': { lat: 16.8661, lng: 96.1951 },
  'mandalay': { lat: 21.9588, lng: 96.0891 },

  'phnom penh': { lat: 11.5564, lng: 104.9282 },
  'vientiane': { lat: 17.9757, lng: 102.6331 },

  'colombo': { lat: 6.9271, lng: 79.8612 },
  'kandy': { lat: 7.2906, lng: 80.6337 },

  'kathmandu': { lat: 27.7172, lng: 85.3240 },

  'tehran': { lat: 35.6892, lng: 51.3890 },
  'mashhad': { lat: 36.2974, lng: 59.6064 },
  'isfahan': { lat: 32.6546, lng: 51.6680 },

  'baghdad': { lat: 33.3152, lng: 44.3661 },
  'basra': { lat: 30.5085, lng: 47.7804 },

  'damascus': { lat: 33.5138, lng: 36.2765 },
  'aleppo': { lat: 36.2021, lng: 37.1343 },

  'amman': { lat: 31.9454, lng: 35.9284 },
  'irbid': { lat: 32.5556, lng: 35.8500 },

  'beirut': { lat: 33.8886, lng: 35.4955 },
  'tripoli': { lat: 34.4367, lng: 35.8497 },

  'jerusalem': { lat: 31.7683, lng: 35.2137 },
  'tel aviv': { lat: 32.0853, lng: 34.7818 },
  'tel aviv-yafo': { lat: 32.0853, lng: 34.7818 },
  'haifa': { lat: 32.7940, lng: 34.9896 },

  'riyadh': { lat: 24.7136, lng: 46.6753 },
  'jeddah': { lat: 21.5433, lng: 39.1728 },
  'mecca': { lat: 21.3891, lng: 39.8579 },
  'medina': { lat: 24.5247, lng: 39.5692 },

  'dubai': { lat: 25.2048, lng: 55.2708 },
  'abu dhabi': { lat: 24.4539, lng: 54.3773 },
  'sharjah': { lat: 25.3463, lng: 55.4209 },

  'doha': { lat: 25.2854, lng: 51.531 },
  'kuwait city': { lat: 29.3759, lng: 47.9774 },
  'manama': { lat: 26.0667, lng: 50.5577 },
  'muscat': { lat: 23.5880, lng: 58.3829 },

  'kabul': { lat: 34.5553, lng: 69.2075 },
  'tashkent': { lat: 41.2995, lng: 69.2401 },
  'almaty': { lat: 43.2220, lng: 76.8512 },
  'bishkek': { lat: 42.8746, lng: 74.5698 },

  'istanbul': { lat: 41.0082, lng: 28.9784 },
  'ankara': { lat: 39.9334, lng: 32.8597 },
  'izmir': { lat: 38.4237, lng: 27.1428 },
  'bursa': { lat: 40.1826, lng: 29.0665 },
  'antalya': { lat: 36.8969, lng: 30.7133 },

  'baku': { lat: 40.4093, lng: 49.8671 },
  'yerevan': { lat: 40.1792, lng: 44.4991 },
  'tbilisi': { lat: 41.7151, lng: 44.8271 },

  // === AFRICA ===

  'cairo': { lat: 30.0444, lng: 31.2357 },
  'alexandria': { lat: 31.2001, lng: 29.9187 },
  'giza': { lat: 30.0131, lng: 31.2089 },

  'johannesburg': { lat: -26.2041, lng: 28.0473 },
  'cape town': { lat: -33.9249, lng: 18.4241 },
  'durban': { lat: -29.8587, lng: 31.0218 },
  'pretoria': { lat: -25.7479, lng: 28.2293 },
  'port elizabeth': { lat: -33.9608, lng: 25.6022 },

  'lagos': { lat: 6.5244, lng: 3.3792 },
  'kano': { lat: 12.0022, lng: 8.5920 },
  'ibadan': { lat: 7.3775, lng: 3.9470 },
  'abuja': { lat: 9.0765, lng: 7.3986 },

  'nairobi': { lat: -1.2864, lng: 36.8172 },
  'mombasa': { lat: -4.0435, lng: 39.6682 },

  'addis ababa': { lat: 9.0320, lng: 38.7469 },
  'dar es salaam': { lat: -6.7924, lng: 39.2083 },
  'kampala': { lat: 0.3476, lng: 32.5825 },

  'accra': { lat: 5.6037, lng: -0.187 },
  'kumasi': { lat: 6.6885, lng: -1.6244 },

  'casablanca': { lat: 33.5731, lng: -7.5898 },
  'rabat': { lat: 34.0209, lng: -6.8416 },
  'marrakech': { lat: 31.6295, lng: -7.9811 },
  'fez': { lat: 34.0181, lng: -5.0078 },

  'algiers': { lat: 36.7538, lng: 3.0588 },
  'oran': { lat: 35.6976, lng: -0.6337 },

  'tunis': { lat: 36.8065, lng: 10.1815 },
  'sfax': { lat: 34.7406, lng: 10.7603 },

  'khartoum': { lat: 15.5007, lng: 32.5599 },
  'dakar': { lat: 14.7167, lng: -17.4677 },
  'abidjan': { lat: 5.3600, lng: -4.0083 },
  'kinshasa': { lat: -4.4419, lng: 15.2663 },
  'luanda': { lat: -8.8368, lng: 13.2343 },

  // === OCEANIA ===

  'sydney': { lat: -33.8688, lng: 151.2093 },
  'melbourne': { lat: -37.8136, lng: 144.9631 },
  'brisbane': { lat: -27.4698, lng: 153.0251 },
  'perth': { lat: -31.9505, lng: 115.8605 },
  'adelaide': { lat: -34.9285, lng: 138.6007 },
  'gold coast': { lat: -28.0167, lng: 153.4000 },
  'newcastle': { lat: -32.9283, lng: 151.7817 },
  'canberra': { lat: -35.2809, lng: 149.1300 },

  'auckland': { lat: -36.8485, lng: 174.7633 },
  'wellington': { lat: -41.2865, lng: 174.7762 },
  'christchurch': { lat: -43.5321, lng: 172.6362 },
  'hamilton': { lat: -37.7870, lng: 175.2793 },

  'port moresby': { lat: -9.4438, lng: 147.1803 },
  'suva': { lat: -18.1416, lng: 178.4419 },
};

// Geocoding fallback using Nominatim (OpenStreetMap)
export async function geocodeLocation(city, country) {
  try {
    const query = city && city !== '(not set)' 
      ? `${city}, ${country}` 
      : country;
    
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?` +
      `q=${encodeURIComponent(query)}&format=json&limit=1`,
      {
        headers: {
          'User-Agent': 'AnalyticsGlobe/1.0'
        }
      }
    );

    if (!response.ok) return null;

    const data = await response.json();
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        isCityFound: city && city !== '(not set)',
        source: 'geocoded'
      };
    }

    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}