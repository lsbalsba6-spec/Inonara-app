import records from "../data/diasporaIndex.json";
import {reportUnavailable} from "./availability";
import {enrichCulture,cultureMatches} from "../data/cultureIndex";
import axios from "axios";
import { LOCAL_COUNTRIES, LOCAL_COUNTRY_DOSSIERS, getLocalCountryDossier } from "../data/localCountryDossiers";
import { BOTSWANA_LOCAL_COUNTRY, BOTSWANA_LOCAL_DOSSIER } from "../data/localBotswanaDossier";
import { searchableText } from "./contentSort";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "";
export const API = BACKEND_URL ? `${BACKEND_URL}/api` : "/api";

export const api = axios.create({ baseURL: API, timeout: 30000 });

const LOCAL_PUBLISHED_COUNTRIES = [...LOCAL_COUNTRIES, BOTSWANA_LOCAL_COUNTRY];
const LOCAL_PUBLISHED_DOSSIERS = [...LOCAL_COUNTRY_DOSSIERS, BOTSWANA_LOCAL_DOSSIER];

function getPublishedLocalDossier(iso2) {
  if (!iso2) return null;
  return getLocalCountryDossier(iso2) || (BOTSWANA_LOCAL_DOSSIER.iso2 === String(iso2).toUpperCase() ? BOTSWANA_LOCAL_DOSSIER : null);
}

function mergeByIso(remote = [], local = []) {
  const merged = new Map();
  [...local, ...(Array.isArray(remote) ? remote : [])].forEach((item) => {
    if (item?.iso2) merged.set(item.iso2, item);
  });
  return [...merged.values()];
}

export const fetchCountries = () => api.get("/countries")
  .then((r) => mergeByIso(r.data, LOCAL_PUBLISHED_COUNTRIES))
  .catch(() => { reportUnavailable(); return LOCAL_PUBLISHED_COUNTRIES; });

export const fetchCountryDossiers = () => api.get("/country-dossiers")
  .then((r) => mergeByIso(r.data, LOCAL_PUBLISHED_DOSSIERS))
  .catch(() => { reportUnavailable(); return LOCAL_PUBLISHED_DOSSIERS; });

export const fetchCountryDossier = (iso2) => {
  const local = getPublishedLocalDossier(iso2);
  return api.get(`/country-dossiers/${iso2}`)
    .then((r) => r.data || local)
    .catch((error) => {
      if (local) { reportUnavailable(); return local; }
      throw error;
    });
};

export const fetchModules = () => api.get("/modules").then((r) => r.data);
export const fetchCivilizations = () => api.get("/civilizations").then((r) => r.data);
export const fetchCivilization = (id) => api.get(`/civilizations/${id}`).then((r) => r.data);
export const fetchStories = () => api.get("/stories").then((r) => r.data);
export const fetchStory = (id) => api.get(`/stories/${id}`).then((r) => r.data);
export const fetchCulture = (params = {}) => api.get("/culture", { params }).then((r) => Object.keys(params).length?r.data:enrichCulture(r.data)).catch(err=>{if(Object.keys(params).length)throw err;reportUnavailable();return enrichCulture()});
export const fetchRoutes = () => api.get("/migration-routes").then((r) => r.data);
export const fetchHistoricalPolities = () => api.get("/historical-polities").then((r) => r.data);
export const fetchHistoricalEntitiesV2 = () => api.get("/historical-entities-v2").then((r) => r.data);
export const fetchPilotV3 = () => api.get("/pilot-v3-gabon-central-africa").then((r) => r.data);
export const fetchPaleoGeography = () => api.get("/paleo-geography").then((r) => r.data);
export const fetchPlateTectonics = () => api.get("/plate-tectonics").then((r) => r.data);
function prepareProfile(row){
 const entry=records[row?.id];
 if(!entry)return row;
 const profile={...row};
 if(entry.fr)profile.name={fr:entry.fr,en:entry.en};
 if(entry.code)profile.country={fr:new Intl.DisplayNames(["fr"],{type:"region"}).of(entry.code),en:new Intl.DisplayNames(["en"],{type:"region"}).of(entry.code)};
 for(const field of ["summary","culture","story","modern"])if(typeof row[field]==="string"&&row[field])profile[field]={en:row[field]};
 if(row.id==="gabonese-france"){
   profile.summary={fr:"Les recensements français identifient 11 600 immigrés nés au Gabon en 2007, 14 000 en 2012 et 18 000 en 2017. La série décrit le pays de naissance des immigrés. Elle ne mesure ni la nationalité actuelle ni l’ensemble des générations issues de cette migration.",en:"French censuses recorded 11,600 immigrants born in Gabon in 2007, 14,000 in 2012 and 18,000 in 2017. These data describe immigrants by birthplace. They cannot measure current citizenship or count all generations of descendants."};
   profile.culture=null;profile.story=null;profile.modern=null;
   profile.sources=["Insee · Immigrés par pays de naissance détaillé · 2007, 2012, 2017"];
 }
 return profile;
}
export const fetchDiaspora = () => api.get("/diaspora-communities").then((r) => r.data.map(prepareProfile));
export const fetchDiasporaOne = (id) => api.get(`/diaspora-communities/${id}`).then((r) => prepareProfile(r.data));
export const fetchAfricaOriginCountries = () => api.get("/africa/origin-countries").then((r) => r.data);
export const fetchAfricaOriginCountry = (iso2) => api.get(`/africa/origin-countries/${iso2}`).then((r) => r.data);
export const fetchPlaces = () => api.get("/places").then((r) => r.data);
export const fetchJourney = () => api.get("/journey").then((r) => r.data);
export const fetchEthnicGroups = () => api.get("/ethnic-groups").then((r) => r.data);
export const fetchEthnicGroup = (id) => api.get(`/ethnic-groups/${id}`).then((r) => r.data);
export const fetchFigures = () => api.get("/figures").then((r) => r.data);
export const fetchFigure = (id) => api.get(`/figures/${id}`).then((r) => r.data);
export const fetchFiguresTimeline = () => api.get("/figures-timeline").then((r) => r.data);
export const fetchCivilizationFigures = (id) => api.get(`/civilizations/${id}/figures`).then((r) => r.data);

export const search = async (q, lang = "fr") => {
  const locale = lang === "en" ? "en" : "fr";
  const needle = (q || "").trim().toLocaleLowerCase(locale);
  const [remoteResult, countryResult, peopleResult] = await Promise.allSettled([
    api.get("/search", { params: { q } }).then((r) => r.data),
    fetchCountryDossiers(),
    fetchEthnicGroups(),
  ]);

  const remote = remoteResult.status === "fulfilled" ? remoteResult.value : { query: q, results: {} };
  const countries = countryResult.status === "fulfilled" ? countryResult.value : LOCAL_PUBLISHED_DOSSIERS;
  const peoples = peopleResult.status === "fulfilled" ? peopleResult.value : [];
  const matches = (...values) => !needle || searchableText(...values).toLocaleLowerCase(locale).includes(needle);

  return {
    ...remote,
    query: q,
    results: {
      ...(remote.results || {}),
      culture: enrichCulture(remote.results?.culture).filter(i=>cultureMatches(i,q)),
      countries: countries.filter((country) => matches(
        country.name,
        country.country,
        country.display_name,
        country.region,
        country.iso2,
        country.iso3,
        country.editorial_note,
      )),
      peoples: peoples.filter((people) => matches(
        people.name,
        people.region,
        people.regions,
        people.language,
        people.languages,
        people.language_family,
        people.summary,
        people.history,
        people.culture,
        people.modern_presence,
      )),
    },
  };
};

export const narrate = (text) => api.post("/narrate", { text }).then((r) => r.data);
export const askAtlas = (payload) => api.post("/ask", payload).then((r) => r.data);
