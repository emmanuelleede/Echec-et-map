import React from 'react';

export type FlagSpec =
  | { kind: 'v3'; colors: [string, string, string]; emblem?: string }
  | { kind: 'h3'; colors: [string, string, string]; emblem?: string }
  | { kind: 'h2'; colors: [string, string]; emblem?: string }
  | { kind: 'v2'; colors: [string, string]; emblem?: string }
  | { kind: 'solid'; bg: string; emblem: string }
  | { kind: 'circle'; bg: string; circle: string; offsetX?: number }
  | { kind: 'cross'; bg: string; cross: string; innerCross?: string; offset?: number }
  | { kind: 'swiss'; bg: string; cross: string }
  | { kind: 'canton'; stripeA: string; stripeB: string; stripes: number; canton: string; emblem: string }
  | { kind: 'triangle'; top: string; bottom: string; mid?: string; tri: string; emblem?: string }
  | { kind: 'diag'; a: string; b: string; diag: string; diagBorder?: string }
  | { kind: 'saltire'; bg: string; x: string; side?: string }
  | { kind: 'uk' };

export const COUNTRY_FLAGS: Record<string, FlagSpec> = {
  '250': { kind: 'v3', colors: ['#002395', '#FFFFFF', '#ED2939'] },
  '276': { kind: 'h3', colors: ['#111111', '#DD0000', '#FFCE00'] },
  '380': { kind: 'v3', colors: ['#009246', '#FFFFFF', '#CE2B37'] },
  '724': { kind: 'h3', colors: ['#AA151B', '#F1BF00', '#AA151B'], emblem: '#AA151B' },
  '620': { kind: 'v2', colors: ['#006600', '#FF0000'], emblem: '#FFCC00' },
  '826': { kind: 'uk' },
  '372': { kind: 'v3', colors: ['#169B62', '#FFFFFF', '#FF883E'] },
  '056': { kind: 'v3', colors: ['#111111', '#FAE042', '#ED2939'] },
  '528': { kind: 'h3', colors: ['#AE1C28', '#FFFFFF', '#21468B'] },
  '442': { kind: 'h3', colors: ['#EA141D', '#FFFFFF', '#51ADDA'] },
  '756': { kind: 'swiss', bg: '#D52B1E', cross: '#FFFFFF' },
  '040': { kind: 'h3', colors: ['#ED2939', '#FFFFFF', '#ED2939'] },
  '616': { kind: 'h2', colors: ['#FFFFFF', '#DC143C'] },
  '203': { kind: 'triangle', top: '#FFFFFF', bottom: '#D7141A', tri: '#11457E' },
  '703': { kind: 'h3', colors: ['#FFFFFF', '#0B4EA2', '#EE1C25'], emblem: '#EE1C25' },
  '348': { kind: 'h3', colors: ['#CE2939', '#FFFFFF', '#477050'] },
  '642': { kind: 'v3', colors: ['#002B7F', '#FCD116', '#CE1126'] },
  '100': { kind: 'h3', colors: ['#FFFFFF', '#00966E', '#D62612'] },
  '300': { kind: 'canton', stripeA: '#0D5EAF', stripeB: '#FFFFFF', stripes: 9, canton: '#0D5EAF', emblem: '#FFFFFF' },
  '208': { kind: 'cross', bg: '#C60C30', cross: '#FFFFFF', offset: 0.34 },
  '578': { kind: 'cross', bg: '#BA0C2F', cross: '#FFFFFF', innerCross: '#00205B', offset: 0.34 },
  '752': { kind: 'cross', bg: '#006AA7', cross: '#FECC00', offset: 0.34 },
  '246': { kind: 'cross', bg: '#FFFFFF', cross: '#003580', offset: 0.34 },
  '352': { kind: 'cross', bg: '#02529C', cross: '#FFFFFF', innerCross: '#DC1E35', offset: 0.34 },
  '804': { kind: 'h2', colors: ['#005BBB', '#FFD500'] },
  '112': { kind: 'h2', colors: ['#C8313E', '#4AA657'] },
  '643': { kind: 'h3', colors: ['#FFFFFF', '#0039A6', '#D52B1E'] },
  '440': { kind: 'h3', colors: ['#FDB913', '#006A44', '#C1272D'] },
  '428': { kind: 'h3', colors: ['#9E3039', '#FFFFFF', '#9E3039'] },
  '233': { kind: 'h3', colors: ['#0072CE', '#111111', '#FFFFFF'] },
  '498': { kind: 'v3', colors: ['#0046AE', '#FFD200', '#CC092F'], emblem: '#9C6B21' },
  '705': { kind: 'h3', colors: ['#FFFFFF', '#005DA4', '#ED1C24'] },
  '191': { kind: 'h3', colors: ['#FF0000', '#FFFFFF', '#171796'], emblem: '#FF0000' },
  '070': { kind: 'diag', a: '#002395', b: '#002395', diag: '#FECB00' },
  '688': { kind: 'h3', colors: ['#C6363C', '#0C4076', '#FFFFFF'], emblem: '#C6363C' },
  '499': { kind: 'solid', bg: '#C40308', emblem: '#D4AF37' },
  'Kosovo': { kind: 'solid', bg: '#244AA5', emblem: '#D0A650' },
  '008': { kind: 'solid', bg: '#E41E20', emblem: '#111111' },
  '807': { kind: 'solid', bg: '#D20000', emblem: '#FFE600' },
  '196': { kind: 'solid', bg: '#FFFFFF', emblem: '#D57800' },
  'N. Cyprus': { kind: 'h3', colors: ['#FFFFFF', '#E30A17', '#FFFFFF'], emblem: '#E30A17' },
  '840': { kind: 'canton', stripeA: '#B22234', stripeB: '#FFFFFF', stripes: 7, canton: '#3C3B6E', emblem: '#FFFFFF' },
  '124': { kind: 'v3', colors: ['#FF0000', '#FFFFFF', '#FF0000'], emblem: '#FF0000' },
  '484': { kind: 'v3', colors: ['#006847', '#FFFFFF', '#CE1126'], emblem: '#8C5828' },
  '076': { kind: 'solid', bg: '#009C3B', emblem: '#FFDF00' },
  '032': { kind: 'h3', colors: ['#74ACDF', '#FFFFFF', '#74ACDF'], emblem: '#F6B40E' },
  '152': { kind: 'canton', stripeA: '#FFFFFF', stripeB: '#D52B1E', stripes: 2, canton: '#0039A6', emblem: '#FFFFFF' },
  '170': { kind: 'h3', colors: ['#FCD116', '#003893', '#CE1126'] },
  '862': { kind: 'h3', colors: ['#FCD116', '#003893', '#CF142B'], emblem: '#FFFFFF' },
  '604': { kind: 'v3', colors: ['#D91023', '#FFFFFF', '#D91023'] },
  '218': { kind: 'h3', colors: ['#FFD100', '#034EA2', '#EF3340'], emblem: '#9C6B21' },
  '068': { kind: 'h3', colors: ['#D52B1E', '#F9E300', '#007934'] },
  '600': { kind: 'h3', colors: ['#D52B1E', '#FFFFFF', '#0038A8'], emblem: '#F5C451' },
  '858': { kind: 'canton', stripeA: '#FFFFFF', stripeB: '#0038A8', stripes: 5, canton: '#FFFFFF', emblem: '#FCD116' },
  '328': { kind: 'triangle', top: '#009E49', bottom: '#009E49', tri: '#CE1126', emblem: '#FCD116' },
  '740': { kind: 'h3', colors: ['#377E3F', '#B40A2D', '#377E3F'], emblem: '#ECC81D' },
  '192': { kind: 'triangle', top: '#002A8F', bottom: '#002A8F', mid: '#FFFFFF', tri: '#CF142B', emblem: '#FFFFFF' },
  '332': { kind: 'h2', colors: ['#00209F', '#D21034'], emblem: '#FFFFFF' },
  '214': { kind: 'cross', bg: '#002D62', cross: '#FFFFFF', innerCross: '#CE1126', offset: 0.5 },
  '388': { kind: 'saltire', bg: '#009B3A', x: '#FED100', side: '#111111' },
  '044': { kind: 'triangle', top: '#00778B', bottom: '#00778B', mid: '#FFC72C', tri: '#111111' },
  '630': { kind: 'triangle', top: '#ED0000', bottom: '#ED0000', mid: '#FFFFFF', tri: '#0050F0', emblem: '#FFFFFF' },
  '780': { kind: 'diag', a: '#CE1126', b: '#CE1126', diag: '#111111', diagBorder: '#FFFFFF' },
  '591': { kind: 'h2', colors: ['#FFFFFF', '#072357'], emblem: '#D21034' },
  '188': { kind: 'h3', colors: ['#002B7F', '#CE1126', '#002B7F'] },
  '558': { kind: 'h3', colors: ['#0067C6', '#FFFFFF', '#0067C6'], emblem: '#F5C451' },
  '340': { kind: 'h3', colors: ['#00BCE4', '#FFFFFF', '#00BCE4'], emblem: '#00BCE4' },
  '222': { kind: 'h3', colors: ['#0F47AF', '#FFFFFF', '#0F47AF'], emblem: '#F5C451' },
  '320': { kind: 'v3', colors: ['#4997D0', '#FFFFFF', '#4997D0'], emblem: '#528A42' },
  '084': { kind: 'h3', colors: ['#D90F19', '#171696', '#D90F19'], emblem: '#FFFFFF' },
  '304': { kind: 'h2', colors: ['#FFFFFF', '#D00C33'], emblem: '#D00C33' },
  '238': { kind: 'uk' },
  '156': { kind: 'solid', bg: '#DE2910', emblem: '#FFDE00' },
  '356': { kind: 'h3', colors: ['#FF9933', '#FFFFFF', '#138808'], emblem: '#000080' },
  '392': { kind: 'circle', bg: '#FFFFFF', circle: '#BC002D' },
  '410': { kind: 'circle', bg: '#FFFFFF', circle: '#CD2E3A' },
  '408': { kind: 'h3', colors: ['#024FA2', '#ED1C27', '#024FA2'], emblem: '#FFFFFF' },
  '158': { kind: 'canton', stripeA: '#FE0000', stripeB: '#FE0000', stripes: 2, canton: '#000095', emblem: '#FFFFFF' },
  '704': { kind: 'solid', bg: '#DA251D', emblem: '#FFFF00' },
  '764': { kind: 'h3', colors: ['#A51931', '#2D2A4A', '#A51931'] },
  '360': { kind: 'h2', colors: ['#FF0000', '#FFFFFF'] },
  '458': { kind: 'canton', stripeA: '#CC0001', stripeB: '#FFFFFF', stripes: 7, canton: '#010066', emblem: '#FFCC00' },
  '608': { kind: 'triangle', top: '#0038A8', bottom: '#CE1126', tri: '#FFFFFF', emblem: '#FCD116' },
  '104': { kind: 'h3', colors: ['#FECB00', '#34B233', '#EA2839'], emblem: '#FFFFFF' },
  '116': { kind: 'h3', colors: ['#032EA1', '#E00025', '#032EA1'], emblem: '#FFFFFF' },
  '418': { kind: 'h3', colors: ['#CE1126', '#002868', '#CE1126'], emblem: '#FFFFFF' },
  '096': { kind: 'diag', a: '#F7E017', b: '#F7E017', diag: '#111111', diagBorder: '#FFFFFF' },
  '626': { kind: 'triangle', top: '#DC241F', bottom: '#DC241F', tri: '#111111', emblem: '#FFC726' },
  '050': { kind: 'circle', bg: '#006A4E', circle: '#F42A41', offsetX: 0.44 },
  '586': { kind: 'v2', colors: ['#FFFFFF', '#01411C'], emblem: '#FFFFFF' },
  '004': { kind: 'v3', colors: ['#111111', '#BF0000', '#009900'], emblem: '#FFFFFF' },
  '524': { kind: 'triangle', top: '#DC143C', bottom: '#DC143C', tri: '#003893', emblem: '#FFFFFF' },
  '064': { kind: 'diag', a: '#FFD520', b: '#FF4E12', diag: '#FFFFFF' },
  '144': { kind: 'v2', colors: ['#FFBE29', '#8D153A'], emblem: '#FFBE29' },
  '496': { kind: 'v3', colors: ['#DA2032', '#0066B3', '#DA2032'], emblem: '#FFD900' },
  '398': { kind: 'solid', bg: '#00AFCA', emblem: '#FEC50C' },
  '860': { kind: 'h3', colors: ['#0099B5', '#FFFFFF', '#1EB53A'], emblem: '#FFFFFF' },
  '795': { kind: 'solid', bg: '#00843D', emblem: '#FFFFFF' },
  '417': { kind: 'solid', bg: '#E8112D', emblem: '#FFEF00' },
  '762': { kind: 'h3', colors: ['#CC0000', '#FFFFFF', '#006600'], emblem: '#F8C300' },
  '364': { kind: 'h3', colors: ['#239F40', '#FFFFFF', '#DA0000'], emblem: '#DA0000' },
  '368': { kind: 'h3', colors: ['#CE1126', '#FFFFFF', '#111111'], emblem: '#007A3D' },
  '760': { kind: 'h3', colors: ['#CE1126', '#FFFFFF', '#111111'], emblem: '#007A3D' },
  '400': { kind: 'triangle', top: '#111111', bottom: '#007A3D', mid: '#FFFFFF', tri: '#CE1126', emblem: '#FFFFFF' },
  '422': { kind: 'h3', colors: ['#ED1C24', '#FFFFFF', '#ED1C24'], emblem: '#00A651' },
  '376': { kind: 'h3', colors: ['#0038B8', '#FFFFFF', '#0038B8'], emblem: '#0038B8' },
  '275': { kind: 'triangle', top: '#111111', bottom: '#007A3D', mid: '#FFFFFF', tri: '#EE2A35' },
  '682': { kind: 'solid', bg: '#006C35', emblem: '#FFFFFF' },
  '887': { kind: 'h3', colors: ['#CE1126', '#FFFFFF', '#111111'] },
  '512': { kind: 'v2', colors: ['#DB161B', '#FFFFFF'], emblem: '#008000' },
  '784': { kind: 'h3', colors: ['#00732F', '#FFFFFF', '#111111'], emblem: '#FF0000' },
  '634': { kind: 'v2', colors: ['#FFFFFF', '#8D1B3D'] },
  '414': { kind: 'triangle', top: '#007A3D', bottom: '#CE1126', mid: '#FFFFFF', tri: '#111111' },
  '792': { kind: 'solid', bg: '#E30A17', emblem: '#FFFFFF' },
  '051': { kind: 'h3', colors: ['#D90012', '#0033A0', '#F2A800'] },
  '031': { kind: 'h3', colors: ['#00B5E2', '#EF3340', '#509E2F'], emblem: '#FFFFFF' },
  '268': { kind: 'cross', bg: '#FFFFFF', cross: '#FF0000', offset: 0.5 },
  '818': { kind: 'h3', colors: ['#CE1126', '#FFFFFF', '#111111'], emblem: '#C09300' },
  '434': { kind: 'h3', colors: ['#E70013', '#111111', '#239E46'], emblem: '#FFFFFF' },
  '788': { kind: 'circle', bg: '#E70013', circle: '#FFFFFF' },
  '012': { kind: 'v2', colors: ['#006233', '#FFFFFF'], emblem: '#D21034' },
  '504': { kind: 'solid', bg: '#C1272D', emblem: '#006233' },
  '732': { kind: 'triangle', top: '#111111', bottom: '#007A3D', mid: '#FFFFFF', tri: '#C4111B' },
  '478': { kind: 'h3', colors: ['#D01C1F', '#00A95C', '#D01C1F'], emblem: '#FFD700' },
  '466': { kind: 'v3', colors: ['#14B53A', '#FCD116', '#CE1126'] },
  '562': { kind: 'h3', colors: ['#E05206', '#FFFFFF', '#0DB02B'], emblem: '#E05206' },
  '148': { kind: 'v3', colors: ['#002664', '#FECB00', '#C60C30'] },
  '729': { kind: 'triangle', top: '#D21034', bottom: '#111111', mid: '#FFFFFF', tri: '#007229' },
  '728': { kind: 'triangle', top: '#111111', bottom: '#078930', mid: '#DA121A', tri: '#0F47AF', emblem: '#FCDD09' },
  '232': { kind: 'triangle', top: '#12AD2B', bottom: '#4189DD', tri: '#EA0437', emblem: '#FFC726' },
  '231': { kind: 'h3', colors: ['#078930', '#FCDD09', '#DA121A'], emblem: '#0F47AF' },
  '262': { kind: 'triangle', top: '#6AB2E7', bottom: '#12AD2B', tri: '#FFFFFF', emblem: '#D7141A' },
  '706': { kind: 'solid', bg: '#4189DD', emblem: '#FFFFFF' },
  'Somaliland': { kind: 'h3', colors: ['#006D21', '#FFFFFF', '#D21034'], emblem: '#111111' },
  '686': { kind: 'v3', colors: ['#00853F', '#FDEF42', '#E31B23'], emblem: '#00853F' },
  '270': { kind: 'h3', colors: ['#CE1126', '#0C1C8C', '#3A7728'] },
  '624': { kind: 'v2', colors: ['#CE1126', '#FCD116'], emblem: '#111111' },
  '324': { kind: 'v3', colors: ['#CE1126', '#FCD116', '#009460'] },
  '694': { kind: 'h3', colors: ['#1EB53A', '#FFFFFF', '#0072C6'] },
  '430': { kind: 'canton', stripeA: '#BF0A30', stripeB: '#FFFFFF', stripes: 7, canton: '#002868', emblem: '#FFFFFF' },
  '384': { kind: 'v3', colors: ['#F77F00', '#FFFFFF', '#009E60'] },
  '854': { kind: 'h2', colors: ['#EF2B2D', '#009E49'], emblem: '#FCD116' },
  '288': { kind: 'h3', colors: ['#CF0921', '#FCD20F', '#006B3D'], emblem: '#111111' },
  '768': { kind: 'canton', stripeA: '#006A4E', stripeB: '#FFCE00', stripes: 5, canton: '#D21034', emblem: '#FFFFFF' },
  '204': { kind: 'v2', colors: ['#008751', '#FCD116'] },
  '566': { kind: 'v3', colors: ['#008751', '#FFFFFF', '#008751'] },
  '120': { kind: 'v3', colors: ['#007A5E', '#CE1126', '#FCD116'], emblem: '#FCD116' },
  '140': { kind: 'h3', colors: ['#003082', '#289728', '#FFCE00'], emblem: '#D21034' },
  '226': { kind: 'triangle', top: '#3E9A00', bottom: '#E32118', mid: '#FFFFFF', tri: '#0073CE' },
  '266': { kind: 'h3', colors: ['#009E60', '#FCD116', '#3A75C4'] },
  '178': { kind: 'diag', a: '#009543', b: '#DC241F', diag: '#FBDE4A' },
  '180': { kind: 'diag', a: '#007FFF', b: '#007FFF', diag: '#CE1021', diagBorder: '#F7D618' },
  '800': { kind: 'h3', colors: ['#111111', '#FCDC04', '#D90000'], emblem: '#FFFFFF' },
  '404': { kind: 'h3', colors: ['#111111', '#BB0000', '#006600'], emblem: '#FFFFFF' },
  '646': { kind: 'h3', colors: ['#00A1DE', '#FAD201', '#20603D'], emblem: '#E5BE01' },
  '108': { kind: 'saltire', bg: '#CE1126', x: '#FFFFFF', side: '#1EB53A' },
  '834': { kind: 'diag', a: '#1EB53A', b: '#00A3DD', diag: '#111111', diagBorder: '#FCD116' },
  '024': { kind: 'h2', colors: ['#CC092F', '#111111'], emblem: '#FFCB00' },
  '894': { kind: 'solid', bg: '#198A00', emblem: '#EF7D00' },
  '454': { kind: 'h3', colors: ['#111111', '#CE1126', '#339E35'], emblem: '#CE1126' },
  '508': { kind: 'triangle', top: '#007168', bottom: '#FCE100', mid: '#111111', tri: '#D21034', emblem: '#FCE100' },
  '716': { kind: 'triangle', top: '#006400', bottom: '#006400', mid: '#FFD200', tri: '#FFFFFF', emblem: '#D40000' },
  '072': { kind: 'h3', colors: ['#75AADB', '#111111', '#75AADB'] },
  '516': { kind: 'diag', a: '#003580', b: '#009543', diag: '#D21034', diagBorder: '#FFFFFF' },
  '710': { kind: 'triangle', top: '#E03C31', bottom: '#001489', mid: '#007749', tri: '#111111', emblem: '#FFB81C' },
  '426': { kind: 'h3', colors: ['#00209F', '#FFFFFF', '#009543'], emblem: '#111111' },
  '748': { kind: 'h3', colors: ['#3E5EB9', '#B10C0C', '#3E5EB9'], emblem: '#FFD900' },
  '450': { kind: 'v2', colors: ['#FFFFFF', '#FC3D32'] },
  '036': { kind: 'canton', stripeA: '#00008B', stripeB: '#00008B', stripes: 2, canton: '#00008B', emblem: '#FFFFFF' },
  '554': { kind: 'canton', stripeA: '#00247D', stripeB: '#00247D', stripes: 2, canton: '#00247D', emblem: '#CC142B' },
  '598': { kind: 'diag', a: '#CE1126', b: '#111111', diag: '#CE1126' },
  '242': { kind: 'solid', bg: '#68BFE5', emblem: '#CE1126' },
  '090': { kind: 'diag', a: '#0051BA', b: '#215B33', diag: '#FCD116' },
  '548': { kind: 'triangle', top: '#D21034', bottom: '#009543', mid: '#111111', tri: '#111111', emblem: '#FDCE12' },
  '540': { kind: 'h3', colors: ['#0035AD', '#ED4135', '#009543'], emblem: '#FAE600' },
  '010': { kind: 'solid', bg: '#1B4D7E', emblem: '#FFFFFF' },
  '260': { kind: 'v3', colors: ['#002395', '#FFFFFF', '#ED2939'] },
};

const DEFAULT_FLAG: FlagSpec = { kind: 'h3', colors: ['#475569', '#94A3B8', '#334155'] };

export function getFlagSpec(countryId: string): FlagSpec {
  return COUNTRY_FLAGS[countryId] ?? DEFAULT_FLAG;
}

export function renderFlagPrimitives(spec: FlagSpec): React.ReactNode {
  switch (spec.kind) {
    case 'v3':
      return (
        <>
          <rect x="0" y="0" width="0.34" height="1" fill={spec.colors[0]} />
          <rect x="0.333" y="0" width="0.34" height="1" fill={spec.colors[1]} />
          <rect x="0.666" y="0" width="0.34" height="1" fill={spec.colors[2]} />
          {spec.emblem && <circle cx="0.5" cy="0.5" r="0.11" fill={spec.emblem} />}
        </>
      );
    case 'h3':
      return (
        <>
          <rect x="0" y="0" width="1" height="0.34" fill={spec.colors[0]} />
          <rect x="0" y="0.333" width="1" height="0.34" fill={spec.colors[1]} />
          <rect x="0" y="0.666" width="1" height="0.34" fill={spec.colors[2]} />
          {spec.emblem && <circle cx="0.5" cy="0.5" r="0.11" fill={spec.emblem} />}
        </>
      );
    case 'h2':
      return (
        <>
          <rect x="0" y="0" width="1" height="0.51" fill={spec.colors[0]} />
          <rect x="0" y="0.5" width="1" height="0.51" fill={spec.colors[1]} />
          {spec.emblem && <circle cx="0.5" cy="0.5" r="0.12" fill={spec.emblem} />}
        </>
      );
    case 'v2':
      return (
        <>
          <rect x="0" y="0" width="0.45" height="1" fill={spec.colors[0]} />
          <rect x="0.44" y="0" width="0.57" height="1" fill={spec.colors[1]} />
          {spec.emblem && <circle cx="0.44" cy="0.5" r="0.12" fill={spec.emblem} />}
        </>
      );
    case 'solid':
      return (
        <>
          <rect x="0" y="0" width="1" height="1" fill={spec.bg} />
          <circle cx="0.5" cy="0.5" r="0.14" fill={spec.emblem} />
        </>
      );
    case 'circle':
      return (
        <>
          <rect x="0" y="0" width="1" height="1" fill={spec.bg} />
          <circle cx={spec.offsetX ?? 0.5} cy="0.5" r="0.22" fill={spec.circle} />
        </>
      );
    case 'cross': {
      const off = spec.offset ?? 0.35;
      return (
        <>
          <rect x="0" y="0" width="1" height="1" fill={spec.bg} />
          <rect x={off - 0.08} y="0" width="0.16" height="1" fill={spec.cross} />
          <rect x="0" y="0.4" width="1" height="0.2" fill={spec.cross} />
          {spec.innerCross && (
            <>
              <rect x={off - 0.04} y="0" width="0.08" height="1" fill={spec.innerCross} />
              <rect x="0" y="0.45" width="1" height="0.1" fill={spec.innerCross} />
            </>
          )}
        </>
      );
    }
    case 'swiss':
      return (
        <>
          <rect x="0" y="0" width="1" height="1" fill={spec.bg} />
          <rect x="0.43" y="0.2" width="0.14" height="0.6" fill={spec.cross} />
          <rect x="0.25" y="0.41" width="0.5" height="0.18" fill={spec.cross} />
        </>
      );
    case 'canton': {
      const h = 1 / spec.stripes;
      return (
        <>
          {Array.from({ length: spec.stripes }, (_, i) => (
            <rect
              key={i}
              x="0"
              y={i * h}
              width="1"
              height={h + 0.01}
              fill={i % 2 === 0 ? spec.stripeA : spec.stripeB}
            />
          ))}
          <rect x="0" y="0" width="0.44" height="0.52" fill={spec.canton} />
          <circle cx="0.22" cy="0.26" r="0.09" fill={spec.emblem} />
        </>
      );
    }
    case 'triangle':
      return (
        <>
          <rect x="0" y="0" width="1" height="0.51" fill={spec.top} />
          <rect x="0" y="0.5" width="1" height="0.51" fill={spec.bottom} />
          {spec.mid && <rect x="0" y="0.333" width="1" height="0.334" fill={spec.mid} />}
          <polygon points="0,0 0.45,0.5 0,1" fill={spec.tri} />
          {spec.emblem && <circle cx="0.17" cy="0.5" r="0.08" fill={spec.emblem} />}
        </>
      );
    case 'diag':
      return (
        <>
          <polygon points="0,0 1,0 0,1" fill={spec.a} />
          <polygon points="1,0 1,1 0,1" fill={spec.b} />
          {spec.diagBorder && (
            <polygon points="0,0.82 0.82,0 1,0 1,0.18 0.18,1 0,1" fill={spec.diagBorder} />
          )}
          <polygon points="0,0.88 0.88,0 1,0 1,0.12 0.12,1 0,1" fill={spec.diag} />
        </>
      );
    case 'saltire':
      return (
        <>
          <rect x="0" y="0" width="1" height="1" fill={spec.bg} />
          {spec.side && (
            <>
              <polygon points="0,0.1 0.38,0.5 0,0.9" fill={spec.side} />
              <polygon points="1,0.1 0.62,0.5 1,0.9" fill={spec.side} />
            </>
          )}
          <line x1="0" y1="0" x2="1" y2="1" stroke={spec.x} strokeWidth="0.16" />
          <line x1="1" y1="0" x2="0" y2="1" stroke={spec.x} strokeWidth="0.16" />
        </>
      );
    case 'uk':
      return (
        <>
          <rect x="0" y="0" width="1" height="1" fill="#012169" />
          <line x1="0" y1="0" x2="1" y2="1" stroke="#FFFFFF" strokeWidth="0.18" />
          <line x1="1" y1="0" x2="0" y2="1" stroke="#FFFFFF" strokeWidth="0.18" />
          <line x1="0" y1="0" x2="1" y2="1" stroke="#C8102E" strokeWidth="0.08" />
          <line x1="1" y1="0" x2="0" y2="1" stroke="#C8102E" strokeWidth="0.08" />
          <rect x="0.41" y="0" width="0.18" height="1" fill="#FFFFFF" />
          <rect x="0" y="0.38" width="1" height="0.24" fill="#FFFFFF" />
          <rect x="0.45" y="0" width="0.1" height="1" fill="#C8102E" />
          <rect x="0" y="0.43" width="1" height="0.14" fill="#C8102E" />
        </>
      );
  }
}

export const CountryFlagBadge: React.FC<{ countryId: string; className?: string }> = ({
  countryId,
  className = 'w-6 h-4',
}) => {
  const spec = getFlagSpec(countryId);
  return (
    <svg
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
      className={`${className} rounded-[3px] border border-slate-900/20 dark:border-white/20 shrink-0 shadow-xs`}
      aria-hidden="true"
    >
      {renderFlagPrimitives(spec)}
    </svg>
  );
};
