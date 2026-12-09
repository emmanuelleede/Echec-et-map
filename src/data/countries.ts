import { ContinentId, CountryInfo } from '../types/game';

// [id, rawName, nameFr, continent, requiredWins, population, areaKm2]
type RawCountryTuple = [
  id: string,
  rawName: string,
  nameFr: string,
  continent: ContinentId,
  requiredWins: number,
  population: number,
  areaKm2: number
];

function getSizeTierLabel(wins: number): string {
  if (wins >= 9) return 'Superpuissance';
  if (wins >= 7) return 'Grande Nation';
  if (wins >= 4) return 'Puissance Régionale';
  if (wins >= 2) return 'Territoire Modéré';
  return 'Petit Territoire';
}

export function formatPopulation(pop: number): string {
  if (pop === 0) return 'Aucune pop. permanente';
  if (pop >= 1_000_000_000) {
    return `${(pop / 1_000_000_000).toFixed(2).replace('.', ',')} Md hab.`;
  }
  if (pop >= 1_000_000) {
    return `${(pop / 1_000_000).toFixed(1).replace('.', ',')} M hab.`;
  }
  return `${Math.round(pop / 1000).toLocaleString('fr-FR')} k hab.`;
}

export function formatArea(areaKm2: number): string {
  return `${areaKm2.toLocaleString('fr-FR')} km²`;
}

// Complete mapping for all 177 geometries in world-atlas/countries-110m.json
const RAW_COUNTRIES: RawCountryTuple[] = [
  ['242', 'Fiji', 'Fidji', 'Océanie', 1, 936000, 18274],
  ['834', 'Tanzania', 'Tanzanie', 'Afrique', 6, 67400000, 947303],
  ['732', 'W. Sahara', 'Sahara occidental', 'Afrique', 2, 587000, 266000],
  ['124', 'Canada', 'Canada', 'Amériques', 10, 40500000, 9984670],
  ['840', 'United States of America', 'États-Unis', 'Amériques', 10, 335000000, 9833517],
  ['398', 'Kazakhstan', 'Kazakhstan', 'Asie', 7, 20000000, 2724900],
  ['860', 'Uzbekistan', 'Ouzbékistan', 'Asie', 5, 36400000, 448978],
  ['598', 'Papua New Guinea', 'Papouasie-Nouvelle-Guinée', 'Océanie', 4, 10300000, 462840],
  ['360', 'Indonesia', 'Indonésie', 'Asie', 10, 279000000, 1904569],
  ['032', 'Argentina', 'Argentine', 'Amériques', 8, 46200000, 2780400],
  ['152', 'Chile', 'Chili', 'Amériques', 5, 19600000, 756102],
  ['180', 'Dem. Rep. Congo', 'Rép. dém. du Congo', 'Afrique', 8, 102000000, 2344858],
  ['706', 'Somalia', 'Somalie', 'Afrique', 4, 18100000, 637657],
  ['404', 'Kenya', 'Kenya', 'Afrique', 6, 55100000, 580367],
  ['729', 'Sudan', 'Soudan', 'Afrique', 7, 48100000, 1886068],
  ['148', 'Chad', 'Tchad', 'Afrique', 5, 18300000, 1284000],
  ['332', 'Haiti', 'Haïti', 'Amériques', 3, 11700000, 27750],
  ['214', 'Dominican Rep.', 'Rép. dominicaine', 'Amériques', 3, 11300000, 48671],
  ['643', 'Russia', 'Russie', 'Europe', 10, 144200000, 17098242],
  ['044', 'Bahamas', 'Bahamas', 'Amériques', 1, 412000, 13943],
  ['238', 'Falkland Is.', 'Îles Malouines', 'Amériques', 1, 3700, 12173],
  ['578', 'Norway', 'Norvège', 'Europe', 4, 5500000, 385207],
  ['304', 'Greenland', 'Groenland', 'Amériques', 6, 56600, 2166086],
  ['260', 'Fr. S. Antarctic Lands', 'Terres australes françaises', 'Antarctique', 1, 200, 7747],
  ['626', 'Timor-Leste', 'Timor oriental', 'Asie', 1, 1360000, 14874],
  ['710', 'South Africa', 'Afrique du Sud', 'Afrique', 7, 62000000, 1221037],
  ['426', 'Lesotho', 'Lesotho', 'Afrique', 1, 2330000, 30355],
  ['484', 'Mexico', 'Mexique', 'Amériques', 9, 129000000, 1964375],
  ['858', 'Uruguay', 'Uruguay', 'Amériques', 2, 3420000, 176215],
  ['076', 'Brazil', 'Brésil', 'Amériques', 10, 216000000, 8515767],
  ['068', 'Bolivia', 'Bolivie', 'Amériques', 5, 12400000, 1098581],
  ['604', 'Peru', 'Pérou', 'Amériques', 6, 34300000, 1285216],
  ['170', 'Colombia', 'Colombie', 'Amériques', 7, 52200000, 1141748],
  ['591', 'Panama', 'Panama', 'Amériques', 2, 4470000, 75417],
  ['188', 'Costa Rica', 'Costa Rica', 'Amériques', 2, 5210000, 51100],
  ['558', 'Nicaragua', 'Nicaragua', 'Amériques', 2, 7050000, 130373],
  ['340', 'Honduras', 'Honduras', 'Amériques', 3, 10600000, 112492],
  ['222', 'El Salvador', 'Salvador', 'Amériques', 2, 6360000, 21041],
  ['320', 'Guatemala', 'Guatemala', 'Amériques', 3, 18100000, 108889],
  ['084', 'Belize', 'Belize', 'Amériques', 1, 411000, 22966],
  ['862', 'Venezuela', 'Venezuela', 'Amériques', 6, 28800000, 916445],
  ['328', 'Guyana', 'Guyana', 'Amériques', 2, 814000, 214969],
  ['740', 'Suriname', 'Suriname', 'Amériques', 2, 623000, 163820],
  ['250', 'France', 'France', 'Europe', 8, 68400000, 551695],
  ['218', 'Ecuador', 'Équateur', 'Amériques', 4, 18200000, 276841],
  ['630', 'Puerto Rico', 'Porto Rico', 'Amériques', 2, 3200000, 9104],
  ['388', 'Jamaica', 'Jamaïque', 'Amériques', 1, 2820000, 10991],
  ['192', 'Cuba', 'Cuba', 'Amériques', 3, 11100000, 109884],
  ['716', 'Zimbabwe', 'Zimbabwe', 'Afrique', 4, 16700000, 390757],
  ['072', 'Botswana', 'Botswana', 'Afrique', 4, 2680000, 581730],
  ['516', 'Namibia', 'Namibie', 'Afrique', 4, 2600000, 825615],
  ['686', 'Senegal', 'Sénégal', 'Afrique', 4, 18000000, 196722],
  ['466', 'Mali', 'Mali', 'Afrique', 5, 23300000, 1240192],
  ['478', 'Mauritania', 'Mauritanie', 'Afrique', 4, 4860000, 1030700],
  ['204', 'Benin', 'Bénin', 'Afrique', 3, 13700000, 114763],
  ['562', 'Niger', 'Niger', 'Afrique', 5, 27200000, 1267000],
  ['566', 'Nigeria', 'Nigeria', 'Afrique', 9, 223800000, 923768],
  ['120', 'Cameroon', 'Cameroun', 'Afrique', 5, 28600000, 475442],
  ['768', 'Togo', 'Togo', 'Afrique', 2, 9050000, 56785],
  ['288', 'Ghana', 'Ghana', 'Afrique', 5, 34100000, 238533],
  ['384', "Côte d'Ivoire", "Côte d'Ivoire", 'Afrique', 5, 28900000, 322463],
  ['324', 'Guinea', 'Guinée', 'Afrique', 3, 14200000, 245857],
  ['624', 'Guinea-Bissau', 'Guinée-Bissau', 'Afrique', 1, 2150000, 36125],
  ['430', 'Liberia', 'Liberia', 'Afrique', 2, 5420000, 111369],
  ['694', 'Sierra Leone', 'Sierra Leone', 'Afrique', 2, 8790000, 71740],
  ['854', 'Burkina Faso', 'Burkina Faso', 'Afrique', 4, 23200000, 274200],
  ['140', 'Central African Rep.', 'Rép. centrafricaine', 'Afrique', 4, 5740000, 622984],
  ['178', 'Congo', 'Congo-Brazzaville', 'Afrique', 3, 6100000, 342000],
  ['266', 'Gabon', 'Gabon', 'Afrique', 3, 2430000, 267668],
  ['226', 'Eq. Guinea', 'Guinée équatoriale', 'Afrique', 1, 1710000, 28051],
  ['894', 'Zambia', 'Zambie', 'Afrique', 5, 20600000, 752618],
  ['454', 'Malawi', 'Malawi', 'Afrique', 3, 20900000, 118484],
  ['508', 'Mozambique', 'Mozambique', 'Afrique', 6, 33900000, 801590],
  ['748', 'eSwatini', 'Eswatini', 'Afrique', 1, 1210000, 17364],
  ['024', 'Angola', 'Angola', 'Afrique', 6, 36700000, 1246700],
  ['108', 'Burundi', 'Burundi', 'Afrique', 2, 13200000, 27834],
  ['376', 'Israel', 'Israël', 'Asie', 3, 9800000, 22072],
  ['422', 'Lebanon', 'Liban', 'Asie', 2, 5350000, 10452],
  ['450', 'Madagascar', 'Madagascar', 'Afrique', 5, 30300000, 587041],
  ['275', 'Palestine', 'Palestine', 'Asie', 2, 5370000, 6020],
  ['270', 'Gambia', 'Gambie', 'Afrique', 1, 2770000, 11295],
  ['788', 'Tunisia', 'Tunisie', 'Afrique', 3, 12500000, 163610],
  ['012', 'Algeria', 'Algérie', 'Afrique', 8, 45600000, 2381741],
  ['400', 'Jordan', 'Jordanie', 'Asie', 3, 11300000, 89342],
  ['784', 'United Arab Emirates', 'Émirats arabes unis', 'Asie', 3, 9520000, 83600],
  ['634', 'Qatar', 'Qatar', 'Asie', 2, 2720000, 11586],
  ['414', 'Kuwait', 'Koweït', 'Asie', 2, 4310000, 17818],
  ['368', 'Iraq', 'Irak', 'Asie', 6, 45500000, 438317],
  ['512', 'Oman', 'Oman', 'Asie', 3, 4640000, 309500],
  ['548', 'Vanuatu', 'Vanuatu', 'Océanie', 1, 334000, 12189],
  ['116', 'Cambodia', 'Cambodge', 'Asie', 4, 16900000, 181035],
  ['764', 'Thailand', 'Thaïlande', 'Asie', 7, 71800000, 513120],
  ['418', 'Laos', 'Laos', 'Asie', 3, 7630000, 236800],
  ['104', 'Myanmar', 'Birmanie (Myanmar)', 'Asie', 6, 54600000, 676578],
  ['704', 'Vietnam', 'Viêt Nam', 'Asie', 8, 98900000, 331212],
  ['408', 'North Korea', 'Corée du Nord', 'Asie', 4, 26100000, 120538],
  ['410', 'South Korea', 'Corée du Sud', 'Asie', 6, 51700000, 100210],
  ['496', 'Mongolia', 'Mongolie', 'Asie', 5, 3450000, 1564116],
  ['356', 'India', 'Inde', 'Asie', 10, 1428600000, 3287263],
  ['050', 'Bangladesh', 'Bangladesh', 'Asie', 9, 173000000, 148460],
  ['064', 'Bhutan', 'Bhoutan', 'Asie', 1, 787000, 38394],
  ['524', 'Nepal', 'Népal', 'Asie', 4, 30900000, 147181],
  ['586', 'Pakistan', 'Pakistan', 'Asie', 9, 240500000, 881913],
  ['004', 'Afghanistan', 'Afghanistan', 'Asie', 6, 42200000, 652864],
  ['762', 'Tajikistan', 'Tadjikistan', 'Asie', 3, 10100000, 143100],
  ['417', 'Kyrgyzstan', 'Kirghizistan', 'Asie', 3, 7100000, 199951],
  ['795', 'Turkmenistan', 'Turkménistan', 'Asie', 4, 6520000, 488100],
  ['364', 'Iran', 'Iran', 'Asie', 8, 89200000, 1648195],
  ['760', 'Syria', 'Syrie', 'Asie', 4, 23200000, 185180],
  ['051', 'Armenia', 'Arménie', 'Asie', 2, 2780000, 29743],
  ['752', 'Sweden', 'Suède', 'Europe', 4, 10600000, 450295],
  ['112', 'Belarus', 'Biélorussie', 'Europe', 3, 9200000, 207600],
  ['804', 'Ukraine', 'Ukraine', 'Europe', 7, 36700000, 603550],
  ['616', 'Poland', 'Pologne', 'Europe', 6, 37600000, 312696],
  ['040', 'Austria', 'Autriche', 'Europe', 3, 9130000, 83879],
  ['348', 'Hungary', 'Hongrie', 'Europe', 3, 9590000, 93028],
  ['498', 'Moldova', 'Moldavie', 'Europe', 2, 2510000, 33851],
  ['642', 'Romania', 'Roumanie', 'Europe', 5, 19000000, 238397],
  ['440', 'Lithuania', 'Lituanie', 'Europe', 2, 2870000, 65300],
  ['428', 'Latvia', 'Lettonie', 'Europe', 2, 1880000, 64589],
  ['233', 'Estonia', 'Estonie', 'Europe', 2, 1370000, 45227],
  ['276', 'Germany', 'Allemagne', 'Europe', 8, 84500000, 357588],
  ['100', 'Bulgaria', 'Bulgarie', 'Europe', 3, 6450000, 110879],
  ['300', 'Greece', 'Grèce', 'Europe', 3, 10400000, 131957],
  ['792', 'Turkey', 'Turquie', 'Asie', 8, 85800000, 783562],
  ['008', 'Albania', 'Albanie', 'Europe', 2, 2790000, 28748],
  ['191', 'Croatia', 'Croatie', 'Europe', 2, 3850000, 56594],
  ['756', 'Switzerland', 'Suisse', 'Europe', 3, 8900000, 41285],
  ['442', 'Luxembourg', 'Luxembourg', 'Europe', 1, 668000, 2586],
  ['056', 'Belgium', 'Belgique', 'Europe', 3, 11700000, 30528],
  ['528', 'Netherlands', 'Pays-Bas', 'Europe', 4, 17900000, 41543],
  ['620', 'Portugal', 'Portugal', 'Europe', 3, 10500000, 92212],
  ['724', 'Spain', 'Espagne', 'Europe', 7, 48300000, 505992],
  ['372', 'Ireland', 'Irlande', 'Europe', 2, 5300000, 70273],
  ['540', 'New Caledonia', 'Nouvelle-Calédonie', 'Océanie', 1, 271000, 18575],
  ['090', 'Solomon Is.', 'Îles Salomon', 'Océanie', 1, 740000, 28896],
  ['554', 'New Zealand', 'Nouvelle-Zélande', 'Océanie', 3, 5220000, 268021],
  ['036', 'Australia', 'Australie', 'Océanie', 9, 26600000, 7692024],
  ['144', 'Sri Lanka', 'Sri Lanka', 'Asie', 4, 22000000, 65610],
  ['156', 'China', 'Chine', 'Asie', 10, 1410700000, 9596961],
  ['158', 'Taiwan', 'Taïwan', 'Asie', 4, 23400000, 36197],
  ['380', 'Italy', 'Italie', 'Europe', 7, 58900000, 301340],
  ['208', 'Denmark', 'Danemark', 'Europe', 3, 5950000, 43094],
  ['826', 'United Kingdom', 'Royaume-Uni', 'Europe', 8, 67700000, 243610],
  ['352', 'Iceland', 'Islande', 'Europe', 1, 394000, 103000],
  ['031', 'Azerbaijan', 'Azerbaïdjan', 'Asie', 3, 10150000, 86600],
  ['268', 'Georgia', 'Géorgie', 'Asie', 2, 3710000, 69700],
  ['608', 'Philippines', 'Philippines', 'Asie', 8, 117300000, 300000],
  ['458', 'Malaysia', 'Malaisie', 'Asie', 5, 34300000, 330803],
  ['096', 'Brunei', 'Brunei', 'Asie', 1, 452000, 5765],
  ['705', 'Slovenia', 'Slovénie', 'Europe', 2, 2120000, 20273],
  ['246', 'Finland', 'Finlande', 'Europe', 4, 5600000, 338424],
  ['703', 'Slovakia', 'Slovaquie', 'Europe', 2, 5430000, 49035],
  ['203', 'Czechia', 'Tchéquie', 'Europe', 3, 10850000, 78867],
  ['232', 'Eritrea', 'Érythrée', 'Afrique', 2, 3750000, 117600],
  ['392', 'Japan', 'Japon', 'Asie', 8, 124500000, 377975],
  ['600', 'Paraguay', 'Paraguay', 'Amériques', 3, 6860000, 406752],
  ['887', 'Yemen', 'Yémen', 'Asie', 5, 34400000, 527968],
  ['682', 'Saudi Arabia', 'Arabie saoudite', 'Asie', 7, 36900000, 2149690],
  ['010', 'Antarctica', 'Antarctique', 'Antarctique', 1, 0, 14000000],
  ['N. Cyprus', 'N. Cyprus', 'Chypre du Nord', 'Europe', 1, 382000, 3355],
  ['196', 'Cyprus', 'Chypre', 'Europe', 1, 1260000, 9251],
  ['504', 'Morocco', 'Maroc', 'Afrique', 6, 37800000, 446550],
  ['818', 'Egypt', 'Égypte', 'Afrique', 8, 112700000, 1002450],
  ['434', 'Libya', 'Libye', 'Afrique', 5, 6890000, 1759540],
  ['231', 'Ethiopia', 'Éthiopie', 'Afrique', 8, 126500000, 1104300],
  ['262', 'Djibouti', 'Djibouti', 'Afrique', 1, 1136000, 23200],
  ['Somaliland', 'Somaliland', 'Somaliland', 'Afrique', 2, 4200000, 176120],
  ['800', 'Uganda', 'Ouganda', 'Afrique', 5, 48600000, 241550],
  ['646', 'Rwanda', 'Rwanda', 'Afrique', 3, 14100000, 26338],
  ['070', 'Bosnia and Herz.', 'Bosnie-Herzégovine', 'Europe', 2, 3210000, 51197],
  ['807', 'Macedonia', 'Macédoine du Nord', 'Europe', 2, 1830000, 25713],
  ['688', 'Serbia', 'Serbie', 'Europe', 3, 6650000, 77474],
  ['499', 'Montenegro', 'Monténégro', 'Europe', 1, 616000, 13812],
  ['Kosovo', 'Kosovo', 'Kosovo', 'Europe', 1, 1760000, 10887],
  ['780', 'Trinidad and Tobago', 'Trinité-et-Tobago', 'Amériques', 1, 1530000, 5131],
  ['728', 'S. Sudan', 'Soudan du Sud', 'Afrique', 4, 11100000, 644329],
];

export const COUNTRIES_LIST: CountryInfo[] = RAW_COUNTRIES.map(
  ([id, rawName, nameFr, continent, requiredWins, population, areaKm2]) => ({
    id,
    rawName,
    nameFr,
    continent,
    requiredWins,
    sizeTierLabel: getSizeTierLabel(requiredWins),
    population,
    areaKm2,
  })
).sort((a, b) => a.nameFr.localeCompare(b.nameFr, 'fr'));

export const COUNTRIES_BY_ID: Record<string, CountryInfo> = Object.fromEntries(
  COUNTRIES_LIST.map((c) => [c.id, c])
);

export const COUNTRIES_BY_RAW_NAME: Record<string, CountryInfo> = Object.fromEntries(
  COUNTRIES_LIST.map((c) => [c.rawName, c])
);

export function resolveCountryInfo(geoId?: string | number | null, geoName?: string): CountryInfo {
  const idStr = geoId != null ? String(geoId) : '';
  if (idStr && COUNTRIES_BY_ID[idStr]) {
    return COUNTRIES_BY_ID[idStr];
  }
  if (geoName && COUNTRIES_BY_RAW_NAME[geoName]) {
    return COUNTRIES_BY_RAW_NAME[geoName];
  }
  if (geoName && COUNTRIES_BY_ID[geoName]) {
    return COUNTRIES_BY_ID[geoName];
  }
  return {
    id: idStr || geoName || 'unknown',
    rawName: geoName || 'Unknown',
    nameFr: geoName || 'Territoire inconnu',
    continent: 'Europe',
    requiredWins: 1,
    sizeTierLabel: getSizeTierLabel(1),
    population: 100000,
    areaKm2: 5000,
  };
}
