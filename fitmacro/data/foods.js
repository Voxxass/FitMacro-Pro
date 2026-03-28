// ═══════════════════════════════════════
// FOODS DATABASE
// ═══════════════════════════════════════

const FOODS_DB = {
  poulet:{n:"Blanc de poulet",cal:165,p:31,c:0,f:3.6,cat:"prot",tags:["gf","lf"],diet:["all","halal"],pr:.12},
  dinde:{n:"Escalope de dinde",cal:135,p:30,c:0,f:1,cat:"prot",tags:["gf","lf"],diet:["all","halal"],pr:.11},
  boeuf:{n:"Bœuf haché 5%",cal:137,p:21,c:0,f:5.6,cat:"prot",tags:["gf","lf"],diet:["all","halal"],pr:.13},
  saumon:{n:"Saumon",cal:208,p:20,c:0,f:13,cat:"prot",tags:["gf","lf"],diet:["all","halal"],pr:.25,pm:1},
  thon:{n:"Thon conserve",cal:116,p:26,c:0,f:1,cat:"prot",tags:["gf","lf"],diet:["all","halal"],pr:.08},
  cabillaud:{n:"Cabillaud",cal:82,p:18,c:0,f:.7,cat:"prot",tags:["gf","lf"],diet:["all","halal"],pr:.18},
  oeufs:{n:"Œufs",cal:155,p:13,c:1.1,f:11,cat:"prot",tags:["gf","lf"],diet:["all","halal","vegetarian"],unit:"pcs",pr:.04},
  tofu:{n:"Tofu ferme",cal:76,p:8,c:1.9,f:4.8,cat:"prot",tags:["gf","lf"],diet:["all","vegetarian","vegan"],pr:.08},
  whey:{n:"Whey protéine",cal:400,p:80,c:8,f:6,cat:"prot",tags:["gf"],diet:["all","halal","vegetarian"],pr:.06},
  lentilles:{n:"Lentilles",cal:353,p:25,c:60,f:1,cat:"leg",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.03},
  pois_chiches:{n:"Pois chiches cuits",cal:164,p:9,c:27,f:2.6,cat:"leg",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.03},
  riz:{n:"Riz basmati",cal:350,p:7,c:78,f:.6,cat:"cer",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.02},
  pates:{n:"Pâtes complètes",cal:350,p:12,c:72,f:1.5,cat:"cer",tags:["lf"],diet:["all","halal","vegetarian","vegan"],pr:.02},
  avoine:{n:"Flocons d'avoine",cal:379,p:13.5,c:67.7,f:6.5,cat:"cer",tags:["lf"],diet:["all","halal","vegetarian","vegan"],pr:.02},
  patate_douce:{n:"Patate douce",cal:86,p:1.6,c:20,f:.1,cat:"cer",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.03},
  quinoa:{n:"Quinoa",cal:368,p:14,c:64,f:6,cat:"cer",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.06},
  pain:{n:"Pain complet",cal:247,p:13,c:41,f:3.4,cat:"cer",tags:["lf"],diet:["all","halal","vegetarian","vegan"],pr:.04},
  banane:{n:"Banane",cal:89,p:1.1,c:23,f:.3,cat:"fru",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.02},
  pomme:{n:"Pomme",cal:52,p:.3,c:14,f:.2,cat:"fru",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.03},
  myrtilles:{n:"Myrtilles",cal:57,p:.7,c:14,f:.3,cat:"fru",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.12},
  fraises:{n:"Fraises",cal:32,p:.7,c:8,f:.3,cat:"fru",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.08},
  huile_olive:{n:"Huile d'olive",cal:884,p:0,c:0,f:100,cat:"fat",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],unit:"ml",pr:.06},
  amandes:{n:"Amandes",cal:579,p:21,c:22,f:49,cat:"fat",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],al:"nuts",pr:.10},
  avocat:{n:"Avocat",cal:160,p:2,c:9,f:15,cat:"fat",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.08},
  noix:{n:"Noix",cal:654,p:15,c:14,f:65,cat:"fat",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],al:"nuts",pr:.12},
  lait:{n:"Lait demi-écrémé",cal:47,p:3.5,c:4.8,f:1.5,cat:"dai",tags:["gf"],diet:["all","halal","vegetarian"],unit:"ml",al:"lactose",pr:.01},
  yaourt_grec:{n:"Yaourt grec 0%",cal:59,p:10,c:3.6,f:.7,cat:"dai",tags:["gf"],diet:["all","halal","vegetarian"],al:"lactose",pr:.04},
  fromage_blanc:{n:"Fromage blanc 0%",cal:48,p:8,c:3.8,f:.2,cat:"dai",tags:["gf"],diet:["all","halal","vegetarian"],al:"lactose",pr:.03},
  lait_avoine:{n:"Lait d'avoine",cal:46,p:1,c:6.7,f:1.5,cat:"dai",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],unit:"ml",pr:.02},
  brocoli:{n:"Brocoli",cal:34,p:2.8,c:7,f:.4,cat:"veg",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.03},
  haricots_verts:{n:"Haricots verts",cal:31,p:1.8,c:7,f:.1,cat:"veg",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.03},
  epinards:{n:"Épinards",cal:23,p:2.9,c:3.6,f:.4,cat:"veg",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.04},
  courgette:{n:"Courgette",cal:17,p:1.2,c:3.1,f:.3,cat:"veg",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.02},
  tomate:{n:"Tomate",cal:18,p:.9,c:3.9,f:.2,cat:"veg",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.03},
  salade:{n:"Salade verte",cal:15,p:1.4,c:2.9,f:.2,cat:"veg",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.05},
  champignons:{n:"Champignons",cal:22,p:3.1,c:3.3,f:.3,cat:"veg",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.05},
  poivron:{n:"Poivron",cal:31,p:1,c:6,f:.3,cat:"veg",tags:["gf","lf"],diet:["all","halal","vegetarian","vegan"],pr:.04},
  miel:{n:"Miel",cal:304,p:.3,c:82,f:0,cat:"oth",tags:["gf","lf"],diet:["all","halal","vegetarian"],pr:.06}
};

// Meal combos for plan generation
const MEAL_COMBOS_DB = {
  breakfast:[
    {name:"Porridge Protéiné",foods:[{id:"avoine",q:60},{id:"lait",q:200},{id:"banane",q:100},{id:"miel",q:10}],diet:["all","halal","vegetarian"],icon:"🥣"},
    {name:"Croque-Monsieur Light",foods:[{id:"pain",q:60},{id:"dinde",q:60},{id:"oeufs",q:60}],diet:["all","halal"],icon:"🥪"},
    {name:"Œufs Avocat Toast",foods:[{id:"oeufs",q:120},{id:"pain",q:60},{id:"avocat",q:50},{id:"tomate",q:80}],diet:["all","halal","vegetarian"],icon:"🍳"},
    {name:"Bowl Yaourt Fruits",foods:[{id:"yaourt_grec",q:200},{id:"avoine",q:40},{id:"myrtilles",q:80},{id:"amandes",q:15}],diet:["all","halal","vegetarian"],icon:"🥣"},
    {name:"Porridge Vegan",foods:[{id:"avoine",q:60},{id:"lait_avoine",q:250},{id:"banane",q:100},{id:"noix",q:15}],diet:["all","halal","vegetarian","vegan"],icon:"🌱"}
  ],
  lunch:[
    {name:"Poulet Riz Brocoli",foods:[{id:"poulet",q:150},{id:"riz",q:70},{id:"brocoli",q:150},{id:"huile_olive",q:5}],diet:["all","halal"],icon:"🍗"},
    {name:"Saumon Quinoa",foods:[{id:"saumon",q:130},{id:"quinoa",q:60},{id:"epinards",q:80},{id:"avocat",q:50}],diet:["all","halal"],pm:1,icon:"🐟"},
    {name:"Salade Niçoise",foods:[{id:"thon",q:100},{id:"oeufs",q:120},{id:"haricots_verts",q:100},{id:"tomate",q:80}],diet:["all","halal"],icon:"🥗"},
    {name:"Pâtes Bolognaise",foods:[{id:"boeuf",q:130},{id:"pates",q:80},{id:"tomate",q:100},{id:"courgette",q:80}],diet:["all","halal"],icon:"🍝"},
    {name:"Buddha Bowl",foods:[{id:"pois_chiches",q:200},{id:"quinoa",q:60},{id:"avocat",q:60},{id:"epinards",q:60},{id:"tomate",q:80}],diet:["all","halal","vegetarian","vegan"],icon:"🌱"},
    {name:"Blanquette Dinde",foods:[{id:"dinde",q:150},{id:"champignons",q:100},{id:"riz",q:60}],diet:["all","halal"],icon:"🍲"}
  ],
  dinner:[
    {name:"Cabillaud Légumes",foods:[{id:"cabillaud",q:150},{id:"patate_douce",q:180},{id:"courgette",q:150}],diet:["all","halal"],icon:"🐟"},
    {name:"Poulet Basquaise",foods:[{id:"poulet",q:140},{id:"poivron",q:100},{id:"tomate",q:100},{id:"riz",q:50}],diet:["all","halal"],icon:"🍗"},
    {name:"Soupe Lentilles",foods:[{id:"lentilles",q:60},{id:"patate_douce",q:150},{id:"epinards",q:60},{id:"tomate",q:80}],diet:["all","halal","vegetarian","vegan"],icon:"🍲"},
    {name:"Ratatouille Dinde",foods:[{id:"dinde",q:130},{id:"courgette",q:100},{id:"tomate",q:80},{id:"poivron",q:60},{id:"pain",q:40}],diet:["all","halal"],icon:"🫕"},
    {name:"Salade Tofu",foods:[{id:"tofu",q:180},{id:"quinoa",q:50},{id:"avocat",q:50},{id:"tomate",q:80},{id:"salade",q:60}],diet:["all","vegetarian","vegan"],icon:"🥗"}
  ],
  snack:[
    {name:"Shake Protéiné",foods:[{id:"whey",q:30},{id:"lait",q:250},{id:"banane",q:80}],diet:["all","halal","vegetarian"],icon:"🥤"},
    {name:"Yaourt Fruits",foods:[{id:"yaourt_grec",q:150},{id:"fraises",q:100},{id:"miel",q:10}],diet:["all","halal","vegetarian"],icon:"🍓"},
    {name:"Amandes Pomme",foods:[{id:"amandes",q:25},{id:"pomme",q:150}],diet:["all","halal","vegetarian","vegan"],icon:"🍎"},
    {name:"Fromage Blanc",foods:[{id:"fromage_blanc",q:200},{id:"myrtilles",q:60}],diet:["all","halal","vegetarian"],icon:"🫐"}
  ]
};