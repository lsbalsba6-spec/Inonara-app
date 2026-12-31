// Local display copies, original records and reuse terms on Wikimedia Commons.
const records={
  "dz-0": {
    "src": "/archives/places/dz-0.png",
    "page": "https://commons.wikimedia.org/wiki/File:Tassilli_Elephas.png",
    "credit": "José-Manuel Benito Álvarez",
    "license": "Public domain",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "x": 77,
    "y": 25,
    "fr": "Tassili n’Ajjer · Dessin d’après une gravure d’éléphant, 2006",
    "en": "Tassili n’Ajjer · Drawing after an elephant engraving, 2006",
    "guide": {
      "fr": "Suis la courbe de la trompe. Que montre le dessin et que manque-t-il pour comprendre la surface de la roche ?",
      "en": "Trace the curve of the trunk. What can this drawing tell us and what is missing about the rock surface?"
    }
  },
  "dz-1": {
    "src": "/archives/places/dz-1.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Algiers_-_Street_in_the_Casbah.jpg",
    "credit": "Lévy Fils et Cie",
    "license": "Public domain",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "x": 50,
    "y": 43,
    "fr": "Alger · Rue de la Casbah, carte postale vers 1910",
    "en": "Algiers · Casbah street, postcard, c. 1910",
    "guide": {
      "fr": "Observe les passants près des portes. Comment leurs silhouettes aident-elles à estimer la hauteur des maisons ?",
      "en": "Look at the people near the doors. How do their silhouettes help you gauge the height of the houses?"
    }
  },
  "so-0": {
    "src": "/archives/places/so-0.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Laas_Geel_cow_herd.jpg",
    "credit": "najeeb",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "x": 58,
    "y": 58,
    "fr": "Laas Geel · Bovins peints sur la roche, photographie de 2005",
    "en": "Laas Geel · Cattle painted on rock, photograph from 2005",
    "guide": {
      "fr": "Observe les cornes du petit bovin au centre. Peux-tu retrouver le même contour sur le grand animal à gauche ?",
      "en": "Look at the horns of the small animal in the centre. Can you find the same outline on the larger one to the left?"
    }
  },
  "so-1": {
    "src": "/archives/places/so-1.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Ruins_of_Zeila.jpg",
    "credit": "Zeila Adal",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "x": 38,
    "y": 47,
    "fr": "Zeila · Arcades en ruine, 2025",
    "en": "Zeila · Ruined arches, 2025",
    "guide": {
      "fr": "Suis les pierres qui dessinent les arcs. Où s’arrête le mur et où commence le ciel ?",
      "en": "Follow the stones around the arches. Where does the wall end and the sky begin?"
    }
  }
,
  "ml-0": {
    "src": "/archives/places/ml-0.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Djenne_great_mud_mosque.jpg",
    "credit": "Ruud Zwart",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "x": 40,
    "y": 28,
    "fr": "Grande Mosquée de Djenné, 2005",
    "en": "Great Mosque of Djenné, 2005",
    "guide": {
      "fr": "Repère les rangées de pièces de bois qui dépassent du mur. Compare leur espacement sur la tour et entre les tours.",
      "en": "Find the rows of timbers projecting from the wall. Compare their spacing on the tower and between towers."
    }
  },
  "ml-1": {
    "src": "/archives/places/ml-1.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Sankore_Mosque_in_Timbuktu.jpg",
    "credit": "upyernoz",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "x": 51,
    "y": 49,
    "fr": "Mosquée de Sankoré à Tombouctou, 2005",
    "en": "Sankore Mosque in Timbuktu, 2005",
    "guide": {
      "fr": "Pars de la porte et suis le mur vers la droite. Comment les ombres révèlent-elles les contreforts ?",
      "en": "Start at the doorway and follow the wall to the right. How do shadows reveal the buttresses?"
    }
  },
  "ne-0": {
    "src": "/archives/places/ne-0.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:1997_277-9A_Agadez_mosque.jpg",
    "credit": "Dan Lundberg",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "x": 48,
    "y": 40,
    "fr": "Minaret de la mosquée d’Agadez",
    "en": "Minaret of Agadez Mosque",
    "guide": {
      "fr": "Suis les deux arêtes du minaret de bas en haut. Comment la silhouette se resserre-t-elle ?",
      "en": "Trace both edges from the base to the top. How does the silhouette narrow?"
    }
  },
  "ne-1": {
    "src": "/archives/places/ne-1.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:The_A%C3%AFr_mountains_in_Niger_(MODIS_2019-12-14).jpg",
    "credit": "MODIS Land Rapid Response Team, NASA GSFC",
    "license": "Public domain (US)",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "x": 59,
    "y": 45,
    "fr": "Massif de l’Aïr depuis le satellite Aqua, décembre 2019",
    "en": "Aïr Mountains from the Aqua satellite, December 2019",
    "guide": {
      "fr": "Suis le bord oriental du massif sombre. Où le contraste avec les sables clairs est-il le plus net ?",
      "en": "Follow the eastern edge of the dark massif. Where is the contrast with the pale sands sharpest?"
    }
  },
  "eg-0": {
    "src": "/archives/places/eg-0.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Giza_pyramids.jpg",
    "credit": "Ashashyou",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "x": 40,
    "y": 56,
    "fr": "Pyramide de Gizeh vue depuis la route, 2017",
    "en": "Giza pyramid seen from the road, 2017",
    "guide": {
      "fr": "Les véhicules et les arbres cachent la base du monument. Quelle idée de sa taille donne ce point de vue ?",
      "en": "Vehicles and trees obscure the base. What sense of scale does this viewpoint give you?"
    }
  },
  "eg-1": {
    "src": "/archives/places/eg-1.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:LuxorTempleColonnade.jpg",
    "credit": "Roland Unger",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "x": 49,
    "y": 31,
    "fr": "Colonnade du temple de Louxor, 2010",
    "en": "Colonnade of Luxor Temple, 2010",
    "guide": {
      "fr": "Regarde les blocs horizontaux au-dessus des colonnes. Où peut-on distinguer les joints entre les pierres ?",
      "en": "Look at the horizontal blocks above the columns. Where can you see the joints between stones?"
    }
  },
  "sd-0": {
    "src": "/archives/places/sd-0.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Gebel_Barkal.jpg",
    "credit": "LassiHU",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "x": 14,
    "y": 47,
    "fr": "Gebel Barkal, 2005",
    "en": "Gebel Barkal, 2005",
    "guide": {
      "fr": "Suis la silhouette de la montagne depuis la gauche. Repère la pointe rocheuse qui se détache du plateau.",
      "en": "Follow the skyline from the left. Find the rock pinnacle that stands apart from the plateau."
    }
  },
  "sd-1": {
    "src": "/archives/places/sd-1.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Meroe_pyramids_-_Sudan.jpg",
    "credit": "Dbxsoul",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "x": 27,
    "y": 67,
    "fr": "Pyramide et entrée à Méroé, 2007",
    "en": "Pyramid and entrance at Meroë, 2007",
    "guide": {
      "fr": "Compare les rangées de blocs autour de la porte et sur la face inclinée. Où changent-elles de direction ?",
      "en": "Compare the courses of stone around the door and on the sloping face. Where do they change direction?"
    }
  }
};
export function placePhoto(id,fr){
 const item=records[id],lang=fr?"fr":"en";
 return item?{...item,caption:item[lang],prompt:item.guide[lang]}:null;
}
