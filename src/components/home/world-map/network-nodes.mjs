// Coordonnées WGS84 des géométries de Natural Earth « Populated Places Simple », v5.1.2.
// https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_10m_populated_places_simple.geojson
function cities(level, rows) {
  return rows.map(([id, name, country, region, latitude, longitude]) => ({
    id,
    name,
    country,
    region,
    latitude,
    longitude,
    level,
    active: true,
  }));
}

const northAmerica = 'Amérique du Nord';
const southAmerica = 'Amérique du Sud';
const europe = 'Europe';
const africa = 'Afrique';
const middleEast = 'Moyen-Orient';
const asiaPacific = 'Asie-Pacifique';

export const NETWORK_NODES = [
  ...cities(1, [
    ['new-york', 'New York', 'États-Unis', northAmerica, 40.721562, -73.995718],
    ['abu-dhabi', 'Abu Dhabi', 'Émirats arabes unis', middleEast, 24.466684, 54.366593],
  ]),
  ...cities(2, [
    ['los-angeles', 'Los Angeles', 'États-Unis', northAmerica, 34.049219, -118.231986],
    ['toronto', 'Toronto', 'Canada', northAmerica, 43.664645, -79.389459],
    ['sao-paulo', 'São Paulo', 'Brésil', southAmerica, -23.556734, -46.626966],
    ['london', 'Londres', 'Royaume-Uni', europe, 51.501941, -0.118668],
    ['paris', 'Paris', 'France', europe, 48.858092, 2.352992],
    ['frankfurt', 'Francfort', 'Allemagne', europe, 50.099977, 8.675015],
    ['johannesburg', 'Johannesburg', 'Afrique du Sud', africa, -26.168099, 28.028064],
    ['lagos', 'Lagos', 'Nigeria', africa, 6.445208, 3.389585],
    ['singapore', 'Singapour', 'Singapour', asiaPacific, 1.294979, 103.853875],
    ['hong-kong', 'Hong Kong', 'Chine (RAS de Hong Kong)', asiaPacific, 22.306927, 114.183064],
    ['tokyo', 'Tokyo', 'Japon', asiaPacific, 35.686963, 139.749462],
    ['mumbai', 'Mumbai', 'Inde', asiaPacific, 19.068408, 72.875839],
    ['sydney', 'Sydney', 'Australie', asiaPacific, -33.871373, 151.212548],
  ]),
  ...cities(3, [
    ['chicago', 'Chicago', 'États-Unis', northAmerica, 41.847961, -87.635237],
    ['miami', 'Miami', 'États-Unis', northAmerica, 25.789557, -80.226052],
    ['mexico-city', 'Mexico', 'Mexique', northAmerica, 19.444388, -99.132934],
    ['caracas', 'Caracas', 'Venezuela', southAmerica, 10.502944, -66.918983],
    ['buenos-aires', 'Buenos Aires', 'Argentine', southAmerica, -34.610715, -58.432513],
    ['bogota', 'Bogotá', 'Colombie', southAmerica, 4.598369, -74.08529],
    ['santiago', 'Santiago', 'Chili', southAmerica, -33.440205, -70.650504],
    ['madrid', 'Madrid', 'Espagne', europe, 40.401972, -3.685297],
    ['zurich', 'Zurich', 'Suisse', europe, 47.381934, 8.548064],
    ['amsterdam', 'Amsterdam', 'Pays-Bas', europe, 52.351914, 4.914694],
    ['riyadh', 'Riyad', 'Arabie saoudite', middleEast, 24.634497, 46.720487],
    ['istanbul', 'Istanbul', 'Turquie', europe, 41.017602, 28.974277],
    ['casablanca', 'Casablanca', 'Maroc', africa, 33.601922, -7.618313],
    ['nairobi', 'Nairobi', 'Kenya', africa, -1.281401, 36.814711],
    ['cairo', 'Le Caire', 'Égypte', africa, 30.051906, 31.248022],
    ['shanghai', 'Shanghai', 'Chine', asiaPacific, 31.218398, 121.434559],
    ['seoul', 'Séoul', 'Corée du Sud', asiaPacific, 37.568295, 126.997785],
    ['bangkok', 'Bangkok', 'Thaïlande', asiaPacific, 13.751945, 100.514699],
    ['jakarta', 'Jakarta', 'Indonésie', asiaPacific, -6.172472, 106.827492],
  ]),
  ...cities(4, [
    ['vancouver', 'Vancouver', 'Canada', northAmerica, 49.275362, -123.12359],
    ['san-francisco', 'San Francisco', 'États-Unis', northAmerica, 37.784263, -122.3996],
    ['houston', 'Houston', 'États-Unis', northAmerica, 29.741273, -95.348436],
    ['lima', 'Lima', 'Pérou', southAmerica, -12.046067, -77.052008],
    ['quito', 'Quito', 'Équateur', southAmerica, -0.213042, -78.501997],
    ['montevideo', 'Montevideo', 'Uruguay', southAmerica, -34.905376, -56.186823],
    ['lisbon', 'Lisbonne', 'Portugal', europe, 38.724669, -9.146812],
    ['rome', 'Rome', 'Italie', europe, 41.897902, 12.481313],
    ['stockholm', 'Stockholm', 'Suède', europe, 59.324127, 18.0663],
    ['doha', 'Doha', 'Qatar', middleEast, 25.286556, 51.532968],
    ['tel-aviv', 'Tel Aviv', 'Israël', middleEast, 32.081937, 34.768066],
    ['dakar', 'Dakar', 'Sénégal', africa, 14.717778, -17.475076],
    ['abidjan', 'Abidjan', 'Côte d’Ivoire', africa, 5.323126, -4.020207],
    ['addis-ababa', 'Addis-Abeba', 'Éthiopie', africa, 9.035256, 38.698059],
    ['kinshasa', 'Kinshasa', 'République démocratique du Congo', africa, -4.327778, 15.313026],
    ['manila', 'Manille', 'Philippines', asiaPacific, 14.606105, 120.980271],
    ['hanoi', 'Hanoï', 'Vietnam', asiaPacific, 21.035273, 105.848068],
    ['auckland', 'Auckland', 'Nouvelle-Zélande', asiaPacific, -36.848055, 174.763027],
  ]),
];
