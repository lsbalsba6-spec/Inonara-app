import { pairPoints } from "./placePairs";
import { southernPhotos, southernPoints } from "./southernEditions";
// Rights registry: asset URL, original notice, attribution and license. Photos are displayed as documents, not reconstructions.
export const MUSEUM_PHOTOS = {
  ...southernPhotos,

  "takienta": {
    "caption": "Maison-tour, nord du Togo / Tower house, northern Togo · 2021",
    "credit": "Aboukey",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Aboukey_koutamakou.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/b/bb/Aboukey_koutamakou.jpg"
  },
  "abomey": {
    "caption": "Palais royal, Abomey / Royal palace, Abomey · 2012",
    "credit": "samurai_dave",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Abomey_Royal_Palace.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/3/3b/Abomey_Royal_Palace.jpg"
  },
  "bonwire": {
    "caption": "Kente, Bonwire, Ghana · 2024",
    "credit": "Amuzujoe",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Kente_79.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/b/b5/Kente_79.jpg"
  },
  "elmina": {
    "caption": "Château d’Elmina et océan Atlantique / Elmina Castle and the Atlantic · 2014",
    "credit": "Albert Twumasi Ankrah",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Overview_of_Elmina_Castle_and_the_sea.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/5/5f/Overview_of_Elmina_Castle_and_the_sea.jpg"
  },
  "porto": {
    "caption": "Grande Mosquée de Porto-Novo / Porto-Novo Grand Mosque · 2016",
    "credit": "GBETONGNINOUGBO JOSEPH HERVE AHISSOU",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Grande_Mosquee_Porto-Novo_Benin_Joseph_Herve_Ahissou.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/d/d9/Grande_Mosquee_Porto-Novo_Benin_Joseph_Herve_Ahissou.jpg"
  },
  "lome": {
    "caption": "Grand Marché, Lomé / Grand Market, Lomé · 2022",
    "credit": "Ognakossan",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Lom%C3%A9_grand_market.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/c/cb/Lom%C3%A9_grand_market.jpg"
  }
,


  "wassu": {
    "caption": "Cercle de Wassu / Wassu stone circle · 2008",
    "credit": "Ikiwaner/Wikimedia Commons",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Wassu_stone_circle.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/8/84/Wassu_stone_circle.jpg"
  },
  "saloum": {
    "caption": "Mangrove du Saloum / Saloum mangrove · 2023",
    "credit": "Evrard Adekplovi",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Mangrove_delta_du_saloum.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Mangrove_delta_du_saloum.jpg/1280px-Mangrove_delta_du_saloum.jpg",
    "full": "https://upload.wikimedia.org/wikipedia/commons/7/7d/Mangrove_delta_du_saloum.jpg"
  },
  "goree": {
    "caption": "Maison des Esclaves, Gorée / House of Slaves, Gorée · 2006",
    "credit": "Nina Volare",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "page": "https://commons.wikimedia.org/wiki/File:La_Maison_des_Esclaves.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/2/2c/La_Maison_des_Esclaves.jpg"
  },
  "cidade": {
    "caption": "Cidade Velha, Santiago · 2018",
    "credit": "Los viajeros 77",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Cidade_Velha%2C_Cabo_Verde_1.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/8/8c/Cidade_Velha%2C_Cabo_Verde_1.jpg"
  },
  "kunta": {
    "caption": "Île Kunta Kinteh depuis la rive / Kunta Kinteh Island from the shore · 2019",
    "credit": "Kenneth Aitchison",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Kunta_Kinteh_Island_seen_from_Albadar_beach.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/6/6a/Kunta_Kinteh_Island_seen_from_Albadar_beach.jpg"
  },
  "ship": {
    "caption": "Goélette Ernestina / Schooner Ernestina · New Bedford, 2013",
    "credit": "Magicpiano",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "page": "https://commons.wikimedia.org/wiki/File:NewBedfordMA_SchoonerErnestina.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/4/49/NewBedfordMA_SchoonerErnestina.jpg"
  }
,


  "pog": {
    "credit": "Brian Ecton",
    "caption": "Port-Gentil depuis un hélicoptère / Port-Gentil from a helicopter · 2007",
    "license": "Domaine public / Public domain",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "page": "https://commons.wikimedia.org/wiki/File:POG-From_The_Air.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/9/94/POG-From_The_Air.jpg"
  },
  "lamba": {
    "credit": "Lambaiya",
    "caption": "Lambaréné, au bord de l’Ogooué / Lambaréné beside the Ogooué · 2019",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Voie_primaire_de_l'Ogoou%C3%A9_%C3%A0_Lambar%C3%A9n%C3%A9_JPEG.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/7/7e/Voie_primaire_de_l'Ogoou%C3%A9_%C3%A0_Lambar%C3%A9n%C3%A9_JPEG.jpg"
  },
  "muk": {
    "credit": "Andreas Praefcke · British Museum",
    "caption": "Masque punu / Punu mask · Af1904,11-22.1 · XIXᵉ / 19th century",
    "license": "Domaine public / Public domain",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Punu_mask_BM_Af1904_11-22_1.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/e/e9/Punu_mask_BM_Af1904_11-22_1.jpg"
  },
  "bieri": {
    "credit": "The Metropolitan Museum of Art · 1979.206.229",
    "caption": "Nlô byeri · artiste betsi-fang / Betsi-Fang artist · XIXᵉ / 19th century",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Sculptural_Element_from_a_Reliquary_Ensemble-_Head_%28The_Great_Bieri%29_MET_DP133664.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/e/e8/Sculptural_Element_from_a_Reliquary_Ensemble-_Head_%28The_Great_Bieri%29_MET_DP133664.jpg"
  },
  "ivory": {
    "credit": "The Metropolitan Museum of Art · 1993.382a, b",
    "caption": "Récipient en ivoire, artiste vili / Ivory container, Vili artist · XIXᵉ / 19th century",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Receptacle_with_Figurative_Relief_and_Stopper_MET_DP236941.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/4/44/Receptacle_with_Figurative_Relief_and_Stopper_MET_DP236941.jpg"
  },
  "ennedi": {
    "credit": "Sahararesearch",
    "caption": "Guelta d’Archeï · Ennedi, Tchad / Chad · 2024",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Guelta_d'Archei_Chad.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/e/e1/Guelta_d'Archei_Chad.jpg"
  },
  "bai": {
    "credit": "JosepMGracia",
    "caption": "Clairière de Dzanga / Dzanga Bai · 2018",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "page": "https://commons.wikimedia.org/wiki/File:View_of_Dzanga_Bai_with_forest_stream%2C_Central_African_Republic.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/a/ae/View_of_Dzanga_Bai_with_forest_stream%2C_Central_African_Republic.jpg"
  },
  "roca": {
    "credit": "David Stanley",
    "caption": "Ancien hôpital d’Água Izé / Former hospital at Água Izé · 2015",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Former_Hospital_Ro%C3%A7a_Agua_Iz%C3%A9.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/b/bb/Former_Hospital_Ro%C3%A7a_Agua_Iz%C3%A9.jpg"
  },
  "lagoon": {
    "credit": "Jean Louis Albert",
    "caption": "Mission Sainte-Anne, lagune Fernan Vaz / Sainte-Anne mission, Fernan Vaz Lagoon · 2023",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "page": "https://commons.wikimedia.org/wiki/File:Sainte_Anne_du_Fernan-Vaz.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/2/26/Sainte_Anne_du_Fernan-Vaz.jpg"
  }
,


  "lamu": {
    "credit": "Almaddy2022",
    "caption": "Lamu, vieille ville / Old Town · 2023",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "src": "https://upload.wikimedia.org/wikipedia/commons/2/29/Lamu_Old_Town.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Lamu_Old_Town.jpg"
  },
  "fort": {
    "credit": "Joseph Muchoki",
    "caption": "Fort Jesus, Mombasa · 2020",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "src": "https://upload.wikimedia.org/wikipedia/commons/4/49/FORT_JESUS.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:FORT_JESUS.jpg"
  },
  "stone": {
    "credit": "David Berkowitz",
    "caption": "Rue de Stone Town / A street in Stone Town, Unguja",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "src": "https://upload.wikimedia.org/wikipedia/commons/f/fb/Stone_Town,_Zanzibar-4.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Stone_Town,_Zanzibar-4.jpg"
  },
  "island": {
    "credit": "Stig Nygaard",
    "caption": "Vue depuis le fort São Sebastião / View from São Sebastião Fort · 2007",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "src": "https://upload.wikimedia.org/wikipedia/commons/9/90/Ilha_de_Mocambique.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Ilha_de_Mocambique.jpg"
  },
  "freetown": {
    "credit": "Thomas Masterman Winterbottom",
    "caption": "Freetown en 1803 · illustration publiée / published illustration",
    "license": "Domaine public / Public domain",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "src": "https://upload.wikimedia.org/wikipedia/commons/0/01/A_view_of_Freetown,_1803.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:A_view_of_Freetown,_1803.jpg"
  }
,
  "egypt": {
    "page": "https://commons.wikimedia.org/wiki/File:Pyramid%2C%20Giza.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/b/b9/Pyramid%2C_Giza.jpg",
    "caption": "Pyramide de Gizeh, Égypte · photographie de 2020 / Giza pyramid, Egypt",
    "credit": "Menna.Hassan100",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  "lunda": {
    "page": "https://commons.wikimedia.org/wiki/File:Ritual%20figurines%20in%20the%20minungu%20cult%20-%20Lunda-Chokwe%20-%20Royal%20Museum%20for%20Central%20Africa%20-%20DSC05822.JPG",
    "src": "https://upload.wikimedia.org/wikipedia/commons/b/bc/Ritual_figurines_in_the_minungu_cult_-_Lunda-Chokwe_-_Royal_Museum_for_Central_Africa_-_DSC05822.JPG",
    "caption": "Figurines liées au culte minungu, Lunda-Chokwe, Musée royal de l’Afrique centrale / Ritual figurines",
    "credit": "Daderot",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  "manuscript": {
    "page": "https://commons.wikimedia.org/wiki/File:Loc%20timbuktu%20manuscripts%20amm0001vs.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/4/49/Loc_timbuktu_manuscripts_amm0001vs.jpg",
    "caption": "Manuscrit de Tombouctou, copie de 1733, bibliothèque Mamma Haidara / Manuscript copy",
    "credit": "Auteur inconnu · Library of Congress",
    "license": "Domaine public / Public domain",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/"
  },
  "valongo": {
    "page": "https://commons.wikimedia.org/wiki/File:Porto%20do%20Cais%20do%20Valongo.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/2/24/Porto_do_Cais_do_Valongo.jpg",
    "caption": "Vestiges du quai de Valongo, Rio de Janeiro / Remains of Valongo Wharf",
    "credit": "Baju2515",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  "jazz": {
    "page": "https://commons.wikimedia.org/wiki/File:LouisArmstrong1959.jpg",
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/LouisArmstrong1959.jpg/960px-LouisArmstrong1959.jpg",
    "caption": "Louis Armstrong en concert à Amsterdam, 7 février 1959 / Amsterdam concert",
    "credit": "Wim van Rossem, Anefo · Nationaal Archief 910-1442",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  "origin": {
    "page": "https://commons.wikimedia.org/wiki/File:Jebel-Irhoud.png",
    "src": "https://upload.wikimedia.org/wikipedia/commons/4/47/Jebel-Irhoud.png",
    "caption": "Document visuel de Jebel Irhoud 1, Maroc / Jebel Irhoud 1",
    "credit": "José-Manuel Benito Álvarez (Locutus Borg)",
    "license": "Domaine public / Public domain",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/"
  },
  "kilwa": {
    "page": "https://commons.wikimedia.org/wiki/File:Great%20Mosque%20Kilwa%20Kisiwani%20Tanzania.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/2/2c/Great_Mosque_Kilwa_Kisiwani_Tanzania.jpg",
    "caption": "Grande mosquée de Kilwa Kisiwani, Tanzanie, 2016 / Great Mosque of Kilwa",
    "credit": "Janetmpurdy",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  "capoeira": {
    "page": "https://commons.wikimedia.org/wiki/File:Patrim%C3%B4nio%20Imaterial%20Capoeira%20(49188930302).jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/f/f2/Patrim%C3%B4nio_Imaterial_Capoeira_%2849188930302%29.jpg",
    "caption": "Roda de capoeira à Salvador, Bahia, 20 novembre 2019 / Capoeira circle",
    "credit": "Clara Angeleas · Ministério da Cidadania",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/"
  },
  "rosetta": {
    "page": "https://commons.wikimedia.org/wiki/File:Rosetta%20Stone%20with%20Ancient%20Egyptian%20bilingual%20text.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/9/9e/Rosetta_Stone_with_Ancient_Egyptian_bilingual_text.jpg",
    "caption": "Pierre de Rosette, British Museum, décret de 196 av. J.-C. / Rosetta Stone",
    "credit": "Tulumnes (2005)",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  "great": {
    "page": "https://commons.wikimedia.org/wiki/File:Great%20migration.jpg",
    "src": "https://upload.wikimedia.org/wikipedia/commons/b/be/Great_migration.jpg",
    "caption": "Famille Arthur à Chicago, 30 août 1920 / Arthur family, Chicago",
    "credit": "Photographe non identifié · The Chicago Defender, Chicago History Museum",
    "license": "Domaine public aux États-Unis / US public domain",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/"
  }
};
export const ERA_EXHIBITS = {
  "origins": {
    "dossier": "out-of-africa",
    "photo": "origin",
    "accent": "#7fbd94",
    "links": [
      [
        "/story/out-of-africa",
        "Les premiers mouvements humains",
        "Early human movements"
      ],
      [
        "/module/migration",
        "Migrations et identités",
        "Migrations and identity"
      ],
      [
        "/atlas",
        "Atlas du temps profond",
        "Deep-time atlas"
      ]
    ]
  },
  "civilizations": {
    "dossier": "era-civilizations",
    "photo": "egypt",
    "accent": "#d99b65",
    "links": [
      [
        "/civilization/egypt",
        "Égypte ancienne",
        "Ancient Egypt"
      ],
      [
        "/civilization/lunda-empire",
        "Royaume Lunda",
        "Lunda Empire"
      ],
      [
        "/civilizations",
        "Toutes les civilisations",
        "All civilizations"
      ],
      [
        "/civilizations?topic=kingdom-kongo",
        "Royaume du Kongo",
        "Kingdom of Kongo"
      ],
      [
        "/civilization/mali",
        "Empire du Mali",
        "Mali Empire"
      ]
    ]
  },
  "dispersal": {
    "dossier": "era-dispersal",
    "photo": "valongo",
    "accent": "#d08c78",
    "links": [
      [
        "/story/middle-passage",
        "Traversée atlantique",
        "Middle Passage"
      ],
      [
        "/story/valongo-memory",
        "Valongo : la mémoire des pierres",
        "Valongo: stones of memory"
      ],
      [
        "/diaspora",
        "Communautés diasporiques",
        "Diaspora communities"
      ]
    ]
  },
  "diaspora": {
    "dossier": "era-diaspora",
    "photo": "great",
    "accent": "#77afbb",
    "links": [
      [
        "/diaspora",
        "Toutes les diasporas",
        "All diasporas"
      ],
      [
        "/country/brazil",
        "Brésil",
        "Brazil"
      ],
      [
        "/country/india",
        "Inde",
        "India"
      ],
      [
        "/country/united-states",
        "États-Unis",
        "United States"
      ]
    ]
  },
  "impact": {
    "dossier": "era-impact",
    "photo": "jazz",
    "accent": "#c5a5d8",
    "links": [
      [
        "/story/how-jazz-was-born",
        "L’histoire du jazz",
        "History of jazz"
      ],
      [
        "/figure/louis-armstrong",
        "Louis Armstrong",
        "Louis Armstrong"
      ],
      [
        "/figures",
        "Toutes les personnalités",
        "All figures"
      ],
      [
        "/culture?topic=congolese-rumba",
        "Rumba congolaise",
        "Congolese rumba"
      ]
    ]
  },
  "knowledge": {
    "dossier": "era-knowledge",
    "photo": "manuscript",
    "accent": "#ddbc68",
    "links": [
      [
        "/story/timbuktu-manuscripts",
        "Manuscrits de Tombouctou",
        "Timbuktu manuscripts"
      ],
      [
        "/figure/abbas-ibn-firnas",
        "Abbas ibn Firnas",
        "Abbas ibn Firnas"
      ],
      [
        "/civilization/egypt",
        "Égypte ancienne",
        "Ancient Egypt"
      ]
    ]
  },
  "culture": {
    "dossier": "era-culture",
    "photo": "capoeira",
    "accent": "#c6976d",
    "links": [
      [
        "/culture?topic=capoeira",
        "Capoeira",
        "Capoeira"
      ],
      [
        "/culture?topic=soul-food",
        "Soul food",
        "Soul food"
      ],
      [
        "/culture?topic=congolese-rumba",
        "Rumba congolaise",
        "Congolese rumba"
      ],
      [
        "/culture",
        "Bibliothèque culturelle",
        "Culture library"
      ]
    ]
  },
  "migration": {
    "dossier": "era-migration",
    "photo": "kilwa",
    "accent": "#7caeae",
    "links": [
      [
        "/story/bantu-expansion-story",
        "Migrations bantoues",
        "Bantu-speaking migrations"
      ],
      [
        "/story/kilwa-ocean-indien",
        "Kilwa",
        "Kilwa"
      ],
      [
        "/story/great-migration-us-story",
        "La Grande Migration",
        "The Great Migration"
      ],
      [
        "/atlas",
        "Atlas des migrations",
        "Migration atlas"
      ]
    ]
  }
};
export const MUSEUM_STORIES = [

  {
    "id": "aguda",
    "photo": "porto",
    "title": "Agudas • Two generations between Bahia and Ouidah",
    "title_fr": "Agudàs • Deux générations entre Bahia et Ouidah",
    "era_fr": "1830–1840 · Mémoire familiale",
    "era": "1830–1840 · Family memory",
    "era_start": 1830,
    "summary_fr": "Un père et son fils arrivent à Ouidah. Pour lequel des deux ce voyage est-il un retour ? En couverture, la Grande Mosquée de Porto-Novo ouvre le dernier chapitre.",
    "summary": "A father and son arrive in Ouidah. For which of them is this journey a return? The cover photograph of Porto-Novo’s Grand Mosque introduces the final chapter.",
    "module_id": "migration"
  }
,

  {
    "id": "ernestina",
    "photo": "ship",
    "title": "Ernestina • A daughter’s name on a ship",
    "title_fr": "Ernestina • Le bateau qui portait le nom d’une fille",
    "era_fr": "1947–1982",
    "era": "1947–1982",
    "era_start": 1947,
    "summary_fr": "Du Cap-Vert à New Bedford, retrouvez les traces de familles de marins dans les archives du Massachusetts.",
    "summary": "From Cabo Verde to New Bedford, trace seafaring families through the records of Massachusetts.",
    "module_id": "migration"
  },
  {
    "id": "senegambia-stones",
    "photo": "wassu",
    "title": "Senegambia • Four landscapes in stone",
    "title_fr": "Sénégambie • Quatre paysages de pierre",
    "era_fr": "IIIᵉ s. av. J.-C. – XVIᵉ s.",
    "era": "3rd c. BCE – 16th c. CE",
    "era_start": -300,
    "summary_fr": "De Wassu à Sine Ngayène, enquête sur le travail des bâtisseurs et la datation des sépultures.",
    "summary": "From Wassu to Sine Ngayène, investigate the work of builders and the dating of burials.",
    "module_id": "civilizations"
  }
,
{
  "id": "oreniga",
  "title": "Oréniga · A night of storytelling in Nkomi",
  "title_fr": "Oréniga · Une nuit de récit en nkomi",
  "era": "Oral tradition · recorded in 2010",
  "era_fr": "Tradition orale · collecte de 2010",
  "era_start": 2010,
  "summary": "On the shores of Fernan Vaz Lagoon, explore the Nkomi tradition through Antoinette Omanda’s telling. The photograph shows the region in 2023.",
  "summary_fr": "Sur les rives de la lagune Fernan Vaz, découvrir la tradition nkomi à travers la narration d’Antoinette Omanda. Photographie de la région en 2023.",
  "photo": "lagoon",
  "module_id": "culture"
},
{
  "id": "trelawny-freetown",
  "title_fr": "De Trelawny Town à Freetown · Les pétitions des Marrons",
  "title": "From Trelawny Town to Freetown · Maroon petitions",
  "era": "1796–1803",
  "era_fr": "1796–1803",
  "era_start": 1796,
  "summary_fr": "Jamaïque, Nouvelle-Écosse, Sierra Leone. Trois étapes pour comprendre comment des familles déportées ont réclamé le droit de repartir.",
  "summary": "Jamaica, Nova Scotia, Sierra Leone. Follow displaced families as they petitioned for the right to leave.",
  "photo": "freetown",
  "module_id": "dispersal"
},
  {
    "id": "kilwa-ocean-indien",
    "title": "Kilwa Kisiwani: an African port and the Indian Ocean",
    "title_fr": "Kilwa Kisiwani : le port africain et l’océan Indien",
    "era": "9th–19th century",
    "era_fr": "IXe–XIXe siècle",
    "era_start": 800,
    "summary": "Explore the island ports of Kilwa and Songo Mnara through architecture, trade and preservation.",
    "summary_fr": "Découvrir des ports insulaires swahilis, leur architecture, leurs échanges et leur patrimoine.",
    "photo": "kilwa",
    "module_id": "migration"
  },
  {
    "id": "timbuktu-manuscripts",
    "title": "Timbuktu: libraries in the desert",
    "title_fr": "Tombouctou : des bibliothèques dans le désert",
    "era": "Medieval period–present",
    "era_fr": "Moyen Âge–aujourd’hui",
    "era_start": 1100,
    "summary": "Follow the networks of learning, manuscript copying and safeguarding from the banks of the Niger.",
    "summary_fr": "Suivre les réseaux de savoir, la vie des manuscrits et leur sauvegarde.",
    "photo": "manuscript",
    "module_id": "knowledge"
  },
  {
    "id": "valongo-memory",
    "title": "Valongo: the stones of a memory site",
    "title_fr": "Valongo : les pierres d’un lieu de mémoire",
    "era": "1811–present",
    "era_fr": "1811–aujourd’hui",
    "era_start": 1811,
    "summary": "Read the archaeological layers of the Rio de Janeiro wharf and the histories of Afro-Brazilian memory.",
    "summary_fr": "Lire les couches archéologiques du quai de Rio et les mémoires afro-brésiliennes.",
    "photo": "valongo",
    "module_id": "dispersal"
  }
];

export const NEW_STORY_POINTS = {
"bantu-expansion-story": [
    {
      "id": "west",
      "name": {
        "fr": "Ouest du Cameroun · repère régional",
        "en": "Western Cameroon · regional reference"
      },
      "lat": 5.26,
      "lon": 10.2,
      "kind": "story"
    },
    {
      "id": "basin",
      "name": {
        "fr": "Bassin du Congo · repère régional",
        "en": "Congo basin · regional reference"
      },
      "lat": 0.5,
      "lon": 22.2,
      "kind": "story"
    },
    {
      "id": "namib",
      "name": {
        "fr": "Sud-ouest angolais · repère régional",
        "en": "Southwest Angola · regional reference"
      },
      "lat": -15.2,
      "lon": 12.2,
      "kind": "story"
    }
  ],
  "middle-passage": [
    {
      "id": "atlantic",
      "name": {
        "fr": "Atlantique · espace de traversées, repère général",
        "en": "Atlantic · general reference"
      },
      "lat": 1,
      "lon": -27,
      "kind": "reference"
    },
    {
      "id": "valongo",
      "name": "Valongo, Rio de Janeiro",
      "lat": -22.896,
      "lon": -43.187,
      "kind": "heritage"
    },
    {
      "id": "salvador",
      "name": "Salvador, Bahia",
      "lat": -12.97,
      "lon": -38.5,
      "kind": "reference"
    }
  ],
  "how-jazz-was-born": [
    {
      "id": "new-orleans",
      "name": "New Orleans",
      "lat": 29.95,
      "lon": -90.07,
      "kind": "origin"
    },
    {
      "id": "chicago",
      "name": "Chicago",
      "lat": 41.88,
      "lon": -87.63,
      "kind": "story"
    },
    {
      "id": "amsterdam",
      "name": "Amsterdam · 1959",
      "lat": 52.36,
      "lon": 4.88,
      "kind": "story"
    }
  ],
  "out-of-africa": [
    {
      "id": "africa",
      "name": {
        "fr": "Afrique · repère continental",
        "en": "Africa · continental reference"
      },
      "lat": 0,
      "lon": 20,
      "kind": "reference"
    },
    {
      "id": "jebel-irhoud",
      "name": "Jebel Irhoud, Maroc",
      "lat": 31.86,
      "lon": -8.87,
      "kind": "heritage"
    },
    {
      "id": "levant",
      "name": {
        "fr": "Levant · repère régional",
        "en": "Levant · regional reference"
      },
      "lat": 32,
      "lon": 35,
      "kind": "reference"
    }
  ],
  "mansa-musa-hajj": [
    {
      "id": "manden",
      "name": "Manden · repère régional",
      "lat": 12,
      "lon": -9.6,
      "kind": "story"
    },
    {
      "id": "cairo",
      "name": "Le Caire / Cairo",
      "lat": 30.04,
      "lon": 31.24,
      "kind": "story"
    },
    {
      "id": "timbuktu",
      "name": "Tombouctou / Timbuktu",
      "lat": 16.77,
      "lon": -3.01,
      "kind": "story"
    }
  ],
  "great-migration-us-story": [
    {
      "id": "mississippi",
      "name": "Mississippi · Jackson",
      "lat": 32.3,
      "lon": -90.18,
      "kind": "story"
    },
    {
      "id": "chicago",
      "name": "Chicago",
      "lat": 41.88,
      "lon": -87.63,
      "kind": "story"
    },
    {
      "id": "detroit",
      "name": "Detroit · repère urbain",
      "lat": 42.33,
      "lon": -83.05,
      "kind": "story"
    }
  ],
  "kilwa-ocean-indien": [
    {
      "id": "kilwa-site",
      "name": {
        "fr": "Kilwa Kisiwani · site historique",
        "en": "Kilwa Kisiwani · historical site"
      },
      "lat": -8.96,
      "lon": 39.52,
      "kind": "heritage"
    },
    {
      "id": "songo-mnara",
      "name": {
        "fr": "Songo Mnara · site historique",
        "en": "Songo Mnara · historical site"
      },
      "lat": -9.06,
      "lon": 39.58,
      "kind": "heritage"
    },
    {
      "id": "kilwa-mosque",
      "name": {
        "fr": "Grande mosquée · repère du site",
        "en": "Great Mosque · site reference"
      },
      "lat": -8.958,
      "lon": 39.522,
      "kind": "heritage"
    }
  ],
  "timbuktu-manuscripts": [
    {
      "id": "timbuktu",
      "name": {
        "fr": "Tombouctou",
        "en": "Timbuktu"
      },
      "lat": 16.77,
      "lon": -3.01,
      "kind": "heritage",
      "href": "/civilization/mali"
    },
    {
      "id": "timbuktu-libraries",
      "name": {
        "fr": "Bibliothèques de Tombouctou · repère urbain",
        "en": "Timbuktu libraries · city reference"
      },
      "lat": 16.77,
      "lon": -3.01,
      "kind": "heritage"
    },
    {
      "id": "bamako",
      "name": {
        "fr": "Bamako · repère contemporain du Mali",
        "en": "Bamako · modern Mali reference"
      },
      "lat": 12.64,
      "lon": -8,
      "kind": "reference"
    }
  ],
  "valongo-memory": [
    {
      "id": "valongo",
      "name": {
        "fr": "Quai de Valongo",
        "en": "Valongo Wharf"
      },
      "lat": -22.896,
      "lon": -43.187,
      "kind": "heritage",
      "href": "/country/brazil"
    },
    {
      "id": "rio-porto",
      "name": {
        "fr": "Rio de Janeiro · quartier portuaire",
        "en": "Rio de Janeiro · port district"
      },
      "lat": -22.9,
      "lon": -43.19,
      "kind": "reference"
    },
    {
      "id": "valongo-memory",
      "name": {
        "fr": "Valongo · site mémoriel",
        "en": "Valongo · memory site"
      },
      "lat": -22.896,
      "lon": -43.187,
      "kind": "heritage"
    }
  ]
};
export const MUSEUM_DETAIL_MAPS = {
  "egypt": {
    "points": [
      {
        "id": "giza",
        "name": "Gizeh / Giza",
        "lat": 29.9792,
        "lon": 31.1342,
        "kind": "heritage"
      },
      {
        "id": "saqqara",
        "name": "Saqqarah / Saqqara",
        "lat": 29.8713,
        "lon": 31.2165,
        "kind": "heritage"
      },
      {
        "id": "thebes",
        "name": "Thèbes / Thebes (Luxor)",
        "lat": 25.7188,
        "lon": 32.6573,
        "kind": "heritage"
      },
      {
        "id": "rashid",
        "name": "Rachid / Rashid",
        "lat": 31.4,
        "lon": 30.42,
        "kind": "reference"
      }
    ]
  },
  "lunda-empire": {
    "points": [
      {
        "id": "lunda-region",
        "name": {
          "fr": "Région historique lunda · repère indicatif",
          "en": "Historical Lunda region · indicative reference"
        },
        "lat": -9.45,
        "lon": 23.083,
        "kind": "reference"
      },
      {
        "id": "kasai",
        "name": "Kasaï · repère régional",
        "lat": -7.1,
        "lon": 21.8,
        "kind": "reference"
      },
      {
        "id": "luanda",
        "name": "Luanda · port contemporain",
        "lat": -8.84,
        "lon": 13.23,
        "kind": "exchange",
        "href": "/country/angola"
      },
      {
        "id": "katanga",
        "name": "Katanga · repère régional",
        "lat": -11.66,
        "lon": 27.48,
        "kind": "reference",
        "href": "/country/democratic-republic-of-the-congo"
      }
    ]
  },
  "louis-armstrong": {
    "points": [
      {
        "id": "new-orleans",
        "name": "New Orleans",
        "lat": 29.95,
        "lon": -90.07,
        "kind": "origin"
      },
      {
        "id": "chicago",
        "name": "Chicago",
        "lat": 41.88,
        "lon": -87.63,
        "kind": "settlement"
      },
      {
        "id": "amsterdam",
        "name": "Amsterdam · 1959",
        "lat": 52.36,
        "lon": 4.88,
        "kind": "heritage"
      }
    ]
  },
  "abbas-ibn-firnas": {
    "points": [
      {
        "id": "cordoba",
        "name": "Cordoue / Córdoba",
        "lat": 37.89,
        "lon": -4.78,
        "kind": "reference"
      }
    ]
  },
  "capoeira": {
    "points": [
      {
        "id": "salvador",
        "name": "Salvador, Bahia",
        "lat": -12.97,
        "lon": -38.5,
        "kind": "heritage"
      },
      {
        "id": "rio",
        "name": "Rio de Janeiro",
        "lat": -22.9,
        "lon": -43.19,
        "kind": "reference",
        "href": "/story/valongo-memory"
      }
    ]
  }
};

export const RESEARCH_POINTS = {
 ...pairPoints,
  ...southernPoints,

  "BJ": [
    {
      "id": "abomey",
      "name": {
        "fr": "Abomey",
        "en": "Abomey"
      },
      "lat": 7.185,
      "lon": 1.99,
      "kind": "heritage",
      "span": 0.035
    },
    {
      "id": "porto",
      "name": {
        "fr": "Porto-Novo",
        "en": "Porto-Novo"
      },
      "lat": 6.4969,
      "lon": 2.6289,
      "kind": "heritage",
      "span": 0.035
    },
    {
      "id": "ouidah",
      "name": {
        "fr": "Ouidah",
        "en": "Ouidah"
      },
      "lat": 6.363,
      "lon": 2.085,
      "kind": "settlement",
      "span": 0.035
    },
    {
      "id": "kb",
      "name": {
        "fr": "Koutammakou · Bénin",
        "en": "Koutammakou · Benin"
      },
      "lat": 10.39146,
      "lon": 1.05891,
      "kind": "reference",
      "span": 0.31
    }
  ],
  "GH": [
    {
      "id": "kumasi",
      "name": {
        "fr": "Kumasi",
        "en": "Kumasi"
      },
      "lat": 6.69,
      "lon": -1.62,
      "kind": "reference",
      "span": 0.17
    },
    {
      "id": "bonwire",
      "name": {
        "fr": "Bonwire",
        "en": "Bonwire"
      },
      "lat": 6.79334,
      "lon": -1.47323,
      "kind": "community",
      "span": 0.055
    },
    {
      "id": "elmina",
      "name": {
        "fr": "Elmina",
        "en": "Elmina"
      },
      "lat": 5.0824,
      "lon": -1.348,
      "kind": "heritage",
      "span": 0.012
    }
  ],
  "TG": [
    {
      "id": "kt",
      "name": {
        "fr": "Koutammakou · Togo",
        "en": "Koutammakou · Togo"
      },
      "lat": 10.06667,
      "lon": 1.13333,
      "kind": "reference",
      "span": 0.19
    },
    {
      "id": "lome",
      "name": {
        "fr": "Lomé",
        "en": "Lomé"
      },
      "lat": 6.126,
      "lon": 1.225,
      "kind": "exchange",
      "span": 0.035
    }
  ],
  "batammariba": [
    {
      "id": "kt",
      "name": {
        "fr": "Koutammakou · Togo",
        "en": "Koutammakou · Togo"
      },
      "lat": 10.06667,
      "lon": 1.13333,
      "kind": "reference",
      "span": 0.19
    },
    {
      "id": "kb",
      "name": {
        "fr": "Koutammakou · Bénin",
        "en": "Koutammakou · Benin"
      },
      "lat": 10.39146,
      "lon": 1.05891,
      "kind": "reference",
      "span": 0.31
    }
  ],
  "aguda": [
    {
      "id": "bahia",
      "name": {
        "fr": "Bahia · région de naissance",
        "en": "Bahia · birth region"
      },
      "lat": -12.5,
      "lon": -41.7,
      "kind": "reference",
      "span": 5.9
    },
    {
      "id": "ouidah",
      "name": {
        "fr": "Ouidah",
        "en": "Ouidah"
      },
      "lat": 6.363,
      "lon": 2.085,
      "kind": "settlement",
      "span": 0.035,
      "year": 1840
    },
    {
      "id": "porto",
      "name": {
        "fr": "Porto-Novo",
        "en": "Porto-Novo"
      },
      "lat": 6.4969,
      "lon": 2.6289,
      "kind": "heritage",
      "span": 0.035
    },
    {
      "id": "lagos",
      "name": {
        "fr": "Lagos",
        "en": "Lagos"
      },
      "lat": 6.455,
      "lon": 3.39,
      "kind": "heritage",
      "span": 0.1
    }
  ]
,


  "senegambia-stones": [
    {
      "id": "wassu",
      "name": {
        "fr": "Wassu",
        "en": "Wassu"
      },
      "lat": 13.692,
      "lon": -14.873,
      "kind": "heritage",
      "span": 0.01
    },
    {
      "id": "kerbatch",
      "name": {
        "fr": "Kerbatch",
        "en": "Kerbatch"
      },
      "lat": 13.7545,
      "lon": -15.0679,
      "kind": "heritage",
      "span": 0.01
    },
    {
      "id": "wanar",
      "name": {
        "fr": "Wanar",
        "en": "Wanar"
      },
      "lat": 13.8564,
      "lon": -15.61776,
      "kind": "heritage",
      "span": 0.01
    },
    {
      "id": "sine",
      "name": {
        "fr": "Sine Ngayène",
        "en": "Sine Ngayène"
      },
      "lat": 13.69528,
      "lon": -15.5353,
      "kind": "heritage",
      "span": 0.01
    }
  ],
  "SN": [
    {
      "id": "saloum",
      "name": {
        "fr": "Delta du Saloum",
        "en": "Saloum Delta"
      },
      "lat": 13.8353,
      "lon": -16.4986,
      "kind": "heritage",
      "span": 0.21
    },
    {
      "id": "wanar",
      "name": {
        "fr": "Wanar",
        "en": "Wanar"
      },
      "lat": 13.8564,
      "lon": -15.61776,
      "kind": "heritage",
      "span": 0.01
    },
    {
      "id": "sine",
      "name": {
        "fr": "Sine Ngayène",
        "en": "Sine Ngayène"
      },
      "lat": 13.69528,
      "lon": -15.5353,
      "kind": "heritage",
      "span": 0.01
    },
    {
      "id": "goree",
      "name": {
        "fr": "Gorée",
        "en": "Gorée"
      },
      "lat": 14.66722,
      "lon": -17.4008,
      "kind": "heritage",
      "span": 0.01
    }
  ],
  "GM": [
    {
      "id": "kunta",
      "name": {
        "fr": "Île Kunta Kinteh",
        "en": "Kunta Kinteh Island"
      },
      "lat": 13.31764,
      "lon": -16.36135,
      "kind": "heritage",
      "span": 0.01
    },
    {
      "id": "chapel",
      "name": {
        "fr": "Chapelle d’Albreda",
        "en": "Albreda chapel"
      },
      "lat": 13.33272,
      "lon": -16.38728,
      "kind": "heritage",
      "span": 0.002
    },
    {
      "id": "cfao",
      "name": {
        "fr": "Entrepôt CFAO",
        "en": "CFAO warehouse"
      },
      "lat": 13.33319,
      "lon": -16.38497,
      "kind": "exchange",
      "span": 0.002
    },
    {
      "id": "maurel",
      "name": {
        "fr": "Juffureh · Maurel Frères",
        "en": "Juffureh · Maurel Frères"
      },
      "lat": 13.33631,
      "lon": -16.38236,
      "kind": "heritage",
      "span": 0.01
    },
    {
      "id": "battery",
      "name": {
        "fr": "Batterie de six canons",
        "en": "Six-Gun Battery"
      },
      "lat": 13.45233,
      "lon": -16.57178,
      "kind": "heritage",
      "span": 0.01
    },
    {
      "id": "bullen",
      "name": {
        "fr": "Fort Bullen",
        "en": "Fort Bullen"
      },
      "lat": 13.48526,
      "lon": -16.54747,
      "kind": "heritage",
      "span": 0.01
    },
    {
      "id": "wassu",
      "name": {
        "fr": "Wassu",
        "en": "Wassu"
      },
      "lat": 13.692,
      "lon": -14.873,
      "kind": "heritage",
      "span": 0.01
    },
    {
      "id": "kerbatch",
      "name": {
        "fr": "Kerbatch",
        "en": "Kerbatch"
      },
      "lat": 13.7545,
      "lon": -15.0679,
      "kind": "heritage",
      "span": 0.01
    }
  ],
  "CV": [
    {
      "id": "cidade",
      "name": {
        "fr": "Cidade Velha",
        "en": "Cidade Velha"
      },
      "lat": 14.9151,
      "lon": -23.6052,
      "kind": "heritage",
      "span": 0.01
    }
  ],
  "ernestina": [
    {
      "id": "cv",
      "name": {
        "fr": "Cap-Vert · archipel",
        "en": "Cabo Verde · archipelago"
      },
      "lat": 16,
      "lon": -24,
      "kind": "reference",
      "span": 1.65
    },
    {
      "id": "newbedford",
      "name": {
        "fr": "New Bedford",
        "en": "New Bedford"
      },
      "lat": 41.635,
      "lon": -70.924,
      "kind": "settlement",
      "span": 0.03
    }
  ]
,

  "myene": [
    {
      "id": "pog",
      "name": {
        "fr": "Port-Gentil · orungu",
        "en": "Port-Gentil · Orungu"
      },
      "lat": -0.72,
      "lon": 8.78,
      "kind": "community"
    },
    {
      "id": "lamb",
      "name": {
        "fr": "Lambaréné · région",
        "en": "Lambaréné area"
      },
      "lat": -0.7,
      "lon": 10.24,
      "kind": "reference"
    },
    {
      "id": "lbv",
      "name": {
        "fr": "Libreville · mpongwe",
        "en": "Libreville · Mpongwe"
      },
      "lat": 0.39,
      "lon": 9.45,
      "kind": "community"
    },
    {
      "id": "lag",
      "name": {
        "fr": "Fernan Vaz · repère lagunaire",
        "en": "Fernan Vaz · lagoon area"
      },
      "lat": -1.642,
      "lon": 9.401,
      "kind": "reference"
    }
  ],
  "oreniga": [
    {
      "id": "lag",
      "name": {
        "fr": "Fernan Vaz · repère lagunaire",
        "en": "Fernan Vaz · lagoon area"
      },
      "lat": -1.642,
      "lon": 9.401,
      "kind": "reference"
    }
  ],
  "punu": [
    {
      "id": "mouila",
      "name": {
        "fr": "Mouila",
        "en": "Mouila"
      },
      "lat": -1.87,
      "lon": 11.06,
      "kind": "reference"
    },
    {
      "id": "may",
      "name": {
        "fr": "Mayumba",
        "en": "Mayumba"
      },
      "lat": -3.43,
      "lon": 10.66,
      "kind": "reference"
    },
    {
      "id": "div",
      "name": {
        "fr": "Divenié",
        "en": "Divenié"
      },
      "lat": -2.68,
      "lon": 12.08556,
      "kind": "reference"
    }
  ],
  "CF": [
    {
      "id": "dzanga",
      "name": {
        "fr": "Dzanga Bai · région",
        "en": "Dzanga Bai area"
      },
      "lat": 2.963,
      "lon": 16.365,
      "kind": "heritage"
    }
  ],
  "ST": [
    {
      "id": "roca0",
      "name": {
        "fr": "Água Izé",
        "en": "Água Izé"
      },
      "lat": 0.219,
      "lon": 6.7276,
      "kind": "heritage"
    },
    {
      "id": "roca1",
      "name": {
        "fr": "Monte Café",
        "en": "Monte Café"
      },
      "lat": 0.3006,
      "lon": 6.6397,
      "kind": "heritage"
    },
    {
      "id": "roca2",
      "name": {
        "fr": "Diogo Vaz",
        "en": "Diogo Vaz"
      },
      "lat": 0.3173,
      "lon": 6.4984,
      "kind": "heritage"
    },
    {
      "id": "roca3",
      "name": {
        "fr": "São João",
        "en": "São João"
      },
      "lat": 0.1402,
      "lon": 6.6462,
      "kind": "heritage"
    },
    {
      "id": "roca4",
      "name": {
        "fr": "Sundy",
        "en": "Sundy"
      },
      "lat": 1.6691,
      "lon": 7.3831,
      "kind": "heritage"
    },
    {
      "id": "roca5",
      "name": {
        "fr": "Belo Monte",
        "en": "Belo Monte"
      },
      "lat": 1.6843,
      "lon": 7.4435,
      "kind": "heritage"
    }
  ],
  "TD": [
    {
      "id": "oun",
      "name": {
        "fr": "Ounianga Kébir",
        "en": "Ounianga Kébir"
      },
      "lat": 19.05,
      "lon": 20.51,
      "kind": "reference"
    },
    {
      "id": "archei",
      "name": {
        "fr": "Guelta d’Archeï",
        "en": "Archeï guelta"
      },
      "lat": 16.9,
      "lon": 21.77,
      "kind": "heritage"
    }
  ],
  "KE": [
    {
      "id": "lamu",
      "lat": -2.27,
      "lon": 40.9,
      "name": {
        "fr": "Lamu",
        "en": "Lamu"
      },
      "kind": "heritage"
    },
    {
      "id": "mombasa",
      "lat": -4.06,
      "lon": 39.68,
      "name": {
        "fr": "Mombasa",
        "en": "Mombasa"
      },
      "kind": "heritage"
    }
  ],
  "TZ": [
    {
      "id": "kondoa",
      "lat": -4.9,
      "lon": 35.78,
      "name": {
        "fr": "Kondoa · région",
        "en": "Kondoa area"
      },
      "kind": "heritage"
    },
    {
      "id": "kilwa",
      "lat": -8.96,
      "lon": 39.52,
      "name": {
        "fr": "Kilwa Kisiwani",
        "en": "Kilwa Kisiwani"
      },
      "kind": "exchange"
    },
    {
      "id": "stone",
      "lat": -6.16,
      "lon": 39.19,
      "name": {
        "fr": "Stone Town",
        "en": "Stone Town"
      },
      "kind": "community"
    }
  ],
  "MZ": [
    {
      "id": "ilha",
      "lat": -15.03,
      "lon": 40.74,
      "name": {
        "fr": "Île de Mozambique",
        "en": "Island of Mozambique"
      },
      "kind": "heritage"
    },
    {
      "id": "maputo",
      "lat": -25.97,
      "lon": 32.58,
      "name": {
        "fr": "Maputo",
        "en": "Maputo"
      },
      "kind": "capital"
    }
  ],
  "SL": [
    {
      "id": "free",
      "lat": 8.48,
      "lon": -13.23,
      "name": {
        "fr": "Freetown",
        "en": "Freetown"
      },
      "kind": "settlement",
      "year": 1800
    }
  ],
  "swahili-coast": [
    {
      "id": "lamu",
      "lat": -2.27,
      "lon": 40.9,
      "name": {
        "fr": "Lamu",
        "en": "Lamu"
      },
      "kind": "heritage"
    },
    {
      "id": "kilwa",
      "lat": -8.96,
      "lon": 39.52,
      "name": {
        "fr": "Kilwa Kisiwani",
        "en": "Kilwa Kisiwani"
      },
      "kind": "exchange"
    },
    {
      "id": "stone",
      "lat": -6.16,
      "lon": 39.19,
      "name": {
        "fr": "Stone Town",
        "en": "Stone Town"
      },
      "kind": "community"
    }
  ],
  "trelawny-freetown": [
    {
      "id": "jamaica",
      "lat": 18.35,
      "lon": -77.65,
      "name": {
        "fr": "Cockpit Country · région",
        "en": "Cockpit Country · region"
      },
      "kind": "origin",
      "year": 1796
    },
    {
      "id": "halifax",
      "lat": 44.65,
      "lon": -63.58,
      "name": {
        "fr": "Halifax",
        "en": "Halifax"
      },
      "kind": "forced",
      "year": 1796
    },
    {
      "id": "free",
      "lat": 8.48,
      "lon": -13.23,
      "name": {
        "fr": "Freetown",
        "en": "Freetown"
      },
      "kind": "settlement",
      "year": 1800
    },
    {
      "id": "preston",
      "lat": 44.72,
      "lon": -63.43,
      "name": {
        "fr": "Preston · région",
        "en": "Preston area"
      },
      "kind": "settlement",
      "year": 1796
    }
  ],
  "windrush": [
    {
      "id": "tilbury",
      "lat": 51.46,
      "lon": 0.36,
      "name": {
        "fr": "Tilbury",
        "en": "Tilbury"
      },
      "kind": "settlement",
      "year": 1948
    }
  ],
  "deccan": [
    {
      "id": "baghdad",
      "lat": 33.31,
      "lon": 44.37,
      "name": {
        "fr": "Bagdad",
        "en": "Baghdad"
      },
      "kind": "forced"
    },
    {
      "id": "ahmad",
      "lat": 19.1,
      "lon": 74.74,
      "name": {
        "fr": "Ahmadnagar",
        "en": "Ahmadnagar"
      },
      "kind": "reference"
    }
  ],
  "melbourne": [
    {
      "id": "mel",
      "lat": -37.81,
      "lon": 144.96,
      "name": {
        "fr": "Melbourne",
        "en": "Melbourne"
      },
      "kind": "settlement",
      "year": 1995
    }
  ]
};
