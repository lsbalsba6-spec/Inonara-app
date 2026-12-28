import isoNumeric from './iso-numeric.json';
import { AFRICA_REGIONS, FRENCH_COUNTRY_NAMES } from './africa-regions';
export const AFRICAN_CODES = new Set(AFRICA_REGIONS.flatMap(r=>r.iso2));
const fr = new Intl.DisplayNames(['fr'],{type:'region'});
const en = new Intl.DisplayNames(['en'],{type:'region'});
export const countryDirectory = Object.keys(isoNumeric).filter(code=>code!=='ZZ').map(iso2=>({iso2,name:{fr:FRENCH_COUNTRY_NAMES[iso2]||fr.of(iso2),en:en.of(iso2)},directoryOnly:true}));
export function mergeCountryRegistry(records) {
  const entries = new Map(countryDirectory.map(c=>[c.iso2,c]));
  for (const c of Array.isArray(records)?records:[]) if(c?.iso2) entries.set(c.iso2,{...entries.get(c.iso2),...c,directoryOnly:false});
  return [...entries.values()];
}
