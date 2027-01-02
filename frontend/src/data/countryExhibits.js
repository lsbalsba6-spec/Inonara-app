import images from "./collectionImages.json";
import {DOSSIERS} from "./editorialDossiers";
import {placePhoto} from "./placePhotos";
import {countryDirectory} from "./countryIndex";

// Cross-reference existing chapters instead of storing duplicate versions.
const photos={
 ZA:["zaHill"],BW:["bwRock"],ZW:["zwTower"],MZ:["island"],GA:["lamba",null,null,null,"lagoon"],
 CF:["bai"],CG:[null,"ivory"],ST:["roca"],TD:[null,"ennedi"],KE:["lamu"],TZ:[null,"kilwa","stone"],
 BJ:["abomey",null,"porto"],CV:["cidade"],GM:["kunta"],GH:[null,"bonwire","elmina"],
 SN:["saloum",null,"goree"],SL:["freetown"],TG:["takienta","lome"],US:[null,null,"great"],BR:["valongo"]
};
export const countryExhibits=countryDirectory.flatMap(({iso2,name})=>{
 const d=DOSSIERS[iso2];
 if(!d)return [];
 return d.chapters.flatMap((chapter,i)=>{
  const place=d.points?.[i];
  const id=place?.id;
  const photo=images[iso2+i]?iso2+i:photos[iso2]?.[i]||(placePhoto(id,true)?id:null);
  if(!photo&&!place&&i!==0&&!d.points)return [];
  const [reference,url]=chapter.sources[0];
  return [{id:"collection-"+iso2+i,country:iso2,original:chapter.title,category:"heritage",
    title:{fr:chapter.title,en:chapter.titleEn},blurb:{fr:chapter.body.join(" "),en:chapter.bodyEn.join(" ")},
    x:place?.lon,y:place?.lat,region:name,photo,reference,url,refs:chapter.sources}];
 });
});
