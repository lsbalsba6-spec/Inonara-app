import { Link } from "react-router-dom";
import { useI18n } from "../i18n";
import { DOSSIERS } from "../data/editorialDossiers";
const archiveImages={
 GA:{src:"https://upload.wikimedia.org/wikipedia/commons/d/d0/Gabon_banner_Lop%C3%A9_National_Park.jpg",page:"https://commons.wikimedia.org/wiki/File:Gabon_banner_Lop%C3%A9_National_Park.jpg",caption:"Panorama du parc national de la Lopé — FX, adaptation Jjtkk",license:"CC BY 2.0",licenseUrl:"https://creativecommons.org/licenses/by/2.0/"},
 mali:{src:"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Catalan_Atlas_BNF_Sheet_6_Mansa_Musa.jpg/1280px-Catalan_Atlas_BNF_Sheet_6_Mansa_Musa.jpg",page:"https://commons.wikimedia.org/wiki/File:Catalan_Atlas_BNF_Sheet_6_Mansa_Musa.jpg",caption:"Mansa Musa dans l’Atlas catalan (1375), détail — Bibliothèque nationale de France",license:"Domaine public",licenseUrl:"https://creativecommons.org/publicdomain/mark/1.0/"},
 "rosa-parks":{src:"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Rosaparks_fingerprints.jpg/500px-Rosaparks_fingerprints.jpg",page:"https://commons.wikimedia.org/wiki/File:Rosaparks_fingerprints.jpg",caption:"Fiche d’empreintes de Rosa Parks, 1955 — National Archives, NAID 641627",license:"Domaine public (États-Unis)",licenseUrl:"https://creativecommons.org/publicdomain/mark/1.0/"}
};
archiveImages["lope-story"]=archiveImages.GA;
archiveImages["parks-story"]=archiveImages["rosa-parks"];
archiveImages["mansa-story"]=archiveImages.mali;
function RichText({text}){
 return text.split(/(\[[^\]]+\]\(\/[^)]+\))/g).map((part,i)=>{
  const m=part.match(/^\[([^\]]+)\]\((\/[^)]+)\)$/);
  return m?<Link key={i} to={m[2]} className="font-semibold text-gold underline underline-offset-4 hover:text-bone">{m[1]}</Link>:part;
 });
}
function ReferenceList({refs}){
 return <ol className="space-y-4 mt-4">{refs.map(([label,url,meta])=><li key={url} className="border-l border-gold/25 pl-3">
  {meta?<><p className="text-xs uppercase tracking-wider text-gold/80">{meta[0]}</p><a href={url} target="_blank" rel="noreferrer" className="block text-bone/90 font-medium underline underline-offset-4 hover:text-gold">{meta[2]}</a><p className="text-xs leading-relaxed text-bone/65 mt-1">{meta[1]} · {meta[3]}{meta[4]?" · "+meta[4]:""}</p></>:<a href={url} target="_blank" rel="noreferrer" className="underline underline-offset-4">{label}</a>}
 </li>)}</ol>
}
export default function EditorialDossier({dossierId}){
 const {lang}=useI18n();const d=DOSSIERS[dossierId];if(!d)return null;const bibliography=[...new Map(d.chapters.flatMap(c=>c.sources).map(s=>[s[1],s])).values()];
 return <section className="mt-14 border-t border-gold/20 pt-10" data-testid={"editorial-"+dossierId}>
  <p className="overline text-gold">{lang==="fr"?"Dossier documentaire":"Research dossier"}</p>
  <h2 className="font-serif text-4xl text-bone mt-3">{lang==="fr"?d.title:d.en}</h2>
  {lang!=="fr"&&<p className="text-sm text-bone/55 mt-3">This extended chapter is currently available in French; English editorial translation is pending.</p>}
  {archiveImages[dossierId]&&<figure className="mt-6 rounded-xl border border-bone/10 p-3"><img loading="lazy" decoding="async" src={archiveImages[dossierId].src} alt={archiveImages[dossierId].caption} className="w-full max-h-[440px] object-contain"/><figcaption className="text-xs text-bone/60 mt-3">{archiveImages[dossierId].caption} · <a className="text-gold underline" href={archiveImages[dossierId].page} target="_blank" rel="noreferrer">Notice</a> · <a className="underline" href={archiveImages[dossierId].licenseUrl} target="_blank" rel="noreferrer">{archiveImages[dossierId].license}</a></figcaption></figure>}
  <nav className="mt-6 flex flex-wrap gap-2" aria-label="Chapitres">{d.chapters.map((c,i)=><a key={i} href={"#dossier-"+dossierId+"-"+i} className="rounded-full border border-bone/15 px-3 py-2 text-xs text-gold/90">{c.title}</a>)}</nav>
  <div className="space-y-12 mt-10" lang="fr">{d.chapters.map((c,i)=><article key={i} id={"dossier-"+dossierId+"-"+i} className="scroll-mt-24">
   <h3 className="font-serif text-2xl md:text-3xl text-gold">{c.title}</h3>
   {c.body.map((p,j)=><p key={j} className="text-bone/80 leading-8 mt-4"><RichText text={p}/></p>)}
   {c.visual&&<aside className="rounded-xl border border-gold/20 bg-gold/5 p-5 mt-5"><p className="overline text-gold">{c.visual.label}</p><div className="flex flex-wrap gap-3 mt-4">{c.visual.items.map((item,k)=><span key={k} className="rounded border border-gold/20 px-3 py-2 text-sm text-bone/80">{item}</span>)}</div>{c.visual.link&&<Link to={c.visual.link} className="inline-block text-gold mt-4 text-sm">Explorer le récit →</Link>}{c.visual.external&&<a href={c.visual.external} target="_blank" rel="noreferrer" className="inline-block text-gold mt-4 text-sm">Voir l’œuvre et sa notice au musée →</a>}</aside>}
   <details className="text-sm text-bone/60 mt-5"><summary className="cursor-pointer text-gold/90">Sources du chapitre</summary><ReferenceList refs={c.sources}/></details>
  </article>)}</div>
  <section className="mt-12 border-t border-gold/20 pt-8" lang="fr" aria-label="Bibliographie">
    <h3 className="font-serif text-2xl text-gold">Bibliographie et ressources documentaires</h3>
    <p className="text-sm text-bone/65 mt-3">Les titres d’origine et liens vers les publications permettent de vérifier le récit. Les dates d’inscription patrimoniale et dates d’objets ne sont pas des dates de publication.</p>
    <ReferenceList refs={bibliography}/>
  </section>
 </section>
}
