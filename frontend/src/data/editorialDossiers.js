import heritage from "./livingHeritage.json";
import {guides} from "./englishGuides";
import { placePairs } from "./placePairs";
import { attachCountryEnglish } from "./countryEnglish";
import { southernDossiers } from "./southernEditions";
import { GULF_DOSSIERS } from "./gulfEditions";
import { ATLANTIC_DOSSIERS } from "./atlanticEditions";
import {NEW_CENTRAL,enrichCentral} from "./centralEditions";
import { MUSEUM_DOSSIERS } from "./museumDossiers";
import { CENTRAL_AFRICA_DOSSIERS } from "./centralAfricaDossiers";
// Original editorial synthesis. Each chapter lists its research references.
// Institutional resource links are not claims of image reuse permission.
const S={
 upGold:["University of Pretoria · National Treasures, Sian L. Tiley-Nel","https://www.up.ac.za/media/shared/215/up-museum-publications-sale-listing-2018.zp148560.pdf#page=1"],
 izikoGallery:["Iziko Museums · Remembering Slavery","https://www.iziko.org.za/exhibitions/remembering-slavery/"],
 lope:["UNESCO — Lopé-Okanda","https://whc.unesco.org/en/list/1147/",["Notice patrimoniale","Centre du patrimoine mondial de l’UNESCO","Ecosystem and Relict Cultural Landscape of Lopé-Okanda","Inscription : 2007","Bien n° 1147"]],
 gabon:["UK Permanent Committee on Geographical Names — Gabon","https://assets.publishing.service.gov.uk/media/64f5a3d4a78c5f000dc6f49b/Gabon_Toponymic_Factfile.pdf",["Rapport toponymique","Permanent Committee on Geographical Names (PCGN)","Toponymic Factfile: Gabon","2023"]],
 fang:["Metropolitan Museum — Nlo Bieri","https://www.metmuseum.org/art/collection/search/312334",["Notice d’objet","The Metropolitan Museum of Art","Male Reliquary Figure (Nlo Bieri)","Objet : XIXe–XXe siècle","1979.206.119"]],
 fang2:["Metropolitan Museum — reliquaire fang","https://www.metmuseum.org/art/collection/search/310984",["Notice d’objet","The Metropolitan Museum of Art","Figure from a Reliquary Element: Seated Male (Nlo Bieri)","Objet : XIXe–XXe siècle","1978.412.523"]],
 slave:["SlaveVoyages — archives des voyages","https://www.slavevoyages.org/",["Base de données","SlaveVoyages","SlaveVoyages","Base évolutive"]],
 kin:["SlaveVoyages — African Origins & Oceans of Kinfolk","https://legacy.slavevoyages.org/past/database",["Base de données","SlaveVoyages","African Origins & Oceans of Kinfolk","Base évolutive"]],
 great:["Library of Congress — The Great Migration","https://www.loc.gov/exhibitions/world-war-i-american-experiences/about-this-exhibition/over-here/a-changing-america/the-great-migration/",["Exposition numérique","Library of Congress","The Great Migration — Echoes of the Great War","Date non indiquée"]],
 parks:["Library of Congress — Rosa Parks: In Her Own Words","https://www.loc.gov/exhibitions/rosa-parks-in-her-own-words/",["Exposition numérique","Library of Congress","Rosa Parks: In Her Own Words","Exposition : 2019–2022"]],
 detroit:["Library of Congress — Detroit, 1957 and beyond","https://www.loc.gov/exhibitions/rosa-parks-in-her-own-words/about-this-exhibition/detroit-1957-and-beyond/",["Exposition numérique","Library of Congress","Detroit, 1957 and Beyond","Exposition : 2019–2022"]],
 food:["Smithsonian NMAAHC — Foodways","https://nmaahc.si.edu/foodways",["Ressource muséale","Smithsonian National Museum of African American History and Culture","Foodways","Date non indiquée"]],
 mali:["Metropolitan Museum — Trans-Saharan Gold Trade","https://www.metmuseum.org/essays/the-trans-saharan-gold-trade-7th-14th-century",["Article de synthèse","Department of Arts of Africa, Oceania, and the Americas, Metropolitan Museum of Art","The Trans-Saharan Gold Trade (7th–14th Century)","Octobre 2000"]],
 human:["Smithsonian — Homo sapiens","https://humanorigins.si.edu/evidence/human-fossils/species/homo-sapiens",["Fiche scientifique","Smithsonian Human Origins Program","Homo sapiens","Date non indiquée"]],
 human2:["Smithsonian — Our species arose at least 300,000 years ago","https://humanorigins.si.edu/research/whats-hot-human-origins/our-species-arose-least-300000-years-ago",["Article scientifique de vulgarisation","Smithsonian Human Origins Program","Our species arose at least 300,000 years ago","8 juin 2017"]],
 valongo:["UNESCO — Valongo Wharf","https://whc.unesco.org/en/list/1548",["Notice patrimoniale","Centre du patrimoine mondial de l’UNESCO","Valongo Wharf Archaeological Site","Inscription : 2017","Bien n° 1548"]],
 valongoMemory:["UNESCO — Washing of the Valongo Wharf","https://whc.unesco.org/en/canopy/valongo/",["Notice patrimoniale","UNESCO","Washing of the Valongo Wharf, Rio de Janeiro (Brazil)","Date non indiquée"]],
 quilombo:["IBGE — O Brasil Quilombola, Censo 2022","https://www.ibge.gov.br/brasil-quilombola/",["Recensement","Instituto Brasileiro de Geografia e Estatística (IBGE)","O Brasil Quilombola","Recensement : 2022"]],
 capoeira:["UNESCO — Capoeira circle","https://ich.unesco.org/en/RL/capoeira-00892",["Notice patrimoniale","UNESCO","Capoeira circle","Inscription : 2014","Élément n° 00892"]],
 earth:["USGS — What was Pangea?","https://www.usgs.gov/faqs/what-was-pangea",["Fiche scientifique","U.S. Geological Survey","What was Pangea?","Date non indiquée"]],
 parksBook:["Library of Congress — Rosa Parks: In Her Own Words (livre)","https://www.loc.gov/item/library-publications/rosa-parks/",["Livre","Susan Reyburn ; préface Carla D. Hayden","Rosa Parks: In Her Own Words","2019","ISBN 9780820356921 · University of Georgia Press / Library of Congress"]],
 foodways:["Smithsonian — Black Foodways and Cuisine","https://nmaahc.si.edu/explore/stories/black-foodways-and-cuisine",["Article muséal","Smithsonian NMAAHC","Black Foodways and Cuisine","Date non indiquée"]],
 deccan:["Met — Habshi and Sidi","https://www.metmuseum.org/perspectives/habshi-and-sidi",["Article muséal","The Metropolitan Museum of Art","Habshi and Sidi: Africans in the Deccan","2015"]],
 deccanBook:["Met — Sultans of Deccan India","https://www.metmuseum.org/met-publications/sultans-of-deccan-india-1500-1700",["Catalogue d’exposition","Navina Najat Haidar et Marika Sardar","Sultans of Deccan India, 1500–1700: Opulence and Fantasy","2015","384 p. · The Metropolitan Museum of Art"]],
 siddi:["Sahapedia — Who are the Siddis?","https://www.sahapedia.org/who-are-siddis-multiple-pasts-and-presents-african-community-india",["Article historique","Anisha Padma","Who are the Siddis? Multiple Pasts and Presents of an African Community of India","Date non indiquée"]],
 siddiGen:["AJHG — Indian Siddis","https://pmc.ncbi.nlm.nih.gov/articles/PMC3135801/",["Article de recherche","Anish M. Shah et al.","Indian Siddis: African Descendants with Indian Admixture","2011","American Journal of Human Genetics, 89(1), 154–161 · DOI 10.1016/j.ajhg.2011.05.030"]],
 mapungubwe:["UNESCO — Mapungubwe","https://whc.unesco.org/en/list/1099/",["Notice patrimoniale","Centre du patrimoine mondial de l’UNESCO","Mapungubwe Cultural Landscape","Inscription : 2003","Bien n° 1099"]],
 slaveLodge:["Iziko Museums — Slave Lodge","https://slavery.iziko.org.za/slavelodge/",["Notice muséale","Iziko Museums of South Africa","Slave Lodge","Date non indiquée"]],
 natal:["SAHO — Indian Indentured Labour","https://sahistory.org.za/article/indian-indentured-labour-natal-1860-1911",["Article historique","South African History Online","Indian Indentured Labour in Natal 1860–1911","3 avril 2011"]],
 robben:["UNESCO — Robben Island","https://whc.unesco.org/en/list/916/",["Notice patrimoniale","Centre du patrimoine mondial de l’UNESCO","Robben Island","Inscription : 1999","Bien n° 916"]]
};
const ch=(title,body,sources,visual)=>({title,body,sources:sources.map(k=>S[k]),visual});
export const DOSSIERS=enrichCentral({
 ...placePairs,
 ...GULF_DOSSIERS,
 ...ATLANTIC_DOSSIERS,
 ...NEW_CENTRAL,
 ...CENTRAL_AFRICA_DOSSIERS,
 ...MUSEUM_DOSSIERS,
 IN:{title:"Inde : les héritages africains de l’océan Indien",en:"India: African legacies of the Indian Ocean",chapters:[
 ch("Des routes maritimes bien antérieures à l’Atlantique",[
 "L’océan Indien est un espace de contacts anciens entre l’Afrique orientale, la péninsule Arabique et le sous-continent indien. Les trajectoires africaines vers l’Inde se sont inscrites dans plusieurs systèmes de circulation : commerce, navigation, déplacements militaires, travail contraint et esclavage. Il ne faut pas plaquer sur cet espace un modèle exclusivement atlantique. Les trajectoires et les conditions de départ ne sont ni identiques ni uniformément documentées.",
 "Les archives et l’art des cours du Deccan permettent de retrouver des personnes d’origine africaine occupant des positions très différentes. Les appellations historiques Habshi et Sidi ne désignent pas une origine unique ou une communauté immuable. Elles prennent des significations distinctes selon les périodes, les lieux et les sources."
 ],["deccan","siddi"]),
 ch("Les cours du Deccan et Malik Ambar",[
 "Malik Ambar (1548–1626), originaire de la région de l’actuelle Éthiopie, fut réduit en esclavage avant d’accéder à des responsabilités politiques et militaires dans le sultanat d’Ahmadnagar. Son itinéraire montre qu’il existait des possibilités de mobilité sociale dans certains milieux de cour ; il ne doit pourtant pas masquer la violence des systèmes esclavagistes. Son portrait et ceux de personnages comme Ikhlas Khan éclairent les relations entre pouvoir, représentation et identité.",
 "Les œuvres du Deccan témoignent de liens entre plusieurs mondes artistiques. Le catalogue du Metropolitan Museum offre un point d’entrée vers les peintures, textiles, architectures et objets qui permettent de replacer ces trajectoires dans leur contexte historique."
 ],["deccan","deccanBook"],{label:"Une archive à explorer",items:["Ahmadnagar","Bijapur","Malik Ambar","Peinture de cour"],external:"https://www.metmuseum.org/perspectives/habshi-and-sidi"}),
 ch("Les communautés siddies aujourd’hui",[
 "Les Siddis et Habshis sont notamment présents au Gujarat, au Karnataka, au Maharashtra et au Telangana. Des familles ont développé des traditions, des formes de sociabilité et des mémoires en dialogue avec leurs environnements locaux. Elles sont pleinement inscrites dans l’histoire de l’Inde ; les décrire seulement par leur ascendance reviendrait à effacer leur citoyenneté et leurs expériences contemporaines.",
 "L’histoire orale constitue une voie essentielle : Anisha Padma étudie notamment les mémoires des communautés de Hyderabad. Une étude génétique de 2011 traite aussi de l’ascendance de certains échantillons, mais elle ne peut définir les identités culturelles ou tenir lieu de recensement. Pour la carte, les villes constituent des repères documentaires, pas des limites ethniques."
 ],["siddi","siddiGen","deccan"])
 ]},
 ...southernDossiers(S),
 GA:{title:"Gabon : un territoire, une pluralité de mémoires",en:"Gabon: territory and historical memory",chapters:[
 ch("Un pays façonné par les eaux",[
 "À cheval sur l’équateur, le Gabon s’ouvre sur l’Atlantique. Au nord, ses frontières le relient au Cameroun et à la Guinée équatoriale ; à l’est et au sud, à la République du Congo. Mais l’organisation de l’espace dépasse ces lignes politiques : le réseau hydrographique, les forêts et les savanes structurent les circulations, les activités économiques et les implantations humaines.",
 "L’Ogooué est particulièrement important pour lire le territoire. À travers son bassin, on peut suivre le passage des zones forestières intérieures aux paysages littoraux. Libreville, sur l’estuaire du Gabon, et Port-Gentil, près du delta de l’Ogooué, donnent deux perspectives différentes sur l’ouverture maritime. La carte ne doit donc pas seulement montrer les frontières : elle invite à comparer le littoral et les axes qui conduisent vers les terres."
 ],["gabon","lope"]),
 ch("Des archives dans le paysage, avant les États modernes",[
 "Le site de Lopé-Okanda offre une entrée majeure dans l’histoire longue. Les vestiges archéologiques qui y sont conservés relient paysages, techniques et déplacements humains. Les gravures rupestres, les traces d’occupation et les indices du travail du fer sont des archives matérielles : ils doivent être étudiés dans leur contexte stratigraphique, plutôt qu’interprétés comme l’expression certaine d’un peuple actuel.",
 "Le classement au patrimoine mondial en 2007 reconnaît conjointement la valeur du milieu naturel et du paysage culturel. Cette articulation permet de raconter l’Afrique centrale sans commencer par l’arrivée des Européens. Un voyage de mémoire peut ainsi associer les sites archéologiques, le fleuve et les connaissances transmises par les habitants, tout en respectant les règles de conservation."
 ],["lope"],{label:"Lire le paysage",items:["Forêt et savane","Vestiges archéologiques","Ogooué : corridor de circulation","Patrimoine mondial (2007)"],link:"/story/memoire-lope-okanda"}),
 ch("Peuples et réseaux au-delà des frontières",[
 "Le Gabon n’est pas un ensemble culturel homogène. Les communautés myènè, fang, punu, nzebi, téké et d’autres encore ont des histoires propres, des affiliations et des traditions qui ne s’arrêtent pas aux frontières nationales. Les langues et les relations familiales se rencontrent, se transforment et circulent. L’appartenance à un peuple ne résume pas l’identité d’un individu.",
 "Le parcours des [Fang](/people?q=Fang) illustre la nécessité d’une cartographie transfrontalière : leurs implantations concernent notamment le nord du Gabon, le sud du Cameroun et la Guinée équatoriale continentale. La carte des peuples doit distinguer présence contemporaine, interprétation des migrations et territoires historiques, sans assigner exclusivement une terre à une population."
 ],["fang","fang2"]),
 ch("Colonisation, indépendance et mémoire atlantique",[
 "L’existence de l’État gabonais contemporain est inséparable des transformations coloniales, mais elle ne constitue pas le point de départ de l’histoire du territoire. En 1910, le Gabon entre dans le cadre administratif de l’Afrique-Équatoriale française. En 1958, il devient une république autonome au sein de la Communauté française ; l’indépendance est proclamée en 1960.",
 "La mémoire des circulations atlantiques exige de distinguer commerce maritime, déportation esclavagiste et migrations plus récentes. Les sources portuaires peuvent éclairer certains trajets, mais ne permettent pas toujours de déterminer l’origine ethnolinguistique précise de chaque personne. Le module [Diasporas](/diaspora?q=Gabon) permet de poursuivre cette exploration sans confondre une région d’embarquement avec une identité."
 ],["gabon","slave","kin"])
 ]},
 US:{title:"États-Unis : cinq siècles d’histoires afro-descendantes",en:"United States: African-descended histories",chapters:[
 ch("Avant les États-Unis : les origines africaines",[
 "Une histoire afro-américaine ne commence pas avec la fondation des États-Unis, ni uniquement avec l’esclavage. Les sociétés africaines dont sont issus les ancêtres des populations afro-descendantes possédaient des institutions, des savoirs, des arts et des réseaux commerciaux. Le contexte des royaumes et des civilisations africaines permet de comprendre cette antériorité. Les êtres humains déportés avaient des langues, des mémoires et des liens sociaux qui ne disparaissent pas dans les catégories imposées par les archives.",
 "Les sources de [SlaveVoyages](https://www.slavevoyages.org/) permettent notamment d’explorer les ports de départ et d’arrivée. La traversée atlantique ne fut pas un simple mouvement entre deux États-nations contemporains. Les zones de capture, les réseaux commerciaux, les ports et les lieux d’installation constituent des niveaux différents de l’histoire. La carte doit présenter cette distinction, et éviter d’attribuer une origine unique à une communauté."
 ],["slave","kin"]),
 ch("L’esclavage, l’émancipation et les luttes de l’après-guerre",[
 "Le travail forcé, la dépossession et la transmission du statut d’esclave ont structuré les colonies puis une partie de l’économie des États-Unis. Les populations asservies ont développé des formes d’entraide, de résistance et de création, malgré la violence institutionnelle. L’abolition juridique au XIXe siècle n’a pas effacé les inégalités : le passage à l’émancipation a ouvert un nouveau combat pour la citoyenneté, l’éducation et l’accès à la propriété.",
 "L’étude des archives nominatives, des récits de vie et des registres aide à restituer la dimension individuelle de cette histoire. Les archives de la traite intérieure éclairent notamment le déplacement contraint de personnes vers des régions de plantation. Elles doivent être lues en tenant compte des silences documentaires."
 ],["slave","kin"]),
 ch("Du Sud aux métropoles : la Grande Migration",[
 "Au XXe siècle, de nombreuses familles afro-américaines quittent le Sud rural et les contraintes de la ségrégation pour s’établir dans des centres industriels et urbains. Chicago, Detroit et New York deviennent des repères importants, mais ces déplacements ont pris de multiples directions. Les réseaux ferroviaires, l’emploi, la presse et les solidarités familiales contribuent à expliquer le mouvement.",
 "L’installation dans le Nord ne garantit pas l’égalité. Les formes de discrimination résidentielle et professionnelle persistent. Les communautés transforment néanmoins la vie culturelle et politique des villes : la Renaissance de Harlem notamment permet de lire ce phénomène à travers l’écriture, les arts et la visibilité publique. Suivez le [récit de la Grande Migration](/story/great-migration-us-story)."
 ],["great"],{label:"Des lieux pour comprendre la migration",items:["Sud rural","Chicago","Harlem","Detroit"],link:"/story/great-migration-us-story"}),
 ch("Luttes civiques et transformations contemporaines",[
 "La mobilisation collective s’inscrit dans une longue histoire d’associations, de militants, d’organisations religieuses et de recours judiciaires. [Rosa Parks](/figure/rosa-parks) constitue une figure de cette histoire : son parcours ne se limite pas à l’épisode du bus. Les archives de sa vie rendent visibles le travail militant avant et après Montgomery, notamment son engagement à Detroit.",
 "Il faut également distinguer les descendants de personnes réduites en esclavage aux États-Unis des migrations africaines et caribéennes plus récentes, même lorsque les histoires se croisent. L’expression diaspora africaine recouvre des expériences variées. Dans ce pays, les lieux de mémoire, les musées et les archives ouvrent de multiples itinéraires d’apprentissage."
 ],["parks","parksBook","detroit"],{label:"Parcours mémoriel",items:["Montgomery","Detroit","Washington"],link:"/story/rosa-parks-montgomery-detroit"}),
 ch("Cultures vivantes : cuisine, musique et transmission",[
 "Les pratiques alimentaires permettent d’explorer le lien entre mémoire et adaptation. Les plats transmis dans les familles circulent avec elles, se recomposent au contact des marchés, des techniques et des goûts. Le [dossier culturel sur le soul food](/culture?topic=soul-food) permet de prolonger cette réflexion par les objets, les ingrédients et les restaurants.",
 "L’expression musicale afro-américaine offre un autre accès à ces transformations. Plutôt que de chercher une origine unique et immuable, le récit [Comment naît le jazz](/story/how-jazz-was-born) met en relation des traditions, des villes et des innovations. Ces approches sont complémentaires de la chronologie politique."
 ],["food","great"])
 ]},
 fang:{title:"Fang : trajectoires, parentés et patrimoine",en:"Fang communities: movements, kinship and heritage",chapters:[
 ch("Lire la présence fang en Afrique centrale",[
 "Les populations fang vivent notamment au Gabon, en Guinée équatoriale et au Cameroun. La distribution actuelle ne se comprend pas en isolant chacun de ces pays. Les histoires de villages, les liens de parenté, les trajectoires des familles et les contacts entre communautés ont une place centrale dans cette lecture transfrontalière.",
 "La carte signale des repères contemporains, et non des frontières ethniques. Un nom de ville ou une zone de présence ne suffit pas à identifier la population de chaque localité. Les migrations étudiées s’inscrivent dans le temps long et ne peuvent être réduites à un unique départ ou à une flèche supposée exacte."
 ],["fang","fang2"]),
 ch("Une mémoire portée par les ancêtres",[
 "Les objets désignés par les collections sous le nom de bieri éclairent les relations avec les ancêtres dans certaines traditions fang. Les figures sculptées n’étaient pas simplement des décorations : elles s’inscrivaient dans des usages sociaux et rituels précis. Étudier l'objet suppose de comprendre son rôle dans la communauté, et pas uniquement ses qualités formelles.",
 "Les collections muséales conservent aujourd’hui des objets qui ont traversé des contextes de collecte très différents. Il est donc essentiel de consulter les notices, leur provenance et leurs périodes de datation. Une photographie d’un reliquaire ne représente ni l’ensemble des pratiques fang ni leur diversité contemporaine."
 ],["fang","fang2"],{label:"Œuvre à étudier",items:["Figure de reliquaire","Contexte rituel","Provenance et datation"],external:"https://www.metmuseum.org/art/collection/search/312334"}),
 ch("Une histoire qui dépasse les catégories coloniales",[
 "L'établissement des frontières nationales a reconfiguré les circulations au sein d’une région dont les réseaux sociaux préexistaient aux administrations modernes. Une lecture croisée des pages du [Gabon](/country/gabon), du [répertoire des pays](/countries) et des migrations permet de replacer ces transformations dans leur contexte.",
 "Les recherches ultérieures devront croiser les sources linguistiques, les archives administratives et les histoires orales. Il n'est pas possible de déduire d'un objet ou d'un récit unique une chronologie universelle de tous les groupes fang. Les habitants et chercheurs de la région doivent également avoir leur place dans la constitution du corpus."
 ],["fang","gabon"])
 ]},
 "african-american":{title:"Diaspora afro-américaine : territoires de mémoire et de création",en:"African American diaspora: memory and cultural creation",chapters:[
 ch("Des origines plurielles, des archives difficiles",[
 "Le terme Afro-Américains désigne des expériences historiques diverses, profondément liées à l’histoire des États-Unis. Pour comprendre les origines africaines, on peut croiser les données de navigation avec les archives nominatives et les traditions familiales. Le port d’embarquement, le nom consigné par un marchand et la langue parlée d’origine ne sont pas des données équivalentes.",
 "Les collections African Origins et Oceans of Kinfolk illustrent deux échelles complémentaires : la traversée de l’Atlantique et les mouvements contraints à l’intérieur des États-Unis. Les itinéraires indiqués sur une carte nécessitent donc des catégories distinctes. Les échanges d’archives et la généalogie peuvent faire réapparaître des histoires jusque-là anonymisées."
 ],["slave","kin"]),
 ch("La Grande Migration comme histoire de familles",[
 "L’arrivée dans les villes du Nord ou de l’Ouest a rapproché des familles issues de régions différentes. Les journaux, les employeurs, les communautés religieuses et les proches déjà installés ont parfois facilité les départs. La migration transforme les rapports au travail, au logement et aux réseaux sociaux. Elle ne constitue pas une rupture totale avec le Sud : les liens familiaux et culturels perdurent.",
 "La [Grande Migration](/story/great-migration-us-story) modifie durablement la géographie de la culture afro-américaine. Les quartiers, la scène artistique et les institutions politiques se développent en même temps que persistent de nouvelles formes de ségrégation. La comparaison entre villes doit donc porter à la fois sur les opportunités et les contraintes."
 ],["great"]),
 ch("Transmettre, créer, militer",[
 "Les recettes, les musiques et les pratiques associatives constituent des formes de transmission qui ne se confondent pas avec une survivance intacte du passé africain. Le [soul food](/culture?topic=soul-food), par exemple, est une histoire des ressources disponibles, du travail culinaire, des réappropriations et du souvenir familial.",
 "Le parcours de [Rosa Parks](/figure/rosa-parks) et celui de nombreux autres militants permettent de relier la mémoire individuelle aux transformations institutionnelles. Pour approfondir le contexte politique et géographique, le dossier des [États-Unis](/country/united-states) offre une perspective complémentaire."
 ],["food","parks","detroit"])
 ]},
 mali:{title:"Mali médiéval : souveraineté, routes et savoirs",en:"Medieval Mali: sovereignty, trade and knowledge",chapters:[
 ch("Le Sahel comme espace de relations",[
 "L’empire du Mali doit être replacé dans le contexte des formations politiques du Sahel médiéval. Le Sahara n’est pas une frontière infranchissable entre deux mondes isolés : des réseaux d’échanges ont relié les zones de production, les villes marchandes et l’Afrique méditerranéenne. Les routes ont changé selon les équilibres politiques et les conditions du commerce.",
 "Le contrôle des ressources aurifères et des circulations marchandes contribue à expliquer la puissance des souverains. Cela ne signifie pas que l’État médiéval exerçait partout une administration uniforme. Une zone d’influence, une ville tributaire et un centre politique doivent être distingués sur les cartes historiques."
 ],["mali"]),
 ch("Mansa Musa : une souveraineté rendue visible",[
 "Le pèlerinage de Mansa Musa à La Mecque, en passant par Le Caire en 1324-1325, rend visible l’importance des relations diplomatiques et commerciales. Sa représentation sur l’Atlas catalan de 1375 témoigne de la perception de l’Afrique de l’Ouest par certains cartographes méditerranéens. Ce document est une représentation située, non un portrait photographique du souverain.",
 "Le célèbre récit de richesse ne doit pas réduire l’histoire du Mali à l’or. Les échanges s'inscrivaient dans des rapports de pouvoir, des pratiques religieuses et des réseaux humains. Le [récit du pèlerinage](/story/mansa-musa-hajj) permet de distinguer les étapes documentées des reconstitutions d’itinéraires."
 ],["mali"],{label:"Carte de lecture",items:["Manden","Le Caire · 1324","La Mecque","Atlas catalan · 1375"],link:"/story/mansa-musa-hajj"}),
 ch("Pluralité des villes et des héritages",[
 "Tombouctou, Gao et Djenné permettent d’explorer les échanges, les institutions savantes et les héritages matériels du Sahel. Il faut prendre garde à la chronologie : les villes n'ont pas toutes connu les mêmes rapports à l'empire du Mali aux mêmes périodes. Le développement du Songhaï relève d'une histoire politique qui ne saurait être confondue avec celle de son prédécesseur.",
 "Les réseaux régionaux sont plus vastes que les frontières de l’État du Mali actuel. Le module [Pays](/countries) donne les géographies contemporaines ; le module des civilisations présente les relations historiques. Leur distinction évite une lecture anachronique."
 ],["mali"])
 ]},
 "rosa-parks":{title:"Rosa Parks : avant, pendant et après Montgomery",en:"Rosa Parks: before, during and after Montgomery",chapters:[
 ch("Une histoire de militantisme",[
 "Rosa Parks est souvent présentée à travers une seule photographie et une seule date. Cette lecture efface des années d’engagement et le rôle de réseaux militants locaux. Ses papiers conservés à la Library of Congress permettent de l'étudier comme actrice politique, et non comme symbole isolé.",
 "L'action collective suppose des organisations, du temps, des ressources et des solidarités. Les archives personnelles permettent de regarder ce que les commémorations condensent : les conditions sociales de l'action, les alliances et les risques vécus par les personnes engagées."
 ],["parks","parksBook"]),
 ch("Montgomery : du geste à l’action collective",[
 "En décembre 1955, le refus de Rosa Parks de céder sa place dans un bus de Montgomery devient un moment décisif de la mobilisation contre la ségrégation des transports. L’événement doit être relié au boycott, à son organisation quotidienne et aux combats juridiques. L'importance historique du geste tient aussi à la capacité de la communauté de le transformer en mouvement.",
 "La mémoire du bus constitue ainsi un point d'entrée vers l’histoire politique des [États-Unis](/country/united-states), mais ce n’est pas une biographie complète. Le [parcours cartographique](/story/rosa-parks-montgomery-detroit) relie Montgomery aux autres lieux de sa vie."
 ],["parks","parksBook"]),
 ch("Detroit : une militante au-delà du Sud",[
 "La famille Parks s’installe à Detroit en 1957. Le changement de lieu met en évidence des formes de discrimination qui ne sont pas propres au Sud. Dans cette ville, Rosa Parks poursuit son action, et sa participation aux mobilisations nationales rappelle la continuité de son engagement.",
 "Ses années de travail auprès du représentant John Conyers et ses engagements ultérieurs permettent de revenir sur les liens entre citoyenneté, travail et liberté. Les archives de sa vie invitent à étudier le mouvement des droits civiques comme une histoire longue, traversant les régions et les générations."
 ],["detroit","parks"])
 ]},
 "soul-food":{title:"Soul food : la cuisine comme archive vivante",en:"Soul food: food as living memory",chapters:[
 ch("Une tradition faite de circulations",[
 "La cuisine afro-américaine du Sud s’est constituée dans des conditions historiques complexes, au croisement de ressources agricoles, de techniques culinaires, de travail imposé et de créativité. On ne peut pas attribuer chaque plat à un seul pays africain ni lire une recette actuelle comme une copie inchangée d’une recette ancienne.",
 "Les légumes verts, certaines préparations de céréales et les manières de partager le repas peuvent être étudiés à travers leurs transformations. Les objets de cuisine, les témoignages de cuisiniers et les menus constituent des sources culturelles au même titre que les textes politiques."
 ],["food","foodways"]),
 ch("Des recettes qui voyagent",[
 "Avec les migrations du Sud vers les villes, des pratiques alimentaires se diffusent et s’adaptent. Les restaurants et les cuisines domestiques deviennent des espaces de rencontre et de maintien de la mémoire. L’histoire d’un plat peut alors relier un territoire agricole, une famille et une métropole.",
 "Explorez la [Grande Migration](/story/great-migration-us-story) et la [diaspora afro-américaine](/diaspora/african-american) pour replacer cette transmission dans sa géographie sociale. La nourriture est un patrimoine vivant : ses usages, ses formes et ses significations continuent à changer."
 ],["food","great"])
 ]},
 "out-of-africa":{title:"Les origines humaines : lire un temps profond",en:"Human origins: reading deep time",chapters:[
 ch("Deux horloges, la géologie et l’évolution humaine",[
 "La Pangée est un supercontinent de l'histoire géologique, plusieurs centaines de millions d'années avant aujourd'hui. Sa fragmentation commence longtemps avant l’apparition des humains modernes. L’Atlas sépare cette échelle de temps de la préhistoire humaine : la dérive des continents ne doit pas être présentée comme contemporaine des premières sorties de l'Afrique.",
 "Les continents étaient déjà proches de leur disposition actuelle au moment où Homo sapiens est apparu. Les variations du climat, des glaciers et des niveaux marins étaient en revanche considérables. Elles ont modifié les habitats et les possibilités de passage sans recréer une Pangée."
 ],["earth","human"]),
 ch("Homo sapiens : des histoires africaines anciennes",[
 "Les fossiles et les données génétiques permettent de situer l’apparition de notre espèce en Afrique il y a environ trois cent mille ans. Cette évolution ne doit pas être imaginée comme l'émergence instantanée d'une population unique et immobile. Des populations ont interagi pendant des périodes longues dans différents paysages africains.",
 "Les fossiles de Jebel Irhoud illustrent pourquoi les modèles scientifiques sont régulièrement révisés. De nouvelles datations et découvertes peuvent changer la chronologie et les interprétations. Une carte de sortie d’Afrique est un modèle de déplacements probable, pas l'enregistrement de parcours précis."
 ],["human","human2"]),
 ch("Peuplement mondial et diasporas : deux notions distinctes",[
 "Les migrations de l’espèce humaine vers l’Eurasie et d’autres régions précèdent largement le développement des sociétés historiques contemporaines. Dans l’AfroAtlas, cette préhistoire commune forme le premier chapitre. Elle n’est pas un synonyme de diaspora africaine moderne, qui renvoie à des communautés et des expériences historiques spécifiques.",
 "Les cartes doivent conserver cette différence conceptuelle. Elles peuvent faire apparaître des zones de découverte et des corridors hypothétiques, mais ne doivent pas tracer des frontières ethniques actuelles sur un passé de centaines de milliers d’années."
 ],["human2","earth"])
 ]}
,
 BR:{title:"Brésil : de l’Atlantique aux cultures afro-brésiliennes contemporaines",en:"Brazil: Atlantic histories and Afro-Brazilian cultures",chapters:[
 ch("Un paysage atlantique de plusieurs régions",[
 "Les relations entre territoires africains et brésiliens se constituent dans le contexte des empires coloniaux et de la traite. Il est essentiel de prendre en compte la diversité des régions de départ et des lieux d’arrivée. La côte du Brésil est un ensemble de ports, de paysages agricoles et de villes, dont les histoires ne sont pas interchangeables. Les données de SlaveVoyages permettent d'étudier ces relations sans supposer que tous les descendants partagent une même origine.",
 "Rio de Janeiro illustre l'importance des vestiges matériels. Le quai de Valongo, construit au début du XIXe siècle, a été associé au débarquement de personnes africaines réduites en esclavage. Ce site archéologique, désormais reconnu par l’UNESCO, est aussi un lieu où se rencontrent mémoire, recherche et tourisme culturel."
 ],["slave","valongo"]),
 ch("Quilombos et territoires de mémoire",[
 "Les quilombos sont souvent présentés comme une réalité close du passé esclavagiste. Les communautés quilombolas contemporaines montrent au contraire que la question de la mémoire, des liens communautaires et des droits fonciers demeure ouverte. Elles ne représentent pas l’intégralité de la population afro-brésilienne ; leur identité et leur inscription territoriale doivent être étudiées selon leurs propres catégories.",
 "Le recensement démographique brésilien de 2022 constitue une étape majeure, car il identifie pour la première fois au sein du recensement les personnes quilombolas. Les données de l’IBGE permettent de passer de descriptions générales à une étude de lieux, de municipalités et de régions. Elles ne doivent pas être transformées en contours de peuplement exclusifs."
 ],["quilombo"]),
 ch("Patrimoine, transmission et création",[
 "La capoeira articule musique, jeu, mouvement et apprentissage dans la roda. Son inscription au patrimoine culturel immatériel permet de la lire comme une pratique vivante plutôt que comme un simple spectacle touristique. La transmission par les maîtres et les groupes est un élément déterminant de son histoire. Elle constitue un champ d’étude à part entière, au-delà d’une mention dans la chronologie nationale.",
 "La commémoration au quai de Valongo rappelle également que la mémoire peut prendre la forme de gestes collectifs et d'usages contemporains des lieux. Le musée virtuel doit donner accès à ces perspectives, sans remplacer la parole des communautés par un récit exclusivement institutionnel."
 ],["capoeira","valongoMemory"],{label:"Du site matériel au patrimoine vivant",items:["Quai de Valongo","Communautés quilombolas","Roda de capoeira"],external:"https://ich.unesco.org/en/RL/capoeira-00892"})
 ]},
 "lope-story":{title:"Sur les traces du paysage de Lopé-Okanda",en:"Following the cultural landscape of Lopé-Okanda",chapters:[
 ch("Commencer la visite par le paysage",[
 "Observer le passage entre forêt et savane permet d’interroger les transformations anciennes de la région. La topographie conditionne les déplacements et les lieux d'occupation. Pour un parcours mémoriel, le paysage lui-même devient une source qui doit être mise en relation avec l’archéologie.",
 "Le site du patrimoine mondial invite précisément à dépasser la séparation entre nature et culture. Il ne faut toutefois pas confondre les limites actuelles d’un parc protégé avec celles des territoires occupés autrefois."
 ],["lope"]),
 ch("Lire les traces archéologiques",[
 "Une gravure rupestre, une trace métallurgique et des vestiges d’occupation ne racontent pas exactement la même chose. Leur datation et leur emplacement permettent de travailler sur des questions différentes : les gestes techniques, les déplacements ou les relations entre les populations et le milieu.",
 "Ce parcours invite à lire les lieux comme des archives. Leur interprétation réclame une confrontation entre observations, datations et recherches historiques, sans déduire une identité contemporaine à partir d’un signe ancien."
 ],["lope"]),
 ch("De la recherche à la transmission",[
 "Préserver le site, ses vestiges et le cadre naturel est indispensable à la transmission. Un itinéraire de visite responsable doit tenir compte des conditions d’accès, des guides et de la protection du patrimoine. Le dossier du [Gabon](/country/gabon) replace ce paysage dans une histoire nationale et transfrontalière plus vaste."
 ],["lope"])
 ]},
 "parks-story":{title:"Montgomery, Detroit, Washington : trois lieux, une histoire collective",en:"Montgomery, Detroit, Washington: a collective history",chapters:[
 ch("Montgomery : l’espace public au quotidien",[
 "Suivre une histoire à partir d’une ville permet de regarder l’espace public autrement. Le bus de Montgomery constitue le point de départ de ce parcours : les transports urbains rendent concrètes les règles de ségrégation et l'inégalité dans la vie quotidienne. Le boycott a transformé l'usage de cet espace en enjeu collectif.",
 "Le [portrait de Rosa Parks](/figure/rosa-parks) développe le parcours biographique distinct de ce récit géographique. Ici, l'attention porte sur les lieux et sur la manière dont un événement local devient un enjeu politique."
 ],["parks","parksBook"]),
 ch("Detroit : mobilité et continuité",[
 "En suivant le déplacement de 1957 jusqu’à Detroit, la carte change d'échelle. Elle permet de rapprocher le parcours d'une famille de l’histoire des migrations afro-américaines. Il faut cependant éviter de supposer qu’elle empruntait un itinéraire précis : les deux villes sont des repères documentaires.",
 "Cette installation permet de lire la continuité de la mobilisation au-delà des frontières du Sud. Les discriminations changent de formes et de contextes, alors que le travail politique se poursuit."
 ],["detroit","great"]),
 ch("Washington : des revendications à l’échelle nationale",[
 "La participation de Rosa Parks à la marche sur Washington en 1963 relie des histoires locales à une mobilisation nationale. Les lieux de commémoration rendent visibles ce passage de l’action collective de quartier aux espaces du pouvoir politique.",
 "Le parcours ne s’arrête pas à Washington : l’histoire de la [diaspora afro-américaine](/diaspora/african-american) ouvre des pistes pour explorer la vie associative, l'emploi et les cultures qui continuent à se transformer."
 ],["detroit"])
 ]},
 "mansa-story":{title:"Le pèlerinage de Mansa Musa : une lecture des sources et des lieux",en:"Mansa Musa's pilgrimage: reading places and sources",chapters:[
 ch("Du Manden vers les réseaux du désert",[
 "Le récit commence dans le contexte politique du Mali médiéval, dont les lieux de pouvoir et limites demeurent discutés. Il est préférable de représenter le Manden comme un repère régional que d'assigner à l'empire une capitale incontestable. Le pèlerinage mobilise des relations commerciales et religieuses qui préexistent au voyage."
 ],["mali"]),
 ch("Le Caire et la péninsule Arabique",[
 "L’arrivée du souverain au Caire en 1324-1325 est un épisode documenté de ses relations avec le monde méditerranéen et islamique. Les textes évoquant son or doivent être lus comme des témoignages situés ; ils ne sont pas un bilan comptable moderne de l’économie malienne.",
 "La destination du pèlerinage est La Mecque. La carte lie ces étapes à une chronologie sans prétendre restituer intégralement la route des caravanes à travers le Sahara."
 ],["mali"]),
 ch("Une image qui voyage après le souverain",[
 "Le dessin de Mansa Musa dans l’Atlas catalan de 1375 est une autre forme de déplacement : la circulation d’une représentation de sa richesse et de sa souveraineté. Il faut distinguer la date de la représentation et celle du voyage. Le [dossier du Mali médiéval](/civilization/mali) approfondit l’histoire politique et économique de l’empire."
 ],["mali"])
 ]},
 "great-migration-story":{title:"La Grande Migration : lire les villes et les réseaux",en:"The Great Migration: cities and networks",chapters:[
 ch("Quitter le Sud",[
 "Les départs de familles afro-américaines du Sud ne constituent pas une seule vague ou un seul itinéraire. Le mouvement s'accélère autour des transformations économiques liées à la Première Guerre mondiale. Les lettres, les journaux et les témoignages peuvent montrer comment des projets de départ se construisent concrètement."
 ],["great"]),
 ch("Chicago, Harlem et Detroit",[
 "Chicago permet d’interroger le travail industriel et les réseaux d'accueil. Harlem ouvre un autre champ, celui des institutions artistiques et de la création littéraire. Detroit relie les migrations à l'économie industrielle et aux luttes pour l’égalité. Ce sont des repères illustratifs : chaque ville possède une trajectoire propre.",
 "La vie au Nord n'efface pas les discriminations, notamment en matière de logement ou d'accès aux emplois. La comparaison des villes doit montrer les ouvertures et les contraintes simultanées."
 ],["great"]),
 ch("Des liens qui survivent au départ",[
 "Les déplacements n'effacent pas la mémoire des lieux d'origine. Les recettes familiales, les pratiques religieuses et les liens de parenté circulent avec les personnes. Le [dossier soul food](/culture?topic=soul-food) et la [diaspora afro-américaine](/diaspora/african-american) permettent d'approfondir cette dimension culturelle."
 ],["food","great"])
 ]}
});

const englishChapters = {
  "IN": [
    [
      "Sea routes before the Atlantic crossings",
      "East Africa, Arabia and the Indian subcontinent have long been in contact across the Indian Ocean. Merchants, sailors and soldiers travelled these waters, as did people subjected to forced labour and enslavement. An Atlantic model alone cannot account for their different circumstances or the uneven records of their departures.",
      "Court records and paintings from the Deccan reveal people of African origin in widely different positions. The terms Habshi and Sidi changed meaning across places, periods and sources. Neither denotes a single origin or an unchanging community. See [Africans at the courts of the Deccan](/diaspora?topic=deccan)."
    ],
    [
      "Malik Ambar at the Deccan courts",
      "Born in what is now Ethiopia, Malik Ambar (1548–1626) was enslaved before rising to political and military authority in the Ahmadnagar sultanate. His career shows the possibilities of social mobility in some court circles, alongside the violence of slavery.",
      "His portrait and those of figures such as Ikhlas Khan raise questions about power, representation and identity. The Metropolitan Museum catalogue places these lives among intersecting artistic traditions through Deccan paintings, textiles, architecture and objects."
    ],
    [
      "Siddi communities today",
      "Siddi and Habshi communities live in Gujarat, Karnataka, Maharashtra and Telangana, among other places. Families developed traditions, social networks and memories in dialogue with local environments. An account limited to ancestry would erase their citizenship, contemporary experiences and place in Indian history.",
      "Oral histories are crucial. Anisha Padma studies community memories in Hyderabad. A 2011 genetic study examines ancestry in specific samples. It cannot define cultural identity or serve as a census. The cities on the map indicate documented places, without drawing ethnic boundaries."
    ]
  ],
  "fernandinos": [
    [
      "A community shaped by regional connections",
      "The name Fernandinos is associated with Creole communities on Bioko, formerly Fernando Po. People, goods and practices circulated between Freetown and the island in an Atlantic world shaped by the slave trade and the emergence of communities of freed people and merchants.",
      "Families with different histories settled in port and trading communities. The Bubi and other islanders have their own distinct, interconnected histories."
    ],
    [
      "Pichi and the memory of multilingualism",
      "Kofi Yakpo examines how language contact reshaped Pichi on Bioko. Its historical relationships with Sierra Leone Krio, neighbouring languages and Spanish show how speakers continually shape Creole languages.",
      "The map marks Freetown and Malabo, once called Clarence and later Santa Isabel. Maritime connections alone cannot establish a family itinerary or ancestry. Family testimony, language and belonging each offer different evidence."
    ],
    [
      "Colonial rule and memory on Bioko today",
      "Changes in the island economy and colonial administration reshaped social and linguistic relations. Regional history and linguistics help explain these changes, but cannot decide who identifies as Fernandino today.",
      "The [Equatorial Guinea dossier](/country/equatorial-guinea) places these memories in a wider island and mainland context. Family accounts and local archives are essential for tracing individual lives today."
    ]
  ],
  "african-american": [
    [
      "Many origins, difficult records",
      "African American histories are diverse and deeply rooted in the history of the United States. Shipping data, named records and family traditions can be read together. A port of embarkation, a name recorded by a merchant and a first language each tell us different things.",
      "African Origins traces Atlantic crossings, while Oceans of Kinfolk documents forced movement within the United States. Maps must distinguish these movements. Sharing records and tracing family histories can restore names to people once left anonymous."
    ],
    [
      "The Great Migration through family histories",
      "Cities in the North and West brought together families from different regions. Newspapers, employers, religious communities and relatives who had already moved sometimes helped people leave. Work, housing and social networks changed while cultural and family ties with the South endured.",
      "The [Great Migration](/story/great-migration-us-story) reshaped the geography of African American culture. Neighbourhoods, arts scenes and political institutions grew alongside new forms of segregation. Comparisons between cities must consider opportunities and constraints together."
    ],
    [
      "Passing on traditions, creating and organising",
      "Recipes, music and community organisations transmit traditions that have changed over time. [Soul food](/culture?topic=soul-food) tells a story of available ingredients, kitchen labour, cultural reclamation and family memory.",
      "[Rosa Parks](/figures?topic=rosa-parks) and many other activists connect individual memories to institutional change. The [United States dossier](/country/united-states) offers further political and geographical context."
    ]
  ],
  "egypt": [
    [
      "Along the Nile",
      "The Nile Valley and delta shaped settlement, farming and river travel. Political centres shifted across dynasties. Royal funerary complexes dominate much of the Old Kingdom record. Later, buildings at Thebes reveal different arrangements of political and religious authority in the New Kingdom.",
      "Period boundaries are scholarly conventions, and dates vary slightly between publications. The Nile also carried travellers towards Nubia, beyond Egypt’s modern borders."
    ],
    [
      "The people behind the monuments",
      "Court officials, administrators and religious institutions sustained pharaonic power. Building monuments required coordinated skills and supplies. Royal inscriptions tell us how rulers presented their authority. Everyday life is harder to see in those texts.",
      "New Kingdom temples managed goods and land alongside ritual practices. Excavated houses and everyday objects broaden a record long dominated by royal tombs and monuments."
    ],
    [
      "Three scripts on a stone",
      "Egyptian writing survives on monuments, administrative records, papyri and objects. Writers chose a medium and register to suit each purpose. A royal inscription worked differently from a list of provisions or a letter.",
      "On the Rosetta Stone, a decree appears in hieroglyphic, Demotic and Greek scripts. The stone belongs to the later Ptolemaic period, long after the Old Kingdom. The photograph shows the stele now held by the British Museum."
    ],
    [
      "What survives",
      "Religious practices and ideas of the afterlife varied across places and periods. Stone outlasts many organic materials, leaving monuments disproportionately visible beside the remains of everyday life.",
      "Egyptian culture developed through contact with African and Mediterranean neighbours. Begin with a monument’s date, location, function and catalogue source before applying modern categories of identity to ancient people."
    ]
  ],
  "mali": [
    [
      "A connected Sahel",
      "Across the medieval Sahel, trade routes linked producing regions, market towns and Mediterranean Africa across the Sahara. Routes shifted with political alliances and trading conditions.",
      "Control of gold resources and trade helped sustain rulers’ power. Administration varied. A map should distinguish political centres, tributary towns and wider spheres of influence."
    ],
    [
      "Mansa Musa and the image of power",
      "Mansa Musa’s pilgrimage to Mecca via Cairo in 1324–1325 reveals the reach of diplomatic and commercial ties. His image in the Catalan Atlas of 1375 records how Mediterranean mapmakers imagined West Africa. It offers little evidence of his physical appearance.",
      "Stories of wealth can eclipse the political relationships, religious practices and human networks behind the gold trade. The [pilgrimage narrative](/story/mansa-musa-hajj) distinguishes documented stops from reconstructed routes."
    ],
    [
      "Cities and legacies",
      "Timbuktu, Gao and Djenné offer different perspectives on trade, scholarship and material heritage. Their relationships to Mali changed over time. Songhai has a distinct political history.",
      "Regional networks stretched well beyond the borders of present-day Mali. Compare the contemporary geography in [Countries](/countries) with the historical relationships explored here."
    ]
  ],
  "rosa-parks": [
    [
      "A life of organising",
      "One photograph and one date often stand in for years of work by Rosa Parks and local activists. Her papers at the Library of Congress document her choices as a political organiser.",
      "Collective action takes time, organisations, resources and solidarity. Personal papers reveal alliances, social conditions and risks that commemorations often compress."
    ],
    [
      "Montgomery and the boycott",
      "In December 1955, Rosa Parks refused to give up her seat on a Montgomery bus. The community turned that decision into a movement against segregation in transport through daily organising, a boycott and legal challenges.",
      "The bus is one way into the political history of the [United States](/country/united-states). The [mapped journey](/story/rosa-parks-montgomery-detroit) connects Montgomery to other places in her life."
    ],
    [
      "Detroit and activism beyond the South",
      "The Parks family moved to Detroit in 1957. Discrimination extended beyond the South. Parks continued organising in Detroit and took part in national campaigns.",
      "Her years working for Representative John Conyers and her later commitments connect citizenship, work and freedom. Her papers trace a civil rights struggle spanning regions and generations."
    ]
  ]
};
Object.entries(englishChapters).forEach(([id,rows])=>rows.forEach(([titleEn,...bodyEn],i)=>{
 Object.assign(DOSSIERS[id].chapters[i],{titleEn,bodyEn});
}));
DOSSIERS.IN.chapters[1].visualEn={...DOSSIERS.IN.chapters[1].visual,label:"Explore the archive",items:["Ahmadnagar","Bijapur","Malik Ambar","Court painting"]};
DOSSIERS.IN.chapters[0].body.push("Voir aussi [Les Africains à la cour du Deccan](/diaspora?topic=deccan).");
DOSSIERS.mali.chapters[1].visualEn={...DOSSIERS.mali.chapters[1].visual,label:"Reading map",items:["Manden","Cairo · 1324","Mecca","Catalan Atlas · 1375"]};

attachCountryEnglish(DOSSIERS);

for(const [id,dossier] of Object.entries(DOSSIERS)){
 for(const chapter of dossier.chapters){
  const summary=guides[id+"|"+chapter.title];
  if(summary&&(!chapter.titleEn||!chapter.bodyEn?.length)){
   chapter.titleEn=summary[0]; chapter.bodyEn=[summary[1]];chapter.isSummary=true;
  }
 }
}

// Additional readings tied to the relevant chapters. Keep shared reference arrays immutable.
for(const [id,index,label,url] of [
 ["KM",0,"UNESCO · The Medinas of the Historic Sultanates of the Comoros · Maps","https://whc.unesco.org/en/list/1768/maps/"],
 ["kilwa-ocean-indien",0,"Smarthistory · Kilwa pot sherds","https://smarthistory.org/kilwa-pot-sherds/"],
 ["deccan",1,"British Library · Add Or 3177 · Malik Ambar","https://searcharchives.bl.uk/catalog/032-003263887"],
 ["melbourne",1,"Museums Victoria · Immigration History from Sudan to Victoria","https://origins.museumsvictoria.com.au/countries/sudan/"],
 ["melbourne",0,"Museums Victoria · Earrings, Kenya, Nyabana Riek, 1995","https://collections.museumsvictoria.com.au/items/1106286"],
 ["mali",0,"Smithsonian · Caravans of Gold · Driving Desires of Medieval Trans-Sahara","https://africa.si.edu/wp-content/uploads/Caravans_TeachersGuide.pdf#page=19"],
 ["lope-story",1,"AfricaBib · Les gravures rupestres de la vallée de l’Ogooué","https://www.africabib.org/rec.php?RID=064092976"],
 ["mansa-story",2,"Bibliothèque nationale de France · Atlas catalan (1375)","https://www.bnf.fr/fr/mediatheque/atlas-catalan-1375"]
]){
 const chapter=DOSSIERS[id].chapters[index];
 if(!chapter.sources.some(s=>s[1]===url))chapter.sources=[...chapter.sources,[label,url]];
}

for (const [code, chapter] of Object.entries(heritage)) {
 const dossier = DOSSIERS[code];
 DOSSIERS[code] = {...dossier, chapters:[...dossier.chapters, chapter]};
}
