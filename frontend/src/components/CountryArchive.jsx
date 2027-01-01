import React,{useState} from "react";
import workshop from "../data/atlasWorkshop.json";
const {lang,topics,answers}=workshop;

const labels={stories:"Récits",so:"Archives musicales",la:"Langues",work:"Atelier APiCS",wals:"Comparaisons WALS",un:"Migrations",as:"Refuge"};
const notes={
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
function entry(type,r,code,name){
 const [a,b,c,d,e,f,g,h,i]=r;
 if(type==="stories")return [a,b,c,d];
 if(type==="so")return [b,[c,g,d,e,f&&"Collecte · "+f,h,i].filter(Boolean).join(" · "),"Global Jukebox · "+a,gj];
 if(type==="la")return [b,[d&&"Famille · "+d,"ISO 639-3 · "+c,"Territoires indexés · "+e.map(name).join(", ")].filter(Boolean).join(" — "),"Glottolog · "+a,"https://glottolog.org/resource/languoid/id/"+a];
 if(type==="work"){
   const [title,question]=topics[b];
   const words=answers[b]||answers[b>=112?112:79];
   return [lang[a][0]+" · "+title,question,lang[a][1]+" · APiCS "+a+"-"+b,"https://apics-online.info/valuesets/"+a+"-"+b,c.map(v=>words[v]).join(" · ")];
 }
 if(type==="wals")return [b+" · "+c,"Référence · "+e,"WALS · "+a,"https://wals.info/valuesets/"+a,d];
 const origin=type==="un"?c:b;
 const route=(origin?[code,a]:[a,code]).map(name).join(" → ");
 const pairs=type==="un"?b.map((v,j)=>[(d?[1990,1995,2000,2005,2010,2015,2019]:[1990,1995,2000,2005,2010,2015,2020,2024])[j],v]).filter(x=>x[1]>0):Array.from(new Map([c,d,e]));
 return [route,pairs.map(([year,v])=>year+" · "+v.toLocaleString("fr-FR")).join("  /  "),type==="un"?"ONU DESA · édition "+(d||2024):"HCR · méthode",type==="un"?un:hcr,null,pairs];
}
function Credits(){
 return <details className="mt-6 text-sm leading-6 text-bone/80">
 <summary className="cursor-pointer text-gold py-2">Sources, licences et méthode de sélection</summary>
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
 </details>;
}
export default function CountryArchive({data,code,name,term}){
 const country=data[code];
 const categories=Object.keys(labels).filter(t=>country[t]);
 const matches=Object.fromEntries(categories.map(t=>[t,country[t].map(r=>entry(t,r,code,name)).filter(row=>fold([labels[t],...row]).includes(fold(term.trim())))]));
 const [active,setActive]=useState(categories.find(t=>matches[t].length)||categories[0]);
 const [limit,setLimit]=useState(6);
 const rows=matches[active];
 return <div>
 <div className="flex flex-wrap gap-2 my-5">{categories.map(t=><button type="button" className={"rounded-full border border-gold/40 px-4 py-3 "+(t===active?"bg-gold text-black":"text-bone hover:bg-gold/10")} key={t} aria-pressed={t===active} onClick={()=>{setActive(t);setLimit(6)}}>{labels[t]} · {matches[t].length}</button>)}</div>
 <h3 aria-live="polite" className="font-serif text-3xl">{name(code)} · {labels[active]} ({rows.length})</h3>
 <p className="mt-3 mb-5 text-bone/80">{notes[active]}</p>
 {!rows.length&&<p>Aucun résultat dans cette rubrique. Essayez un autre terme ou une autre rubrique.</p>}
 <div className={"grid gap-4 "+(active==="stories"?"":"md:grid-cols-2")}>
 {rows.slice(0,limit).map(([title,body,label,url,answer,pairs],idx)=><article key={active+idx} className="min-w-0 p-5 rounded-xl border border-gold/20 bg-black/20" style={{overflowWrap:"anywhere"}}>
 <h4 className="text-2xl font-serif">{title}</h4>
 {pairs?<dl className="my-4 grid grid-cols-2 gap-2">{pairs.map(([year,n])=><div key={year} className="p-2 rounded bg-white/5"><dt className="text-gold">{year}</dt><dd>{n.toLocaleString("fr-FR")}</dd><div aria-hidden="true" className="mt-1 h-1 bg-gold" style={{width:100*n/Math.max(...pairs.map(p=>p[1]))+"%"}}/></div>)}</dl>:<p className="leading-7 my-3">{body}</p>}
 {answer&&<details className="my-3"><summary className="text-gold cursor-pointer py-2">Découvrir la réponse</summary><p>{answer}</p></details>}
 <Source url={url}>{label}</Source></article>)}
 </div>
 {limit<rows.length&&<button type="button" className="mt-5 border rounded-full px-5 py-3 text-gold" onClick={()=>setLimit(limit+6)}>Afficher la suite · {rows.length-limit} restantes</button>}
 <Credits/></div>;
}