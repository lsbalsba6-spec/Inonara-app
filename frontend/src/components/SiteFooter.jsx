import { AFROATLAS_LOGO } from "../lib/brand";
import { useI18n } from "../i18n";

const COPY = {
  en: {
    description:
      "A cinematic, map-driven learning platform tracing African origins, empires, diaspora formation, and global cultural influence — grounded in scholarship.",
    notice: "Content for educational purposes. References are listed where available.",
  },
  fr: {
    description:
      "Une plateforme d’apprentissage cinématographique guidée par la cartographie, pour explorer les origines africaines, les empires, la formation des diasporas et les influences culturelles mondiales — avec un ancrage académique.",
    notice: "Contenus à vocation éducative. Les références figurent dans les notices qui en disposent.",
  },
};

export const SiteFooter = () => {
  const { lang } = useI18n();
  const copy = COPY[lang] || COPY.en;

  return (
    <footer className="border-t border-[#2A2421] mt-24" data-testid="site-footer">
      <div className="max-w-[1600px] mx-auto px-6 md:px-10 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <img
            src={AFROATLAS_LOGO}
            alt="AfroAtlas"
            className="h-16 w-auto object-contain shrink-0"
            data-testid="footer-logo"
          />
          <p className="text-bone/60 text-sm max-w-md font-light">
            {copy.description}
          </p>
        </div>
        <div className="max-w-md"><p className="text-bone/75 text-xs">
          {copy.notice}
        </p>
        <details className="text-sm text-bone/85 mt-3"><summary className="cursor-pointer text-gold">{lang==="fr"?"Méthode et données de visite":"Method and visitor data"}</summary>
        <p className="mt-3">{lang==="fr"?"Collection en cours de documentation. Un récit peut apparaître dans plusieurs parcours. Les limites politiques actuelles ne délimitent pas les peuples. Les statistiques de migration ne mesurent pas toute une diaspora. Les illustrations sont accompagnées de leurs crédits quand ils sont disponibles.":"This collection is in development. One story can appear in several tours. Political boundaries do not define peoples. Migration estimates cannot count an entire diaspora. Image credits are provided where available."}</p>
        <p className="mt-3">{lang==="fr"?"La langue et la préférence d’animation peuvent être mémorisées dans le navigateur. Les cartes et images chargent des ressources externes. Les questions à Atlas et certains textes à traduire sont transmis à un prestataire d’IA. Évite les données personnelles.":"Language and motion preferences may be stored in this browser. Maps and images load external resources. Atlas questions and some texts for translation are sent to an AI provider. Avoid personal data."}</p>
        </details></div>
      </div>
    </footer>
  );
};

export default SiteFooter;
