import stories from "../data/archiveStories.json";
import CultureVisual from "./CultureVisual";
const archiveImages={BI:"BI0",LY:"LY1",NA:"NA0",ER:"ER0",LR:"LR0",GW:"GW0",ML:"ml-0",SD:"sd-1",TZ:"kilwa",BW:"bwRock",GH:"bonwire",ZW:"zwTower",TG:"takienta",BJ:"abomey",US:"great",BR:"capoeira"};
import {Translated} from "../lib/useTranslated";
import React,{useState} from "react";
import workshop from "../data/atlasWorkshop.json";
const {lang,topics,answers}=workshop;

const labelsFr={stories:"Récits",so:"Archives musicales",la:"Langues",work:"Atelier APiCS",wals:"Comparaisons WALS",un:"Migrations",as:"Refuge"};
const notesFr={
 stories:"Chaque récit renvoie à un document à consulter. Une pratique peut être partagée entre plusieurs pays.",
 so:"Notices de collecte sans diffusion sonore. Titres et catégories historiques du catalogue, parfois datés. Le rattachement géographique reprend celui du groupe documenté et peut différer du lieu de prise de son.",
 la:"Le catalogue inclut aussi des langues historiques. Les pays associés ne délimitent ni un peuple ni l’usage actuel de sa langue.",
 work:"Ouvrez une question pour découvrir la réponse du chercheur. Plusieurs constructions peuvent coexister. Chaque question porte sur une variété décrite dans l’atlas.",
 wals:"Ces points de comparaison portent sur des langues associées au pays. L’étude peut avoir été menée ailleurs. L’arabe standard, par exemple, est une référence partagée. Les termes techniques sont ceux du catalogue original.",
 un:"Effectifs estimés de migrants internationaux par origine et destination à différentes dates. L’origine repose généralement sur le lieu de naissance, parfois sur la nationalité. Une même personne peut apparaître à plusieurs dates. Ne pas additionner. Seules les valeurs positives sont présentées, dans une seule édition par série.",
 as:"Réfugiés et personnes en situation assimilée selon le HCR. Première observation, maximum et dernière observation parmi les effectifs d’au moins dix personnes entre 1951 et 2025. Les dates ne marquent pas le début ou la fin d’un exil. Ces chiffres peuvent recouper les séries migratoires."
};
const gj="https://github.com/theglobaljukebox/cantometrics";
const un="https://www.un.org/development/desa/pd/content/International-migrant-stock";
const hcr="https://www.unhcr.org/refugee-statistics/methodology/data-content/";
const fold=v=>String(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function Source({url,children}){return <a target="_blank" rel="noopener noreferrer" className="text-gold underline underline-offset-4" href={url}>{children} ↗</a>}
function entry(type,r,code,name,fr){
 const [a,b,c,d,e,f,g,h,i]=r;
 if(type==="stories"){
  const edition=stories[code];
  if(edition?.fr[0]===a&&edition.fr[1]===b)return [...edition[fr?"fr":"en"],c,d,null,null,...edition[fr?"en":"fr"]];
  return [a,b,c,d];
 }
 if(type==="so")return [b,[c,g,d,e,f&&(fr?"Collecte · ":"Collected · ")+f,h,i].filter(Boolean).join(" · "),"Global Jukebox · "+a,gj];
 if(type==="la")return [b,[d&&(fr?"Famille · ":"Family · ")+d,"ISO 639-3 · "+c,(fr?"Territoires indexés · ":"Indexed territories · ")+e.map(name).join(", ")].filter(Boolean).join(" — "),"Glottolog · "+a,"https://glottolog.org/resource/languoid/id/"+a];
 if(type==="work"){
   const [title,question]=topics[b];
   const words=answers[b]||answers[b>=112?112:79];
   return [lang[a][0]+" · "+title,question,lang[a][1]+" · APiCS "+a+"-"+b,"https://apics-online.info/valuesets/"+a+"-"+b,c.map(v=>words[v]).join(" · ")];
 }
 if(type==="wals")return [b+" · "+c,(fr?"Référence · ":"Reference · ")+e,"WALS · "+a,"https://wals.info/valuesets/"+a,d];
 const origin=type==="un"?c:b;
 const route=(origin?[code,a]:[a,code]).map(name).join(" → ");
 const pairs=type==="un"?b.map((v,j)=>[(d?[1990,1995,2000,2005,2010,2015,2019]:[1990,1995,2000,2005,2010,2015,2020,2024])[j],v]).filter(x=>x[1]>0):Array.from(new Map([c,d,e]));
 return [route,pairs.map(([year,v])=>year+" · "+v.toLocaleString(fr?"fr-FR":"en-GB")).join("  /  "),type==="un"?(fr?"ONU DESA · édition ":"UN DESA · ")+(d||2024):(fr?"HCR · méthode":"UNHCR · methodology"),type==="un"?un:hcr,null,pairs];
}
function Credits({fr}){
 return <details className="mt-6 text-sm leading-6 text-bone/80">
 <summary className="cursor-pointer text-gold py-2">{fr?"Sources, licences et méthode de sélection":"Sources, licences and selection criteria · French documentation"}</summary><div lang="fr">
 <p>Les récits sont des synthèses originales. Une référence musicale correspond à un titre de collecte, une langue à un identifiant. Les exercices sur une même langue sont décomptés séparément des notices. Les résultats d’un pays ne s’additionnent pas avec ceux des autres. Une même source peut concerner plusieurs pays.</p>
 <p>Sélections et adaptations sous <Source url="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</Source> pour les catalogues suivants, consultés le 1ᵉʳ janvier 2027.</p>
 <ul className="list-disc ml-5 my-3 space-y-2">
 <li>Hammarström, Forkel, Haspelmath et Bank, <Source url="https://github.com/glottolog/glottolog-cldf">Glottolog 5.4</Source>. Langues avec coordonnées et code ISO, classées par rattachement au catalogue.</li>
 <li>Lomax, Folk Song Style and Culture (1968), Wood et al., <Source url={gj}>The Global Jukebox · Cantometrics</Source> (2021). Métadonnées de titres distincts par pays, sélection de collections diasporiques hors Afrique.</li>
 <li>Michaelis, Maurer, Haspelmath et Huber (dir.), <Source url="https://apics-online.info/">APiCS Online</Source> (2013). Questions adaptées en français et auteurs indiqués par fiche.</li>
 <li>Dryer et Haspelmath (dir.), <Source url="https://wals.info/">WALS Online</Source> (2013). Sélection comparative de traits grammaticaux et phonologiques dans les fonds les moins fournis.</li>
 <li><Source url={hcr}>HCR</Source>, séries annuelles via <Source url="https://github.com/PopulationStatistics/refugees">PopulationStatistics</Source>.</li>
 <li>ONU DESA, Division de la population, International Migrant Stock, édition 2019 via <Source url="https://github.com/open-numbers/ddf--unpop--international_migrant_stock">Open Numbers</Source> pour les couples absents de la sélection 2024.</li></ul>
 <p><Source url={un}>ONU DESA, Division de la population, International Migrant Stock 2024</Source>, via <Source url="https://github.com/datasets/international-migrant-stock">DataHub</Source>, <Source url="https://creativecommons.org/licenses/by/3.0/igo/">CC BY 3.0 IGO</Source>. Sélection et mise en forme par INONARA sans approbation de l’ONU. Les séries portent sur des origines africaines. Les estimations de différentes éditions peuvent être révisées.</p>
 </div></details>;
}
export default function CountryArchive({data,code,name,term,fr}){
 const labels=fr?labelsFr:{stories:"Stories",so:"Music records",la:"Languages",work:"APiCS workshop",wals:"WALS comparisons",un:"Migration",as:"Refugees"};
 const notes=fr?notesFr:{
 stories:"Each story links to a source. Traditions may be shared by several countries.",
 so:"Catalogue descriptions only, without audio. Historical titles and categories may be outdated. The community’s location may differ from the recording location.",
 la:"Includes historical languages. Country associations describe neither ethnic boundaries nor current usage.",
 work:"Open a question to see the researcher’s answer for a specific language variety. Several forms may coexist.",
 wals:"These features relate to languages associated with this country. Research may have taken place elsewhere. Technical terms follow the catalogue.",
 un:"Migrant stocks by birthplace or citizenship. Only positive figures are shown, from one edition per series. Do not add years together.",
 as:"UNHCR refugees and people in refugee-like situations. First, highest and latest counts of at least ten people in 1951–2025. Dates do not indicate the start or end of displacement. Figures may overlap migration series."
 };
 const country=data[code];
 const categories=Object.keys(labels).filter(t=>country[t]);
 const matches=Object.fromEntries(categories.map(t=>[t,country[t].map(r=>entry(t,r,code,name,fr)).filter(row=>fold([labels[t],...row]).includes(fold(term.trim())))]));
 const [active,setActive]=useState(categories.find(t=>matches[t].length)||categories[0]);
 const [limit,setLimit]=useState(6);
 const rows=matches[active];
 const [selected,setSelected]=useState(0);
 const samples=matches.un?.length?matches.un:matches.as||[];
 const record=samples[Math.min(selected,samples.length-1)];
 const observations=record?.[5]||[];
 const first=observations[0],last=observations[observations.length-1];
 const fmt=n=>n.toLocaleString(fr?"fr-FR":"en-GB");
 return <div>
 {!country.stories&&record&&first&&<aside className="rounded-xl border border-gold/40 p-4 my-4"><h3 className="font-serif text-2xl">{fr?"Lire une trajectoire statistique":"Read a statistical series"}</h3><select className="max-w-full my-3 p-2 bg-ebony text-bone" value={Math.min(selected,samples.length-1)} aria-label={fr?"Série":"Series"} onChange={e=>setSelected(Number(e.target.value))}>{samples.map((row,i)=><option key={i} value={i}>{row[0]}</option>)}</select><p>{matches.un?.length?(fr?"Migrants internationaux":"International migrants"):(fr?"Réfugiés et situations assimilées":"Refugees and people in refugee-like situations")}</p><p className="text-gold text-xl">{first[0]} · {fmt(first[1])}{last[0]!==first[0]&&<> → {last[0]} · {fmt(last[1])}</>}</p><p className="my-3">{fr?"Ces effectifs reflètent les observations disponibles. La différence entre deux dates ne mesure pas les arrivées. Les descendants nés sur place ne peuvent pas être dénombrés à partir de cette seule série.":"These are available observations. The difference between two dates does not measure arrivals. This series alone cannot identify locally born descendants."}</p><Source url={record[3]}>{record[2]}</Source></aside>}
 {!fr&&(active==="work")&&<p className="my-3 text-sm">Automatic translations where available. Search original French titles and terms.</p>}<div className="flex flex-wrap gap-2 my-5">{categories.map(t=><button type="button" className={"rounded-full border border-gold/40 px-4 py-3 "+(t===active?"bg-gold text-black":"text-bone hover:bg-gold/10")} key={t} aria-pressed={t===active} onClick={()=>{setActive(t);setLimit(6)}}>{labels[t]} · {matches[t].length}</button>)}</div>
 <h3 aria-live="polite" className="font-serif text-3xl">{name(code)} · {labels[active]} ({rows.length})</h3>
 <p className="mt-3 mb-5 text-bone/80">{notes[active]}</p>
 {!rows.length&&<p>{fr?"Aucun résultat dans cette rubrique. Essayez un autre terme ou une autre rubrique.":"No matches here. Try another term or category."}</p>}
 <div className={"grid gap-4 "+(active==="stories"?"":"md:grid-cols-2")}>
 {rows.slice(0,limit).map(([title,body,label,url,answer,pairs,otherTitle,otherBody],idx)=><article key={active+idx} className="min-w-0 p-5 rounded-xl border border-gold/20 bg-black/20" style={{overflowWrap:"anywhere"}}>
 {active==="stories"&&archiveImages[code]&&<div className="mb-4 max-w-xl overflow-hidden rounded-lg"><CultureVisual item={{photo:archiveImages[code],region:{fr:name(code),en:name(code)}}} lang={fr?"fr":"en"}/></div>}
 <h4 className="text-2xl font-serif">{(active==="work")?<Translated>{title}</Translated>:title}</h4>
 {pairs?<dl className="my-4 grid grid-cols-2 gap-2">{pairs.map(([year,n])=><div key={year} className="p-2 rounded bg-white/5"><dt className="text-gold">{year}</dt><dd>{n.toLocaleString(fr?"fr-FR":"en-GB")}</dd><div aria-hidden="true" className="mt-1 h-1 bg-gold" style={{width:100*n/Math.max(...pairs.map(p=>p[1]))+"%"}}/></div>)}</dl>:<p className="leading-7 my-3">{(active==="work")?<Translated>{body}</Translated>:body}</p>}
 {answer&&<details className="my-3"><summary className="text-gold cursor-pointer py-2">{fr?"Découvrir la réponse":"Reveal answer"}</summary><p><Translated>{answer}</Translated></p></details>}
 {otherTitle&&<details className="my-4"><summary className="text-gold cursor-pointer">{fr?"Lire en anglais":"Read the French original"}</summary><div className="mt-3 leading-relaxed" lang={fr?"en":"fr"}><strong>{otherTitle}</strong><p>{otherBody}</p></div></details>}
 <Source url={url}>{label}</Source></article>)}
 </div>
 {limit<rows.length&&<button type="button" className="mt-5 border rounded-full px-5 py-3 text-gold" onClick={()=>setLimit(limit+6)}>{fr?"Afficher la suite":"Show more"} · {rows.length-limit} {fr?"restantes":"remaining"}</button>}
 <Credits fr={fr}/></div>;
}