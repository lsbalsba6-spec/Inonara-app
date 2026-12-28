// Original editorial synthesis. Each chapter lists its research references.
// Institutional resource links are not claims of image reuse permission.
const S={
 lope:["UNESCO — Lopé-Okanda","https://whc.unesco.org/en/list/1147/"],
 gabon:["UK Permanent Committee on Geographical Names — Gabon","https://assets.publishing.service.gov.uk/media/64f5a3d4a78c5f000dc6f49b/Gabon_Toponymic_Factfile.pdf"],
 fang:["Metropolitan Museum — Nlo Bieri","https://www.metmuseum.org/art/collection/search/312334"],
 fang2:["Metropolitan Museum — reliquaire fang","https://www.metmuseum.org/art/collection/search/310984"],
 slave:["SlaveVoyages — archives des voyages","https://www.slavevoyages.org/"],
 kin:["SlaveVoyages — African Origins & Oceans of Kinfolk","https://legacy.slavevoyages.org/past/database"],
 great:["Library of Congress — The Great Migration","https://www.loc.gov/exhibitions/world-war-i-american-experiences/about-this-exhibition/over-here/a-changing-america/the-great-migration/"],
 parks:["Library of Congress — Rosa Parks: In Her Own Words","https://www.loc.gov/exhibitions/rosa-parks-in-her-own-words/"],
 detroit:["Library of Congress — Detroit, 1957 and beyond","https://www.loc.gov/exhibitions/rosa-parks-in-her-own-words/about-this-exhibition/detroit-1957-and-beyond/"],
 food:["Smithsonian NMAAHC — Foodways","https://nmaahc.si.edu/foodways"],
 mali:["Metropolitan Museum — Trans-Saharan Gold Trade","https://www.metmuseum.org/essays/the-trans-saharan-gold-trade-7th-14th-century"],
 human:["Smithsonian — Homo sapiens","https://humanorigins.si.edu/evidence/human-fossils/species/homo-sapiens"],
 human2:["Smithsonian — Our species arose at least 300,000 years ago","https://humanorigins.si.edu/research/whats-hot-human-origins/our-species-arose-least-300000-years-ago"],
 earth:["USGS — What was Pangea?","https://www.usgs.gov/faqs/what-was-pangea"]
};
const ch=(title,body,sources,visual)=>({title,body,sources:sources.map(k=>S[k]),visual});
export const DOSSIERS={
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
 "Les sources de [SlaveVoyages](/diaspora) permettent notamment d’explorer les ports de départ et d’arrivée. La traversée atlantique ne fut pas un simple mouvement entre deux États-nations contemporains. Les zones de capture, les réseaux commerciaux, les ports et les lieux d’installation constituent des niveaux différents de l’histoire. La carte doit présenter cette distinction, et éviter d’attribuer une origine unique à une communauté."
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
 ],["parks","detroit"],{label:"Parcours mémoriel",items:["Montgomery","Detroit","Washington"],link:"/story/rosa-parks-montgomery-detroit"}),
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
 ],["parks"]),
 ch("Montgomery : du geste à l’action collective",[
 "En décembre 1955, le refus de Rosa Parks de céder sa place dans un bus de Montgomery devient un moment décisif de la mobilisation contre la ségrégation des transports. L’événement doit être relié au boycott, à son organisation quotidienne et aux combats juridiques. L'importance historique du geste tient aussi à la capacité de la communauté de le transformer en mouvement.",
 "La mémoire du bus constitue ainsi un point d'entrée vers l’histoire politique des [États-Unis](/country/united-states), mais ce n’est pas une biographie complète. Le [parcours cartographique](/story/rosa-parks-montgomery-detroit) relie Montgomery aux autres lieux de sa vie."
 ],["parks"]),
 ch("Detroit : une militante au-delà du Sud",[
 "La famille Parks s’installe à Detroit en 1957. Le changement de lieu met en évidence des formes de discrimination qui ne sont pas propres au Sud. Dans cette ville, Rosa Parks poursuit son action, et sa participation aux mobilisations nationales rappelle la continuité de son engagement.",
 "Ses années de travail auprès du représentant John Conyers et ses engagements ultérieurs permettent de revenir sur les liens entre citoyenneté, travail et liberté. Les archives de sa vie invitent à étudier le mouvement des droits civiques comme une histoire longue, traversant les régions et les générations."
 ],["detroit","parks"])
 ]},
 "soul-food":{title:"Soul food : la cuisine comme archive vivante",en:"Soul food: food as living memory",chapters:[
 ch("Une tradition faite de circulations",[
 "La cuisine afro-américaine du Sud s’est constituée dans des conditions historiques complexes, au croisement de ressources agricoles, de techniques culinaires, de travail imposé et de créativité. On ne peut pas attribuer chaque plat à un seul pays africain ni lire une recette actuelle comme une copie inchangée d’une recette ancienne.",
 "Les légumes verts, certaines préparations de céréales et les manières de partager le repas peuvent être étudiés à travers leurs transformations. Les objets de cuisine, les témoignages de cuisiniers et les menus constituent des sources culturelles au même titre que les textes politiques."
 ],["food"]),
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
};
