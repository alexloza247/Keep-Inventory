/* Aluna Inventory — lógica de la app (extraído de index.html) */
"use strict";
/* ============ Datos de la hojita (Actualizado Junio 2025 Op) ============ */
const SECTIONS=["CAJAS","TORTILLAS","INGREDIENTES","SALSAS","ADEREZOS","REFRESCOS","DESECHABLES"];
const PRODUCTS=[
 {id:"caja-familiar-qp",sec:"CAJAS",name:"Caja familiar QP",um:"Pieza"},
 {id:"caja-chica",sec:"CAJAS",name:"Caja Chica",um:"Pieza"},
 {id:"tortilla-familiar",sec:"TORTILLAS",name:"Tortilla Familiar",um:"Pieza"},
 {id:"tortilla-chica",sec:"TORTILLAS",name:"Tortilla Chica",um:"Pieza"},
 {id:"tortilla-canelo",sec:"TORTILLAS",name:"Tortilla Canelo",um:"Pieza"},
 {id:"tortilla-sarten",sec:"TORTILLAS",name:"Tortilla Sartén",um:"Pieza"},
 {id:"adobada-cocida",sec:"INGREDIENTES",name:"Adobada cocida",um:"KG"},
 {id:"boneless",sec:"INGREDIENTES",name:"Boneless Porción",um:"Porción"},
 {id:"cajeta",sec:"INGREDIENTES",name:"Cajeta",um:"KG"},
 {id:"cebolla-morada",sec:"INGREDIENTES",name:"Cebolla morada",um:"KG"},
 {id:"chorizo-cocido",sec:"INGREDIENTES",name:"Chorizo cocido",um:"KG"},
 {id:"glaseado",sec:"INGREDIENTES",name:"Glaseado",um:"KG"},
 {id:"goma-pasta",sec:"INGREDIENTES",name:"Goma para pasta",um:"KG"},
 {id:"jalapeno",sec:"INGREDIENTES",name:"Jalapeño en salmuera",um:"KG"},
 {id:"jamon",sec:"INGREDIENTES",name:"Jamón",um:"KG"},
 {id:"mantequilla",sec:"INGREDIENTES",name:"Mantequilla preparada",um:"KG"},
 {id:"pasta-pizza",sec:"INGREDIENTES",name:"Pasta p/ Pizza",um:"KG"},
 {id:"pepperoni",sec:"INGREDIENTES",name:"Pepperoni",um:"KG"},
 {id:"pina",sec:"INGREDIENTES",name:"Piña",um:"KG"},
 {id:"queso",sec:"INGREDIENTES",name:"Queso",um:"KG"},
 {id:"queso-crema",sec:"INGREDIENTES",name:"Queso Crema",um:"KG"},
 {id:"salchicha-italiana",sec:"INGREDIENTES",name:"Salchicha italiana",um:"KG"},
 {id:"salchicha-polaca",sec:"INGREDIENTES",name:"Salchicha polaca",um:"KG"},
 {id:"tocino",sec:"INGREDIENTES",name:"Tocino cocido",um:"KG"},
 {id:"salsa-habanera-sobre",sec:"SALSAS",name:"Salsa Habanera sobre",um:"Pieza"},
 {id:"salsa-tradicional-sobre",sec:"SALSAS",name:"Salsa tradicional sobre",um:"Pieza"},
 {id:"salsa-catsup-botella",sec:"SALSAS",name:"Salsa catsup botella",um:"Pieza"},
 {id:"salsa-habanera-botella",sec:"SALSAS",name:"Salsa Habanera botella",um:"Pieza"},
 {id:"salsa-tradicional-botella",sec:"SALSAS",name:"Salsa tradicional botella",um:"Pieza"},
 {id:"aderezo-ranch",sec:"ADEREZOS",name:"Aderezo Ranch",um:"KG"},
 {id:"aderezo-chipotle",sec:"ADEREZOS",name:"Aderezo chipotle",um:"KG"},
 {id:"salsa-mango-habanero",sec:"ADEREZOS",name:"Salsa mango habanero",um:"KG"},
 {id:"salsa-buffalo",sec:"ADEREZOS",name:"Salsa Buffalo",um:"KG"},
 {id:"salsa-bbq",sec:"ADEREZOS",name:"Salsa BB,Q",um:"KG"},
 {id:"pepsi-400",sec:"REFRESCOS",name:"Pepsi 400 ml",um:"Pieza"},
 {id:"pepsi-600",sec:"REFRESCOS",name:"Pepsi 600 ml",um:"Pieza"},
 {id:"sevenup-600",sec:"REFRESCOS",name:"7 Up 600 ml",um:"Pieza"},
 {id:"manzana-600",sec:"REFRESCOS",name:"Manzana Sol 600 ml",um:"Pieza"},
 {id:"lipton-600",sec:"REFRESCOS",name:"Lipton Te 600 ml",um:"Pieza"},
 {id:"epura-jugo-330",sec:"REFRESCOS",name:"Epura Jugo 330 ml",um:"Pieza"},
 {id:"epura-agua-1l",sec:"REFRESCOS",name:"Epura Agua 1 litro",um:"Pieza"},
 {id:"pepsi-2l",sec:"REFRESCOS",name:"Pepsi 2 lts",um:"Pieza"},
 {id:"sevenup-2l",sec:"REFRESCOS",name:"7 Up 2 lts",um:"Pieza"},
 {id:"manzana-2l",sec:"REFRESCOS",name:"Manzana Sol 2 lts",um:"Pieza"},
 {id:"domo-negro",sec:"DESECHABLES",name:"Domo negro c/ tapa",um:"PZA"},
 {id:"tenedor",sec:"DESECHABLES",name:"Tenedor desechable",um:"PZA"},
 {id:"contenedor-2oz",sec:"DESECHABLES",name:"Contenedor 2 oz sufle",um:"PZA"},
 {id:"tapa-contenedor-2oz",sec:"DESECHABLES",name:"Tapa contenedor 2 oz",um:"PZA"},
 {id:"vaso-animado",sec:"DESECHABLES",name:"Vaso animado ICEE",um:"PZA"},
 {id:"vaso-regular",sec:"DESECHABLES",name:"Vaso regular ICEE",um:"PZA"},
 {id:"popote",sec:"DESECHABLES",name:"Popote",um:"PZA"},
 {id:"tapa-domo",sec:"DESECHABLES",name:"Tapa domo Pet",um:"PZA"}
];
const FLAVORS=[
 {code:"C",name:"Sin quesear"},
 {code:"Q",name:"Queso"},
 {code:"PP",name:"Peperonni"},
 {code:"H",name:"Hawaiana"},
 {code:"Sup",name:"Suprema"},
 {code:"3C",name:"3 carnes"},
 {code:"P/H",name:"Peperonni/Hawaiana"},
 {code:"P/S",name:"Peperonni/Suprema"},
 {code:"P/M",name:"Peperonni/Mexicana"},
 {code:"Pas",name:"Pastor"},
 {code:"Jam",name:"Jamón"},
 {code:"Mex",name:"Mexicana"},
 {code:"Cub",name:"Cubana"}
];
/* Las combinadas chicas no existen (Alejandro, 2026-12-08): en la tortilla
   chica no se cuentan P/H, P/S ni P/M. Solo se ocultan en el conteo y en
   el Resumen; los totales y el PDF (hoja de papel) no se tocan. */
const NO_CHICA_CODES=["P/H","P/S","P/M"];
function flavorsOf(pid){ return pid==="tortilla-chica"?FLAVORS.filter(f=>NO_CHICA_CODES.indexOf(f.code)<0):FLAVORS; }
const LS="quesihelper_v1";

/* ============ Explosión ============
   La explosión calcula los insumos que se usaron para las pizzas que
   quedaron en el inventario (las tortillas por especialidad de la hoja).
   Hay receta para queso y peperonni (familiar y chica), para las 10
   especialidades familiares restantes (jamón, hawaiana, peperonni/
   suprema, 3 carnes, suprema, peperonni/hawaiana, mexicana, peperonni/
   mexicana, cubana y pastor) y para 7 chicas (jamón, hawaiana, suprema,
   mexicana, 3 carnes, pastor y cubana). Sin quesear, sartén y canelo
   NO tienen receta y NO aportan nada (4 carnes y fanatica no tienen
   especialidad en las tortillas y se omiten por decisión de Alejandro,
   2026-12-08). Cada receta suma todos sus insumos (pasta, queso,
   pepperoni, jamón, piña, tocino, etc.) al Inventario de cada insumo. La caja, la goma, las salsas, el aceite
   y la tortilla NO se cuentan. Las cantidades son por pizza, en kg, y
   son editables en Configuración (sub-pestaña Explosión); los valores
   de Alejandro son el valor por defecto. */
const RECIPES=[
 {key:"familiar-queso",tortilla:"tortilla-familiar",code:"Q",label:"Queso Familiar",fields:["pasta","queso"]},
 {key:"familiar-pepperoni",tortilla:"tortilla-familiar",code:"PP",label:"Peperonni Familiar",fields:["pasta","pepperoni","queso"]},
 {key:"familiar-jamon",tortilla:"tortilla-familiar",code:"Jam",label:"Jamón Familiar",fields:["pasta","queso","jamon"]},
 {key:"familiar-hawaiana",tortilla:"tortilla-familiar",code:"H",label:"Hawaiana Familiar",fields:["pasta","queso","jamon","pina"]},
 {key:"familiar-peperoni-suprema",tortilla:"tortilla-familiar",code:"P/S",label:"Peperonni/Suprema Familiar",fields:["pasta","queso","pepperoni","jamon","tocino"]},
 {key:"familiar-3-carnes",tortilla:"tortilla-familiar",code:"3C",label:"3 Carnes Familiar",fields:["pasta","queso","pepperoni","tocino","salchicha-italiana"]},
 {key:"familiar-suprema",tortilla:"tortilla-familiar",code:"Sup",label:"Suprema Familiar",fields:["pasta","queso","pepperoni","jamon","tocino"]},
 {key:"familiar-peperoni-hawaiana",tortilla:"tortilla-familiar",code:"P/H",label:"Peperonni/Hawaiana Familiar",fields:["pasta","queso","pepperoni","jamon","pina"]},
 {key:"familiar-mexicana",tortilla:"tortilla-familiar",code:"Mex",label:"Mexicana Familiar",fields:["pasta","queso","chorizo-cocido","tocino","cebolla-morada","jalapeno"]},
 {key:"familiar-peperoni-mexicana",tortilla:"tortilla-familiar",code:"P/M",label:"Peperonni/Mexicana Familiar",fields:["pasta","queso","pepperoni","chorizo-cocido","tocino","cebolla-morada","jalapeno"]},
 {key:"familiar-cubana",tortilla:"tortilla-familiar",code:"Cub",label:"Cubana Familiar",fields:["pasta","queso","pepperoni","pina","chorizo-cocido","adobada-cocida"]},
 {key:"familiar-pastor",tortilla:"tortilla-familiar",code:"Pas",label:"Pastor Familiar",fields:["pasta","queso","pina","tocino","cebolla-morada","adobada-cocida"]},
 {key:"chica-queso",tortilla:"tortilla-chica",code:"Q",label:"Queso Chica",fields:["pasta","queso"]},
 {key:"chica-pepperoni",tortilla:"tortilla-chica",code:"PP",label:"Peperonni Chica",fields:["pasta","pepperoni","queso"]},
 {key:"chica-jamon",tortilla:"tortilla-chica",code:"Jam",label:"Jamón Chica",fields:["pasta","queso","jamon"]},
 {key:"chica-hawaiana",tortilla:"tortilla-chica",code:"H",label:"Hawaiana Chica",fields:["pasta","queso","jamon","pina"]},
 {key:"chica-suprema",tortilla:"tortilla-chica",code:"Sup",label:"Suprema Chica",fields:["pasta","queso","pepperoni","jamon","tocino"]},
 {key:"chica-mexicana",tortilla:"tortilla-chica",code:"Mex",label:"Mexicana Chica",fields:["pasta","queso","chorizo-cocido","tocino","cebolla-morada","jalapeno"]},
 {key:"chica-3-carnes",tortilla:"tortilla-chica",code:"3C",label:"3 Carnes Chica",fields:["pasta","queso","pepperoni","tocino","salchicha-italiana"]},
 {key:"chica-pastor",tortilla:"tortilla-chica",code:"Pas",label:"Pastor Chica",fields:["pasta","queso","pina","tocino","cebolla-morada","adobada-cocida"]},
 {key:"chica-cubana",tortilla:"tortilla-chica",code:"Cub",label:"Cubana Chica",fields:["pasta","queso","pepperoni","pina","chorizo-cocido","adobada-cocida"]}
];
const RECIPE_FIELDS={pasta:"Pasta p/ Pizza",queso:"Queso",pepperoni:"Pepperoni",jamon:"Jamón",pina:"Piña",tocino:"Tocino cocido","salchicha-italiana":"Salchicha italiana","chorizo-cocido":"Chorizo cocido","cebolla-morada":"Cebolla morada",jalapeno:"Jalapeño en salmuera","adobada-cocida":"Adobada cocida"};
const DEFAULT_RECIPES={
 "familiar-queso":{pasta:0.115,queso:0.2},
 "familiar-pepperoni":{pasta:0.115,pepperoni:0.057,queso:0.2},
 "familiar-jamon":{pasta:0.115,queso:0.2,jamon:0.0754},
 "familiar-hawaiana":{pasta:0.115,queso:0.2,jamon:0.0754,pina:0.07},
 "familiar-peperoni-suprema":{pasta:0.115,queso:0.2,pepperoni:0.0456,jamon:0.0176,tocino:0.017},
 "familiar-3-carnes":{pasta:0.115,queso:0.2,pepperoni:0.0456,tocino:0.035,"salchicha-italiana":0.045},
 "familiar-suprema":{pasta:0.115,queso:0.2,pepperoni:0.0304,jamon:0.0375,tocino:0.035},
 "familiar-peperoni-hawaiana":{pasta:0.115,queso:0.2,pepperoni:0.0285,jamon:0.0375,pina:0.035},
 "familiar-mexicana":{pasta:0.115,queso:0.2,"chorizo-cocido":0.045,tocino:0.035,"cebolla-morada":0.035,jalapeno:0.035},
 "familiar-peperoni-mexicana":{pasta:0.115,queso:0.2,pepperoni:0.0285,"chorizo-cocido":0.035,tocino:0.017,"cebolla-morada":0.016,jalapeno:0.016},
 "familiar-cubana":{pasta:0.115,queso:0.2,pepperoni:0.0456,pina:0.035,"chorizo-cocido":0.045,"adobada-cocida":0.045},
 "familiar-pastor":{pasta:0.115,queso:0.2,pina:0.075,tocino:0.035,"cebolla-morada":0.035,"adobada-cocida":0.045},
 "chica-queso":{pasta:0.045,queso:0.07},
 "chica-pepperoni":{pasta:0.045,pepperoni:0.0228,queso:0.07},
 "chica-jamon":{pasta:0.045,queso:0.07,jamon:0.0264},
 "chica-hawaiana":{pasta:0.045,queso:0.07,jamon:0.0264,pina:0.035},
 "chica-suprema":{pasta:0.045,queso:0.07,pepperoni:0.0114,jamon:0.0132,tocino:0.017},
 "chica-mexicana":{pasta:0.045,queso:0.07,"chorizo-cocido":0.017,tocino:0.017,"cebolla-morada":0.016,jalapeno:0.016},
 "chica-3-carnes":{pasta:0.045,queso:0.07,pepperoni:0.0114,tocino:0.017,"salchicha-italiana":0.017},
 "chica-pastor":{pasta:0.045,queso:0.07,pina:0.035,tocino:0.017,"cebolla-morada":0.016,"adobada-cocida":0.017},
 "chica-cubana":{pasta:0.045,queso:0.07,pepperoni:0.0228,pina:0.018,"chorizo-cocido":0.017,"adobada-cocida":0.017}
};
/* Insumo de la explosión que va en el tercer tercio de cada fila de
   Ingredientes: cada insumo con receta suma ahí lo que gastaron las
   pizzas contadas. Los demás dejan el tercer tercio vacío. */
const EXPLOSION_PRODUCTS={queso:"queso","pasta-pizza":"pasta",pepperoni:"pepperoni",jamon:"jamon",pina:"pina",tocino:"tocino","salchicha-italiana":"salchicha-italiana","chorizo-cocido":"chorizo-cocido","cebolla-morada":"cebolla-morada",jalapeno:"jalapeno","adobada-cocida":"adobada-cocida"};

/* ============ Configuración por defecto ============
   Los valores iniciales son la configuración real de Alejandro
   (actualizada 2026-11-16 con lo que exportó desde el APK: tipos de
   bolsa de los tres aderezos):
   al abrir la app por primera vez ya vienen sus grupos, cantidades
   por paquete (las dos de tortillas), tipos de paquete, envases y
   recipientes. Todo se puede cambiar en Configuración, y
   "Restablecer valores iniciales" vuelve a estos valores. */
const TORTILLA_PER_BOX_PLAIN={"tortilla-familiar":3,"tortilla-chica":2,"tortilla-canelo":1,"tortilla-sarten":1};
const TORTILLA_PER_BOX_ESP={"tortilla-familiar":2,"tortilla-chica":2,"tortilla-canelo":1,"tortilla-sarten":1};
const DEFAULT_CFG={
  "caja-familiar-qp": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": "3",
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "caja-chica": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "tortilla-familiar": {
    "group": "contable",
    "inPackage": true,
    "qtyPerPackage": 3,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null,
    "qtyPerPackageEsp": 2
  },
  "tortilla-chica": {
    "group": "contable",
    "inPackage": true,
    "qtyPerPackage": 2,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null,
    "qtyPerPackageEsp": 2
  },
  "tortilla-canelo": {
    "group": "contable",
    "inPackage": true,
    "qtyPerPackage": 1,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "tortilla-sarten": {
    "group": "contable",
    "inPackage": true,
    "qtyPerPackage": 1,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null,
    "qtyPerPackageEsp": 1
  },
  "adobada-cocida": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": "0.400",
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": 0,
    "bagTypes": [
      {
        "name": "",
        "size": 0.4
      }
    ]
  },
  "boneless": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "qtyPerPackageEsp": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "cajeta": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": "1",
    "envUnit": "kg",
    "useTare": true,
    "tareWeight": "0.06",
    "bagTypes": [
      {
        "name": "",
        "size": 1
      }
    ]
  },
  "cebolla-morada": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": "0",
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null,
    "bagTypes": []
  },
  "chorizo-cocido": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": "0.500",
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null,
    "bagTypes": [
      {
        "name": "",
        "size": 0.5
      }
    ]
  },
  "glaseado": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": "0.500",
    "envUnit": "kg",
    "useTare": true,
    "tareWeight": "0.06",
    "bagTypes": [
      {
        "name": "",
        "size": 0.5
      }
    ]
  },
  "goma-pasta": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": "0",
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null,
    "bagTypes": []
  },
  "jalapeno": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": "1.75",
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null,
    "bagTypes": [
      {
        "name": "",
        "size": 1.75
      }
    ]
  },
  "jamon": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": "0.8",
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null,
    "bagTypes": [
      {
        "name": "",
        "size": 0.8
      }
    ]
  },
  "mantequilla": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": ".5",
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null,
    "bagTypes": [
      {
        "name": "",
        "size": 0.5
      }
    ]
  },
  "pasta-pizza": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": "3",
    "envUnit": "kg",
    "useTare": true,
    "tareWeight": "0.54",
    "bagTypes": [
      {
        "name": "",
        "size": 3
      }
    ]
  },
  "pepperoni": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": "5.67",
    "envUnit": "kg",
    "useTare": true,
    "tareWeight": "0.42",
    "bagTypes": [
      {
        "name": "",
        "size": 5.67
      }
    ]
  },
  "pina": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": "1.5",
    "envUnit": "kg",
    "useTare": true,
    "tareWeight": "0.34",
    "bagTypes": [
      {
        "name": "",
        "size": 1.5
      }
    ]
  },
  "queso": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": true,
    "tareWeight": ".90",
    "bagTypes": [
      {
        "name": "Genérico ",
        "size": "4.5"
      },
      {
        "name": "Normal",
        "size": "2.26"
      }
    ]
  },
  "queso-crema": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": true,
    "tareWeight": ".025",
    "bagTypes": [
      {
        "name": "",
        "size": ".25"
      }
    ]
  },
  "salchicha-italiana": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null,
    "bagTypes": [
      {
        "name": "",
        "size": ".5"
      }
    ]
  },
  "salchicha-polaca": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null,
    "bagTypes": [
      {
        "name": "",
        "size": ".3"
      }
    ]
  },
  "tocino": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null,
    "bagTypes": [
      {
        "name": "",
        "size": ".6"
      }
    ]
  },
  "salsa-habanera-sobre": {
    "group": "contable",
    "inPackage": true,
    "qtyPerPackage": 500,
    "weighBag": true,
    "weightPerPiece": 0.009,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "salsa-tradicional-sobre": {
    "group": "contable",
    "inPackage": true,
    "qtyPerPackage": 500,
    "weighBag": true,
    "weightPerPiece": 0.009,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "salsa-catsup-botella": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "salsa-habanera-botella": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "salsa-tradicional-botella": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "aderezo-ranch": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": true,
    "tareWeight": ".16",
    "bagTypes": []
  },
  "aderezo-chipotle": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": true,
    "tareWeight": ".16",
    "bagTypes": []
  },
  "salsa-mango-habanero": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": true,
    "tareWeight": "0.065",
    "bagTypes": [
      {
        "name": "",
        "size": ".57"
      }
    ]
  },
  "salsa-buffalo": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": true,
    "tareWeight": "0.055",
    "bagTypes": [
      {
        "name": "",
        "size": ".414"
      }
    ]
  },
  "salsa-bbq": {
    "group": "nocontable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": true,
    "tareWeight": "0.055",
    "bagTypes": [
      {
        "name": "",
        "size": ".414"
      }
    ]
  },
  "pepsi-400": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "pepsi-600": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "sevenup-600": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "manzana-600": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "lipton-600": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "epura-jugo-330": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "epura-agua-1l": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "pepsi-2l": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "sevenup-2l": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "manzana-2l": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "domo-negro": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "tenedor": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "contenedor-2oz": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "tapa-contenedor-2oz": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "vaso-animado": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "vaso-regular": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "popote": {
    "group": "contable",
    "inPackage": false,
    "qtyPerPackage": null,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  },
  "tapa-domo": {
    "group": "contable",
    "inPackage": true,
    "qtyPerPackage": 1,
    "envSize": null,
    "envUnit": "kg",
    "useTare": false,
    "tareWeight": null
  }
};
function defaultCfg(){
  // Copia profunda: cada llamada devuelve un objeto nuevo, para que
  // cambiar la configuración nunca corrompa los valores iniciales.
  const c=JSON.parse(JSON.stringify(DEFAULT_CFG));
  // Las recetas de la explosión van dentro de la configuración (así viajan
  // en el texto de compartir y se importan con ella).
  c.recipes=JSON.parse(JSON.stringify(DEFAULT_RECIPES));
  return c;
}
/* ============ Estado ============ */
/* prefs: sucursal y turno que se configuran una vez en Configuración y ya
   vienen llenos en cada inventario nuevo (solo se confirman), más el
   tamaño de letra (preferencia solo de pantalla, por dispositivo). No son
   parte de la configuración de productos: no se comparten con el texto
   QUESIHELPER-CONFIG:. */
let S={cfg:defaultCfg(),cfgTs:0,cfgDirty:false,cfgPending:false,cfgBaseTs:0,cfgPendingBase:null,history:[],draft:null,prefs:{sucursal:"",turno:"1 y 2",fontSize:"normal",hechoPor:"",guideSeen:0}};
let ui={view:"count",part:1,histId:null,cfgTab:"general",cfgSearch:"",cfgRecipeSearch:"",resumenSearch:""};
function load(){
  try{
    const raw=localStorage.getItem(LS);
    if(raw){
      const d=JSON.parse(raw);
      if(d&&typeof d==="object"){
        if(d.cfg) S.cfg=Object.assign(defaultCfg(),d.cfg);
        if(d.cfgTs) S.cfgTs=d.cfgTs;
        S.cfgDirty=!!d.cfgDirty;
        S.cfgPending=!!d.cfgPending;
        if(d.cfgBaseTs) S.cfgBaseTs=d.cfgBaseTs;
        if(d.cfgPendingBase) S.cfgPendingBase=d.cfgPendingBase;
        if(Array.isArray(d.history)) S.history=d.history;
        if(d.draft) S.draft=d.draft;
        if(d.prefs){ S.prefs.sucursal=d.prefs.sucursal||""; S.prefs.turno=d.prefs.turno||"1 y 2"; S.prefs.hechoPor=d.prefs.hechoPor||""; const fs=["chico","normal","grande","muygrande"]; S.prefs.fontSize=fs.includes(d.prefs.fontSize)?d.prefs.fontSize:"normal"; S.prefs.guideSeen=d.prefs.guideSeen?1:0; }
      }
    }
  }catch(e){}
  compatCfg();
  compatDraftCanelo();
  compatNoChica();
}
/* Migración del borrador del canelo a la forma simple (sin especialidades):
   las cajas y sueltas de la columna C pasan a cajas y sueltas simples; los
   valores de otras especialidades se suman al total de sueltas (el canelo
   es 1 por caja en todos los casos, así que el total de tortillas no cambia).
   Los borradores viejos sin canelo no se tocan. */
function migrateCaneloRecord(rec){
  if(!rec||!rec.parts) return;
  ["1","2"].forEach(part=>{
    const d=rec.parts[part]&&rec.parts[part]["tortilla-canelo"];
    if(!d||!d.flavors) return;
    const fl=d.flavors;
    let cajas=num(fl["C"]&&fl["C"].cajas);
    let sueltas=num(fl["C"]&&fl["C"].sueltas);
    FLAVORS.forEach(f=>{
      if(f.code==="C") return;
      const x=fl[f.code]||{};
      sueltas+=num(x.cajas)*1+num(x.sueltas); // canelo: 1 por caja siempre
    });
    d.cajas=cajas; d.sueltas=sueltas; delete d.flavors;
  });
}
function compatDraftCanelo(){ migrateCaneloRecord(S.draft); }
/* Las combinadas chicas no existen (Alejandro, 2026-12-08): si algún
   conteo viejo trae P/H, P/S o P/M en tortilla-chica, se borra el dato
   para que no deje rastro ni en los totales. */
function migrateNoChicaRecord(rec){
  if(!rec||!rec.parts) return;
  ["1","2"].forEach(part=>{
    const d=rec.parts[part]&&rec.parts[part]["tortilla-chica"];
    if(!d||!d.flavors) return;
    NO_CHICA_CODES.forEach(c=>{ delete d.flavors[c]; });
  });
}
function compatNoChica(){
  migrateNoChicaRecord(S.draft);
  if(Array.isArray(S.history)) S.history.forEach(migrateNoChicaRecord);
}
/* Normalización de la configuración: rellena campos faltantes con los
   valores por defecto. Se usa igual al cargar y al importar. */
function compatCfg(){
  // Compatibilidad: configs guardadas en v1 no tienen qtyPerPackageEsp
  // (el canelo no la lleva: es un postre sin especialidades, una sola
  // cantidad por caja).
  PRODUCTS.forEach(p=>{
    if(S.cfg[p.id]&&S.cfg[p.id].active===undefined) S.cfg[p.id].active=true;
    if(p.sec==="TORTILLAS"&&p.id!=="tortilla-canelo"&&S.cfg[p.id]&&S.cfg[p.id].inPackage&&S.cfg[p.id].qtyPerPackageEsp==null) S.cfg[p.id].qtyPerPackageEsp=TORTILLA_PER_BOX_ESP[p.id];
  });
  // El canelo es un postre sin especialidades ni queso: una sola cantidad
  // por caja (1). Las configs guardadas viejas que aún traen la cantidad
  // con especialidad la pierden (era 1, igual que la de sin quesear).
  if(S.cfg["tortilla-canelo"]) delete S.cfg["tortilla-canelo"].qtyPerPackageEsp;
  // Compatibilidad: configs de v1 con un solo envase migran a un tipo de bolsa
  PRODUCTS.forEach(p=>{
    const c=S.cfg[p.id];
    if(c&&c.group==="nocontable"&&!Array.isArray(c.bagTypes)){
      c.bagTypes=num(c.envSize)>0?[{name:"",size:num(c.envSize)}]:[];
    }
  });
  // Corrección 2026-11-15: la Chica sin quesear son 2 por caja, no 3
  // (Alejandro confirmó que se confundió al validar la matriz; la gerenta
  // multiplicaba por 2). Las configs guardadas con el default viejo (3)
  // migran a 2: él nunca puso el 3 a mano a propósito.
  if(S.cfg["tortilla-chica"]&&num(S.cfg["tortilla-chica"].qtyPerPackage)===3) S.cfg["tortilla-chica"].qtyPerPackage=2;
  // 2026-11-15: las salsas sobre llegan en caja de 500 sobres y la bolsa
  // suelta se pesa (peso / 0.009 kg por sobre): no se cuentan pieza por
  // pieza. Las configs guardadas donde aún están como contables migran a
  // este método con 500 sobres por caja y 0.009 kg por sobre.
  ["salsa-habanera-sobre","salsa-tradicional-sobre"].forEach(id=>{
    const c=S.cfg[id];
    if(c&&c.group==="contable"&&!c.weighBag){
      c.inPackage=true; c.qtyPerPackage=500; c.weighBag=true; c.weightPerPiece=0.009;
    }
    if(c&&c.weighBag){
      if(!c.inPackage) c.inPackage=true;
      if(num(c.weightPerPiece)<=0) c.weightPerPiece=0.009;
    }
  });
  // 2026-11-15: recetas de la explosión. Las configs guardadas viejas no
  // las traen: se ponen los valores por defecto. Las que las traen
  // incompletas o con valores inválidos se rellenan con el default.
  if(!S.cfg.recipes||typeof S.cfg.recipes!=="object") S.cfg.recipes=JSON.parse(JSON.stringify(DEFAULT_RECIPES));
  RECIPES.forEach(def=>{
    const base=DEFAULT_RECIPES[def.key];
    let q=S.cfg.recipes[def.key];
    if(!q||typeof q!=="object") q=S.cfg.recipes[def.key]={};
    def.fields.forEach(f=>{
      const v=q[f];
      q[f]=(v!=null&&v!==""&&isFinite(num(v))&&num(v)>=0)?num(v):base[f];
    });
  });
}
function save(){ try{localStorage.setItem(LS,JSON.stringify(S));}catch(e){} }
/* Tamaño de letra (Configuración): Chico ~88%, Normal 100%, Grande 120%,
   Muy grande 140%. Es preferencia solo de pantalla y por dispositivo: se
   guarda en S.prefs (como la sucursal y el turno) y NO viaja en el texto
   QUESIHELPER-CONFIG:, así que compartir o importar una configuración
   nunca cambia el tamaño de letra de nadie. El PDF no se toca (sus
   tamaños son fijos dentro de @media print). Al cambiarlo se vuelve a
   medir la altura del encabezado, porque #count-head va pegado debajo
   de #topbar y su posición depende de esa altura. */
const FONT_SIZES={chico:"Chico",normal:"Normal",grande:"Grande",muygrande:"Muy grande"};
function applyFontSize(){
  const fs=FONT_SIZES[S.prefs.fontSize]?S.prefs.fontSize:"normal";
  const de=document.documentElement;
  de.classList.toggle("fs-chico",fs==="chico");
  de.classList.toggle("fs-grande",fs==="grande");
  de.classList.toggle("fs-muygrande",fs==="muygrande");
  updateCountHeadTop();
}
function num(v){const n=parseFloat(v);return isNaN(n)?0:n;}
function fmt(n){if(!isFinite(n))n=0;const r=Math.round(n*1000)/1000;return String(r);}
function isoDate(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function hhmm(d){return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");}
/* Fecha larga en español: "Miércoles 2 de diciembre de 2026" (desde ISO). */
const DIAS_SEMANA=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
function fechaLarga(iso){
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||"");
  if(!m) return iso||"Sin fecha";
  const d=new Date(+m[1],+m[2]-1,+m[3]);
  const dia=DIAS_SEMANA[d.getDay()];
  return dia.charAt(0).toUpperCase()+dia.slice(1)+" "+d.getDate()+" de "+MESES[d.getMonth()]+" de "+d.getFullYear();
}
/* Hora 24h "15:24" → "3:24 pm". */
function hora12(hhmm){
  const m=/^(\d{1,2}):(\d{2})/.exec(hhmm||"");
  if(!m) return hhmm||"";
  let h=parseInt(m[1],10);
  const ap=h>=12?"pm":"am";
  h=h%12; if(h===0) h=12;
  return h+":"+m[2]+" "+ap;
}
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove("show"),2600);}

/* En la app (Capacitor) window.print() no hace nada: el botón de imprimir
   usa el plugin local PrintSheet, que abre el diálogo de impresión del
   sistema (Guardar como PDF o impresora). En el navegador sigue siendo
   window.print() como siempre. */
function hasCapPrintSheet(){try{var C=window.Capacitor;return !!(C&&C.Plugins&&C.Plugins.PrintSheet&&C.Plugins.PrintSheet.print)}catch(e){return false}}
function printSheetNative(jobName){
  if(hasCapPrintSheet()){
    var p=window.Capacitor.Plugins.PrintSheet.print(jobName?{jobName:jobName}:undefined);
    if(p&&p.catch)p.catch(function(){toast("No se pudo abrir la impresión");});
  } else {
    window.print();
  }
}
/* La sucursal y el turno ya no se piden al abrir. La sucursal NO tiene
   un valor genérico: es la que le corresponde a cada usuario según su
   cuenta (la sucursal del perfil manda al iniciar sesión); el turno
   viene por defecto ("1 y 2") para todos y se cambia en Configuración
   o en el encabezado de cada inventario. */
function newDraft(){
  const now=new Date();
  /* Mientras se cuenta, el borrador usa la configuración en vivo
     (cfgFor): un cambio en Configuración o en la explosión se refleja
     en tiempo real en el conteo. La foto (_cfg) se pone al guardar. */
  return {header:{sucursal:"",turno:"",fecha:isoDate(now),hora:hhmm(now),hechoPor:""},parts:{"1":{},"2":{}},kardex:{},flavors:{},dev:{},devmer:{},createdAt:Date.now(),_cfg:JSON.parse(JSON.stringify(S.cfg))};
}
function currentRec(){ return ui.histId? S.history.find(h=>h.id===ui.histId)||null : S.draft; }

/* Config con la que se calculan los totales de un inventario.
   - El borrador en curso (contando o editando) usa la configuración
     EN VIVO: los cambios de Configuración y de la explosión se
     reflejan en tiempo real, también los que llegan de otro teléfono
     de la sucursal (applyRemoteConfig vuelve a dibujar el conteo).
   - Un inventario ya guardado usa su foto (_cfg, puesta al guardar),
     para que un cambio posterior no mueva los totales de ese día.
   - Sin foto (registros viejos), se usa la configuración en vivo. */
function cfgFor(rec){
  if(rec&&rec===S.draft) return S.cfg;
  if(rec&&rec._cfg) return rec._cfg;
  return S.cfg;
}
/* Al cambiar el método de conteo a mitad de un inventario, lo ya
   anotado se convierte para que no se pierda: piezas <-> cajas/sueltas
   (p. ej. refrescos que pasan de Piezas a paquetes: las piezas
   anotadas quedan como sueltas). Solo toca el borrador en curso. */
function migrateDraftCfg(){
  if(!S.draft||!S.draft.parts) return;
  let changed=false;
  ["1","2"].forEach(part=>{
    const pp=S.draft.parts[part]||{};
    Object.keys(pp).forEach(pid=>{
      const cfg=S.cfg[pid]; const d=pp[pid];
      if(!cfg||!d||cfg.group!=="contable"||cfg.weighBag) return;
      const has=(f)=>d[f]!=null&&d[f]!=="";
      if(cfg.inPackage){
        if(has("piezas")&&!has("cajas")&&!has("sueltas")){ d.sueltas=d.piezas; delete d.piezas; changed=true; }
      }else{
        if(!has("piezas")&&(has("cajas")||has("sueltas"))){
          d.piezas=num(d.cajas)*num(cfg.qtyPerPackage)+num(d.sueltas);
          delete d.cajas; delete d.sueltas; changed=true;
        }
      }
    });
  });
  if(changed) save();
}

/* ============ Cálculos ============ */
/* Tortillas: cada caja es de una sola especialidad. Sin quesear (C) usa
   qtyPerPackage; con especialidad usa qtyPerPackageEsp. */
function tortillaPerBox(pid,code,cfg){
  cfg=cfg||S.cfg;
  const c=cfg[pid]; if(!c) return 0;
  return code==="C"?num(c.qtyPerPackage):num(c.qtyPerPackageEsp);
}
function flavorPartTotal(rec,pid,part,code){
  if(!rec) return 0;
  const d=(rec.parts[String(part)]&&rec.parts[String(part)][pid])||{};
  const fl=(d.flavors&&d.flavors[code])||{};
  return num(fl.cajas)*tortillaPerBox(pid,code,cfgFor(rec))+num(fl.sueltas);
}
function flavorTotal(rec,pid,code){ return flavorPartTotal(rec,pid,1,code)+flavorPartTotal(rec,pid,2,code); }
/* Valor de una celda de especialidad en la hoja: para el canelo (postre sin
   especialidades) el total va en la columna C, como en la hoja de la gerenta.
   Con conteo viejo por especialidades (historial anterior) se respeta el
   desglose guardado; y en hojas v1 sin conteo por especialidad se muestran
   los valores manuales guardados. */
function flavorCellValue(rec,pid,code){
  const stored=rec.flavors&&rec.flavors[pid]?rec.flavors[pid][code]:undefined;
  const hasFl=partHasFlavors(rec,pid,1)||partHasFlavors(rec,pid,2);
  if(pid==="tortilla-canelo"&&!hasFl){
    const tot=invTotal(rec,pid);
    if(tot!==0) return code==="C"?tot:0;
    return stored==null||stored===""?0:stored;
  }
  return hasFl?flavorTotal(rec,pid,code):(stored==null||stored===""?0:stored);
}
function boxesPartTotal(rec,pid,part){
  if(!rec) return 0;
  const d=(rec.parts[String(part)]&&rec.parts[String(part)][pid])||{};
  const fl=d.flavors||{};
  return FLAVORS.reduce((a,f)=>a+num(fl[f.code]&&fl[f.code].cajas),0);
}
function partHasFlavors(rec,pid,part){
  if(!rec) return false;
  const d=rec.parts&&rec.parts[String(part)]&&rec.parts[String(part)][pid];
  if(!d||!d.flavors) return false;
  return FLAVORS.some(f=>{const x=d.flavors[f.code];return x&&(num(x.cajas)!==0||num(x.sueltas)!==0);});
}
/* Cajas que hay de un tipo de tortilla en una parte: suma de las cajas por
   especialidad + 1 por cada celda (especialidad) con sueltas > 0, porque la
   caja parcial que guarda esas sueltas también es una caja. */
function boxesOfTypePart(rec,pid,part){
  if(!rec) return 0;
  const d=(rec.parts[String(part)]&&rec.parts[String(part)][pid])||{};
  if(partHasFlavors(rec,pid,part)){
    const fl=d.flavors||{};
    return FLAVORS.reduce((a,f)=>{
      const x=fl[f.code]||{};
      return a+num(x.cajas)+(num(x.sueltas)>0?1:0);
    },0);
  }
  // Compatibilidad con borradores de v1 (conteo general por cajas)
  return num(d.cajas)+(num(d.sueltas)>0?1:0);
}
/* Las cajas se calculan solas de las tortillas, como las cuenta la gerenta:
   la familiar suma las cajas de Tortilla Familiar y Tortilla Sartén (la
   sartén se empaca en caja familiar); la chica suma las de Tortilla Chica
   y Tortilla Canelo (el canelo se empaca en caja chica). A eso se le suman
   las cajas vacías (cajas sin tortillas) que se piden en el conteo. */
function cajasFamiliarTotal(rec){
  return [1,2].reduce((a,part)=>a+boxesOfTypePart(rec,"tortilla-familiar",part)+boxesOfTypePart(rec,"tortilla-sarten",part),0)+vaciasTotal(rec,"caja-familiar-qp");
}
function cajasChicaTotal(rec){
  return [1,2].reduce((a,part)=>a+boxesOfTypePart(rec,"tortilla-chica",part)+boxesOfTypePart(rec,"tortilla-canelo",part),0)+vaciasTotal(rec,"caja-chica");
}
/* Cajas vacías de un tamaño: cajas sin tortillas que también se cuentan
   durante el inventario. Se piden en el conteo, por parte (cuarto frío y
   cocina), y se suman al INV de su caja. */
function vaciasPart(rec,pid,part){
  if(!rec) return 0;
  const d=(rec.parts[String(part)]&&rec.parts[String(part)][pid])||{};
  return num(d.vacias);
}
function vaciasTotal(rec,pid){
  return vaciasPart(rec,pid,1)+vaciasPart(rec,pid,2);
}
/* Cajas enteras de un tipo de tortilla por especialidad en una parte
   (conteo por especialidades, v1.1). Sin desglose (borrador v1) vale 0. */
function boxesFlavorPart(rec,pid,part,code){
  if(!rec) return 0;
  const d=(rec.parts[String(part)]&&rec.parts[String(part)][pid])||{};
  if(!partHasFlavors(rec,pid,part)) return 0;
  const fl=(d.flavors&&d.flavors[code])||{};
  return num(fl.cajas);
}
/* Cajas parciales (con sueltas) de un tipo de tortilla por especialidad
   en una parte: 1 si esa celda tiene sueltas, 0 si no. */
function partialFlavorPart(rec,pid,part,code){
  if(!rec) return 0;
  const d=(rec.parts[String(part)]&&rec.parts[String(part)][pid])||{};
  if(!partHasFlavors(rec,pid,part)) return 0;
  const fl=(d.flavors&&d.flavors[code])||{};
  return num(fl.sueltas)>0?1:0;
}
/* Total de cajas parciales de un tipo de tortilla en una parte (todas las
   especialidades). */
function partialsOfTypePart(rec,pid,part){
  if(!rec) return 0;
  const d=(rec.parts[String(part)]&&rec.parts[String(part)][pid])||{};
  if(partHasFlavors(rec,pid,part)){
    const fl=d.flavors||{};
    return FLAVORS.reduce((a,f)=>a+((fl[f.code]&&num(fl[f.code].sueltas)>0)?1:0),0);
  }
  return num(d.sueltas)>0?1:0;
}
/* Tipos de bolsa de un no contable. Config vieja (un solo envase) migra a
   un tipo de bolsa con ese peso. */
function bagTypesOf(cfg){
  if(cfg&&Array.isArray(cfg.bagTypes)) return cfg.bagTypes;
  if(cfg&&num(cfg.envSize)>0) return [{name:"",size:num(cfg.envSize)}];
  return [];
}
function partTotal(rec,pid,part){
  if(!rec) return 0;
  const cfg=cfgFor(rec)[pid]; if(!cfg) return 0;
  const d=(rec.parts[String(part)]&&rec.parts[String(part)][pid])||{};
  const p=PRODUCTS.find(x=>x.id===pid);
  // Las cajas se calculan solas de las tortillas (no se cuentan a mano):
  // los valores manuales viejos de cajas se ignoran para estos totales.
  // Las cajas vacías sí se piden en el conteo (por parte) y también suman.
  if(pid==="caja-familiar-qp") return boxesOfTypePart(rec,"tortilla-familiar",part)+boxesOfTypePart(rec,"tortilla-sarten",part)+num(d.vacias);
  if(pid==="caja-chica") return boxesOfTypePart(rec,"tortilla-chica",part)+boxesOfTypePart(rec,"tortilla-canelo",part)+num(d.vacias);
  // Tortillas: si el registro trae conteo por especialidades (historial
  // anterior, incluido el canelo) se suman las especialidades; si no, se
  // usa el conteo general por cajas (borradores v1 y el canelo simple).
  if(p&&p.sec==="TORTILLAS"&&cfg.group==="contable"&&cfg.inPackage){
    if(partHasFlavors(rec,pid,part)) return FLAVORS.reduce((a,f)=>a+flavorPartTotal(rec,pid,part,f.code),0);
    // Compatibilidad con borradores/historial de v1 (conteo general por cajas)
    return num(d.cajas)*num(cfg.qtyPerPackage)+num(d.sueltas);
  }
  if(cfg.group==="contable"){
    // Pesar bolsa: cajas completas (cada caja = qtyPerPackage piezas, sin
    // pesar) + peso del paquete suelto / peso por pieza, redondeado a
    // piezas enteras. Ej. salsas sobre: caja de 500 sobres, sobre de 0.009 kg.
    if(cfg.inPackage&&cfg.weighBag){
      const wpp=num(cfg.weightPerPiece)>0?num(cfg.weightPerPiece):0.009;
      return num(d.cajas)*num(cfg.qtyPerPackage)+Math.round(num(d.pesoBolsa)/wpp);
    }
    if(cfg.inPackage) return num(d.cajas)*num(cfg.qtyPerPackage)+num(d.sueltas);
    return num(d.piezas);
  }
  let t=0;
  // Bolsas: suma por tipo (bolsas_i × peso_i). Compat con borradores viejos:
  // el campo "envases" valía como bolsas del primer tipo de bolsa.
  const types=bagTypesOf(cfg);
  const bolsas=Array.isArray(d.bolsas)?d.bolsas:null;
  if(bolsas) types.forEach((ty,i)=>{ t+=num(bolsas[i])*num(ty.size); });
  else if(num(d.envases)>0) t+=num(d.envases)*(types.length?num(types[0].size):num(cfg.envSize));
  t+=num(d.sueltos);
  // La báscula con recipiente solo se pesa en cocina (parte 2): en el cuarto
  // frío el producto está en bolsas cerradas. Un valor viejo de báscula en
  // cuarto frío se ignora.
  if(Number(part)===2 && cfg.useTare && d.bascula!=null && d.bascula!=="") t+=Math.max(0,num(d.bascula)-num(cfg.tareWeight));
  return t;
}
/* INV de un producto: cuarto frío + cocina. Para Queso, Pasta p/ Pizza y
   Pepperoni, la explosión TAMBIÉN suma al INV: las tres partes de la
   casilla (cuarto frío, cocina y explosión — los tres tercios) suman el
   INV. Para los demás productos el INV sigue siendo cuarto frío + cocina.
   La Dev/Mer (devolución o merma, marcada en el conteo o escrita en la
   hoja) TAMBIÉN suma al INV de ese producto. */
function invTotal(rec,pid){
  let t=partTotal(rec,pid,1)+partTotal(rec,pid,2);
  const exKey=EXPLOSION_PRODUCTS[pid];
  if(exKey) t+=num(explosionOf(rec)[exKey]);
  t+=num(rec.devmer&&rec.devmer[pid]);
  return t;
}
function difOf(rec,pid){ return invTotal(rec,pid)-num(rec.kardex?rec.kardex[pid]:0); }
/* Recetas de la explosión (de Configuración; si faltan o vienen
   incompletas, los valores por defecto). Si se pasa una config, se
   usan sus recetas (para un inventario guardado, su foto). */
function recipesOf(cfg){
  cfg=cfg||S.cfg;
  const r=cfg.recipes;
  if(!r||typeof r!=="object") return JSON.parse(JSON.stringify(DEFAULT_RECIPES));
  const out={};
  RECIPES.forEach(def=>{
    const base=DEFAULT_RECIPES[def.key];
    const q=(r[def.key]&&typeof r[def.key]==="object")?r[def.key]:{};
    out[def.key]={};
    def.fields.forEach(f=>{
      const v=q[f];
      out[def.key][f]=(v!=null&&v!==""&&isFinite(num(v))&&num(v)>=0)?num(v):base[f];
    });
  });
  return out;
}
/* Totales de la explosión para un inventario: por cada combinación con
   receta, tortillas contadas (suma de las dos partes) × cantidades de la
   receta, sumado por insumo (pasta, queso, pepperoni, jamón, piña, etc.),
   redondeado a 3 decimales como el resto de la app. */
function explosionTotals(rec){
  const r=recipesOf(cfgFor(rec));
  const rd=v=>Math.round(v*1000)/1000;
  const out={};
  RECIPES.forEach(def=>{
    const n=flavorTotal(rec,def.tortilla,def.code);
    const q=r[def.key]||{};
    def.fields.forEach(f=>{ out[f]=(out[f]||0)+n*num(q[f]); });
  });
  Object.keys(out).forEach(f=>{ out[f]=rd(out[f]); });
  return out;
}
/* Explosión de un inventario: si ya se confirmó una, se muestran los
   valores confirmados (quedan guardados con el inventario, borrador e
   historial); si no, se calculan en vivo de las tortillas contadas. */
function explosionOf(rec){
  if(rec&&rec.explosion&&rec.explosion.confirmed){
    const out={};
    Object.keys(rec.explosion).forEach(k=>{ if(k!=="confirmed") out[k]=num(rec.explosion[k]); });
    return out;
  }
  return explosionTotals(rec);
}
/* Desglose de la explosión por pizza: un bloque por cada combinación
   con receta que tenga al menos 1 pizza contada, con sus insumos según
   la receta (solo los que le corresponden a esa pizza). Los tipos con
   0 pizzas no salen. Usa los mismos valores que el total (en vivo). */
function explosionBreakdown(rec){
  const r=recipesOf(cfgFor(rec));
  const rd=v=>Math.round(v*1000)/1000;
  const out=[];
  RECIPES.forEach(def=>{
    const n=flavorTotal(rec,def.tortilla,def.code);
    if(n<=0) return;
    const q=r[def.key]||{};
    const vals={};
    def.fields.forEach(f=>{ vals[f]=rd(n*num(q[f])); });
    out.push({key:def.key,label:def.label,n:n,fields:def.fields.slice(),vals:vals});
  });
  return out;
}
function hasData(rec,pid){
  if(invTotal(rec,pid)!==0) return true;
  if(num(rec.kardex&&rec.kardex[pid])!==0) return true;
  const fl=rec.flavors&&rec.flavors[pid]; if(fl&&Object.keys(fl).some(k=>num(fl[k])!==0)) return true;
  if(num(rec.dev&&rec.dev[pid])!==0) return true;
  if(num(rec.devmer&&rec.devmer[pid])!==0) return true;
  return false;
}
function countedInPart(rec,part){
  let n=0;
  PRODUCTS.forEach(p=>{ if(partTotal(rec,p.id,part)!==0) n++; });
  return n;
}
"use strict";
/* ============ Navegación ============ */
/* Posición de scroll por pestaña: al salir de una pestaña se guarda dónde se
   quedó, y al volver se restaura (no sube hasta arriba). Si una pestaña no
   tiene posición guardada, empieza arriba como siempre. */
const scrollPos={};
function show(view){
  const prevIdx=["count","sheet","history","config"].indexOf(ui.view);
  const nextIdx=["count","sheet","history","config"].indexOf(view);
  scrollPos[ui.view]=window.scrollY;
  ui.view=view;
  document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.view===view));
  ["count","sheet","history","config"].forEach(v=>{
    document.getElementById("view-"+v).hidden=(v!==view);
  });
  if(view==="count") renderCount();
  if(view==="sheet") renderSheet();
  if(view==="history") renderHistory();
  if(view==="config"){ setCfgBaseline(); renderConfig(); }
  const viewEl=document.getElementById("view-"+view);
  if(viewEl){ viewEl.classList.remove("view-anim-fwd","view-anim-back"); void viewEl.offsetWidth; viewEl.classList.add(nextIdx>=prevIdx?"view-anim-fwd":"view-anim-back"); }
  /* La navegación rápida (slider + botones flotantes) solo se ve
     mientras se está contando (hay borrador); en el encabezado de
     Nuevo inventario y en Hoja, Historial y Configuración se esconde. */
  updateQuickNav();
  window.scrollTo(0,scrollPos[view]||0);
  updateThumb();
}

document.getElementById("nav").addEventListener("click",e=>{
  const b=e.target.closest("button[data-view]");
  if(!b) return;
  /* Tocar la pestaña en la que ya estás: sube hasta el principio. */
  if(b.dataset.view===ui.view){ window.scrollTo({top:0,behavior:"smooth"}); return; }
  confirmCfgExit(()=>show(b.dataset.view));
});


function bindDiscard(){
  const b=document.getElementById("btn-discard");
  if(b) b.addEventListener("click",()=>{
    showConfirmModal("Descartar borrador","¿Descartar el borrador? Se perderá el conteo sin guardar.",()=>{ S.draft=null; save(); lockRelease(); show("count"); });
  });
}

/* ============ Navegación rápida en Contar ============
   Dos botones flotantes en la esquina inferior derecha (↑ arriba,
   ↓ abajo, con desplazamiento suave) y un slider vertical en el
   borde derecho con un pulgar arrastrable. El pulgar refleja la
   posición actual del scroll; al arrastrarlo la página se desplaza
   en proporción. En las partes 1 y 2 el desplazamiento se detiene
   (snap) en cada sección de productos (Cajas, Tortillas,
   Ingredientes, Salsas, Aderezos, Refrescos, Desechables) y la
   página salta a su encabezado; en la Explosión (parte 3) no hay
   secciones y el desplazamiento es continuo. Funciona con el dedo
   (eventos Pointer, con touch-action:none para que el navegador no
   se quede con el gesto). El slider va centrado en el borde derecho
   y los botones abajo a la derecha, para que no se solapen. */
const quicknavEl=document.getElementById("quicknav");
/* La navegación rápida solo se muestra mientras se está contando
   (vista Contar con borrador activo); en el encabezado de Nuevo
   inventario no debe aparecer. */
function updateQuickNav(){
  document.getElementById("quicknav").hidden=!(ui.view==="count"&&S.draft);
}
const sliderEl=document.getElementById("scrollslider");
const thumbEl=document.getElementById("scroll-thumb");
function maxScroll(){ return Math.max(0,document.documentElement.scrollHeight-window.innerHeight); }
function updateThumb(){
  const ms=maxScroll();
  const range=Math.max(0,sliderEl.clientHeight-thumbEl.offsetHeight);
  const ratio=ms>0?window.scrollY/ms:0;
  thumbEl.style.top=Math.round(ratio*range)+"px";
}
/* El encabezado de conteo (#count-head) va pegado justo debajo de
   #topbar: su altura se mide aquí (la barra cambia con el ancho de la
   pantalla) y se guarda en la variable --count-head-top. Si no hay
   encabezado de conteo en pantalla no se hace nada. */
function updateCountHeadTop(){
  const ch=document.getElementById("count-head");
  if(!ch) return;
  const top=document.getElementById("topbar");
  document.documentElement.style.setProperty("--count-head-top",(top?top.offsetHeight:0)+"px");
}
/* Paradas del slider: el encabezado de cada sección del conteo, con
   su posición de scroll (descontando los dos encabezados fijos —
   #topbar y #count-head — para que el título de la sección no quede
   tapado). */
function sectionStops(){
  const top=document.getElementById("topbar");
  const ch=document.getElementById("count-head");
  const off=(top?top.offsetHeight:0)+(ch?ch.offsetHeight:0);
  const ms=maxScroll();
  return Array.from(document.querySelectorAll("#view-count h3.sec")).map(h=>({
    name:h.textContent.trim(),
    y:Math.max(0,Math.min(ms,h.offsetTop-off))
  }));
}
function nearestStop(y){
  const stops=sectionStops();
  if(!stops.length) return y;
  let best=stops[0],bd=Math.abs(y-stops[0].y);
  stops.forEach(s=>{ const d=Math.abs(y-s.y); if(d<bd){bd=d;best=s;} });
  return best.y;
}
window.addEventListener("scroll",updateThumb,{passive:true});
window.addEventListener("resize",updateThumb);
window.addEventListener("resize",updateCountHeadTop);
document.getElementById("btn-scroll-top").addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
document.getElementById("btn-scroll-bottom").addEventListener("click",()=>window.scrollTo({top:maxScroll(),behavior:"smooth"}));
let dragStartY=0,dragStartScroll=0,dragging=false;
thumbEl.addEventListener("pointerdown",e=>{
  dragging=true; dragStartY=e.clientY; dragStartScroll=window.scrollY;
  if(e.pointerId!=null&&thumbEl.setPointerCapture){ try{thumbEl.setPointerCapture(e.pointerId);}catch(_){} }
  e.preventDefault();
});
thumbEl.addEventListener("pointermove",e=>{
  if(!dragging) return;
  const ms=maxScroll();
  const range=Math.max(1,sliderEl.clientHeight-thumbEl.offsetHeight);
  let y=dragStartScroll+(e.clientY-dragStartY)*(ms/range);
  y=Math.max(0,Math.min(ms,y));
  if(ui.part!==3) y=nearestStop(y);
  window.scrollTo(0,y);
});
thumbEl.addEventListener("pointerup",()=>{dragging=false;});
thumbEl.addEventListener("pointercancel",()=>{dragging=false;});

/* ============ Vista Contar ============ */
/* Devolución / merma por producto (todos los productos, que ahora tienen
   columna Dev/Mer en la hoja): el check marca si el producto tiene
   devolución; al marcarlo aparece el campo de cantidad. La cantidad va a
   rec.devmer[pid] — LA MISMA fuente que el campo manual de Dev/Mer de la
   hoja — así se puede poner o quitar desde el conteo o desde la hoja y
   siempre coincide. devOpen recuerda (solo en pantalla) los productos
   cuyo check se marcó pero aún no tienen cantidad escrita. La DEV de
   tortillas (manual) y las cajas vacías (DEV de cajas) son mecanismos
   aparte y siguen como estaban, junto al check. */
const devOpen=new Set();
/* Tarjetas de tortilla plegables: tortOpen guarda (solo en pantalla) qué
   tipos de tortilla están desplegados; por defecto todos empiezan
   plegados. El contador dice cuántas especialidades ya tienen datos
   en esta parte (una especialidad cuenta cuando tiene cajas o sueltas,
   aunque sea 0). */
const tortOpen=new Set();
function tortFlavorsDone(rec,pid,part){
  const d=(rec.parts[String(part)]&&rec.parts[String(part)][pid])||{};
  const fl=d.flavors||{};
  return flavorsOf(pid).filter(f=>{
    const v=fl[f.code]||{};
    return (v.cajas!=null&&v.cajas!=="")||(v.sueltas!=null&&v.sueltas!=="");
  }).length;
}
function tortCountText(pid,part){
  if(pid==="tortilla-canelo") return "Solo cajas y sueltas";
  return tortFlavorsDone(S.draft,pid,part)+"/"+flavorsOf(pid).length+" especialidades";
}
function devRowHtml(pid){
  const p=PRODUCTS.find(x=>x.id===pid);
  if(!p) return "";
  const dm=S.draft.devmer&&S.draft.devmer[pid];
  const open=num(dm)!==0||devOpen.has(pid);
  return '<div class="devrow"><label class="check"><input type="checkbox" data-devcheck="'+pid+'"'+(open?" checked":"")+'> ¿Devolución / merma?</label>'
    +'<label class="devqty"'+(open?"":" hidden")+'>Cantidad devuelta ('+esc(p.um)+')<input type="number" min="0" step="0.001" inputmode="decimal" data-devqty="'+pid+'" value="'+esc(dm==null?"":dm)+'"></label></div>';
}
function countInputsHtml(pid,part){
  /* Al editar un inventario guardado, los campos usan la foto de config
     de ese inventario (p. ej. la bolsa de queso de 5 kg), no la config
     actual, para que lo que se ve al contar coincida con los totales. */
  const fullCfg=cfgFor(S.draft);
  const cfg=fullCfg[pid];
  const d=(S.draft.parts[String(part)]&&S.draft.parts[String(part)][pid])||{};
  const v=(f)=>esc(d[f]==null?"":d[f]);
  const p=PRODUCTS.find(x=>x.id===pid);
  // Las cajas no se cuentan a mano: se calculan solas de las tortillas.
  // Lo único que se pide aquí son las cajas vacías (cajas sin tortillas)
  // de ese tamaño, en esta parte; se suman al INV de la caja.
  if(pid==="caja-familiar-qp"||pid==="caja-chica"){
    const which=pid==="caja-familiar-qp"?"Tortilla Familiar y Tortilla Sartén":"Tortilla Chica y Tortilla Canelo";
    const label=pid==="caja-familiar-qp"?"Cajas vacías familiares":"Cajas vacías chicas";
    return '<div class="fields"><label>'+label+'<input type="number" min="0" step="1" inputmode="numeric" data-pid="'+pid+'" data-field="vacias" data-part="'+part+'" value="'+v("vacias")+'"></label></div>'
      +'<div class="hint">Se calcula sola de las tortillas ('+which+') de ambas partes, más las cajas vacías. Total: <b data-cajas-tot="'+pid+'">'+fmt(invTotal(S.draft,pid))+'</b> cajas.</div>';
  }
  // El canelo es un postre sin especialidades ni queso: solo Cajas +
  // Sueltas, sin tabla de especialidades (1 por caja). La Sartén sí
  // sigue con su tabla de especialidades.
  if(p&&p.sec==="TORTILLAS"&&cfg.group==="contable"&&cfg.inPackage&&pid!=="tortilla-canelo"){
    let h='<div class="flv-grid">';
    flavorsOf(pid).forEach(f=>{
      const fl=(d.flavors&&d.flavors[f.code])||{};
      const pb=tortillaPerBox(pid,f.code,fullCfg);
      h+='<div class="flv-row"><span class="flv-name"><b>'+f.code+'</b> '+esc(f.name)+' <span class="um">×'+fmt(pb)+'</span></span>'
        +'<label>Cajas<input type="number" min="0" step="1" inputmode="numeric" data-pid="'+pid+'" data-flavor="'+f.code+'" data-field="cajas" data-part="'+part+'" value="'+esc(fl.cajas==null?"":fl.cajas)+'"></label>'
        +'<label>Sueltas<input type="number" min="0" step="1" inputmode="numeric" data-pid="'+pid+'" data-flavor="'+f.code+'" data-field="sueltas" data-part="'+part+'" value="'+esc(fl.sueltas==null?"":fl.sueltas)+'"></label>'
        +'<span class="flv-tot" data-flv-tot="'+pid+':'+f.code+'">'+fmt(flavorPartTotal(S.draft,pid,part,f.code))+'</span></div>';
    });
    h+='</div><div class="hint"><b data-boxes-tot="'+pid+'">'+boxesPartTotal(S.draft,pid,part)+'</b> cajas en esta parte · Sin quesear ×'+fmt(tortillaPerBox(pid,"C",fullCfg))+' por caja; con especialidad ×'+fmt(tortillaPerBox(pid,"Q",fullCfg))+' por caja. Cada caja es de una sola especialidad.</div>';
    return h;
  }
  // Pesar bolsa: cajas completas (sin pesar) + peso del paquete suelto,
  // que se divide entre el peso por pieza y se redondea a piezas enteras.
  if(cfg.group==="contable"&&cfg.inPackage&&cfg.weighBag){
    const qpp=num(cfg.qtyPerPackage);
    const wpp=num(cfg.weightPerPiece)>0?num(cfg.weightPerPiece):0.009;
    return '<div class="fields">'
      +'<label>Cajas (de '+fmt(qpp)+' sobres)<input type="number" min="0" step="1" inputmode="numeric" data-pid="'+pid+'" data-field="cajas" data-part="'+part+'" value="'+v("cajas")+'"></label>'
      +'<label>Peso del paquete suelto (kg)<input type="number" min="0" step="0.001" inputmode="decimal" data-pid="'+pid+'" data-field="pesoBolsa" data-part="'+part+'" value="'+v("pesoBolsa")+'"></label>'
      +'</div>'
      +'<div class="hint">Total: <b data-weigh-tot="'+pid+'">'+fmt(partTotal(S.draft,pid,part))+'</b> sobres = cajas × '+fmt(qpp)+' + peso / '+fmt(wpp)+' kg (redondeado).</div>';
  }
  if(cfg.group==="contable"&&cfg.inPackage){
    const noQty=num(cfg.qtyPerPackage)<=0;
    return '<div class="fields">'
      +'<label>Cajas / paquetes'+(noQty?' <span class="hint">(configura la cantidad por paquete)</span>':'')+'<input type="number" min="0" step="1" inputmode="numeric" data-pid="'+pid+'" data-field="cajas" data-part="'+part+'" value="'+v("cajas")+'" '+(noQty?"disabled":"")+'>'+(noQty?"":"")+'</label>'
      +'<label>Sueltas<input type="number" min="0" step="1" inputmode="numeric" data-pid="'+pid+'" data-field="sueltas" data-part="'+part+'" value="'+v("sueltas")+'"></label>'
      +'</div>'
      +'<div class="hint">Total: '+num(cfg.qtyPerPackage)+' por caja × cajas + sueltas.</div>';
  }
  if(cfg.group==="contable"){
    return '<div class="fields"><label>Piezas<input type="number" min="0" step="1" inputmode="numeric" data-pid="'+pid+'" data-field="piezas" data-part="'+part+'" value="'+v("piezas")+'"></label></div>';
  }
  const types=bagTypesOf(cfg);
  const unit=cfg.envUnit||"kg";
  const hasBags=types.some(t=>num(t.size)>0);
  let h='<div class="fields">';
  types.forEach((ty,i)=>{
    const label=ty.name?esc(ty.name):("de "+fmt(num(ty.size))+" "+unit);
    const val=Array.isArray(d.bolsas)?(d.bolsas[i]==null?"":d.bolsas[i]):"";
    h+='<label>Paquetes '+label+'<input type="number" min="0" step="1" inputmode="numeric" data-pid="'+pid+'" data-field="bolsas" data-bag-idx="'+i+'" data-part="'+part+'" value="'+esc(val)+'" '+(num(ty.size)<=0?"disabled":"")+'>'+'</label>';
  });
  h+='<label>Kg sueltos (opcional)<input type="number" min="0" step="0.001" inputmode="decimal" data-pid="'+pid+'" data-field="sueltos" data-part="'+part+'" value="'+v("sueltos")+'"></label>';
  if(cfg.useTare&&Number(part)===2){
    h+='<label>Peso en báscula (con recipiente)<input type="number" min="0" step="0.001" inputmode="decimal" data-pid="'+pid+'" data-field="bascula" data-part="'+part+'" value="'+v("bascula")+'"></label>';
  }
  h+='</div>';
  let hintTxt="Total: ";
  if(types.length) hintTxt+=types.map(ty=>{const nm=ty.name?ty.name:("paquetes de "+fmt(num(ty.size))+" "+unit);return nm+" × su peso";}).join(" + ")+" + kg sueltos";
  else hintTxt+="kg sueltos";
  if(cfg.useTare){
    if(Number(part)===2) hintTxt+=' + (báscula − recipiente '+fmt(num(cfg.tareWeight))+' kg)';
    else hintTxt+=' · La báscula con recipiente se pesa solo en cocina';
  }
  h+='<div class="hint">'+hintTxt+'.</div>';
  if(!hasBags) h+='<div class="hint">Configura los tipos de paquete en Configuración para poder contar paquetes.</div>';
  return h;
}
/* Pestañas de los 4 pasos del conteo (1 Cuarto frío, 2 Cocina,
   3 Explosión, 4 Kardex). `on` marca la activa. */
function partTabsHtml(on){
  const btn=(n,label)=>'<button data-part="'+n+'" class="'+(on===n?"on":"")+'"><span class="ptn">'+n+'</span><span class="ptt">'+label+'</span></button>';
  return btn(1,"Cuarto frío")+btn(2,"Cocina")+btn(3,"Explosión")+btn(4,"Kardex")+btn(5,"Final");
}
/* Reinicia la animación de transición del contenido de Contar. Se llama
   solo al cambiar de paso (pestañas, botones Siguiente/Volver,
   confirmar, empezar conteo), no en cada render. */
function stepAnim(){
  const el=document.getElementById("view-count");
  el.classList.remove("step-anim");
  void el.offsetWidth;
  el.classList.add("step-anim");
}
/* Mensaje que acompaña la transición a cada paso del conteo. */
function stepMsg(part){
  return {1:"Trasladando al cuarto frío",2:"Trasladando a la cocina",3:"Calculando explosión",4:"Trasladando al kardex",5:"Revisando final"}[part]||"";
}
let _lastStepPart=null;
function showStepOverlay(msg,dir){
  const ov=document.getElementById("step-overlay");
  const m=document.getElementById("step-overlay-msg");
  if(!ov||!m) return;
  m.textContent=msg||"";
  const dd=ov.querySelector(".step-dots");
  if(dd){ dd.classList.remove("dir-left","dir-right"); void dd.offsetWidth; dd.classList.add(dir==="left"?"dir-left":"dir-right"); }
  const tabs=document.querySelector("#count-head .parttabs")||document.getElementById("count-head");
  if(tabs){ try{ const r=tabs.getBoundingClientRect(); ov.style.top=Math.max(0,Math.round(r.bottom))+"px"; }catch(e){} }
  ov.hidden=false;
  clearTimeout(showStepOverlay._t);
  showStepOverlay._t=setTimeout(()=>{ ov.hidden=true; },950);
}
function stepTransition(part){
  const msg=stepMsg(part);
  if(!msg) return;
  const dir=(_lastStepPart!=null&&part<_lastStepPart)?"left":"right";
  _lastStepPart=part;
  showStepOverlay(msg,dir);
}
function renderCount(){
  migrateDraftCfg();
  const el=document.getElementById("view-count");
  updateQuickNav();
  if(S.draft){ S.draft._part=ui.part; }
  if(!S.draft){
    devOpen.clear();
    tortOpen.clear();
    el.innerHTML='<h2>Nuevo inventario del día</h2>'
      +'<div class="card">'
      +'<label class="f">Sucursal</label><input type="text" id="h-sucursal" placeholder="Viene de tu cuenta" value="'+esc(S.prefs.sucursal)+'" readonly>'
      +'<label class="f">Turno</label><input type="text" id="h-turno" placeholder="Ej. Matutino" value="'+esc(S.prefs.turno)+'">'
      +'<label class="f">Hecho por</label><input type="text" id="h-hechopor" placeholder="Ej. Juan" value="'+esc(S.prefs.hechoPor||"")+'">'
      +'<div class="grid2"><div><label class="f">Fecha</label><input type="date" id="h-fecha" value="'+esc(isoDate(new Date()))+'"></div>'
      +'<div><label class="f">Hora</label><input type="time" id="h-hora" value="'+esc(hhmm(new Date()))+'"></div></div>'
      +'<button class="btn primary" id="btn-start">Empezar conteo → Cuarto frío</button>'
      +'<p class="note">Antes de contar, revisa en <b>Configuración</b> que cada insumo tenga su método de conteo (paquetes, pesar paquete, envases y recipientes).</p></div>';
    document.getElementById("btn-start").addEventListener("click",()=>{
      const suc=document.getElementById("h-sucursal").value.trim();
      const tur=document.getElementById("h-turno").value.trim();
      /* Sucursal y turno se configuran una vez: si todavía no hay nada
         guardado (primera vez), lo que se escriba aquí se guarda como valor
         por defecto para los próximos inventarios. Si ya hay algo guardado,
         un cambio aquí vale solo para este inventario (no lo sobrescribe). */
      if(!S.prefs.sucursal&&suc) S.prefs.sucursal=suc;
      if(!S.prefs.turno&&tur) S.prefs.turno=tur;
      /* El nombre de quien hace el inventario cambia según la persona:
         se guarda siempre para que la próxima vez ya venga llenado. */
      const hp=document.getElementById("h-hechopor").value.trim();
      S.prefs.hechoPor=hp;
      startNewInventory(suc,tur,hp,document.getElementById("h-fecha").value||isoDate(new Date()),document.getElementById("h-hora").value||hhmm(new Date()));
    });
    if(!S.prefs.guideSeen) showGuide(0);
    updateThumb();
    return;
  }
  const part=ui.part;
  // Pasos 3 y 4 del conteo: la Explosión y la confirmación del kardex,
  // después de las dos partes de conteo.
  if(part===3){ renderExplosion(); return; }
  if(part===4){ renderKardex(); return; }
  if(part===5){ renderConfirmacion(); return; }
  const partName=part===1?"Cuarto frío":"Cocina";
  const unconfigured=PRODUCTS.filter(p=>cfgActive(p.id)&&S.cfg[p.id].group==="nocontable"&&!bagTypesOf(S.cfg[p.id]).some(t=>num(t.size)>0)).length;
  let h='<div id="count-head"><div class="count-head-row"><h2>Conteo · '+partName+'</h2><button class="btn ghost btn-discard-top" id="btn-discard">Descartar borrador</button></div>'
    +'<div class="parttabs">'+partTabsHtml(part)+'</div>'
    +'<p class="muted">'+esc(S.draft.header.sucursal||"Sin sucursal")+' · '+esc(fechaLarga(S.draft.header.fecha))+(S.draft.header.hora?(' · '+esc(hora12(S.draft.header.hora))):"")+(S.draft.header.turno?(' · '+esc(S.draft.header.turno)):"")+(S.draft.header.hechoPor?' · por '+esc(S.draft.header.hechoPor):'')+' · <span id="count-progress"></span>'+lockBadgeHtml()+'</p>'
    +'<div class="secchips">'+SECTIONS.map((s,i)=>'<button class="secchip" data-secjump="'+i+'">'+esc(s)+'</button>').join("")+'</div></div>'
    +'<div class="card" style="background:#ffffff;border:2px solid #FFB65E"><p style="margin:0;font-weight:700;color:#00729B">Anota aquí todo lo que hay en el '+(part===1?'cuarto frío':'área de la cocina')+', insumo por insumo.</p></div>'
    +(unconfigured?'<p class="hint">⚠️ '+unconfigured+' insumo(s) sin tamaño de envase — configúralos en Configuración para poder contar paquetes.</p>':"")
    +'<div id="count-list">';
  SECTIONS.forEach(sec=>{
    h+='<h3 class="sec" data-resumen-sec="'+sec+'">'+sec+'</h3>';
    let list=PRODUCTS.filter(p=>p.sec===sec&&cfgActive(p.id));
    /* En el conteo, el canelo va después de la sartén (es un postre y
       se cuenta distinto: solo cajas y sueltas). En el Resumen y en la
       hoja impresa el orden sigue como en la hoja de papel. */
    if(sec==="TORTILLAS"){
      const order=["tortilla-familiar","tortilla-chica","tortilla-sarten","tortilla-canelo"];
      list=list.slice().sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
    }
    list.forEach(p=>{
      if(p.sec==="TORTILLAS"){
        const open=tortOpen.has(p.id);
        h+='<div class="prod" data-prod="'+p.id+'"><div class="prod-head tort-head" data-tort-toggle="'+p.id+'"><span><b>'+esc(p.name)+'</b> <span class="um">'+esc(p.um)+'</span><span class="tort-count" data-tort-count="'+p.id+'">'+tortCountText(p.id,part)+'</span></span><span class="tort-right"><span class="tot" data-tot="'+p.id+'">'+fmt(partTotal(S.draft,p.id,part))+' <small>'+esc(p.um)+'</small></span><span class="tort-chev">'+(open?"▾":"▸")+'</span></span></div>'
          +'<div class="tort-body"'+(open?"":" hidden")+'>'+countInputsHtml(p.id,part)+devRowHtml(p.id)+'</div></div>';
      } else {
        h+='<div class="prod" data-prod="'+p.id+'"><div class="prod-head"><span><b>'+esc(p.name)+'</b> <span class="um">'+esc(p.um)+'</span></span><span class="tot" data-tot="'+p.id+'">'+fmt(partTotal(S.draft,p.id,part))+' <small>'+esc(p.um)+'</small></span></div>'
          +countInputsHtml(p.id,part)+devRowHtml(p.id)+'</div>';
      }
    });
  });
  h+='</div>';
  if(part===1) h+='<button class="btn primary" id="btn-next-part">Siguiente: Cocina →</button>';
  else h+='<button class="btn primary" id="btn-to-explosion">Siguiente: Explosión →</button>';
  h+='<button class="btn secondary" id="btn-view-sheet">Ver hoja (con lo que llevo)</button>';
  el.innerHTML=h;
  updateCountHeadTop();
  el.querySelectorAll("[data-tort-toggle]").forEach(hd=>hd.addEventListener("click",()=>{
    const pid=hd.dataset.tortToggle;
    if(tortOpen.has(pid)) tortOpen.delete(pid); else tortOpen.add(pid);
    renderCount();
  }));
  el.querySelectorAll(".parttabs button").forEach(b=>b.addEventListener("click",()=>{const np=parseInt(b.dataset.part,10);if(np!==ui.part){ui.part=np;renderCount();stepAnim();stepTransition(np);}}));
  el.querySelectorAll("[data-secjump]").forEach(b=>b.addEventListener("click",()=>{
    const st=sectionStops()[parseInt(b.dataset.secjump,10)];
    if(st) window.scrollTo({top:st.y,behavior:"smooth"});
  }));
  const nb=document.getElementById("btn-next-part");
  if(nb) nb.addEventListener("click",()=>{ui.part=2;save();renderCount();stepAnim();stepTransition(2);window.scrollTo(0,0);});
  const te=document.getElementById("btn-to-explosion");
  if(te) te.addEventListener("click",()=>{ui.part=3;save();renderCount();stepAnim();stepTransition(3);window.scrollTo(0,0);});
  document.getElementById("btn-view-sheet").addEventListener("click",()=>{ui.histId=null;save();show("sheet");});
  document.getElementById("btn-discard").addEventListener("click",()=>{
    showConfirmModal("Descartar borrador","¿Descartar el borrador de este conteo? Se pierde lo capturado.",()=>{S.draft=null;save();lockRelease();renderCount();});
  });
  updateCountProgress();
  updateThumb();
}
function updateCountProgress(){
  const el=document.getElementById("count-progress");
  if(!el||!S.draft) return;
  const part=ui.part;
  el.textContent="Contados en esta parte: "+countedInPart(S.draft,part)+"/"+PRODUCTS.length;
  document.querySelectorAll("[data-tot]").forEach(sp=>{
    const pid=sp.dataset.tot;
    const p=PRODUCTS.find(x=>x.id===pid);
    sp.innerHTML=fmt(partTotal(S.draft,pid,part))+" <small>"+esc(p.um)+"</small>";
  });
  document.querySelectorAll("[data-tort-count]").forEach(sp=>{
    sp.textContent=tortCountText(sp.dataset.tortCount,part);
  });
  document.querySelectorAll("[data-flv-tot]").forEach(sp=>{
    const i=sp.dataset.flvTot.indexOf(":");
    const pid=sp.dataset.flvTot.slice(0,i), code=sp.dataset.flvTot.slice(i+1);
    sp.textContent=fmt(flavorPartTotal(S.draft,pid,part,code));
  });
  document.querySelectorAll("[data-boxes-tot]").forEach(sp=>{
    sp.textContent=boxesPartTotal(S.draft,sp.dataset.boxesTot,part);
  });
  document.querySelectorAll("[data-cajas-tot]").forEach(sp=>{
    sp.textContent=fmt(invTotal(S.draft,sp.dataset.cajasTot));
  });
  document.querySelectorAll("[data-weigh-tot]").forEach(sp=>{
    sp.textContent=fmt(partTotal(S.draft,sp.dataset.weighTot,part));
  });
}

/* ============ Pantalla Explosión ============
   Paso 3 del conteo: aparece después de contar las DOS partes (cuarto
   frío y cocina), como pantalla propia del flujo de conteo. Ya viene
   prellenada con lo que calcula la app (los insumos de las tortillas
   contadas), solo para que el usuario lo lea y lo confirme. Al
   confirmar, los valores quedan guardados con el inventario (borrador
   e historial) y se muestran en el tercer tercio de la hoja y del PDF.
   Si se cambia el conteo (o una receta) después de confirmar, la
   pantalla avisa y al confirmar de nuevo se actualiza. */
function renderExplosion(){
  const el=document.getElementById("view-count");
  const rec=S.draft;
  const tot=explosionTotals(rec);
  const brk=explosionBreakdown(rec);
  const stored=rec.explosion&&rec.explosion.confirmed?rec.explosion:null;
  const differs=stored&&Object.keys(tot).some(f=>Math.abs(num(stored[f])-tot[f])>0.0005);
  const countedHtml=brk.length?brk.map(b=>esc(b.label)+' ×'+fmt(b.n)).join(' · '):'Sin pizzas con receta contadas.';
  const totRows=Object.keys(RECIPE_FIELDS).filter(f=>num(tot[f])>0).map((f,i)=>'<div class="prod-head"'+(i===0?' style="margin-top:8px"':'')+'><span><b>'+esc(RECIPE_FIELDS[f])+'</b> <span class="um">KG</span></span><span class="tot" data-expl-tot="'+f+'">'+fmt(tot[f])+' <small>kg</small></span></div>').join("");
  const brkHtml=brk.length?'<div class="card"><p class="muted"><b>Por pizza</b></p>'+brk.map(b=>{
    return '<div class="expl-brk" data-expl-brk="'+b.key+'"><div class="prod-head"><span><b>'+esc(b.label)+'</b> <span class="um">'+fmt(b.n)+' pizza'+(b.n===1?"":"s")+'</span></span></div>'
      +b.fields.map(f=>'<div class="prod-head"><span>'+RECIPE_FIELDS[f]+' <span class="um">KG</span></span><span class="tot">'+fmt(b.vals[f])+' <small>kg</small></span></div>').join("")+'</div>';
  }).join("")+'</div>':"";
  const hdrE=S.draft.header||{};
  let h='<div id="count-head"><div class="count-head-row"><h2>Explosión</h2><button class="btn ghost btn-discard-top" id="btn-discard">Descartar borrador</button></div>'
    +'<div class="parttabs">'+partTabsHtml(3)+'</div>'
    +'<p class="muted">'+esc(hdrE.sucursal||"Sin sucursal")+' · '+esc(fechaLarga(hdrE.fecha||""))+(hdrE.hora?(' · '+esc(hora12(hdrE.hora))):"")+(hdrE.turno?(' · '+esc(hdrE.turno)):"")+(hdrE.hechoPor?(' · por '+esc(hdrE.hechoPor)):"")+'</p></div>'
    +'<div class="card" style="background:#ffffff;border:2px solid #FFB65E"><p style="margin:0;font-weight:700;color:#00729B">Insumos que se usaron para las pizzas que quedaron en el inventario, según las recetas. Ya viene calculado: solo léelo y confírmalo.</p></div>'
    +'<div class="card"><p class="muted" style="margin:0"><b>Pizzas contadas</b><br>'+countedHtml+'</p></div>'
    +brkHtml
    +'<div class="card"><p class="muted"><b>Total</b></p>'
    +(totRows||'<p class="muted">Sin insumos: no hay pizzas con receta contadas.</p>')+'</div>'
    +(differs?'<p class="hint">⚠️ Cambiaste el conteo (o una receta) después de confirmar: al confirmar de nuevo se actualiza con los valores de arriba.</p>':"")
    +(stored&&!differs?'<p class="note">Ya confirmada con estos valores.</p>':"")
    +'<button class="btn primary" id="btn-confirm-explosion">✓ Confirmar explosión</button>'
    +'<button class="btn secondary" id="btn-back-part2">← Volver a contar (Cocina)</button>';
  el.innerHTML=h;
  updateCountHeadTop();
  el.querySelectorAll(".parttabs button").forEach(b=>b.addEventListener("click",()=>{const np=parseInt(b.dataset.part,10);if(np!==ui.part){ui.part=np;renderCount();stepAnim();stepTransition(np);}}));
  document.getElementById("btn-confirm-explosion").addEventListener("click",()=>{
    S.draft.explosion={...tot,confirmed:true};
    save(); ui.part=4; renderCount(); stepAnim(); stepTransition(4); window.scrollTo(0,0);
  });
  document.getElementById("btn-back-part2").addEventListener("click",()=>{ui.part=2;renderCount();stepAnim();stepTransition(2);window.scrollTo(0,0);});
  bindDiscard();
  updateThumb();
}

/* ============ Pantalla Confirmar Kardex ============
   Paso 4 del conteo: después de la Explosión. Lista todos los
   productos por sección con su INV (calculado de lo contado) y un
   campo para escribir el kardex (lo que marca el sistema); el DIF
   (INV − KARDEX) se actualiza en vivo al escribir. Escribe en la
   misma fuente que la hoja (S.draft.kardex[pid]), así que lo
   confirmado aquí sale en la Hoja final y el PDF, y sigue siendo
   editable desde la hoja. */
function renderKardex(){
  const el=document.getElementById("view-count");
  const rec=S.draft;
  let h='<div id="count-head"><div class="count-head-row"><h2>Confirmar Kardex</h2><button class="btn ghost btn-discard-top" id="btn-discard">Descartar borrador</button></div>'
    +'<div class="parttabs">'+partTabsHtml(4)+'</div>'
    +'<p class="muted">'+esc(rec.header.sucursal||"Sin sucursal")+' · '+esc(fechaLarga(rec.header.fecha))+(rec.header.hora?(' · '+esc(hora12(rec.header.hora))):"")+(rec.header.turno?(' · '+esc(rec.header.turno)):"")+(rec.header.hechoPor?' · por '+esc(rec.header.hechoPor):'')+'</p>'
    +'<div class="secchips">'+SECTIONS.map((s,i)=>'<button class="secchip" data-secjump="'+i+'">'+esc(s)+'</button>').join("")+'</div></div>'
    +'<div class="card" style="background:#ffffff;border:2px solid #FFB65E"><p style="margin:0;font-weight:700;color:#00729B">Escribe el kardex de cada producto (lo que marca el sistema).<br>El DIF se calcula solo: INV − KARDEX.</p></div>'
    +'<div id="kardex-list">';
  SECTIONS.forEach(sec=>{
    h+='<h3 class="sec" data-resumen-sec="'+sec+'">'+sec+'</h3>';
    let list=PRODUCTS.filter(p=>p.sec===sec&&cfgActive(p.id));
    if(sec==="TORTILLAS"){
      const order=["tortilla-familiar","tortilla-chica","tortilla-sarten","tortilla-canelo"];
      list=list.slice().sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
    }
    list.forEach(p=>{
      const k=num(rec.kardex&&rec.kardex[p.id]);
      h+='<div class="prod" data-prod="'+p.id+'"><div class="prod-head"><span><b>'+esc(p.name)+'</b> <span class="um">'+esc(p.um)+'</span></span><span class="tot">'+fmt(invTotal(rec,p.id))+' <small>'+esc(p.um)+'</small></span></div>'
        +'<div class="fields"><label>Kardex<input type="number" step="0.001" inputmode="decimal" data-kardex="'+p.id+'" value="'+(k===0?"":esc(fmt(k)))+'"></label>'
        +'<label>DIF<span class="tot" data-kdif="'+p.id+'">'+fmt(difOf(rec,p.id))+'</span></label></div></div>';
    });
  });
  h+='</div>'
    +'<button class="btn primary" id="btn-to-confirm">Siguiente: Final →</button>'
    +'<button class="btn secondary" id="btn-view-sheet-kardex">Ver hoja final →</button>'
    +'<button class="btn secondary" id="btn-back-explosion">← Volver a Explosión</button>';
  el.innerHTML=h;
  updateCountHeadTop();
  el.querySelectorAll(".parttabs button").forEach(b=>b.addEventListener("click",()=>{const np=parseInt(b.dataset.part,10);if(np!==ui.part){ui.part=np;renderCount();stepAnim();stepTransition(np);}}));
  el.querySelectorAll("[data-secjump]").forEach(b=>b.addEventListener("click",()=>{
    const st=sectionStops()[parseInt(b.dataset.secjump,10)];
    if(st) window.scrollTo({top:st.y,behavior:"smooth"});
  }));
  document.getElementById("btn-to-confirm").addEventListener("click",()=>{save();ui.part=5;renderCount();stepAnim();stepTransition(5);window.scrollTo(0,0);});
  document.getElementById("btn-view-sheet-kardex").addEventListener("click",()=>{ui.histId=null;save();show("sheet");});
  document.getElementById("btn-back-explosion").addEventListener("click",()=>{ui.part=3;renderCount();stepAnim();stepTransition(3);window.scrollTo(0,0);});
  bindDiscard();
  updateThumb();
}
/* Pasos del checklist que aún no están terminados (para la advertencia
   al salir de Final). Devuelve los nombres que faltan. */
function missingSteps(rec){
  const miss=[];
  if(countedInPart(rec,1)===0) miss.push("Cuarto frío");
  if(countedInPart(rec,2)===0) miss.push("Cocina");
  if(!(rec.explosion&&rec.explosion.confirmed)) miss.push("Explosión");
  if(!PRODUCTS.some(p=>num(rec.kardex&&rec.kardex[p.id])!==0)) miss.push("Kardex");
  return miss;
}
/* Pantalla de advertencia: falta un paso del checklist. */
function showStepWarning(miss,onContinue){
  const old=document.getElementById("step-warning");
  if(old) old.remove();
  const d=document.createElement("div");
  d.id="step-warning";
  d.className="modal-bg";
  const txt=miss.length===1
    ? "Aún no se ha realizado el paso "+miss[0]+", ¿estás seguro de continuar?"
    : "Aún no se han realizado los pasos: "+miss.join(", ")+". ¿Estás seguro de continuar?";
  d.innerHTML='<div class="modal"><h3>⚠️ Paso sin realizar</h3><p class="muted">'+esc(txt)+'</p>'
    +'<button class="btn primary" id="warn-continue">Continuar de todos modos</button>'
    +'<button class="btn secondary" id="warn-back">Volver a revisar</button></div>';
  document.body.appendChild(d);
  document.getElementById("warn-continue").addEventListener("click",()=>{ d.remove(); onContinue(); });
  document.getElementById("warn-back").addEventListener("click",()=>{ d.remove(); });
}


function showConfirmModal(title,msg,onConfirm){
  const old=document.getElementById("confirm-modal");
  if(old) old.remove();
  const d=document.createElement("div");
  d.id="confirm-modal";
  d.className="modal-bg";
  d.innerHTML='<div class="modal"><h3>'+esc(title)+'</h3><p class="muted">'+esc(msg)+'</p><button class="btn primary" id="confirm-yes">Confirmar</button><button class="btn secondary" id="confirm-no">Cancelar</button></div>';
  document.body.appendChild(d);
  document.getElementById("confirm-yes").addEventListener("click",()=>{ d.remove(); onConfirm(); });
  document.getElementById("confirm-no").addEventListener("click",()=>{ d.remove(); });
}
/* Aviso de solo lectura con el diseño propio de la app (sin alert
   nativo): un título, un mensaje y un botón "Entendido". Se usa para
   decir que alguien más está editando un inventario. */
function showInfoModal(title,msg){
  const old=document.getElementById("info-modal");
  if(old) old.remove();
  const d=document.createElement("div");
  d.id="info-modal";
  d.className="modal-bg";
  d.innerHTML='<div class="modal"><h3>'+esc(title)+'</h3><p class="muted">'+esc(msg)+'</p><button class="btn primary" id="info-ok">Entendido</button></div>';
  document.body.appendChild(d);
  document.getElementById("info-ok").addEventListener("click",()=>{ d.remove(); });
}

/* ============ Pantalla Final (paso 5) ============
   Revisión final: checklist de los pasos terminados (con cuántos
   productos contados en cada parte) y corrección de fecha, hora y
   quién hizo el inventario, por si se llenaron mal al empezar. */
function renderConfirmacion(){
  const el=document.getElementById("view-count");
  const rec=S.draft;
  const hdr=rec.header||{};
  const c1=countedInPart(rec,1), c2=countedInPart(rec,2);
  const exOk=!!(rec.explosion&&rec.explosion.confirmed);
  const kardDone=PRODUCTS.some(p=>num(rec.kardex&&rec.kardex[p.id])!==0);
  const miss=missingSteps(rec);
  const chk=(ok)=>ok?'<span class="chk ok">✓</span>':'<span class="chk no">○</span>';
  let h='<div id="count-head"><div class="count-head-row"><h2>Final</h2><button class="btn ghost btn-discard-top" id="btn-discard">Descartar borrador</button></div>'
    +'<div class="parttabs">'+partTabsHtml(5)+'</div>'
    +'<div class="card" style="background:#ffffff;border:2px solid #FFB65E"><p style="margin:0;font-weight:700;color:#00729B">Revisa que todo esté terminado y corrige aquí la fecha, la hora y quién hizo el inventario si algo se llenó mal al empezar.</p></div></div>'
    +'<div class="card"><p class="muted"><b>Pasos terminados</b></p>'
    +'<div class="chk-row">'+chk(c1>0)+'<span><b>Cuarto frío</b> · '+c1+'/'+PRODUCTS.length+' productos con conteo</span></div>'
    +'<div class="chk-row">'+chk(c2>0)+'<span><b>Cocina</b> · '+c2+'/'+PRODUCTS.length+' productos con conteo</span></div>'
    +'<div class="chk-row">'+chk(exOk)+'<span><b>Explosión</b>'+(exOk?' · confirmada':' · sin confirmar')+'</span></div>'
    +'<div class="chk-row">'+chk(kardDone)+'<span><b>Kardex</b>'+(kardDone?' · con valores capturados':' · sin capturar')+'</span></div>'
    +'</div>'
    +'<div class="card"><p class="muted"><b>Datos del inventario</b></p>'
    +'<label class="f">Fecha</label><input type="date" id="c-fecha" value="'+esc(hdr.fecha||isoDate(new Date()))+'">'
    +'<label class="f">Hora</label><input type="time" id="c-hora" value="'+esc(hdr.hora||hhmm(new Date()))+'">'
    +'<label class="f">Hecho por</label><input type="text" id="c-hechopor" placeholder="Ej. Juan" value="'+esc(hdr.hechoPor||"")+'">'
    +'<p class="note">La sucursal y el turno vienen de tu cuenta y no se cambian aquí. La fecha, la hora y el Hecho por se guardan solos al escribirlos.</p></div>'
    +'<button class="btn primary" id="btn-view-sheet-confirm">💾 '+(S.draft&&S.draft._editId?'Guardar cambios':'Guardar en el historial')+'</button>'
    +'<button class="btn secondary" id="btn-back-kardex">← Volver a Kardex</button>';
  el.innerHTML=h;
  updateCountHeadTop();
  el.querySelectorAll(".parttabs button").forEach(b=>b.addEventListener("click",()=>{const np=parseInt(b.dataset.part,10);if(np!==ui.part){ui.part=np;renderCount();stepAnim();stepTransition(np);}}));
  document.getElementById("btn-view-sheet-confirm").addEventListener("click",()=>{
    /* Sin botón Guardar cambios: fecha, hora y quién hizo el
       inventario se guardan al darle Guardar en el historial,
       que guarda el inventario directo (con su confirmación). */
    S.draft.header.fecha=document.getElementById("c-fecha").value||isoDate(new Date());
    S.draft.header.hora=document.getElementById("c-hora").value||hhmm(new Date());
    const hp=document.getElementById("c-hechopor").value.trim();
    S.draft.header.hechoPor=hp;
    S.prefs.hechoPor=hp;
    save();
    const isEdit=!!(S.draft&&S.draft._editId);
    const go=()=>showConfirmModal(isEdit?"Guardar cambios":"Guardar en el historial", isEdit?"¿Guardar los cambios en este inventario?":"¿Guardar este inventario en el historial?", saveToHistory);
    if(miss.length) showStepWarning(miss,go); else go();
  });
  document.getElementById("btn-back-kardex").addEventListener("click",()=>{ui.part=4;renderCount();stepAnim();stepTransition(4);window.scrollTo(0,0);});
  bindDiscard();
  updateThumb();
}
document.getElementById("view-count").addEventListener("input",e=>{
  /* Paso Final: fecha, hora y Hecho por se guardan al escribir,
     para que no se pierdan si se cambia de paso sin guardar. */
  if(S.draft&&(e.target.id==="c-fecha"||e.target.id==="c-hora"||e.target.id==="c-hechopor")){
    if(e.target.id==="c-fecha"&&e.target.value) S.draft.header.fecha=e.target.value;
    if(e.target.id==="c-hora"&&e.target.value) S.draft.header.hora=e.target.value;
    if(e.target.id==="c-hechopor"){ S.draft.header.hechoPor=e.target.value.trim(); S.prefs.hechoPor=S.draft.header.hechoPor; }
    save();
    return;
  }
  const kinp=e.target.closest("input[data-kardex]");
  if(kinp&&S.draft){
    if(!S.draft.kardex) S.draft.kardex={};
    S.draft.kardex[kinp.dataset.kardex]=kinp.value;
    save();
    const pid=kinp.dataset.kardex;
    const cell=document.querySelector('[data-kdif="'+pid+'"]');
    if(cell) cell.textContent=fmt(difOf(S.draft,pid));
    return;
  }
  const inp=e.target.closest("input[data-pid]");
  if(!inp||!S.draft) return;
  const pid=inp.dataset.pid, field=inp.dataset.field, part=inp.dataset.part;
  if(!S.draft.parts[part]) S.draft.parts[part]={};
  if(!S.draft.parts[part][pid]) S.draft.parts[part][pid]={};
  if(inp.dataset.flavor){
    if(!S.draft.parts[part][pid].flavors) S.draft.parts[part][pid].flavors={};
    if(!S.draft.parts[part][pid].flavors[inp.dataset.flavor]) S.draft.parts[part][pid].flavors[inp.dataset.flavor]={};
    S.draft.parts[part][pid].flavors[inp.dataset.flavor][field]=inp.value;
  } else if(inp.dataset.bagIdx!=null){
    if(!Array.isArray(S.draft.parts[part][pid].bolsas)) S.draft.parts[part][pid].bolsas=[];
    S.draft.parts[part][pid].bolsas[parseInt(inp.dataset.bagIdx,10)]=inp.value;
  } else {
    S.draft.parts[part][pid][field]=inp.value;
  }
  save();
  updateCountProgress();
});
/* Devolución / merma en el conteo: al marcar el check aparece el campo de
   cantidad; al desmarcarlo se borra la cantidad (Dev/Mer queda vacío).
   La cantidad se guarda en S.draft.devmer[pid], la misma fuente que el
   campo manual de la hoja. */
document.getElementById("view-count").addEventListener("change",e=>{
  const cb=e.target.closest("input[data-devcheck]");
  if(!cb||!S.draft) return;
  const pid=cb.dataset.devcheck;
  const row=cb.closest(".devrow");
  const qty=row?row.querySelector("[data-devqty]"):null;
  const wrap=qty?qty.closest(".devqty"):null;
  if(cb.checked){
    devOpen.add(pid);
    if(wrap){ wrap.hidden=false; qty.focus(); }
  } else {
    devOpen.delete(pid);
    if(!S.draft.devmer) S.draft.devmer={};
    S.draft.devmer[pid]="";
    if(wrap) wrap.hidden=true;
    if(qty) qty.value="";
    save();
  }
});
/* Pasos del checklist que aún no están terminados (para la advertencia
   al salir de Final). Devuelve los nombres que faltan. */
document.getElementById("view-count").addEventListener("input",e=>{
  const inp=e.target.closest("input[data-devqty]");
  if(!inp||!S.draft) return;
  if(!S.draft.devmer) S.draft.devmer={};
  S.draft.devmer[inp.dataset.devqty]=inp.value;
  save();
});

/* ============ Vista Hoja final ============ */
/* Vista Resumen en pantalla: cada producto con sus líneas (Vacías,
   Con tortillas, Devolución/Merma, Inventario, Kardex, DIF, etc.)
   para que cualquiera entienda la hoja sin analizar celdas. Es solo
   lectura: el kardex se corrige en el paso 4 y la devolución/merma en
   el conteo. El PDF sigue siendo la hoja de papel (printSheetHtml). */
function resumenHtml(rec){
  const line=(label,val,hl,strong)=>{
    return '<div class="resumen-line'+(hl?' hl':'')+'"><span>'+esc(label)+'</span><span class="resumen-val">'+((strong||hl)?'<b>'+esc(val)+'</b>':esc(val))+'</span></div>';
  };
  const dmOf=(pid)=>{ const v=rec.devmer&&rec.devmer[pid]!=null?rec.devmer[pid]:""; return v===""?"0":fmt(num(v)); };
  const kardOf=(pid)=>{ const k=num(rec.kardex&&rec.kardex[pid]); return k===0?"0":fmt(k); };
  let h="";
  SECTIONS.forEach(sec=>{
    h+='<h3 class="sec" data-resumen-sec="'+sec+'">'+sec+'</h3>';
    PRODUCTS.filter(p=>p.sec===sec).forEach(p=>{
      const inv=invTotal(rec,p.id);
      h+='<div class="prod resumen-prod" data-row="'+p.id+'" data-name="'+esc(p.name)+'"><div class="prod-head"><span><b>'+esc(p.name)+'</b> <span class="um">'+esc(p.um)+'</span></span></div><div class="resumen-lines">';
      if(sec==="CAJAS"){
        const vac=vaciasTotal(rec,p.id);
        const conTort=(p.id==="caja-familiar-qp"?cajasFamiliarTotal(rec):cajasChicaTotal(rec))-vac;
        h+=line("Vacías",fmt(vac));
        h+=line("Con tortillas",fmt(conTort));
      }
      if(sec==="TORTILLAS"&&p.id!=="tortilla-canelo"){
        flavorsOf(p.id).forEach(f=>{
          h+=line(f.code+" · "+f.name,fmt(num(flavorCellValue(rec,p.id,f.code))));
        });
      }
      // El canelo es un postre sin especialidades: se muestra como los
      // demás insumos (Cuarto frío / Cocina), no con las 13 filas de
      // especialidades ni con Cajas/Sueltas. El total por parte ya suma
      // cajas × 1 + sueltas, igual para conteos viejos con desglose.
      if(sec!=="CAJAS"&&(sec!=="TORTILLAS"||p.id==="tortilla-canelo")){
        h+=line("Cuarto frío",fmt(partTotal(rec,p.id,1)));
        h+=line("Cocina",fmt(partTotal(rec,p.id,2)));
        const exKey=EXPLOSION_PRODUCTS[p.id];
        if(exKey) h+=line("Explosión",fmt(num(explosionOf(rec)[exKey])));
      }
      h+=line("Devolución/Merma",dmOf(p.id));
      h+=line("Inventario",fmt(inv),true);
      h+=line("Kardex",kardOf(p.id),true);
      h+=line("DIF",fmt(difOf(rec,p.id)),true,true);
      h+='</div></div>';
    });
  });
  return h;
}
function applyResumenSearch(){
  const el=document.getElementById("view-sheet");
  if(!el) return;
  const q=normText(ui.resumenSearch||"");
  const si=document.getElementById("resumen-search");
  if(si&&si.value!==(ui.resumenSearch||"")) si.value=ui.resumenSearch||"";
  let visible=0;
  el.querySelectorAll(".resumen-prod").forEach(div=>{
    const name=div.dataset.name||"";
    const match=q===""||normText(name).includes(q);
    div.hidden=!match;
    if(match) visible++;
  });
  el.querySelectorAll('h3.sec[data-resumen-sec]').forEach(head=>{
    const sec=head.dataset.resumenSec;
    // find following prod blocks until next sec header - simple: check any visible prod in same section by PRODUCTS sec
    const any=[...el.querySelectorAll(".resumen-prod")].some(d=>{
      if(d.hidden) return false;
      const pid=d.dataset.row;
      const prod=PRODUCTS.find(x=>x.id===pid);
      return prod&&prod.sec===sec;
    });
    head.hidden=q!==""&&!any;
  });
  const nr=document.getElementById("resumen-no-results");
  if(nr) nr.hidden=!(q!==""&&visible===0);
}
function renderSheet(){
  migrateDraftCfg();
  const el=document.getElementById("view-sheet");
  const rec=currentRec();
  if(!rec){
    el.innerHTML='<h2>Resumen</h2><div class="card"><p class="muted">Aún no hay un conteo. Ve a <b>Contar</b> para empezar el inventario del día.</p><button class="btn primary" id="btn-goto-count">Ir a contar</button></div>';
    document.getElementById("btn-goto-count").addEventListener("click",()=>show("count"));
    return;
  }
  const readonly=!!ui.histId;
  const editing=!!(S.draft&&S.draft._editId);
  const hdr=rec.header||{};
  /* Faltantes: productos con inventario 0 SIN contar Devolución/Merma. */
  const faltantes=PRODUCTS.filter(pr=>{
    if(!cfgActive(pr.id)) return false;
    let tt=partTotal(rec,pr.id,1)+partTotal(rec,pr.id,2);
    const exKey=EXPLOSION_PRODUCTS[pr.id];
    if(exKey) tt+=num(explosionOf(rec)[exKey]);
    return tt===0;
  });
  const faltantesHtml='<div class="card" style="border:1px solid #F54C1C;background:#FFF1E6"><h3 style="margin:0 0 8px;color:#F54C1C">Faltantes (no hay en el inventario)</h3>'
    +(faltantes.length
      ?'<ul style="margin:0;padding-left:18px">'+faltantes.map(pr=>'<li>'+esc(pr.name)+'</li>').join('')+'</ul>'
      :'<p class="muted" style="margin:0">No hay faltantes, todo tiene inventario.</p>')
    +'</div>';
  let h='<h2>Resumen'+(readonly?' · guardado':(editing?' · editando':""))+'</h2>'
    +'<button class="btn primary" id="btn-print-share">🖨️ Imprimir / Compartir PDF</button>'
    +(!readonly?'<button class="btn primary" id="btn-save-history">💾 '+(editing?'Guardar cambios':'Guardar en historial')+'</button>':"")
    +(editing&&!readonly?'<button class="btn ghost" id="btn-cancel-edit">Cancelar edición</button>':"")
    +'<div class="card"><p class="muted" style="margin:0"><b>'+esc(hdr.sucursal||"Sin sucursal")+'</b></p><p class="muted" style="margin:4px 0 0">'+esc(fechaLarga(hdr.fecha||""))+(hdr.hora?(' · '+esc(hora12(hdr.hora))):"")+(hdr.turno?(' · '+esc(hdr.turno)):"")+'</p>'+(hdr.hechoPor?('<p class="muted" style="margin:4px 0 0">Realizado por '+esc(hdr.hechoPor)+'</p>'):"")+'</div>'
    +faltantesHtml
    +'<div style="margin:10px 0 4px"><input type="search" id="resumen-search" placeholder="🔍 Buscar producto..." value="'+esc(ui.resumenSearch||"")+'" autocomplete="off" style="width:100%;padding:10px 12px;font-size:calc(15px * var(--fs));border:1px solid #BBD2D7;border-radius:10px;background:#fff;color:#000B3D"></div>'
    +'<p class="note" id="resumen-no-results" hidden>Sin resultados para esa búsqueda.</p>'
    +'<div class="secchips" style="margin:8px 0">'+SECTIONS.map(s=>'<button class="secchip" data-resumen-jump="'+esc(s)+'">'+esc(s)+'</button>').join("")+'</div>'
    +resumenHtml(rec);
  if(readonly) h+='<button class="btn ghost" id="btn-back-history">← Volver al historial</button>';
  else h+='<button class="btn ghost" id="btn-back-count">← Volver al conteo</button>';
  el.innerHTML=h;
  renderPrintSheet(rec);
  const rsi=document.getElementById("resumen-search");
  if(rsi) rsi.addEventListener("input",()=>{ ui.resumenSearch=rsi.value; applyResumenSearch(); });
  applyResumenSearch();
  el.querySelectorAll("[data-resumen-jump]").forEach(b=>b.addEventListener("click",()=>{
    const sec=b.dataset.resumenJump;
    const head=el.querySelector('h3.sec[data-resumen-sec="'+sec+'"]');
    if(!head) return;
    const top=document.getElementById("topbar");
    const off=top?top.offsetHeight:0;
    window.scrollTo({top:Math.max(0,head.offsetTop-off-8),behavior:"smooth"});
  }));
  const sh=document.getElementById("btn-save-history");
  if(sh) sh.addEventListener("click",()=>{
    const isEdit=!!(S.draft&&S.draft._editId);
    const go=()=>showConfirmModal(isEdit?"Guardar cambios":"Guardar en historial", isEdit?"¿Guardar los cambios en este inventario?":"¿Guardar este inventario en el historial?", saveToHistory);
    /* Mismo aviso de pasos sin realizar que en el paso Final, para
       que guardar desde la Hoja no se salte la advertencia. */
    const miss=S.draft?missingSteps(S.draft):[];
    if(miss.length) showStepWarning(miss,go); else go();
  });
  const ce=document.getElementById("btn-cancel-edit");
  if(ce) ce.addEventListener("click",()=>{
    showConfirmModal("Cancelar edición","¿Cancelar la edición? Se perderán los cambios.",()=>{ S.draft=null; save(); lockRelease(); show("history"); toast("Edición cancelada"); });
  });
  document.getElementById("btn-print-share").addEventListener("click",()=>{
    if(hasCapPrintSheet()){
      renderPrintSheet(currentRec());
      const rec=currentRec(); const hdr=rec.header||{};
      const fechaRaw=(hdr.fecha||"").replace(/[^0-9-]/g,"");
      const fp=fechaRaw.split("-");
      const fechaFmt=fp.length===3?fp[2]+"-"+fp[1]+"-"+fp[0]:(fechaRaw||"inventario");
      const sucursalName=(hdr.sucursal||"Inventario").replace(/[^A-Za-z0-9\u00C0-\u017F -]/g,"").trim()||"Inventario";
      printSheetNative(sucursalName+"_"+fechaFmt);
    } else {
      exportPdf(currentRec());
    }
  });
  const bk=document.getElementById("btn-back-history");
  if(bk) bk.addEventListener("click",()=>{ui.histId=null;show("history");});
  const bc=document.getElementById("btn-back-count");
  if(bc) bc.addEventListener("click",()=>show("count"));
}
document.getElementById("view-sheet").addEventListener("input",e=>{
  const inp=e.target;
  if(ui.histId||!S.draft) return;
  if(inp.dataset.kardex!=null){
    if(!S.draft.kardex) S.draft.kardex={};
    S.draft.kardex[inp.dataset.kardex]=inp.value;
    save();
    const pid=inp.dataset.kardex;
    const cell=document.querySelector('[data-dif="'+pid+'"]');
    if(cell) cell.innerHTML="<b>"+fmt(difOf(S.draft,pid))+"</b>";
  } else if(inp.dataset.dev!=null){
    if(!S.draft.dev) S.draft.dev={};
    S.draft.dev[inp.dataset.dev]=inp.value;
    save();
  } else if(inp.dataset.devmer!=null){
    if(!S.draft.devmer) S.draft.devmer={};
    S.draft.devmer[inp.dataset.devmer]=inp.value;
    save();
    /* Dev/Mer suma al INV: al escribirlo aquí se actualizan en vivo el
       INV y el DIF de ese renglón (igual que el KARDEX). */
    const pid=inp.dataset.devmer;
    const invCell=document.querySelector('[data-inv="'+pid+'"]');
    if(invCell) invCell.innerHTML="<b>"+fmt(invTotal(S.draft,pid))+"</b>";
    const cell=document.querySelector('[data-dif="'+pid+'"]');
    if(cell) cell.innerHTML="<b>"+fmt(difOf(S.draft,pid))+"</b>";
  }
});
/* ¿El borrador tiene algo capturado (conteo sin terminar)? */
function draftHasData(d){
  if(!d) return false;
  return PRODUCTS.some(p=>hasData(d,p.id));
}
/* Editar una hoja guardada desde el historial: carga una copia como
   borrador (con marca _editId) para corregirla en Contar/Hoja final y
   guardarla de vuelta en el MISMO registro. Si hay un conteo sin
   terminar, primero pide guardarlo para no sobreescribir nada. */
function editHist(id){
  const rec=S.history.find(r=>r.id===id);
  if(!rec) return;
  if(S.draft&&draftHasData(S.draft)){
    showConfirmModal("Conteo sin terminar","¿Quieres guardarlo en el historial antes de editar esta hoja?",()=>{ Promise.resolve(saveToHistory()).then(()=>{ startEditHist(id); }); });
    return;
  }
  startEditHist(id);
}
/* Toma el candado del inventario antes de abrirlo para editar: si otra
   persona lo está editando, avisa con su nombre y no lo abre. Sin
   sesión (o sin candado disponible) se abre igual que siempre y en el
   momento, sin esperar a la red. */
function startEditHist(id){
  const rec=S.history.find(r=>r.id===id);
  if(!rec) return;
  if(!syncUser||!sbReady()||lockUnsupported){ doEditHist(id); return; }
  lockAcquire((rec.header&&rec.header.sucursal)||syncBranch(),(rec.header&&rec.header.fecha)||isoDate(new Date()),lockHolderName()).then(lk=>{
    if(!lk.ok){
      showInfoModal("Inventario en edición",(lk.holder||"Otra persona")+" lo está editando ahora mismo. Espera a que termine y lo guarde.");
      return;
    }
    doEditHist(id);
  });
}
function doEditHist(id){
  const rec=S.history.find(r=>r.id===id);
  if(!rec) return;
  const clone=JSON.parse(JSON.stringify(rec));
  clone._editId=rec.id;
  S.draft=clone;
  ui.histId=null;
  /* Al editar, se cae directo en las pestañas de conteo (Cuarto frío)
     para que se vea que ya se puede editar, en vez de en la Hoja. */
  ui.part=1;
  scrollPos.count=0;
  save();
  show("count");
}
function saveToHistory(){
  /* Sin sesión (o sin candado disponible) el guardado es igual que
     siempre y sincrónico: así nada de lo que ya funciona cambia. Con
     sesión, primero se verifica el candado en la nube. */
  if(!syncUser||!sbReady()||lockUnsupported) return saveToHistoryNow();
  return saveToHistoryLocked();
}
async function saveToHistoryLocked(){
  if(!S.draft) return;
  const hdr=S.draft.header||{};
  const v=await lockVerifyBeforeSave(hdr.sucursal||syncBranch(),hdr.fecha||isoDate(new Date()));
  if(!v.ok){
    showInfoModal("Inventario en edición",(v.holder||"Otra persona")+" lo está editando ahora mismo, así que no se guardó encima. Espera a que termine y vuelve a intentar.");
    return;
  }
  saveToHistoryNow();
  lockRelease();
}
function saveToHistoryNow(){
  if(!S.draft) return;
  const rec=JSON.parse(JSON.stringify(S.draft));
  const editId=rec._editId||null;
  delete rec._editId;
  rec.savedAt=Date.now();
  /* Foto de la configuración con la que se guarda: los totales de este
     inventario se calculan con ella, así un cambio de configuración
     después (p. ej. el peso de la bolsa de queso) no mueve los totales
     de un inventario ya guardado. Mientras se contaba se usó la config
     en vivo, así que la foto es la config del momento de guardar
     (también al editar y volver a guardar). */
  rec._cfg=JSON.parse(JSON.stringify(S.cfg));
  /* Editando una hoja del historial: se actualiza el MISMO registro
     (mismo id y misma posición), no se crea uno nuevo. Si el registro
     ya no existe (se borró mientras tanto), se guarda como nuevo. */
  const idx=editId?S.history.findIndex(r=>r.id===editId):-1;
  if(idx>=0){
    rec.id=editId;
    if(S.history[idx]._by) rec._by=S.history[idx]._by;
    S.history[idx]=rec;
    S.draft=null;
    save();
    syncPushRecord(rec);
    toast("Inventario actualizado");
    show("history");
    return;
  }
  rec.id="inv-"+Date.now();
  rec.savedAt=Date.now();
  if(rec.header&&rec.header.hechoPor) rec._by=rec.header.hechoPor;
  S.history.unshift(rec);
  S.draft=null;
  save();
  syncPushRecord(rec);
  toast("Inventario guardado en el historial");
  show("history");
}

/* ============ Exportar Excel / PDF ============ */
function saveFileBlob(blob,filename){
  // Intenta plugin nativo BackupDownload si está disponible
  try{
    var C=window.Capacitor;
    if(C&&C.Plugins&&C.Plugins.BackupDownload&&C.Plugins.BackupDownload.save){
      var fr=new FileReader();
      fr.onload=function(){
        var b64=String(fr.result).split(",")[1]||"";
        C.Plugins.BackupDownload.save({filename:filename,data:b64,mime:blob.type||"application/octet-stream",base64:true,folder:"Aluna Inventory"}).then(()=>toast("Archivo guardado")).catch(()=>{ downloadBlobFallback(blob,filename); });
      };
      fr.readAsDataURL(blob);
      return;
    }
  }catch(e){}
  downloadBlobFallback(blob,filename);
}
function downloadBlobFallback(blob,filename){
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url; a.download=filename; document.body.appendChild(a); a.click();
  setTimeout(()=>{ try{URL.revokeObjectURL(url);}catch(e){} a.remove(); },500);
  toast("Archivo descargado");
}
function exportExcel(rec){
  if(!rec){ toast("No hay inventario para exportar"); return; }
  const hdr=rec.header||{};
  const escX=(s)=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const sheetHtml=printSheetHtml(rec);
  const html='<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"><style>'
    +'table{border-collapse:collapse}td,th{border:1px solid #000;padding:3px 5px;font-family:Arial,sans-serif;font-size:11pt}'
    +'.band th{background:#d9d9d9;font-weight:bold;text-align:center}'
    +'.num{text-align:right}.pn{text-align:left}.um{text-align:center}'
    +'.psheet{border:2px solid #000;padding:6px}'
    +'</style></head><body>'
    +'<h2>Aluna Inventory — Inventario del día</h2>'
    +'<p>Sucursal: '+escX(hdr.sucursal||"")+' | Turno: '+escX(hdr.turno||"")+' | Fecha: '+escX(hdr.fecha||"")+' '+escX(hdr.hora||"")+(hdr.hechoPor?(' | Hecho por: '+escX(hdr.hechoPor)):'')+'</p>'
    +sheetHtml
    +'</body></html>';
  const blob=new Blob([html],{type:"application/vnd.ms-excel;charset=utf-8"});
  const fecha=(hdr.fecha||"inventario").replace(/[^0-9-]/g,"")||"inventario";
  saveFileBlob(blob,"keep-inventory-"+fecha+".xls");
}
function loadHtml2Pdf(){
  return new Promise((resolve,reject)=>{
    if(window.html2pdf) return resolve(window.html2pdf);
    const s=document.createElement("script");
    s.src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
    s.onload=()=>resolve(window.html2pdf);
    s.onerror=()=>reject(new Error("no cdn"));
    document.head.appendChild(s);
  });
}
async function exportPdf(rec){
  if(!rec){ toast("No hay inventario para exportar"); return; }
  // APK: usar impresión nativa de Android (Guardar como PDF) — html2pdf sale en blanco en el WebView
  if(hasCapPrintSheet()){
    renderPrintSheet(rec);
    const hdr2=rec.header||{};
    const fechaRaw2=(hdr2.fecha||"").replace(/[^0-9-]/g,"");
    const fp2=fechaRaw2.split("-");
    const fechaFmt2=fp2.length===3?fp2[2]+"-"+fp2[1]+"-"+fp2[0]:(fechaRaw2||"inventario");
    const sucursalName2=(hdr2.sucursal||"Inventario").replace(/[^A-Za-z0-9\u00C0-\u017F -]/g,"").trim()||"Inventario";
    toast("Abriendo impresión — elige \"Guardar como PDF\"");
    printSheetNative(sucursalName2+"_"+fechaFmt2);
    return;
  }
  toast("Generando PDF…");
  try{
    const html2pdf=await loadHtml2Pdf();
    if(!html2pdf) throw new Error("html2pdf no disponible");
    renderPrintSheet(rec);
    const src=document.getElementById("printSheet");
    if(!src) throw new Error("No hay hoja para imprimir");
    const oldStyle=src.getAttribute("style")||"";
    src.style.cssText="display:block!important;position:fixed;left:0;top:0;width:794px;background:#fff;color:#000;z-index:9999;overflow:visible";
    await new Promise(r=>setTimeout(r,150));
    const hdr=rec.header||{};
    const fechaRaw=(hdr.fecha||"").replace(/[^0-9-]/g,"");
    const fechaParts=fechaRaw.split("-");
    const fechaFmt=fechaParts.length===3?fechaParts[2]+"-"+fechaParts[1]+"-"+fechaParts[0]:(fechaRaw||"inventario");
    const sucursalName=(hdr.sucursal||"Inventario").replace(/[^A-Za-z0-9\u00C0-\u017F -]/g,"").trim()||"Inventario";
    const fname=sucursalName+"_"+fechaFmt+".pdf";
    const opt={margin:8,filename:fname,image:{type:"jpeg",quality:0.92},html2canvas:{scale:2,useCORS:true,windowWidth:794,scrollY:0},jsPDF:{unit:"mm",format:"letter",orientation:"portrait"}};
    const blob=await html2pdf().set(opt).from(src).outputPdf("blob");
    src.setAttribute("style",oldStyle);
    // APK (Capacitor): compartir con el menú nativo de Android
    if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BackupDownload && window.Capacitor.Plugins.BackupDownload.shareFile){
      try{
        const buf=await blob.arrayBuffer();
        const bytes=new Uint8Array(buf);
        let bin=""; for(let i=0;i<bytes.length;i+=8192){ bin+=String.fromCharCode.apply(null, bytes.subarray(i,i+8192)); }
        const b64=btoa(bin);
        await window.Capacitor.Plugins.BackupDownload.shareFile({filename:fname, data:b64, mime:"application/pdf", base64:true});
        toast("PDF compartido"); return;
      }catch(e){ console.warn("native share",e); toast("No se pudo compartir ("+(e.message||e)+") — se descargó el PDF"); }
    }
    const file=new File([blob],fname,{type:"application/pdf"});
    if(navigator.share){
      try{ await navigator.share({files:[file]}); toast("PDF compartido"); return; }
      catch(e){ if(e&&e.name==="AbortError") return; console.warn("share pdf",e); toast("No se pudo compartir ("+(e.message||e.name)+") — se descargó el PDF"); }
    } else {
      toast("Tu navegador no tiene menú para compartir — se descargó el PDF");
    }
    saveFileBlob(blob,fname);
  }catch(e){
    console.warn("exportPdf",e);
    toast("Error al generar PDF: "+(e.message||e));
    renderPrintSheet(currentRec());
    printSheetNative();
  }
}
/* ============ Compartir / copiar ============ */
function sheetText(rec){
  if(!rec) return "";
  const hdr=rec.header||{};
  const L=[];
  L.push("🍕 INVENTARIO DEL DÍA — Fanáticos de la Pizza");
  L.push("Sucursal: "+(hdr.sucursal||"-")+" | Turno: "+(hdr.turno||"-"));
  L.push("Fecha: "+(hdr.fecha||"-")+" | Hora: "+(hdr.hora||"-"));
  if(hdr.hechoPor) L.push("Hecho por: "+hdr.hechoPor);
  SECTIONS.forEach(sec=>{
    const rows=PRODUCTS.filter(p=>p.sec===sec&&hasData(rec,p.id));
    if(!rows.length) return;
    L.push("");
    L.push("— "+sec+" —");
    rows.forEach(p=>{
      const inv=invTotal(rec,p.id);
      const k=num(rec.kardex&&rec.kardex[p.id]);
      if(sec==="CAJAS"){
        const vac=vaciasTotal(rec,p.id);
        const dm=num(rec.devmer&&rec.devmer[p.id]);
        L.push(p.name+": INV "+fmt(inv)+(vac>0?" ("+fmt(vac)+" vacía"+(vac===1?"":"s")+")":"")+(dm!==0?" + Dev/Mer "+fmt(dm):"")+" | KARD "+fmt(k)+" | DIF "+fmt(inv-k));
      } else if(sec==="INGREDIENTES"){
        const um=(p.um||"").toLowerCase();
        // La explosión también suma al INV (tercer tercio): se muestra en
        // la suma solo cuando es distinta de 0, como en la hoja y el PDF.
        // La Dev/Mer (devolución o merma) también suma al INV y se muestra
        // solo cuando es distinta de 0.
        const exKey=EXPLOSION_PRODUCTS[p.id];
        const exVal=exKey?num(explosionOf(rec)[exKey]):0;
        const dm=num(rec.devmer&&rec.devmer[p.id]);
        let det="CF "+fmt(partTotal(rec,p.id,1))+" "+um+" + Coc "+fmt(partTotal(rec,p.id,2))+" "+um;
        if(exVal!==0) det+=" + Expl "+fmt(exVal)+" "+um;
        if(dm!==0) det+=" + Dev/Mer "+fmt(dm)+" "+um;
        L.push(p.name+": "+det+" = "+fmt(inv)+" "+um+" | KARD "+fmt(k)+" | DIF "+fmt(inv-k));
      } else {
        const dm=num(rec.devmer&&rec.devmer[p.id]);
        L.push(p.name+": INV "+fmt(inv)+(dm!==0?" + Dev/Mer "+fmt(dm):"")+" | KARD "+fmt(k)+" | DIF "+fmt(inv-k));
      }
    });
  });
  return L.join("\n");
}
function copyText(t,msg){
  const done=()=>toast(msg||"Copiado");
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(t).then(done).catch(()=>fallbackCopy(t,done));
  } else fallbackCopy(t,done);
}
function fallbackCopy(t,done){
  const ta=document.createElement("textarea");
  ta.value=t; document.body.appendChild(ta); ta.select();
  try{document.execCommand("copy");done();}catch(e){toast("No se pudo copiar");}
  ta.remove();
}

/* ============ Vista Historial ============ */
function renderHistory(){
  const el=document.getElementById("view-history");
  let h="<h2>Historial</h2>";
  if(!S.history.length){
    h+='<div class="card"><p class="muted">Aún no hay inventarios guardados. Cuando termines un conteo, guárdalo desde la <b>Hoja final</b>.</p></div>';
  }
  // Agrupar por mes (YYYY-MM), meses de más reciente a más viejo
  const groups={};
  const order=[];
  S.history.forEach(rec=>{
    const mk=((rec.header&&rec.header.fecha)||"").slice(0,7)||"sin-fecha";
    if(!groups[mk]){ groups[mk]=[]; order.push(mk); }
    groups[mk].push(rec);
  });
  order.sort((a,b)=> b.localeCompare(a));
  order.forEach(mk=>{
    const recs=groups[mk].slice().sort((a,b)=>(((b.header&&b.header.fecha)||"")+" "+((b.header&&b.header.hora)||"")).localeCompare(((a.header&&a.header.fecha)||"")+" "+((a.header&&a.header.hora)||"")));
    const mm=/^(\d{4})-(\d{2})$/.exec(mk);
    const mLabel=mm?(MESES[parseInt(mm[2],10)-1].charAt(0).toUpperCase()+MESES[parseInt(mm[2],10)-1].slice(1)+" "+mm[1]):"Sin fecha";
    h+='<h3 class="sec">'+esc(mLabel)+' · '+recs.length+' inventario'+(recs.length===1?"":"s")+'</h3>';
    recs.forEach(rec=>{
      const hdr=rec.header||{};
      const counted=PRODUCTS.filter(p=>invTotal(rec,p.id)!==0).length;
      const f1=fechaLarga(hdr.fecha);
      const h12=hora12(hdr.hora);
      const quien=hdr.hechoPor||rec._by||"";
      h+='<div class="hist-item" data-hist-id="'+rec.id+'"><b>'+esc(f1)+(h12?' · '+esc(h12):'')+'</b><br>'
        +'<span class="muted">'+esc(hdr.sucursal||"Sin sucursal")+' · '+counted+' productos con inventario</span>'
        +(quien?'<br><span class="muted">Realizado por '+esc(quien)+'</span>':'')
        +'<div class="row" style="margin-top:8px"><button class="btn small primary" data-view-hist="'+rec.id+'">Ver hoja</button>'
        +'<button class="btn small secondary" data-edit-hist="'+rec.id+'">Editar</button>'
        +'<button class="btn small ghost" data-del-hist="'+rec.id+'">Borrar</button></div></div>';
    });
  });
  el.innerHTML=h;
  el.querySelectorAll("[data-view-hist]").forEach(b=>b.addEventListener("click",()=>{
    ui.histId=b.dataset.viewHist; show("sheet");
  }));
  el.querySelectorAll("[data-edit-hist]").forEach(b=>b.addEventListener("click",()=>{
    editHist(b.dataset.editHist);
  }));
  el.querySelectorAll("[data-del-hist]").forEach(b=>b.addEventListener("click",()=>{
    deleteHistGuarded(b.dataset.delHist);
  }));
  refreshHistoryLocks();
}
/* Borrar con candado: si otra persona está editando ese inventario,
   no se puede borrar (al guardar lo resucitaría con otro id). Sin
   sesión (o sin candado disponible) se pregunta igual que siempre. */
function deleteHistGuarded(id){
  const rec=S.history.find(r=>r.id===id);
  if(!rec) return;
  if(!syncUser||!sbReady()||lockUnsupported){ confirmDeleteHist(id); return; }
  lockCheckOther((rec.header&&rec.header.sucursal)||syncBranch(),(rec.header&&rec.header.fecha)||"").then(holder=>{
    if(holder){
      showInfoModal("Inventario en edición",(holder||"Otra persona")+" lo está editando ahora mismo, así que no se puede borrar. Espera a que termine y lo guarde.");
      return;
    }
    confirmDeleteHist(id);
  });
}
function confirmDeleteHist(id){
  showConfirmModal("Borrar inventario","¿Borrar este inventario guardado?",()=>{ S.history=S.history.filter(r=>r.id!==id); save(); renderHistory(); toast("Inventario borrado"); syncDeleteRecord(id); });
}

/* ============ Compartir / importar configuración ============ */
/* La configuración se comparte como un texto de una sola línea (para que no
   se rompa al pasarlo por WhatsApp): prefijo reconocible + JSON compacto en
   base64. Incluye todo lo de Configuración: grupos, cantidades por paquete
   (las dos de tortillas), tipos de paquete, envases con su unidad y recipiente,
   y las recetas de la explosión.
   La sucursal/turno/fecha/hora NO son configuración: son del encabezado. */
const CFG_PREFIX="QUESIHELPER-CONFIG:";
function b64encode(str){
  return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g,function(m,p){return String.fromCharCode(parseInt(p,16));}));
}
function b64decode(b64){
  return decodeURIComponent(atob(b64).split("").map(function(c){return "%"+("00"+c.charCodeAt(0).toString(16)).slice(-2);}).join(""));
}
function exportCfgText(){
  return CFG_PREFIX+b64encode(JSON.stringify({v:1,cfg:S.cfg}));
}
function shareCfg(){
  const t=exportCfgText();
  const ta=document.getElementById("cfg-export-text");
  if(ta) ta.value=t;
  if(navigator.share){
    navigator.share({title:"Configuración Aluna Inventory",text:t}).catch(()=>{});
  } else {
    copyText(t,"Configuración copiada — pégala en WhatsApp");
  }
}
/* Limpia una configuración importada: solo productos conocidos, solo campos
   conocidos y valores válidos. Lo desconocido se ignora y lo que falta se
   rellena con los valores por defecto al aplicar (vía compatCfg). */
function cleanCfg(raw){
  if(!raw||typeof raw!=="object") return null;
  const cfgObj=(raw.cfg&&typeof raw.cfg==="object")?raw.cfg:raw;
  const out={};
  let any=false;
  PRODUCTS.forEach(p=>{
    const c=cfgObj[p.id];
    if(!c||typeof c!=="object") return;
    any=true;
    const d={};
    if(c.group==="contable"||c.group==="nocontable") d.group=c.group;
    if(typeof c.inPackage==="boolean") d.inPackage=c.inPackage;
    if(typeof c.useTare==="boolean") d.useTare=c.useTare;
    if(typeof c.weighBag==="boolean") d.weighBag=c.weighBag;
    if(typeof c.active==="boolean") d.active=c.active;
    // Campos numéricos: solo se incluyen si el texto importado los trae.
    // Si faltan, NO se ponen en null: así la importación parcial no borra
    // los valores por defecto (antes se borraban: cleanCfg ponía null y
    // Object.assign lo pisaba; con los defaults genéricos no se notaba
    // porque ya eran null, pero con la config de Alejandro sí).
    ["qtyPerPackage","qtyPerPackageEsp","envSize","tareWeight","weightPerPiece"].forEach(f=>{
      if(!(f in c)) return;
      if(c[f]==null) d[f]=null;
      else { const n=parseFloat(c[f]); if(isFinite(n)) d[f]=n; }
    });
    if(c.envUnit==="kg"||c.envUnit==="l"||c.envUnit==="porción") d.envUnit=c.envUnit;
    if(Array.isArray(c.bagTypes)){
      d.bagTypes=c.bagTypes.filter(t=>t&&typeof t==="object").map(t=>({
        name:(typeof t.name==="string"?t.name.slice(0,30):""),
        size:(t.size==null?null:(isFinite(parseFloat(t.size))?parseFloat(t.size):null))
      }));
    }
    out[p.id]=d;
  });
  return any?out:null;
}
/* Limpia las recetas de una configuración importada: solo las 4 recetas
   conocidas, solo sus campos y valores numéricos válidos (≥ 0). Lo
   desconocido se ignora; lo que falta se rellena con el valor por defecto
   al aplicar. Devuelve null si el texto no trae ninguna receta válida
   (textos viejos: se usan los valores por defecto). */
function cleanRecipes(raw){
  if(!raw||typeof raw!=="object") return null;
  const cfgObj=(raw.cfg&&typeof raw.cfg==="object")?raw.cfg:raw;
  const r=cfgObj.recipes;
  if(!r||typeof r!=="object") return null;
  const out={};
  let any=false;
  RECIPES.forEach(def=>{
    const q=r[def.key];
    if(!q||typeof q!=="object") return;
    const d={};
    def.fields.forEach(f=>{
      const v=q[f];
      if(v!=null&&v!==""&&isFinite(num(v))&&num(v)>=0){ d[f]=num(v); any=true; }
    });
    if(Object.keys(d).length) out[def.key]=d;
  });
  return any?out:null;
}
function importCfg(){
  const ta=document.getElementById("cfg-import-text");
  const msg=document.getElementById("cfg-import-msg");
  const say=(t,ok)=>{ if(msg){msg.textContent=t;msg.style.color=ok?"#15803d":"#F54C1C";} };
  if(!ta) return;
  const raw=ta.value.trim();
  if(raw.indexOf(CFG_PREFIX)!==0){
    say("Ese texto no es una configuración de Aluna Inventory. Pega el texto completo que empieza con "+CFG_PREFIX);
    return;
  }
  let parsed;
  try{
    parsed=JSON.parse(b64decode(raw.slice(CFG_PREFIX.length).replace(/\s+/g,"")));
  }catch(e){
    say("No se pudo leer la configuración: el texto está incompleto o dañado. Revisa que lo hayas pegado completo.");
    return;
  }
  const cleaned=cleanCfg(parsed);
  const cleanedRecipes=cleanRecipes(parsed);
  if(!cleaned&&!cleanedRecipes){
    say("La configuración no trae ningún insumo conocido. No se cambió nada.");
    return;
  }
  showConfirmModal("Importar configuración","¿Reemplazar la configuración actual con la importada? Se borra lo que tengas configurado.",()=>{
    const base=defaultCfg();
    if(cleaned) PRODUCTS.forEach(p=>{ if(cleaned[p.id]) Object.assign(base[p.id],cleaned[p.id]); });
    if(cleanedRecipes){
      RECIPES.forEach(def=>{
        if(cleanedRecipes[def.key]) Object.assign(base.recipes[def.key],cleanedRecipes[def.key]);
      });
    }
    S.cfg=base;
    compatCfg();
    touchCfg();
    renderConfig();
    toast("Configuración importada");
  });
}

/* ============ Vista Configuración ============ */
function cfgGroupDefaults(group){
  if(group==="contable") return {group:"contable",active:true,inPackage:false,qtyPerPackage:null,qtyPerPackageEsp:null,weighBag:false,weightPerPiece:null,envSize:null,envUnit:"kg",useTare:false,tareWeight:null};
  return {group:"nocontable",active:true,inPackage:false,qtyPerPackage:null,qtyPerPackageEsp:null,bagTypes:[],envSize:null,envUnit:"kg",useTare:false,tareWeight:null};
}
/* Un insumo desactivado no aparece en el conteo (ni en Kardex ni en
   Faltantes). La hojita (Resumen y PDF) queda igual: muestra todos los
   productos como siempre. Sin el campo, se considera activo. */
function cfgActive(pid){ const c=S.cfg[pid]; return !c||c.active!==false; }
/* Pestañas de Configuración: "General" (sucursal y turno, tamaño de
   letra), "Inventario" (configuración de productos, buscador y
   restablecer), "Explosión" (recetas, con buscador) y "Sincronización"
   (cuenta y sincronizado). */
function recipesConfigHtml(){
  const r=recipesOf();
  let h='<h3 class="sec">Explosión / Recetas</h3>'
    +'<div class="card"><p class="muted">Por cada pizza, cuántos insumos se gastan (en kilogramos). La explosión usa estas recetas para calcular los insumos de las tortillas contadas.</p></div>'
    +'<div style="margin:10px 0 4px"><input type="search" id="cfg-recipe-search" placeholder="🔍 Buscar receta..." value="'+esc(ui.cfgRecipeSearch||"")+'" autocomplete="off" style="width:100%;padding:10px 12px;font-size:calc(15px * var(--fs));border:1px solid #BBD2D7;border-radius:10px;background:#fff;color:#000B3D"></div>'
    +'<p id="cfg-recipe-no-results" class="note" hidden>Sin resultados</p>';
  RECIPES.forEach(def=>{
    h+='<div class="cfg-prod" data-recipe-card="'+def.key+'"><div class="row"><span><b>'+esc(def.label)+'</b> <span class="um">por pizza</span></span></div><div class="fields">';
    def.fields.forEach(f=>{
      h+='<label>'+esc(RECIPE_FIELDS[f])+' (kg)<input type="number" min="0" step="0.001" inputmode="decimal" data-recipe="'+def.key+'" data-recipe-field="'+f+'" value="'+esc(r[def.key][f]==null?"":r[def.key][f])+'"></label>';
    });
    h+='</div></div>';
  });
  return h;
}
/* Buscador de Configuración / Inventario: normaliza el texto para que la
   búsqueda no distinga mayúsculas ni acentos ("QUESO" y "jalapeño" valen
   igual), ignore espacios y signos, y colapse letras repetidas seguidas
   ("peperonni" encuentra a Pepperoni, "mantequilla" a Mantequilla). */
function normText(s){
  return (s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"").replace(/(.)\1+/g,"$1");
}
/* Filtra la lista de productos de Configuración / Inventario según
   ui.cfgSearch, sin re-renderizar (el foco del buscador no se pierde):
   muestra solo los insumos cuyo nombre coincida, oculta las secciones
   (Contables / No contables) y muestra "Sin resultados" si nada coincide. */
function applyCfgSearch(){
  const el=document.getElementById("view-config");
  if(!el) return;
  const q=normText(ui.cfgSearch||"");
  const si=document.getElementById("cfg-search");
  if(si&&si.value!==(ui.cfgSearch||"")) si.value=ui.cfgSearch||"";
  let visible=0;
  el.querySelectorAll(".cfg-prod[data-cfg]").forEach(div=>{
    const p=PRODUCTS.find(x=>x.id===div.dataset.cfg);
    const match=q===""||(p&&normText(p.name).includes(q));
    div.hidden=!match;
    if(match) visible++;
  });
  ["contable","nocontable"].forEach(g=>{
    const head=el.querySelector('h3.sec[data-cfg-group="'+g+'"]');
    if(!head) return;
    const any=[...el.querySelectorAll(".cfg-prod[data-cfg]")].some(d=>!d.hidden&&S.cfg[d.dataset.cfg]&&S.cfg[d.dataset.cfg].group===g);
    head.hidden=q!==""&&!any;
  });
  const nr=document.getElementById("cfg-no-results");
  if(nr) nr.hidden=!(q!==""&&visible===0);
}
/* Buscador de recetas (pestaña Explosión): filtra las tarjetas de receta
   por el nombre de la pizza, sin re-renderizar. */
function applyRecipeSearch(){
  const el=document.getElementById("view-config");
  if(!el) return;
  const q=normText(ui.cfgRecipeSearch||"");
  const si=document.getElementById("cfg-recipe-search");
  if(si&&si.value!==(ui.cfgRecipeSearch||"")) si.value=ui.cfgRecipeSearch||"";
  let visible=0;
  el.querySelectorAll(".cfg-prod[data-recipe-card]").forEach(div=>{
    const def=RECIPES.find(x=>x.key===div.dataset.recipeCard);
    const match=q===""||(def&&normText(def.label).includes(q));
    div.hidden=!match;
    if(match) visible++;
  });
  const nr=document.getElementById("cfg-recipe-no-results");
  if(nr) nr.hidden=!(q!==""&&visible===0);
}

let cfgBaseline=null;
function setCfgBaseline(){ cfgBaseline=JSON.stringify(S.cfg); }
function cfgChanged(){ return cfgBaseline!==null && JSON.stringify(S.cfg)!==cfgBaseline; }
function showCfgConfirm(onSave,onDiscard){
  const old=document.getElementById("cfg-confirm-modal");
  if(old) old.remove();
  const d=document.createElement("div");
  d.id="cfg-confirm-modal";
  d.className="modal-bg";
  d.innerHTML='<div class="modal"><h3>Cambios en configuración</h3><p class="muted">Hiciste cambios en Inventario o Explosión. ¿Guardar o descartar?</p><button class="btn primary" id="cfg-save-btn">Guardar cambios</button><button class="btn secondary" id="cfg-discard-btn">Descartar cambios</button><button class="btn ghost" id="cfg-stay-btn">Seguir editando</button></div>';
  document.body.appendChild(d);
  document.getElementById("cfg-save-btn").addEventListener("click",()=>{ d.remove(); onSave(); });
  document.getElementById("cfg-discard-btn").addEventListener("click",()=>{ d.remove(); onDiscard(); });
  document.getElementById("cfg-stay-btn").addEventListener("click",()=>{ d.remove(); });
}
function confirmCfgExit(onProceed){
  if(ui.view!=="config" || !cfgChanged()){ onProceed(); return; }
  showCfgConfirm(()=>{
    /* Guardar: el cambio queda pendiente de subir y se intenta subir ya;
       si no hay conexión, se sube solo al volver a entrar o reconectar. */
    commitCfg().then(res=>{
      if(res&&res.ok) toast(res.merged?"Configuración guardada y combinada con la de tu sucursal":"Configuración guardada y subida");
      else toast("Configuración guardada en este teléfono; se subirá cuando haya conexión");
    });
    onProceed();
  },()=>{
    /* Descartar cancela de verdad: nada se subió mientras se editaba. */
    S.cfg=JSON.parse(cfgBaseline); S.cfgDirty=false; save(); toast("Cambios descartados"); onProceed();
    syncPullConfig();
  });
}

function renderConfig(){
  const el=document.getElementById("view-config");
  const tab=ui.cfgTab||"general";
  const fsCur=FONT_SIZES[S.prefs.fontSize]?S.prefs.fontSize:"normal";
  let h="<h2>Configuración</h2>"
    +'<div class="parttabs cfgtabs">'
    +'<button data-cfgtab="general" class="'+(tab==="general"?"on":"")+'">General</button>'
    +'<button data-cfgtab="inventario" class="'+(tab==="inventario"?"on":"")+'">Inventario</button>'
    +'<button data-cfgtab="explosion" class="'+(tab==="explosion"?"on":"")+'">Explosión</button>'
    +'<button data-cfgtab="sync" class="'+(tab==="sync"?"on":"")+'">Sincronización</button>'
    +'</div>';
  if(tab==="general"){
    h+='<h3 class="sec">Sucursal y turno</h3>'
    +'<div class="card">'
    +'<label class="f">Sucursal</label><input type="text" id="pref-sucursal" value="'+esc(S.prefs.sucursal)+'" readonly>'
    +'<label class="f">Turno</label><input type="text" id="pref-turno" data-pref="turno" placeholder="Ej. Matutino" value="'+esc(S.prefs.turno)+'"></div>'
    +'<h3 class="sec">Tamaño de letra</h3>'
    +'<div class="card"><p class="muted">Cambia el tamaño de todas las letras dentro de la aplicación.</p>'
    +'<div class="parttabs">'+["chico","normal","grande","muygrande"].map(k=>'<button data-fontsize="'+k+'" class="'+(fsCur===k?"on":"")+'">'+FONT_SIZES[k]+'</button>').join("")+'</div></div>';
  } else if(tab==="sync"){
    h+=syncSectionHtml();
  } else if(tab==="explosion"){
    h+=recipesConfigHtml();
  } else {
    h+='<div style="margin:10px 0 4px"><input type="search" id="cfg-search" placeholder="🔍 Buscar insumo..." value="'+esc(ui.cfgSearch||"")+'" autocomplete="off" style="width:100%;padding:10px 12px;font-size:calc(15px * var(--fs));border:1px solid #BBD2D7;border-radius:10px;background:#fff;color:#000B3D"></div>'
    +'<p id="cfg-no-results" class="note" hidden>Sin resultados</p>';
  ["contable","nocontable"].forEach(group=>{
    const list=PRODUCTS.filter(p=>S.cfg[p.id].group===group);
    h+='<h3 class="sec" data-cfg-group="'+group+'">'+(group==="contable"?"Contables":"No contables")+' ('+list.length+')</h3>';
    list.forEach(p=>{
      const c=S.cfg[p.id];
      h+='<div class="cfg-prod" data-cfg="'+p.id+'"><div class="row"><span><b>'+esc(p.name)+'</b> <span class="um">'+esc(p.um)+'</span></span></div>';
      if(!cfgActive(p.id)){
        h+='<p class="note">Desactivado: no aparece en el conteo, en el Kardex ni en Faltantes. La hojita (Resumen y PDF) sigue mostrando el producto como siempre.</p>';
      } else if(p.id==="caja-familiar-qp"||p.id==="caja-chica"){
        h+='<p class="note">Se calcula sola de las tortillas: '+(p.id==="caja-familiar-qp"?"suma de las cajas de Tortilla Familiar y Tortilla Sartén":"suma de las cajas de Tortilla Chica y Tortilla Canelo")+' de ambas partes (una caja con sueltas cuenta como caja), más las cajas vacías que se piden en el conteo. No se cuenta a mano (salvo las vacías).</p>';
      } else if(group==="contable"){
        h+='<label class="check"><input type="checkbox" data-cfg-field="inPackage" data-pid="'+p.id+'" '+(c.inPackage?"checked":"")+'> Viene en paquete</label>';
        if(c.inPackage){
          if(p.id==="tortilla-canelo"){
            h+='<label class="f">Tortillas por caja</label><input type="number" min="1" step="1" inputmode="numeric" data-cfg-field="qtyPerPackage" data-pid="'+p.id+'" value="'+esc(c.qtyPerPackage==null?"":c.qtyPerPackage)+'">'
              +'<p class="note">El canelo es un postre: solo se cuentan por cajas y sueltas.</p>';
          } else if(p.sec==="TORTILLAS"){
            h+='<div class="grid2"><div><label class="f">Por paquete · Sin quesear (C)</label><input type="number" min="1" step="1" inputmode="numeric" data-cfg-field="qtyPerPackage" data-pid="'+p.id+'" value="'+esc(c.qtyPerPackage==null?"":c.qtyPerPackage)+'"></div>'
              +'<div><label class="f">Por paquete · Con especialidad</label><input type="number" min="1" step="1" inputmode="numeric" data-cfg-field="qtyPerPackageEsp" data-pid="'+p.id+'" value="'+esc(c.qtyPerPackageEsp==null?"":c.qtyPerPackageEsp)+'"></div></div>'
              +'<p class="note">Cada caja es de una sola especialidad.</p>';
          } else {
            h+='<label class="f">'+(c.weighBag?"Sobres por caja":"Cantidad por paquete")+'</label><input type="number" min="1" step="1" inputmode="numeric" data-cfg-field="qtyPerPackage" data-pid="'+p.id+'" value="'+esc(c.qtyPerPackage==null?"":c.qtyPerPackage)+'">';
            h+='<label class="check"><input type="checkbox" data-cfg-field="weighBag" data-pid="'+p.id+'" '+(c.weighBag?"checked":"")+'> El paquete suelto se pesa (no se cuenta pieza por pieza)</label>';
            if(c.weighBag){
              h+='<label class="f">Peso por pieza (kg)</label><input type="number" min="0" step="0.001" inputmode="decimal" data-cfg-field="weightPerPiece" data-pid="'+p.id+'" value="'+esc(c.weightPerPiece==null?"":c.weightPerPiece)+'">'
                +'<p class="note">Total = cajas × sobres por caja + peso del paquete suelto / peso por pieza (redondeado a piezas enteras). Ej. un sobre pesa 0.009 kg (9 g).</p>';
            }
          }
        }
      } else {
        const types=bagTypesOf(c);
        h+='<label class="f">Tipos de paquete (peso por paquete)</label>';
        types.forEach((ty,i)=>{
          h+='<div class="grid2" style="margin-top:6px"><div><input type="text" placeholder="Nombre (opcional)" data-cfg-field="bagTypeName" data-bag-idx="'+i+'" data-pid="'+p.id+'" value="'+esc(ty.name||"")+'"></div>'
            +'<div style="display:flex;gap:6px"><input type="number" min="0" step="0.001" inputmode="decimal" data-cfg-field="bagTypeSize" data-bag-idx="'+i+'" data-pid="'+p.id+'" value="'+esc(ty.size==null?"":ty.size)+'" style="flex:1;min-width:0">'
            +'<button class="btn small ghost" data-del-bag="'+p.id+':'+i+'">✕</button></div></div>';
        });
        h+='<button class="btn small secondary" data-add-bag="'+p.id+'" style="margin-top:6px">+ Agregar tipo de paquete</button>';
        h+='<label class="f">Unidad</label><select data-cfg-field="envUnit" data-pid="'+p.id+'">'
          +["kg","l","porción"].map(u=>'<option value="'+u+'" '+(c.envUnit===u?"selected":"")+'>'+u+'</option>').join("")+'</select>'
          +'<label class="check"><input type="checkbox" data-cfg-field="useTare" data-pid="'+p.id+'" '+(c.useTare?"checked":"")+'> Agregar peso del recipiente</label>';
        if(c.useTare){
          h+='<label class="f">Peso del recipiente (kg)</label><input type="number" min="0" step="0.001" inputmode="decimal" data-cfg-field="tareWeight" data-pid="'+p.id+'" value="'+esc(c.tareWeight==null?"":c.tareWeight)+'">';
        }
      }
      h+='<div class="row" style="margin-top:10px;justify-content:center;gap:20px"><button class="btn small ghost" data-move="'+p.id+'">→ '+(group==="contable"?"No contables":"Contables")+'</button>'
        +'<label class="check" style="margin:0;white-space:nowrap"><input type="checkbox" data-cfg-field="active" data-pid="'+p.id+'" '+(cfgActive(p.id)?"checked":"")+'> Activo</label></div>'
        +'</div>';
    });
  });
    h+='<button class="btn secondary" id="btn-reset-cfg">Restablecer valores iniciales</button>';
  }
  el.innerHTML=h;
  el.querySelectorAll("[data-cfgtab]").forEach(b=>b.addEventListener("click",()=>{
    const go=()=>{ ui.cfgTab=b.dataset.cfgtab; renderConfig(); };
    if((tab==="inventario"||tab==="explosion") && cfgChanged()){ confirmCfgExit(go); } else go();
  }));
  // Tamaño de letra: se guarda en prefs (por dispositivo, no se comparte)
  // y se aplica en el momento; el cambio se ve en toda la app.
  el.querySelectorAll("[data-fontsize]").forEach(b=>b.addEventListener("click",()=>{
    S.prefs.fontSize=b.dataset.fontsize; save(); applyFontSize(); renderConfig();
  }));
  bindSyncSection();
  el.querySelectorAll("[data-move]").forEach(b=>b.addEventListener("click",()=>{
    const pid=b.dataset.move;
    const ng=S.cfg[pid].group==="contable"?"nocontable":"contable";
    const prod=PRODUCTS.find(p=>p.id===pid);
    showConfirmModal("Cambiar grupo", "⚠️ Mover '"+(prod?prod.name:pid)+"' de "+(ng==="contable"?"No contables a Contables":"Contables a No contables")+" reinicia su método de conteo. ¿Continuar?", ()=>{
      const keepUnit=S.cfg[pid].envUnit;
      const keepActive=S.cfg[pid].active!==false;
      S.cfg[pid]=cfgGroupDefaults(ng);
      S.cfg[pid].active=keepActive;
      if(ng==="nocontable") S.cfg[pid].envUnit=keepUnit||"kg";
      touchCfg(); renderConfig();
      toast("Insumo movido a "+(ng==="contable"?"Contables":"No contables"));
    });
  }));
  el.querySelectorAll("[data-add-bag]").forEach(b=>b.addEventListener("click",()=>{
    const pid=b.dataset.addBag;
    if(!Array.isArray(S.cfg[pid].bagTypes)) S.cfg[pid].bagTypes=[];
    S.cfg[pid].bagTypes.push({name:"",size:null});
    touchCfg(); renderConfig();
  }));
  el.querySelectorAll("[data-del-bag]").forEach(b=>b.addEventListener("click",()=>{
    const parts=b.dataset.delBag.split(":");
    const pid=parts[0], idx=parseInt(parts[1],10);
    if(Array.isArray(S.cfg[pid].bagTypes)) S.cfg[pid].bagTypes.splice(idx,1);
    touchCfg(); renderConfig();
  }));
  const rb=document.getElementById("btn-reset-cfg");
  if(rb) rb.addEventListener("click",()=>{
    showConfirmModal("Restablecer configuración","¿Restablecer todos los insumos a los valores iniciales?",()=>{ S.cfg=defaultCfg(); touchCfg(); renderConfig(); toast("Configuración restablecida"); });
  });
  const bsc=document.getElementById("btn-share-cfg");
  if(bsc) bsc.addEventListener("click",shareCfg);
  const bic=document.getElementById("btn-import-cfg");
  if(bic) bic.addEventListener("click",importCfg);
  // Buscador de insumos: filtra al teclear sin re-renderizar (no se pierde
  // el foco ni lo escrito); al re-renderizar por otro cambio, el filtro se
  // vuelve a aplicar con el texto guardado en ui.cfgSearch.
  const si=document.getElementById("cfg-search");
  if(si) si.addEventListener("input",()=>{ ui.cfgSearch=si.value; applyCfgSearch(); });
  applyCfgSearch();
  const srs=document.getElementById("cfg-recipe-search");
  if(srs) srs.addEventListener("input",()=>{ ui.cfgRecipeSearch=srs.value; applyRecipeSearch(); });
  applyRecipeSearch();
}
document.getElementById("view-config").addEventListener("input",e=>{
  // Sucursal y turno guardados: se escriben una vez y quedan para todos
  // los inventarios nuevos (se guardan al teclear, sin re-renderizar).
  const pref=e.target.closest("[data-pref]");
  if(pref){ S.prefs[pref.dataset.pref]=pref.value; save(); return; }
  // Recetas de la explosión (sub-pestaña Explosión): se guardan al
  // teclear, sin re-renderizar; un campo vacío queda en null y al
  // calcular se usa el valor por defecto de esa receta.
  const rp=e.target.closest("[data-recipe]");
  if(rp){
    if(!S.cfg.recipes||typeof S.cfg.recipes!=="object") S.cfg.recipes=JSON.parse(JSON.stringify(DEFAULT_RECIPES));
    const key=rp.dataset.recipe, f=rp.dataset.recipeField;
    if(!S.cfg.recipes[key]||typeof S.cfg.recipes[key]!=="object") S.cfg.recipes[key]=JSON.parse(JSON.stringify(DEFAULT_RECIPES[key]));
    const v=rp.value===""?null:parseFloat(rp.value);
    S.cfg.recipes[key][f]=(v!=null&&isFinite(v)&&v>=0)?v:null;
    touchCfg(); return;
  }
  const inp=e.target.closest("[data-cfg-field]");
  if(!inp) return;
  const pid=inp.dataset.pid, f=inp.dataset.cfgField;
  if(f==="bagTypeName"||f==="bagTypeSize"){
    const idx=parseInt(inp.dataset.bagIdx,10);
    const types=S.cfg[pid].bagTypes;
    if(!Array.isArray(types)||!types[idx]) return;
    if(f==="bagTypeName") types[idx].name=inp.value;
    else types[idx].size=(inp.value===""?null:inp.value);
    touchCfg(); return;
  }
  if(f==="inPackage"||f==="useTare"||f==="weighBag"||f==="active"){
    S.cfg[pid][f]=inp.checked;
    if(f==="inPackage"&&inp.checked){
      if(S.cfg[pid].qtyPerPackage==null) S.cfg[pid].qtyPerPackage=1;
      const pp=PRODUCTS.find(x=>x.id===pid);
      if(pp&&pp.sec==="TORTILLAS"&&pid!=="tortilla-canelo"&&S.cfg[pid].qtyPerPackageEsp==null) S.cfg[pid].qtyPerPackageEsp=TORTILLA_PER_BOX_ESP[pid];
    }
    if(f==="inPackage"&&!inp.checked) S.cfg[pid].weighBag=false;
    if(f==="useTare"&&inp.checked&&S.cfg[pid].tareWeight==null) S.cfg[pid].tareWeight=0;
    if(f==="weighBag"&&inp.checked&&num(S.cfg[pid].weightPerPiece)<=0) S.cfg[pid].weightPerPiece=0.009;
    touchCfg(); renderConfig();
  } else if(f==="envUnit"){
    S.cfg[pid][f]=inp.value; touchCfg();
  } else {
    S.cfg[pid][f]=(inp.value===""?null:inp.value); touchCfg();
  }
});
document.getElementById("view-config").addEventListener("change",e=>{
  const inp=e.target.closest("[data-cfg-field]");
  if(!inp) return;
  if(inp.dataset.cfgField==="inPackage"||inp.dataset.cfgField==="useTare"||inp.dataset.cfgField==="weighBag"||inp.dataset.cfgField==="active"){
    S.cfg[inp.dataset.pid][inp.dataset.cfgField]=inp.checked;
    if(inp.dataset.cfgField==="weighBag"&&inp.checked&&num(S.cfg[inp.dataset.pid].weightPerPiece)<=0) S.cfg[inp.dataset.pid].weightPerPiece=0.009;
    touchCfg(); renderConfig();
  } else if(inp.dataset.cfgField==="envUnit"){
    S.cfg[inp.dataset.pid].envUnit=inp.value; touchCfg();
  }
});

/* ============ Vista de impresión (hoja igual a la de papel, para PDF) ============ */
/* Replica el diseño de la hojita de papel: mismo encabezado (Sucursal/Turno/
   Fecha/Hora + logo), mismo orden de secciones, SALSAS con ADEREZOS y
   REFRESCOS con DESECHABLES lado a lado, y las firmas. La columna CF/COC no
   va aquí (el papel no la tiene): solo queda en la vista de la app; en su
   lugar, en el espacio en blanco de cada renglón van los dos números
   contados en cuarto frío y en cocina, sin etiquetas, como los escribe la
   gerenta: los tercios solo guían la posición — cada valor va centrado en
   el suyo (cuarto frío en el primer tercio, cocina en el segundo y el
   tercer tercio lleva la explosión: solo en Queso, Pasta p/ Pizza y
   Pepperoni, en los demás renglones queda vacío) — pero la casilla se ve
   como una sola área en blanco, sin líneas ni bordes divisorios. En CAJAS
   van el desglose por especialidad (12 especialidades, sin Cub) y el
   total de canelo (en P/H), con la caja parcial como "8-1"; la casilla
   de Cub queda vacía, las cajas vacías van en la columna DEV y el INV,
   el KARDEX y la DIF van alineados con la rejilla de TORTILLAS, con la
   DIF en la última casilla. La DIF SÍ se escribe en el
   PDF (INV − KARDEX, incluso si es 0); la DEV de tortillas y la T de
   DIF/T van en blanco (se llenan a mano en el papel) y las casillas con
   valor 0 también van vacías. */
function printCols(widths){
  return "<colgroup>"+widths.map(w=>'<col style="width:'+w+'%">').join("")+"</colgroup>";
}
function printSheetHtml(rec){
  const hdr=rec.header||{};
  // En el PDF las casillas con valor 0 van vacías (como las deja la gerenta
  // en el papel). z() aplica esa regla a cualquier número.
  const z=(v)=>{const s=fmt(v);return s==="0"?"":s;};
  const kOf=(pid)=>z(num(rec.kardex&&rec.kardex[pid]));
  const flVal=(pid,code)=>z(num(flavorCellValue(rec,pid,code)));
  /* Desglose de cajas como lo escribe la gerenta en el papel: las cajas del
     tipo principal por especialidad en su columna; el total del tipo que se
     empaca en ese tamaño va en una columna fija — el canelo en P/H —; la
     caja parcial se escribe junto a las enteras de su especialidad ("8-1").
     El desglose usa las primeras 12 especialidades (sin Cub): la casilla
     de Cub queda vacía y las casillas de vacías, INV, KARDEX y DIF van
     UNA CASILLA A LA DERECHA de donde estaban antes, alineadas con la
     rejilla de TORTILLAS (vacías en DEV, INV en INV, KARDEX en KARDEX y
     DIF en la última casilla). El total de sartén ya no se muestra como
     casilla en Cub, pero SIGUE sumando al INV (cajasFamiliarTotal lo
     cuenta); el total de canelo sigue en P/H. En CAJAS, las cajas vacías
     contadas van en la columna DEV (en blanco si son 0); la DIF se
     escribe en el PDF (INV − KARDEX, incluso si es 0) y la DEV de
     tortillas y la T de DIF/T van en blanco (se llenan a mano en el
     papel). La Dev/Mer de las cajas no se imprime en el PDF (para que la
     DIF quede en la última casilla); en las demás secciones Dev/Mer SÍ
     se muestra cuando hay devolución (en blanco si es 0). */
  const cajaCells=(mainPid,extraPid,extraIdx,flavs)=>{
    const list=flavs||FLAVORS;
    return list.map((f,i)=>{
      let boxes=[1,2].reduce((a,part)=>a+boxesFlavorPart(rec,mainPid,part,f.code),0);
      let partials=[1,2].reduce((a,part)=>a+partialFlavorPart(rec,mainPid,part,f.code),0);
      if(i===extraIdx){
        const extraFull=[1,2].reduce((a,part)=>a+boxesOfTypePart(rec,extraPid,part)-partialsOfTypePart(rec,extraPid,part),0);
        const extraPart=[1,2].reduce((a,part)=>a+partialsOfTypePart(rec,extraPid,part),0);
        boxes+=extraFull; partials+=extraPart;
      }
      if(boxes===0&&partials===0) return '<td class="num"></td>';
      return '<td class="num">'+(partials>0?boxes+"-"+partials:boxes)+'</td>';
    }).join("");
  };
  const wT=[23,7].concat(Array(13).fill(3.31)).concat([5,7,8,7]);
  // INGREDIENTES se queda como en la hoja original (casilla de parciales
  // ancha con cuarto frío, cocina y explosión).
  const wI=[23,7,40,8,7.5,8,6.5];
  // SALSAS/ADEREZOS/REFRESCOS/DESECHABLES: 7 columnas en total
  // (PRODUCTO, UM, parciales, Dev/Mer, INV, KARDEX, DIF). La casilla de
  // parciales (cuarto frío y cocina) va un poco más ancha para que quepan
  // bien los datos; Dev/Mer, INV, KARDEX y DIF miden igual entre sí.
  const wP=[34,8,14,11,11,11,11];
  let h='<div class="psheet">';
  // Encabezado
  h+='<table class="phead"><tr>'
    +'<td style="width:38%"><b>SUCURSAL:</b> '+esc(hdr.sucursal||"")+'</td>'
    +'<td style="width:38%"><b>TURNO:</b> '+esc(hdr.turno||"")+'</td>'
    +'<td class="plogo" rowspan="2"><svg width="58" height="46" viewBox="0 0 100 78" xmlns="http://www.w3.org/2000/svg"><polygon points="3,3 97,3 50,75" fill="none" stroke="#000" stroke-width="2"/><text x="50" y="20" text-anchor="middle" font-size="10" font-weight="bold" font-family="Arial,sans-serif">FANATICOS</text><text x="50" y="33" text-anchor="middle" font-size="8" font-family="Arial,sans-serif">DE LA</text><text x="50" y="50" text-anchor="middle" font-size="12" font-weight="bold" font-family="Arial,sans-serif">PIZZA</text></svg><div class="pupd">Actualizado Junio 2025 Op</div></td></tr>'
    +'<tr><td><b>FECHA:</b> '+esc(hdr.fecha||"")+'</td><td><b>HORA:</b> '+esc(hdr.hora||"")+'</td></tr></table>';
  // CAJAS: misma rejilla que TORTILLAS (19 columnas): desglose de 12
  // especialidades (sin Cub, esa casilla queda vacía), vacías en DEV,
  // INV en INV, KARDEX en KARDEX y DIF en la última casilla.
  h+='<table class="ptable">'+printCols(wT)
    +'<tr><th>PRODUCTOS</th><th>UM</th>'+("<th></th>").repeat(17)+'</tr>'
    +'<tr class="band"><th>CAJAS</th><th>UM</th>'+("<th></th>").repeat(17)+'</tr>';
  PRODUCTS.filter(p=>p.sec==="CAJAS").forEach(p=>{
    const cells=p.id==="caja-familiar-qp"?cajaCells("tortilla-familiar","tortilla-sarten",12,FLAVORS.slice(0,12)):cajaCells("tortilla-chica","tortilla-canelo",6,FLAVORS.slice(0,12));
    h+='<tr><td class="pn">'+esc(p.name)+'</td><td class="um">'+esc(p.um)+'</td>'+cells+'<td class="num"></td><td class="num">'+z(vaciasTotal(rec,p.id))+'</td><td class="num">'+z(invTotal(rec,p.id))+'</td><td class="num">'+kOf(p.id)+'</td><td class="num">'+fmt(difOf(rec,p.id))+'</td></tr>';
  });
  h+='</table>';
  // TORTILLAS
  h+='<table class="ptable">'+printCols(wT)
    +'<tr class="band"><th>TORTILLAS</th><th>UM</th>'+FLAVORS.map(f=>"<th>"+f.code+"</th>").join("")+'<th>DEV</th><th>INV</th><th>KARDEX</th><th>DIF</th></tr>';
  PRODUCTS.filter(p=>p.sec==="TORTILLAS").forEach(p=>{
    // La casilla DEV lleva la Dev/Mer de la tortilla (la DEV manual de
    // tortillas no se imprime: se llena a mano en el papel).
    h+='<tr><td class="pn">'+esc(p.name)+'</td><td class="um">'+esc(p.um)+'</td>'
      +FLAVORS.map(f=>'<td class="num">'+flVal(p.id,f.code)+'</td>').join("")
      +'<td class="num">'+z(num(rec.devmer&&rec.devmer[p.id]))+'</td><td class="num"><b>'+z(invTotal(rec,p.id))+'</b></td><td class="num">'+kOf(p.id)+'</td><td class="num">'+fmt(difOf(rec,p.id))+'</td></tr>';
  });
  h+='</table>';
  // INGREDIENTES
  h+='<table class="ptable">'+printCols(wI)
    +'<tr class="band"><th>INGREDIENTES</th><th>UM</th><th></th><th>Dev/Mer</th><th>INV.</th><th>KARDEX</th><th>DIF/ T</th></tr>';
  PRODUCTS.filter(p=>p.sec==="INGREDIENTES").forEach(p=>{
    const inv=invTotal(rec,p.id);
    // Tercer tercio: la explosión (solo Queso, Pasta p/ Pizza y
    // Pepperoni). En esos tres renglones el total se muestra AUNQUE sea 0
    // (se lee "0"): es la única excepción a la regla de ceros vacíos del
    // PDF. En los demás renglones el tercer tercio queda vacío.
    const exKey=EXPLOSION_PRODUCTS[p.id];
    const exVal=exKey?num(explosionOf(rec)[exKey]):0;
    h+='<tr><td class="pn">'+esc(p.name)+'</td><td class="um">'+esc(p.um)+'</td>'
      +'<td><span style="display:inline-block;width:33%;text-align:center">'+z(partTotal(rec,p.id,1))+'</span><span style="display:inline-block;width:33%;text-align:center">'+z(partTotal(rec,p.id,2))+'</span><span style="display:inline-block;width:33%;text-align:center">'+(exKey?fmt(exVal):"")+'</span></td>'
      +'<td class="num">'+z(num(rec.devmer&&rec.devmer[p.id]))+'</td><td class="num"><b>'+z(inv)+'</b></td><td class="num">'+kOf(p.id)+'</td><td class="num">'+fmt(difOf(rec,p.id))+'</td></tr>';
  });
  h+='</table>';
  // SALSAS + ADEREZOS y REFRESCOS + DESECHABLES, lado a lado
  function pairTable(sec,title,invLabel,kardLabel){
    let t='<table class="ptable">'+printCols(wP)
      +'<tr class="band"><th>'+title+'</th><th>UM</th><th></th><th>Dev/Mer</th><th>'+invLabel+'</th><th>'+kardLabel+'</th><th>DIF</th></tr>';
    PRODUCTS.filter(p=>p.sec===sec).forEach(p=>{
      t+='<tr><td class="pn">'+esc(p.name)+'</td><td class="um">'+esc(p.um)+'</td><td class="pp"><span class="ppf"><span>'+z(partTotal(rec,p.id,1))+'</span><span>'+z(partTotal(rec,p.id,2))+'</span></span></td><td class="num">'+z(num(rec.devmer&&rec.devmer[p.id]))+'</td><td class="num"><b>'+z(invTotal(rec,p.id))+'</b></td><td class="num">'+kOf(p.id)+'</td><td class="num">'+fmt(difOf(rec,p.id))+'</td></tr>';
    });
    return t+'</table>';
  }
  h+='<table class="ppair"><tr><td>'+pairTable("SALSAS","SALSAS","INV","KARD")+'</td><td>'+pairTable("ADEREZOS","ADEREZOS","INV.","KARDEX")+'</td></tr></table>';
  h+='<table class="ppair"><tr><td>'+pairTable("REFRESCOS","REFRESCOS","INV","KARD")+'</td><td>'+pairTable("DESECHABLES","DESECHABLES","INV","KARDEX")+'</td></tr></table>';
  // Firmas
  h+='<table class="psigns"><tr>'
    +'<td><div class="ln"></div><div class="lb">Firma del Gerente</div></td>'
    +'<td><div class="ln"></div><div class="lb">Firma del Cajero</div></td>'
    +'<td><div class="ln"></div><div class="lb">Firma del Gerente de zona / Auditor</div></td>'
    +'</tr></table>';
  return h+'</div>';
}
function renderPrintSheet(rec){
  const el=document.getElementById("printSheet");
  if(el) el.innerHTML=rec?printSheetHtml(rec):"";
}

/* ============ Sincronización en tiempo real (Supabase) ============
   Cuentas individuales por empleado: cada quien inicia sesión con su
   correo y contraseña, y los inventarios de su sucursal se comparten
   en tiempo real entre los teléfonos del equipo. La app sigue siendo
   local-first: todo se guarda en localStorage como siempre, y la nube
   es una copia sincronizada (si no hay internet o no hay sesión, la
   app funciona igual que antes).
   - La clave de abajo es la "publishable key" de Supabase: está hecha
     para ir en el cliente (es pública por diseño); la seguridad real
     la dan las políticas RLS de las tablas.
   - Si la librería de Supabase no carga (sin internet), sbReady() es
     false y toda la sincronización queda apagada sin romper nada.
   - Cada registro del historial lleva _by (nombre de quien lo guardó)
     para mostrar el autor en el Historial. */
const SUPABASE_URL="https://edbkdmyiydnscvkenplp.supabase.co";
const SUPABASE_KEY="sb_publishable_B96vKWPFFVNNc6J5WTJbHQ_h-MaMjLR";
const SYNC_LS="quesihelper_sync";
let syncClient=null,syncUser=null,syncProfile=null,syncChannel=null,syncSubBranch="",syncStatus="off",syncBusy=false;
function sbReady(){ return !!(window.supabase&&window.supabase.createClient); }
function sb(){
  if(!syncClient&&sbReady()){
    syncClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  }
  return syncClient;
}
function syncLoadProfile(){ try{ syncProfile=JSON.parse(localStorage.getItem(SYNC_LS))||null; }catch(e){ syncProfile=null; } }
function saveSyncProfile(){ try{ if(syncProfile) localStorage.setItem(SYNC_LS,JSON.stringify(syncProfile)); else localStorage.removeItem(SYNC_LS); }catch(e){} }
function syncBranch(){ return ((syncProfile&&syncProfile.branch)||S.prefs.sucursal||"").trim(); }
const SYNC_USER_DOMAIN="keepinventory.local";
/* Inicio de sesión por nombre de usuario: la app convierte el usuario a un
   correo interno (usuario@keepinventory.local) que Supabase entiende; la
   persona solo escribe su usuario. Si escribe un correo completo (con @),
   se usa tal cual (cuentas viejas). */
function syncEmailFromUser(u){
  const raw=(u||"").trim();
  if(!raw) return "";
  if(raw.indexOf("@")>=0) return raw.toLowerCase();
  const s=raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9._-]+/g,".");
  const clean=s.replace(/^\.+|\.+$/g,"").replace(/\.+/g,".");
  if(!clean) return null;
  return clean+"@"+SYNC_USER_DOMAIN;
}
function syncUserLabel(){
  const e=(syncUser&&syncUser.email)||"";
  const suf="@"+SYNC_USER_DOMAIN;
  return e.endsWith(suf)?e.slice(0,-suf.length):e;
}
function syncName(){ return (syncProfile&&syncProfile.name)||""; }
function renderSyncStatus(){
  const el=document.getElementById("sync-status");
  if(el) el.textContent=syncStatusText();
}
function renderConfigIfVisible(){ if(ui.view==="config") renderConfig(); }
function syncStatusText(){
  if(!sbReady()) return "La librería de sincronización no cargó (¿sin internet?). La app sigue funcionando local.";
  if(!syncUser) return "Sin sesión: inicia sesión para sincronizar.";
  if(syncStatus==="syncing") return "Sincronizando…";
  if(syncStatus==="offline") return "Sin conexión: se sincronizará cuando haya internet.";
  if(syncStatus==="needbranch") return "Configura tu sucursal en Configuración para sincronizar.";
  const branch=syncBranch();
  if(!branch) return "Configura tu sucursal en Configuración para sincronizar.";
  return "Conectado · sucursal «"+branch+"» — los inventarios se comparten en tiempo real.";
}
/* Día de la app: de 3:00 am a 3:00 am (el cierre es de noche, a las 3 am
   nadie está contando). La sesión solo vale por el día en curso: al
   pasar de las 3 am hay que volver a iniciar sesión. */
const LOGIN_DAY_LS="quesihelper.loginDay";
function appDay(d){
  const x=new Date(d||Date.now());
  if(x.getHours()<3) x.setDate(x.getDate()-1);
  return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0");
}
function saveLoginDay(){ try{ localStorage.setItem(LOGIN_DAY_LS,appDay()); }catch(e){} }
function loginDayExpired(){
  try{
    const ld=localStorage.getItem(LOGIN_DAY_LS);
    if(!ld){ saveLoginDay(); return false; }
    return ld!==appDay();
  }catch(e){ return false; }
}
/* Si ya pasó de las 3 am con la sesión del día anterior, se cierra.
   No se cierra con un conteo a medias: se espera a que se guarde
   o se descarte. */
async function checkLoginDay(){
  if(!syncUser) return;
  if(!loginDayExpired()) return;
  if(S.draft&&draftHasData(S.draft)) return;
  toast("Son las 3:00 am — sesión cerrada, inicia sesión de nuevo");
  await syncSignOut();
}
function syncSectionHtml(){
  let h='<h3 class="sec">Sincronización</h3><div class="card">'
    +'<p class="muted">Con la cuenta de la sucursal, los inventarios se comparten en tiempo real entre los teléfonos del equipo. El inicio de sesión es obligatorio para usar la app.</p>'
    +'<p class="note" id="sync-status">'+esc(syncStatusText())+'</p>';
  if(!sbReady()){ h+='</div>'; return h; }
  if(!syncUser){
    h+='<label class="f">Usuario</label><input type="text" id="sync-user" autocomplete="username">'
      +'<label class="f">Contraseña</label>'
      +'<div class="pw-field"><input type="password" id="sync-pass" autocomplete="current-password"><button class="pw-eye" id="btn-sync-eye" type="button">Ver</button></div>'
      +'<div class="row" style="margin-top:10px"><button class="btn primary" id="btn-sync-submit">Iniciar sesión</button></div>'
      +'<p class="note" style="margin-top:8px">Tu gerente te da el usuario y la contraseña de la sucursal.</p>';
  } else {
    h+='<p class="muted">Sesión: <b>'+esc(syncName()||syncUserLabel()||"")+'</b>'+(syncBranch()?' · Sucursal: <b>'+esc(syncBranch())+'</b>':"")+'</p>'
      +'<div class="row"><button class="btn secondary" id="btn-sync-now">Sincronizar ahora</button><button class="btn ghost" id="btn-sync-signout">Cerrar sesión</button></div>'
      +'<p class="note" style="margin-top:8px">La sesión se cierra sola a las 3:00 am; cada día hay que volver a iniciar sesión.</p>';
  }
  h+='</div>';
  return h;
}
function bindSyncSection(){
  const sbm=document.getElementById("btn-sync-submit");
  if(sbm) sbm.addEventListener("click",syncSignIn);
  const eye=document.getElementById("btn-sync-eye");
  if(eye) eye.addEventListener("click",()=>{
    const pi=document.getElementById("sync-pass");
    if(!pi) return;
    const show=pi.type==="password";
    pi.type=show?"text":"password";
    eye.textContent=show?"Ocultar":"Ver";
  });
  const sn=document.getElementById("btn-sync-now");
  if(sn) sn.addEventListener("click",()=>{ syncReconcile(); toast("Sincronizando…"); });
  const so=document.getElementById("btn-sync-signout");
  if(so) so.addEventListener("click",syncSignOut);
  const vc=document.getElementById("view-config");
  if(vc&&!vc.dataset.syncEnterBound){
    vc.dataset.syncEnterBound="1";
    vc.addEventListener("keydown",e=>{
      if(e.key!=="Enter") return;
      const id=e.target&&e.target.id;
      if(id==="sync-user"||id==="sync-pass"){
        e.preventDefault();
        syncSignIn();
      }
    });
  }
}
async function syncEnsureProfileRow(){
  if(!syncUser) return;
  const branch=syncBranch();
  if(!branch) return;
  try{
    /* La sucursal del perfil NO se sobrescribe: con cuenta compartida por
       sucursal, la sucursal queda amarrada a la cuenta, no al teléfono. */
    const {data:existing}=await sb().from("profiles").select("id,branch").eq("id",syncUser.id).maybeSingle();
    if(existing&&existing.branch) return;
    const {error}=await sb().from("profiles").upsert({id:syncUser.id,email:syncUser.email||null,name:syncName()||syncUserLabel()||"Empleado",branch:branch},{onConflict:"id"});
    if(error) throw error;
  }catch(e){ console.warn("sync profile",e); }
}
async function syncPushRecord(rec){
  if(!syncUser||!rec||!rec.id) return false;
  const branch=syncBranch()||((rec.header&&rec.header.sucursal)||"");
  if(!branch) return false;
  const name=syncName();
  const hechoPor=(rec.header&&rec.header.hechoPor)||"";
  const displayName=hechoPor||name||"";
  if(!rec._by && displayName) rec._by=displayName;
  try{
    // Guardar totales calculados para que See Inventory no recalcule.
    // La foto de config se conserva si ya existe (al editar un
    // inventario viejo no se actualiza con la config de hoy).
    try{
      if(!rec._cfg) rec._cfg=JSON.parse(JSON.stringify(S.cfg));
      rec._totals={};
      PRODUCTS.forEach(pr=>{
        rec._totals[pr.id]={inv:invTotal(rec,pr.id),dif:difOf(rec,pr.id),cf:partTotal(rec,pr.id,1),cocina:partTotal(rec,pr.id,2),kardex:num(rec.kardex&&rec.kardex[pr.id]),devmer:num(rec.devmer&&rec.devmer[pr.id])};
      });
    }catch(e){}
    const {error}=await sb().from("inventories").upsert({
      id:rec.id,
      branch:branch,
      user_id:syncUser.id,
      user_name:displayName||null,
      fecha:(rec.header&&rec.header.fecha)||null,
      data:rec,
      updated_at:new Date(num(rec.savedAt)||Date.now()).toISOString()
    },{onConflict:"id"});
    if(error) throw error;
    // Generar PDF y subirlo a Storage para que See Inventory lo muestre igual
    try{
      if(typeof html2pdf!=="undefined"){
        const wrap=document.createElement("div");
        wrap.id="pdf-wrap";
        wrap.innerHTML=printSheetHtml(rec);
        wrap.style.cssText="position:fixed;left:-9999px;top:0;width:794px;background:#fff";
        document.body.appendChild(wrap);
        const pdfBlob=await html2pdf().set({margin:8,filename:"tmp.pdf",image:{type:"jpeg",quality:0.98},html2canvas:{scale:2,useCORS:true},jsPDF:{unit:"mm",format:"letter",orientation:"portrait"}}).from(wrap).outputPdf("blob");
        document.body.removeChild(wrap);
        const pdfPath=branch+"/"+(rec.header&&rec.header.fecha||"sin-fecha")+"_"+rec.id+".pdf";
        const {error:upErr}=await sb().storage.from("inventory-pdfs").upload(pdfPath,pdfBlob,{contentType:"application/pdf",upsert:true});
        if(!upErr){
          const {data:pub}=sb().storage.from("inventory-pdfs").getPublicUrl(pdfPath);
          await sb().from("inventories").update({pdf_url:pub.publicUrl}).eq("id",rec.id);
        }
      }
    }catch(e){ console.warn("pdf upload",e); }
    syncStatus="online"; renderSyncStatus();
    return true;
  }catch(e){
    syncStatus="offline"; renderSyncStatus();
    console.warn("sync push",e);
    return false;
  }
}
async function syncDeleteRecord(id){
  if(!syncUser||!id) return;
  try{
    const {error}=await sb().from("inventories").delete().eq("id",id);
    if(error) throw error;
  }catch(e){ console.warn("sync delete",e); }
}
/* Configuración compartida por sucursal (Inventario + Explosión): vive en
   la tabla branch_configs (una fila por sucursal).
   - Mientras se edita NO se sube nada: touchCfg solo guarda en el teléfono
     y marca cfgDirty. La subida ocurre al darle Guardar (commitCfg).
   - Al guardar, el cambio queda cfgPending hasta confirmar que subió; si
     no hay conexión o vence la sesión, el pendiente se conserva y se
     reintenta al volver a entrar o reconectar.
   - cfgBaseTs es la versión de la nube sobre la que se basó la local. Si
     al subir la nube trae una versión más nueva (otro teléfono), no se
     pisa: se combinan los insumos que este teléfono cambió desde su base
     (cfgPendingBase) sobre la configuración de la nube.
   - Descartar restaura la base y no sube nada.
   stableStr compara sin importar el orden de las llaves (JSONB no
   lo conserva). */
function stableStr(v){
  if(v===null||typeof v!=="object") return JSON.stringify(v);
  if(Array.isArray(v)) return "["+v.map(stableStr).join(",")+"]";
  return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+stableStr(v[k])).join(",")+"}";
}
function touchCfg(){
  S.cfgDirty=true;
  save();
}
/* Guardar configuración: marca el cambio como pendiente de subir y lo
   intenta subir ya. Devuelve {ok, merged}. */
async function commitCfg(){
  S.cfgPendingBase=cfgBaseline;
  S.cfgPending=true;
  S.cfgDirty=false;
  cfgBaseline=JSON.stringify(S.cfg);
  save();
  return pushCfgChecked();
}
/* Combina sobre la configuración de la nube los insumos (y recetas) que
   este teléfono cambió respecto a su base. */
function mergeCfg(remoteCfg,localCfg,baseCfg){
  const merged=JSON.parse(JSON.stringify(remoteCfg||{}));
  const base=baseCfg||{};
  Object.keys(localCfg||{}).forEach(k=>{
    if(k==="recipes"){
      merged.recipes=merged.recipes||{};
      const baseRecipes=base.recipes||{};
      Object.keys(localCfg.recipes||{}).forEach(rk=>{
        if(stableStr(localCfg.recipes[rk])!==stableStr(baseRecipes[rk])) merged.recipes[rk]=JSON.parse(JSON.stringify(localCfg.recipes[rk]));
      });
    } else if(stableStr(localCfg[k])!==stableStr(base[k])){
      merged[k]=JSON.parse(JSON.stringify(localCfg[k]));
    }
  });
  return merged;
}
async function pushCfgChecked(){
  if(!syncUser) return {ok:false};
  const branch=syncBranch();
  if(!branch) return {ok:false};
  try{
    const {data:row,error:selErr}=await sb().from("branch_configs").select("*").eq("branch",branch).maybeSingle();
    if(selErr) throw selErr;
    let merged=false;
    if(row){
      const remoteTs=Date.parse(row.updated_at)||0;
      if(remoteTs>num(S.cfgBaseTs)&&stableStr(row.config)!==stableStr(S.cfg)){
        let base=null;
        try{ base=S.cfgPendingBase?JSON.parse(S.cfgPendingBase):null; }catch(e){}
        S.cfg=mergeCfg(row.config,S.cfg,base);
        compatCfg();
        merged=true;
      }
    }
    const now=new Date().toISOString();
    const {error}=await sb().from("branch_configs").upsert({
      branch:branch,
      config:S.cfg,
      updated_by:syncUser.id,
      updated_by_name:syncName()||null,
      updated_at:now
    },{onConflict:"branch"});
    if(error) throw error;
    S.cfgPending=false; S.cfgPendingBase=null; S.cfgDirty=false;
    S.cfgTs=Date.now(); S.cfgBaseTs=Date.parse(now);
    if(ui.view==="config") setCfgBaseline();
    save();
    syncStatus="online"; renderSyncStatus();
    if(merged&&ui.view==="config") renderConfig();
    return {ok:true,merged:merged};
  }catch(e){
    syncStatus="offline"; renderSyncStatus();
    console.warn("sync cfg push",e);
    save();
    return {ok:false};
  }
}
async function syncPushConfig(){
  const res=await pushCfgChecked();
  return !!(res&&res.ok);
}
function applyRemoteConfig(row){
  S.cfg=row.config;
  const remoteTs=Date.parse(row.updated_at)||Date.now();
  S.cfgTs=remoteTs; S.cfgBaseTs=remoteTs;
  S.cfgPending=false; S.cfgPendingBase=null; S.cfgDirty=false;
  compatCfg();
  migrateDraftCfg();
  if(ui.view==="config") setCfgBaseline();
  save();
  if(ui.view==="config") renderConfig();
  /* Tiempo real: si está contando, el conteo se vuelve a dibujar con
     la configuración que acaba de llegar de otro teléfono. */
  else if(ui.view==="count"&&S.draft) renderCount();
  else if(ui.view==="sheet"&&S.draft&&!ui.histId) renderSheet();
  toast("Configuración actualizada desde tu sucursal");
}
async function syncPullConfig(){
  if(!syncUser) return;
  const branch=syncBranch();
  if(!branch) return;
  /* Editando sin guardar: no bajar nada encima; al Guardar se combina y
     al Descartar se vuelve a bajar. */
  if(cfgChanged()) return;
  /* Cambios guardados sin subir (o edición que quedó al cerrar la app):
     se suben combinando, nunca se pisan con la nube. */
  if(S.cfgPending||S.cfgDirty){
    if(!S.cfgPending){ S.cfgPending=true; if(!S.cfgPendingBase) S.cfgPendingBase=cfgBaseline; S.cfgDirty=false; save(); }
    await pushCfgChecked();
    return;
  }
  try{
    const {data:row,error}=await sb().from("branch_configs").select("*").eq("branch",branch).maybeSingle();
    if(error) throw error;
    if(!row){ S.cfgPending=true; save(); await pushCfgChecked(); return; }
    const remoteTs=Date.parse(row.updated_at)||0;
    if(stableStr(row.config)===stableStr(S.cfg)){ S.cfgBaseTs=remoteTs; save(); return; }
    if(remoteTs>num(S.cfgBaseTs)) applyRemoteConfig(row);
    else { S.cfgPending=true; save(); await pushCfgChecked(); }
  }catch(e){ console.warn("sync cfg pull",e); }
}
/* Fusiona filas de la nube con el historial local. Devuelve
   {changed, toPush}: changed=true si el historial local cambió (hay que
   guardar y refrescar); toPush son los registros locales que hay que
   subir (más nuevos que la nube o ausentes en ella). Con backfill:true
   (reconciliación completa) los locales ausentes en la nube se suben;
   con backfill:false (evento de tiempo real de una sola fila) no. */
function mergeRemoteRows(rows,opts){
  const backfill=!!(opts&&opts.backfill);
  let changed=false;
  const toPush=[];
  const remoteIds={};
  const localById={};
  S.history.forEach(r=>{ localById[r.id]=r; });
  (rows||[]).forEach(row=>{
    if(!row||!row.id) return;
    remoteIds[row.id]=true;
    const rec=row.data;
    if(!rec||typeof rec!=="object"||Array.isArray(rec)) return;
    rec.id=row.id;
    migrateNoChicaRecord(rec);
    const remoteTime=Date.parse(row.updated_at)||num(rec.savedAt)||0;
    const local=localById[row.id];
    if(!local){
      if(!rec.savedAt) rec.savedAt=remoteTime;
      S.history.push(rec);
      changed=true;
    } else if(remoteTime>num(local.savedAt)){
      S.history[S.history.indexOf(local)]=rec;
      changed=true;
    } else if(num(local.savedAt)>remoteTime){
      toPush.push(local);
    }
  });
  if(backfill){
    S.history.forEach(r=>{ if(!remoteIds[r.id]) toPush.push(r); });
  }
  if(changed){
    S.history.sort((a,b)=>(((b.header&&b.header.fecha)||"")+" "+((b.header&&b.header.hora)||"")).localeCompare(((a.header&&a.header.fecha)||"")+" "+((a.header&&a.header.hora)||"")));
    save();
  }
  return {changed:changed,toPush:toPush};
}
async function syncReconcile(){
  if(syncBusy||!syncUser) return;
  syncBusy=true; syncStatus="syncing"; renderSyncStatus();
  try{
    if(!syncBranch()) await syncFetchProfile();
    else applyProfileBranch(syncProfile&&syncProfile.branch);
    await syncEnsureProfileRow();
    const branch=syncBranch();
    if(!branch){ syncStatus="needbranch"; return; }
    const {data,error}=await sb().from("inventories").select("*").eq("branch",branch);
    if(error) throw error;
    const res=mergeRemoteRows(data||[],{backfill:true});
    for(const rec of res.toPush){ await syncPushRecord(rec); }
    await syncPullConfig();
    syncStatus="online";
    if(res.changed&&ui.view==="history") renderHistory();
  }catch(e){
    syncStatus="offline";
    console.warn("sync reconcile",e);
  }finally{
    syncBusy=false; renderSyncStatus();
  }
}
function syncUnsubscribe(){
  if(syncChannel){ try{ sb().removeChannel(syncChannel); }catch(e){} syncChannel=null; }
  syncSubBranch="";
}
function syncSubscribe(){
  syncUnsubscribe();
  if(!syncUser) return;
  const branch=syncBranch();
  if(!branch) return;
  syncSubBranch=branch;
  syncChannel=sb().channel("qh-inventories")
    .on("postgres_changes",{event:"*",schema:"public",table:"inventories"},payload=>{
      if(payload.eventType==="DELETE"){
        const id=payload.old&&payload.old.id;
        if(id){
          const before=S.history.length;
          S.history=S.history.filter(r=>r.id!==id);
          if(S.history.length!==before){ save(); if(ui.view==="history") renderHistory(); }
          /* Si yo estaba editando justo ese inventario, avisar: si lo
             guardo, quedará como un inventario nuevo (el borrado no se
             puede deshacer desde aquí). */
          if(S.draft&&S.draft._editId===id){
            showInfoModal("Inventario borrado","Otra persona borró este inventario mientras lo editabas. Si lo guardas, quedará como un inventario nuevo.");
          }
        }
        return;
      }
      const row=payload.new;
      if(row&&row.id&&row.branch===syncBranch()){
        const res=mergeRemoteRows([row],{backfill:false});
        if(res.changed&&ui.view==="history") renderHistory();
      }
    })
    .on("postgres_changes",{event:"*",schema:"public",table:"branch_configs"},payload=>{
      const row=payload.new;
      if(row&&row.branch===syncBranch()){
        /* Editando o con cambios pendientes: no pisar lo local; al Guardar
           se combina con la nube y al Descartar se baja la nueva. */
        if(cfgChanged()||S.cfgPending||S.cfgDirty) return;
        const remoteTs=Date.parse(row.updated_at)||0;
        if(remoteTs>num(S.cfgBaseTs)&&stableStr(row.config)!==stableStr(S.cfg)) applyRemoteConfig(row);
      }
    })
    .on("postgres_changes",{event:"*",schema:"public",table:"inventory_locks"},payload=>{
      lockOnRemoteEvent(payload);
    })
    .subscribe();
}
/* Envuelve una promesa con tiempo máximo: si la red se cuelga, el
   inicio de sesión muestra error en lugar de quedarse en "Un momento…". */
function withTimeout(promise,ms,msg){
  let t;
  const timeout=new Promise((_,rej)=>{ t=setTimeout(()=>rej(new Error(msg||"Tiempo agotado")),ms); });
  return Promise.race([promise,timeout]).finally(()=>clearTimeout(t));
}
async function syncSignIn(userRaw,pass,btn){
  if(userRaw===undefined) userRaw=(document.getElementById("sync-user")||{}).value||"";
  if(pass===undefined) pass=(document.getElementById("sync-pass")||{}).value||"";
  const gateStatus=document.getElementById("gate-status");
  if(gateStatus) gateStatus.textContent="";
  if(!userRaw||!pass){ const m="Escribe usuario y contraseña"; toast(m); if(gateStatus){gateStatus.textContent=m;gateStatus.style.color="#F54C1C";} return; }
  const email=syncEmailFromUser(userRaw);
  if(!email){ const m="Escribe un usuario válido"; toast(m); if(gateStatus){gateStatus.textContent=m;gateStatus.style.color="#F54C1C";} return; }
  if(!btn) btn=document.getElementById("btn-sync-submit");
  if(btn){ btn.disabled=true; btn.textContent="Un momento…"; }
  try{
    const {data,error}=await withTimeout(sb().auth.signInWithPassword({email:email,password:pass}),25000,"La conexión tardó demasiado. Intenta de nuevo.");
    if(error) throw error;
    syncUser=data.session.user;
    const {data:prof}=await withTimeout(sb().from("profiles").select("*").eq("id",syncUser.id).maybeSingle(),15000,"La conexión tardó demasiado. Intenta de nuevo.");
    if(prof){ syncProfile={id:prof.id,email:prof.email,name:prof.name,branch:prof.branch}; }
    else if(syncProfile&&syncProfile.name){ syncProfile.id=syncUser.id; syncProfile.email=email; }
    else { syncProfile={id:syncUser.id,email:email,name:"",branch:syncBranch()}; }
    saveSyncProfile();
    saveLoginDay();
    /* La sucursal del perfil manda: la cuenta queda amarrada a su
       sucursal, así el encabezado y la sincronización siempre usan la
       que corresponde (evita errores al asignar sucursales). */
    applyProfileBranch(syncProfile&&syncProfile.branch);
    /* Ya entró: se quita la pantalla de inicio de inmediato y la
       sincronización corre en segundo plano, para que una red lenta
       no deje al usuario atorado en "Un momento…". */
    hideLoginGate();
    toast("Sesión iniciada — sincronizando");
    showDraftResume();
    renderConfig();
    syncEnsureProfileRow().catch(()=>{});
    syncReconcile().catch(()=>{});
    syncSubscribe();
  }catch(e){ const m="Usuario o contraseña incorrectos. Intenta de nuevo."; toast(m); const gs=document.getElementById("gate-status"); if(gs){gs.textContent=m;gs.style.color="#F54C1C";} }
  finally{ if(btn){ btn.disabled=false; btn.textContent="Iniciar sesión"; } }
}
async function syncSignOut(keepDraft){
  lockRelease();
  try{ await sb().auth.signOut(); }catch(e){}
  syncUser=null; syncBusy=false; syncUnsubscribe();
  syncProfile=null; saveSyncProfile();
  syncStatus="off";
  // Limpiar datos del usuario anterior para que no se mezclen con el nuevo.
  // Excepción: cuando la sesión solo venció por el cambio de día (3 am),
  // el borrador sin guardar se conserva para reanudarlo al volver a entrar
  // (el aviso sale ya después de iniciar sesión) y la configuración con
  // sus cambios pendientes también, para que no se regresen los valores.
  try{
    const draftGuardado=keepDraft?S.draft:null;
    const cfgGuardada=keepDraft?{cfg:S.cfg,cfgTs:S.cfgTs,cfgDirty:S.cfgDirty,cfgPending:S.cfgPending,cfgBaseTs:S.cfgBaseTs,cfgPendingBase:S.cfgPendingBase}:null;
    S.history=[]; S.draft=draftGuardado;
    if(cfgGuardada){ S.cfg=cfgGuardada.cfg; S.cfgTs=cfgGuardada.cfgTs; S.cfgDirty=cfgGuardada.cfgDirty; S.cfgPending=cfgGuardada.cfgPending; S.cfgBaseTs=cfgGuardada.cfgBaseTs; S.cfgPendingBase=cfgGuardada.cfgPendingBase; }
    else { S.cfg=defaultCfg(); S.cfgTs=0; S.cfgDirty=false; S.cfgPending=false; S.cfgBaseTs=0; S.cfgPendingBase=null; }
    /* La guía ya vista y el tamaño de letra son del teléfono, no del
       usuario: se conservan para que no vuelva a salir la guía ni se
       pierda el tamaño al cerrar sesión (también pasa a las 3 am). */
    S.prefs={sucursal:"",turno:"Matutino",hechoPor:"",guideSeen:S.prefs.guideSeen||0,fontSize:S.prefs.fontSize||"normal"};
    ui.histId=null; ui.view="count"; ui.part=0;
    localStorage.removeItem("quesihelper.history");
    if(!keepDraft) localStorage.removeItem("quesihelper.draft");
    localStorage.removeItem("quesihelper.cfg");
    localStorage.removeItem("quesihelper.cfgTs");
    localStorage.removeItem("quesihelper.prefs");
    localStorage.removeItem(LOGIN_DAY_LS);
    save();
  }catch(e){}
  toast(keepDraft?"La sesión venció — inicia sesión de nuevo":"Sesión cerrada");
  renderConfig();
  showLoginGate();
}
/* Deja la sucursal del perfil en prefs (la cuenta manda) y, si el
   formulario de inventario nuevo está visible, lo refresca para que
   muestre el nombre de la sucursal en lugar del texto de ayuda. */
function applyProfileBranch(branch){
  if(!branch||S.prefs.sucursal===branch) return;
  S.prefs.sucursal=branch; save();
  if(ui.view==="count"&&!S.draft) renderCount();
}
/* Trae el perfil del servidor: cubre el caso en que la fila del perfil
   se creó después del inicio de sesión (la sucursal llega tarde). */
async function syncFetchProfile(){
  if(!syncUser) return false;
  try{
    const {data:prof}=await sb().from("profiles").select("*").eq("id",syncUser.id).maybeSingle();
    if(prof){
      syncProfile={id:prof.id,email:prof.email,name:prof.name,branch:prof.branch};
      saveSyncProfile();
      applyProfileBranch(prof.branch);
      return true;
    }
  }catch(e){ console.warn("sync profile fetch",e); }
  return false;
}
/* Pantalla de inicio de sesión obligatoria: al abrir la app sin sesión
   (y con Supabase disponible) se muestra a pantalla completa; solo se
   quita al iniciar sesión. Si la librería de Supabase no cargó (sin
   internet), no se puede iniciar sesión y la app sigue en modo local. */
function showLoginGate(){
  if(!sbReady()) return;
  /* El aviso de borrador guardado nunca va encima del inicio de sesión:
     sale ya que la persona entró. */
  const dm=document.getElementById("draft-resume");
  if(dm) dm.remove();
  const g=document.getElementById("login-gate");
  if(g) g.hidden=false;
}
function hideLoginGate(){
  const g=document.getElementById("login-gate");
  if(g) g.hidden=true;
}
function gateSignIn(){
  const u=(document.getElementById("gate-user")||{}).value||"";
  const p=(document.getElementById("gate-pass")||{}).value||"";
  syncSignIn(u,p,document.getElementById("btn-gate-login"));
}
async function initSync(){
  syncLoadProfile();
  if(!sbReady()){ syncStatus="off"; showDraftResume(); return; }
  try{
    const client=sb();
    client.auth.onAuthStateChange((event)=>{
      if(event==="SIGNED_OUT"){
        syncUser=null; syncBusy=false; syncUnsubscribe(); syncStatus="off";
        renderConfigIfVisible();
        showLoginGate();
      }
    });
    const {data}=await client.auth.getSession();
    if(data&&data.session&&data.session.user){
      syncUser=data.session.user;
      if(loginDayExpired()){ await syncSignOut(true); return; }
      const {data:prof}=await client.from("profiles").select("*").eq("id",syncUser.id).maybeSingle();
      if(prof){ syncProfile={id:prof.id,email:prof.email,name:prof.name,branch:prof.branch}; saveSyncProfile(); applyProfileBranch(prof.branch); }
      else if(syncProfile&&!syncProfile.id){ syncProfile.id=syncUser.id; saveSyncProfile(); }
      await syncEnsureProfileRow();
      await syncReconcile();
      syncSubscribe();
      showDraftResume();
    } else {
      showLoginGate();
    }
  }catch(e){ syncStatus="offline"; console.warn("initSync",e); showDraftResume(); }
}
window.addEventListener("online",()=>{ if(syncUser) syncReconcile(); });
/* La sesión solo vale por el día (de 3 am a 3 am): se revisa cada minuto
   y al volver a la app, por si pasó de las 3 am con la app abierta. */
setInterval(()=>{ checkLoginDay(); },60000);
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) checkLoginDay(); });
window.addEventListener("beforeunload",e=>{ if(cfgChanged()){ e.preventDefault(); e.returnValue=""; } });
/* Al cerrar la app se intenta soltar el candado (mejor esfuerzo: si no
   alcanza a llegar, vence solo a los 3 min sin heartbeat). */
window.addEventListener("beforeunload",()=>{ lockRelease(); });

/* Mini guía para quien usa la app por primera vez: 4 pasos cortos que
   aparecen la primera vez que se abre la pantalla de nuevo inventario
   (la marca queda guardada en el teléfono, así que no vuelve a salir).
   También se puede volver a abrir con el botón "Ver guía". */
const GUIDE_STEPS=[
  {t:"Cuenta en dos partes",d:"Primero anotas los insumos de cuarto frío y después los de cocina, bodega, etc. Cada parte tiene sus productos."},
  {t:"Llena tarjeta por tarjeta",d:"Cada tarjeta es un producto: escribe las cantidades en sus campos. Si algo se devolvió o se echó a perder, marca '¿Devolución / merma?' y anota cuánto fue."},
  {t:"Cada insumo se cuenta distinto",d:"Según el insumo, anotas paquetes y sueltos, o pesas el recipiente. Cada tarjeta te pide justo lo que necesita."},
  {t:"La explosión se calcula sola",d:"La explosión saca sola los insumos que se gastaron en las pizzas que contaste. Tú solo revisas las cantidades y la confirmas."},
  {t:"Revisar y guardar",d:"Verifica los datos con los que se guardará el inventario y guarda el inventario del día."}
];
function closeGuide(){
  const m=document.getElementById("guide-modal");
  if(m) m.remove();
  if(!S.prefs.guideSeen){ S.prefs.guideSeen=1; save(); }
}
function showGuide(step){
  const old=document.getElementById("guide-modal");
  if(old) old.remove();
  const st=GUIDE_STEPS[step];
  const last=step===GUIDE_STEPS.length-1;
  const d=document.createElement("div");
  d.id="guide-modal";
  d.className="modal-bg";
  d.innerHTML='<div class="modal">'
    +'<p class="muted" style="margin:0">Paso '+(step+1)+' de '+GUIDE_STEPS.length+'</p>'
    +'<h3>'+esc(st.t)+'</h3><p class="muted">'+esc(st.d)+'</p>'
    +'<div class="guide-dots">'+GUIDE_STEPS.map((_,i)=>'<span class="'+(i===step?"on":"")+'">●</span>').join("")+'</div>'
    +'<div class="guide-btns">'
    +(step>0?'<button class="btn secondary" id="guide-back">← Atrás</button>':"")
    +'<button class="btn primary" id="guide-next">'+(last?"Empezar a contar":"Siguiente →")+'</button></div>'
    +(last?"":'<button class="btn ghost" id="guide-skip">Saltar guía</button>')+'</div>';
  document.body.appendChild(d);
  const sk=document.getElementById("guide-skip");
  if(sk) sk.addEventListener("click",closeGuide);
  const bk=document.getElementById("guide-back");
  if(bk) bk.addEventListener("click",()=>showGuide(step-1));
  document.getElementById("guide-next").addEventListener("click",()=>{
    if(last) closeGuide(); else showGuide(step+1);
  });
}
function showDraftResume(){
  if(!S.draft||!draftHasData(S.draft)||S.draft._editId) return;
  /* Nunca antes de iniciar sesión: si la pantalla de acceso está visible,
     el aviso espera a que la persona entre. */
  const gate=document.getElementById("login-gate");
  if(gate&&!gate.hidden) return;
  const hdr=S.draft.header||{};
  /* Si entró otra sucursal, el borrador de la anterior no se ofrece. */
  const branch=(syncProfile&&syncProfile.branch)||"";
  if(branch&&hdr.sucursal&&normText(branch)!==normText(hdr.sucursal)) return;
  const old=document.getElementById("draft-resume");
  if(old) old.remove();
  const fecha=fechaLarga(hdr.fecha||"");
  const hora=hora12(hdr.hora||"");
  const info=(fecha||"")+(hora?(" · "+hora):"")+(hdr.sucursal?(" · "+hdr.sucursal):"")+(hdr.hechoPor?(" · por "+hdr.hechoPor):"");
  const partNames={1:"Cuarto frío",2:"Cocina",3:"Explosión",4:"Kardex",5:"Final"};
  const partName=partNames[S.draft._part||ui.part]||"";
  const d=document.createElement("div");
  d.id="draft-resume";
  d.className="modal-bg";
  d.innerHTML='<div class="modal"><h3>Borrador guardado</h3><p class="muted">Quedó guardado un borrador del inventario de <b>'+esc(info)+'</b>'+(partName?(' (paso: '+esc(partName)+')'):'')+'.</p><p class="muted">¿Quieres reanudarlo o descartarlo?</p><button class="btn primary" id="draft-resume-btn">Reanudar</button><button class="btn secondary" id="draft-discard-btn">Descartar borrador</button></div>';
  document.body.appendChild(d);
  document.getElementById("draft-resume-btn").addEventListener("click",()=>{
    if(!S.draft){ d.remove(); return; }
    ui.part=S.draft._part||1;
    d.remove();
    show("count");
  });
  document.getElementById("draft-discard-btn").addEventListener("click",()=>{
    showConfirmModal("Descartar borrador","¿Descartar el borrador? Se perderá el conteo sin guardar.",()=>{ S.draft=null; save(); lockRelease(); d.remove(); show("count"); });
  });
}
/* ============ Candado de edición simultánea ============
   Un candado por (sucursal, fecha): mientras alguien cuenta o edita el
   inventario de ese día, nadie más de la sucursal puede abrirlo ni
   borrarlo. Vive en Supabase (tabla inventory_locks) para que funcione
   entre dos teléfonos; si la tabla no existe todavía (falta correr el
   SQL) o no hay sesión o falla la red, la app sigue como siempre, sin
   bloquear a nadie: el candado nunca estorba por un fallo técnico.
   - holder: nombre libre de quien cuenta (hechoPor). Dos personas con
     el mismo nombre se ven como la misma: es una limitación conocida.
   - token: identificador del teléfono (uno por dispositivo, guardado en
     localStorage). Es lo que distingue "mi candado" del de otro teléfono,
     aunque se llamen igual.
   - heartbeat cada 30 s y expiración a los 3 min sin heartbeat: si la
     app se cierra o se cae a mitad del conteo, el candado se suelta solo.
   - Al guardar, descartar o cerrar sesión, el candado se libera. */
const LOCK_TABLE="inventory_locks";
const LOCK_HEARTBEAT_MS=30000;
const LOCK_STALE_MS=180000;
const LOCK_TOKEN_LS="quesihelper_lock_token";
const LOCK_LS="quesihelper_lock";
let myLock=null,lockTimer=null,lockUnsupported=false,lockBeatBound=false;
function lockToken(){
  try{
    let t=localStorage.getItem(LOCK_TOKEN_LS);
    if(!t){ t="tok-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10); localStorage.setItem(LOCK_TOKEN_LS,t); }
    return t;
  }catch(e){ return "tok-mem-"+Math.random().toString(36).slice(2,10); }
}
function lockHolderName(){ return ((S.draft&&S.draft.header&&S.draft.header.hechoPor)||S.prefs.hechoPor||syncName()||syncUserLabel()||"").trim(); }
function lockFresh(row){ if(!row||!row.updated_at) return false; return (Date.now()-Date.parse(row.updated_at))<LOCK_STALE_MS; }
function lockIsMine(row){ return !!row&&row.token===lockToken(); }
function lockTableMissing(e){
  if(!e) return false;
  const code=e.code||"";
  if(code==="42P01"||code==="PGRST205") return true;
  const m=String(e.message||"");
  return /does not exist/i.test(m)&&/inventory_locks/i.test(m);
}
function lockStore(){ try{ if(myLock) localStorage.setItem(LOCK_LS,JSON.stringify(myLock)); else localStorage.removeItem(LOCK_LS); }catch(e){} }
function lockState(){ return {myLock:myLock,unsupported:lockUnsupported}; }
async function lockRead(branch,fecha){
  if(!sbReady()||!syncUser||lockUnsupported||!branch||!fecha) return null;
  try{
    const {data,error}=await sb().from(LOCK_TABLE).select("*").eq("branch",branch).eq("fecha",fecha).maybeSingle();
    if(error) throw error;
    return data||null;
  }catch(e){
    if(lockTableMissing(e)){ lockUnsupported=true; console.warn("candado: falta la tabla inventory_locks (corre el SQL)"); }
    else console.warn("candado: no se pudo leer",e);
    return null;
  }
}
/* Toma el candado. Devuelve {ok:true} o {ok:false, holder}. Si no hay
   sesión, no cargó Supabase, falta la tabla o falla la red, devuelve
   ok (la app sigue como antes, sin candado). */
async function lockAcquire(branch,fecha,holder){
  branch=(branch||"").trim(); fecha=(fecha||"").trim();
  if(!branch||!fecha) return {ok:true};
  if(myLock&&myLock.branch===branch&&myLock.fecha===fecha) return {ok:true};
  if(!sbReady()||!syncUser||lockUnsupported) return {ok:true};
  try{
    const row=await lockRead(branch,fecha);
    if(row&&lockFresh(row)&&!lockIsMine(row)) return {ok:false,holder:row.holder||"Otra persona"};
    const now=new Date().toISOString();
    const {error}=await sb().from(LOCK_TABLE).upsert({branch:branch,fecha:fecha,holder:holder||"Alguien",token:lockToken(),updated_at:now},{onConflict:"branch,fecha"});
    if(error) throw error;
    /* Releer para cerrar la carrera: si dos teléfonos tomaron el
       candado al mismo tiempo, solo el último queda, y el otro lo ve. */
    const check=await lockRead(branch,fecha);
    if(check&&!lockIsMine(check)) return {ok:false,holder:check.holder||"Otra persona"};
    myLock={branch:branch,fecha:fecha}; lockStore(); lockStartHeartbeat();
    return {ok:true};
  }catch(e){
    if(lockTableMissing(e)) lockUnsupported=true;
    console.warn("candado: no se pudo tomar",e);
    return {ok:true};
  }
}
async function lockRelease(){
  const lk=myLock; lockStopHeartbeat(); myLock=null; lockStore();
  if(!lk||!syncUser||!sbReady()||lockUnsupported) return;
  try{ await sb().from(LOCK_TABLE).delete().eq("branch",lk.branch).eq("fecha",lk.fecha).eq("token",lockToken()); }catch(e){ console.warn("candado: no se pudo soltar",e); }
}
function lockStartHeartbeat(){
  lockStopHeartbeat();
  lockTimer=setInterval(()=>{ lockHeartbeat(); },LOCK_HEARTBEAT_MS);
  if(!lockBeatBound){
    lockBeatBound=true;
    document.addEventListener("visibilitychange",()=>{ if(!document.hidden) lockHeartbeat(); });
  }
}
function lockStopHeartbeat(){ if(lockTimer){ clearInterval(lockTimer); lockTimer=null; } }
async function lockHeartbeat(){
  if(!myLock||!syncUser||!sbReady()||lockUnsupported) return;
  try{
    const {data,error}=await sb().from(LOCK_TABLE).update({updated_at:new Date().toISOString()}).eq("branch",myLock.branch).eq("fecha",myLock.fecha).eq("token",lockToken());
    if(error) throw error;
    /* La actualización no tocó ninguna fila: el candado ya no es mío
       (alguien lo tomó tras vencer). Avisar una vez, sin bloquear. */
    if(!data||!data.length){
      lockStopHeartbeat(); myLock=null; lockStore();
      toast("El candado de este inventario se perdió — otra persona puede estar editándolo");
    }
  }catch(e){ console.warn("candado: heartbeat",e); }
}
/* ¿Otra persona tiene el candado de (sucursal, fecha)? Devuelve su
   nombre o null. Null también cuando no hay candado, venció, es mío,
   o el candado no está disponible (sin sesión, sin tabla, sin red). */
async function lockCheckOther(branch,fecha){
  const row=await lockRead(branch,fecha);
  if(row&&lockFresh(row)&&!lockIsMine(row)) return row.holder||"Otra persona";
  return null;
}
/* Verificación antes de guardar: si otra persona tomó el candado
   mientras yo editaba, no guardar encima de ella. */
async function lockVerifyBeforeSave(branch,fecha){
  if(!syncUser||!sbReady()||lockUnsupported) return {ok:true};
  const holder=await lockCheckOther(branch,fecha);
  if(holder) return {ok:false,holder:holder};
  return {ok:true};
}
/* Aviso en vivo cuando otra persona toma el candado del inventario
   que yo estoy contando (llega por la suscripción realtime). */
function lockOnRemoteEvent(payload){
  try{
    const row=payload&&payload.new;
    if(!row||row.branch!==syncBranch()) return;
    if(!S.draft) return;
    const f=S.draft.header&&S.draft.header.fecha;
    if(!f||row.fecha!==f) return;
    if(row.token===lockToken()) return;
    if(!lockFresh(row)) return;
    toast((row.holder||"Otra persona")+" empezó a editar el inventario de hoy");
  }catch(e){}
}
/* Indicador discreto en la pantalla de conteo mientras yo tengo el candado. */
function lockBadgeHtml(){
  if(!myLock||!S.draft) return "";
  const f=S.draft.header&&S.draft.header.fecha;
  if(!f||myLock.fecha!==f) return "";
  return ' · <span class="lock-on">🔒 Candado activo</span>';
}
/* Al volver a abrir la app con un borrador a medias, el candado de ese
   borrador sigue siendo mío (mismo teléfono, mismo token): se recupera
   y el heartbeat sigue. Sin borrador, no hay nada que retomar. */
function lockRestore(){
  try{
    const raw=localStorage.getItem(LOCK_LS);
    if(!raw) return;
    const lk=JSON.parse(raw);
    if(!lk||!lk.branch||!lk.fecha) return;
    if(S.draft&&S.draft.header&&S.draft.header.fecha===lk.fecha){ myLock=lk; lockStartHeartbeat(); }
    else localStorage.removeItem(LOCK_LS);
  }catch(e){}
}
/* ¿A quién le pertenece el candado de cada inventario guardado? Para
   mostrar "🔒 X lo está editando" en el historial sin volver a dibujarlo. */
async function refreshHistoryLocks(){
  if(!syncUser||!sbReady()||lockUnsupported||!S.history.length) return;
  try{
    const {data,error}=await sb().from(LOCK_TABLE).select("*").eq("branch",syncBranch());
    if(error) throw error;
    const byFecha={};
    (data||[]).forEach(r=>{ if(r&&lockFresh(r)&&!lockIsMine(r)) byFecha[r.fecha]=r.holder||"Otra persona"; });
    S.history.forEach(rec=>{
      const f=rec.header&&rec.header.fecha;
      const holder=f&&byFecha[f];
      const item=document.querySelector('[data-hist-id="'+rec.id+'"]');
      if(!item) return;
      let b=item.querySelector(".lock-badge");
      if(holder){
        if(!b){ b=document.createElement("span"); b.className="lock-badge"; item.insertBefore(b,item.querySelector(".row")||null); }
        b.textContent="🔒 "+holder+" lo está editando";
      } else if(b) b.remove();
    });
  }catch(e){
    if(lockTableMissing(e)) lockUnsupported=true;
  }
}
/* Empezar un inventario nuevo: toma el candado de (sucursal, fecha).
   Si otra persona está contando el inventario de hoy, no deja empezar.
   Nota: si el inventario de hoy ya está GUARDADO (candado libre), sí
   se puede empezar otro: el candado cubre dos personas contando a la
   vez, no impide un segundo conteo del día después de guardar. */
function startNewInventory(suc,tur,hp,fecha,hora){
  startNewInventoryLocked(suc,tur,hp,fecha,hora);
}
/* Sin sesión (o sin candado disponible) el borrador se crea igual que
   siempre y en el momento; con sesión, primero se toma el candado. */
function startNewInventoryLocked(suc,tur,hp,fecha,hora){
  if(!syncUser||!sbReady()||lockUnsupported){ createNewDraft(suc,tur,hp,fecha,hora); return; }
  lockAcquire(suc,fecha,hp).then(lk=>{
    if(!lk.ok){
      showInfoModal("Inventario en edición",(lk.holder||"Otra persona")+" lo está editando ahora mismo. Espera a que termine y lo guarde.");
      return;
    }
    createNewDraft(suc,tur,hp,fecha,hora);
  });
}
function createNewDraft(suc,tur,hp,fecha,hora){
  S.draft=newDraft();
  S.draft.header.sucursal=suc;
  S.draft.header.turno=tur;
  S.draft.header.hechoPor=hp;
  S.draft.header.fecha=fecha;
  S.draft.header.hora=hora;
  ui.part=1; save(); renderCount(); stepAnim();
  stepTransition(1);
}

/* ============ Inicio ============ */
load();
lockRestore();
applyFontSize();
show("count");
/* El aviso de borrador guardado lo muestra initSync ya con sesión válida
   (o al iniciar sesión), nunca antes de la pantalla de acceso. */
document.getElementById("btn-gate-login").addEventListener("click",gateSignIn);
document.getElementById("btn-gate-eye").addEventListener("click",()=>{
  const pi=document.getElementById("gate-pass");
  if(!pi) return;
  const show=pi.type==="password";
  pi.type=show?"text":"password";
  document.getElementById("btn-gate-eye").textContent=show?"Ocultar":"Ver";
});
["gate-user","gate-pass"].forEach(id=>{
  document.getElementById(id).addEventListener("keydown",e=>{
    if(e.key==="Enter"){ e.preventDefault(); gateSignIn(); }
  });
});
initSync();
window.QH={get S(){return S;},migrateDraftCfg,cfgFor,scrollPos,PRODUCTS,SECTIONS,FLAVORS,flavorsOf,RECIPES,DEFAULT_RECIPES,EXPLOSION_PRODUCTS,partTotal,invTotal,difOf,fmt,defaultCfg,sheetText,show,renderCount,renderSheet,renderHistory,renderConfig,flavorTotal,flavorPartTotal,flavorCellValue,tortillaPerBox,boxesPartTotal,partHasFlavors,bagTypesOf,boxesFlavorPart,partialFlavorPart,partialsOfTypePart,vaciasPart,vaciasTotal,printSheetHtml,renderPrintSheet,exportCfgText,importCfg,shareCfg,cleanCfg,cleanRecipes,recipesOf,explosionTotals,explosionOf,explosionBreakdown,sectionStops,nearestStop,updateThumb,maxScroll,b64encode,b64decode,compatCfg,compatDraftCanelo,normText,applyCfgSearch,hasCapPrintSheet,printSheetNative,FONT_SIZES,applyFontSize,updateCountHeadTop,editHist,draftHasData,migrateCaneloRecord,sbReady,syncStatusText,syncSectionHtml,mergeRemoteRows,syncReconcile,syncPushRecord,syncDeleteRecord,syncSignIn,syncSignOut,initSync,saveToHistory,stableStr,touchCfg,syncPushConfig,syncPullConfig,applyRemoteConfig,commitCfg,pushCfgChecked,mergeCfg,confirmCfgExit,cfgChanged,setCfgBaseline,syncEmailFromUser,syncUserLabel,syncFetchProfile,applyProfileBranch,withTimeout,fechaLarga,hora12,applyRecipeSearch,applyResumenSearch,exportExcel,exportPdf,showStepOverlay,stepTransition,showDraftResume,migrateNoChicaRecord,compatNoChica,showGuide,closeGuide,showInfoModal,lockAcquire,lockCheckOther,lockRelease,lockVerifyBeforeSave,lockOnRemoteEvent,lockState,lockHeartbeat,refreshHistoryLocks,startEditHist,startNewInventory,deleteHistGuarded,saveToHistoryNow};
