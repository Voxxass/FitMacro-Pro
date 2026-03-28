// ═══════════════════════════════════════
// RECIPES DATABASE — 30+ recipes
// ═══════════════════════════════════════

const RECIPES_DB = [
  {id:1,name:"Pancakes Protéinés",emoji:"🥞",cat:"breakfast",time:15,srv:1,cal:420,p:35,c:48,f:10,tags:["quick","vegetarian"],ing:["60g avoine","1 scoop whey","2 œufs","1 banane"],steps:["Mixer tout.","Poêle feu moyen.","Retourner aux bulles."]},
  {id:2,name:"Overnight Oats",emoji:"🫙",cat:"breakfast",time:5,srv:1,cal:380,p:22,c:50,f:10,tags:["quick","vegetarian","meal-prep"],ing:["50g avoine","150g yaourt","Lait","Myrtilles","Miel"],steps:["Mélanger.","Frigo toute nuit.","Garnir."]},
  {id:3,name:"Shakshuka",emoji:"🍳",cat:"breakfast",time:20,srv:2,cal:280,p:16,c:18,f:16,tags:["halal","vegetarian","french"],ing:["4 œufs","400g tomates","1 poivron","Cumin"],steps:["Mijoter sauce.","Casser œufs.","Couvrir 5min."]},
  {id:4,name:"Croque-Monsieur Light",emoji:"🥪",cat:"breakfast",time:12,srv:1,cal:380,p:30,c:32,f:14,tags:["french","quick"],ing:["Pain complet","60g dinde","Fromage allégé","Moutarde"],steps:["Garnir.","Griller 3min/côté."]},
  {id:5,name:"Pain Perdu Protéiné",emoji:"🍞",cat:"breakfast",time:12,srv:1,cal:400,p:28,c:44,f:12,tags:["french","vegetarian"],ing:["Pain","2 œufs","Lait","Cannelle","Miel"],steps:["Tremper.","Cuire 2min/côté."]},
  {id:6,name:"Poulet Riz Brocoli",emoji:"🍗",cat:"main",time:25,srv:1,cal:520,p:42,c:55,f:12,tags:["halal","high-protein"],ing:["150g poulet","70g riz","150g brocoli"],steps:["Cuire riz.","Griller poulet.","Vapeur brocoli."]},
  {id:7,name:"Bowl Saumon Avocat",emoji:"🐟",cat:"main",time:20,srv:1,cal:580,p:32,c:50,f:26,tags:["halal","omega-3"],ing:["130g saumon","Quinoa","Avocat","Épinards"],steps:["Cuire quinoa.","Griller saumon.","Assembler."]},
  {id:8,name:"Ratatouille",emoji:"🫕",cat:"main",time:40,srv:3,cal:180,p:4,c:22,f:8,tags:["french","vegan","halal"],ing:["Courgette","Tomate","Poivron","Aubergine","Herbes"],steps:["Couper légumes.","Mijoter 30min."]},
  {id:9,name:"Quiche Lorraine Light",emoji:"🥧",cat:"main",time:35,srv:4,cal:320,p:22,c:24,f:16,tags:["french"],ing:["Pâte brisée","4 œufs","Dinde","Fromage"],steps:["Foncer.","Garnir.","Four 25min."]},
  {id:10,name:"Blanquette Light",emoji:"🍲",cat:"main",time:35,srv:2,cal:380,p:38,c:28,f:12,tags:["french","halal"],ing:["Dinde","Champignons","Carottes","Crème légère"],steps:["Cuire dans bouillon.","Mijoter 25min."]},
  {id:11,name:"Carbonara Light",emoji:"🍝",cat:"main",time:15,srv:1,cal:450,p:30,c:52,f:14,tags:["french","quick"],ing:["Pâtes","2 œufs","Parmesan","Dinde fumée"],steps:["Cuire pâtes.","Sauce hors feu."]},
  {id:12,name:"Curry Lentilles",emoji:"🍛",cat:"main",time:30,srv:2,cal:380,p:20,c:52,f:8,tags:["vegan","halal"],ing:["Lentilles","Coco light","Tomates","Épinards"],steps:["Mijoter 20min."]},
  {id:13,name:"Salade Niçoise",emoji:"🥗",cat:"main",time:15,srv:1,cal:420,p:32,c:28,f:20,tags:["french","quick","halal"],ing:["Thon","Œufs","Haricots verts","Tomate"],steps:["Assembler."]},
  {id:14,name:"Buddha Bowl",emoji:"🌱",cat:"main",time:25,srv:1,cal:480,p:22,c:62,f:16,tags:["vegan","halal"],ing:["Pois chiches","Quinoa","Avocat","Épinards"],steps:["Cuire quinoa.","Assembler."]},
  {id:15,name:"Poulet Basquaise",emoji:"🍗",cat:"main",time:35,srv:2,cal:420,p:38,c:30,f:14,tags:["french","halal"],ing:["Poulet","Poivrons","Tomates","Piment"],steps:["Dorer poulet.","Mijoter 25min."]},
  {id:16,name:"Hachis Parmentier",emoji:"🥘",cat:"main",time:40,srv:3,cal:380,p:26,c:38,f:12,tags:["french","halal"],ing:["Bœuf haché","Pommes de terre","Fromage"],steps:["Purée.","Superposer.","Gratiner."]},
  {id:17,name:"Wrap Dinde",emoji:"🌯",cat:"main",time:10,srv:1,cal:380,p:35,c:36,f:10,tags:["quick","halal"],ing:["Dinde","Tortilla","Salade","Tomate"],steps:["Griller.","Garnir.","Rouler."]},
  {id:18,name:"Couscous Light",emoji:"🫕",cat:"main",time:30,srv:2,cal:460,p:35,c:52,f:12,tags:["french","halal"],ing:["Poulet","Semoule","Courgette","Pois chiches"],steps:["Cuire poulet + légumes.","Préparer semoule."]},
  {id:19,name:"Wok Poulet Légumes",emoji:"🥘",cat:"main",time:15,srv:1,cal:400,p:35,c:30,f:14,tags:["quick","halal"],ing:["Poulet","Brocoli","Poivron","Sauce soja"],steps:["Wok feu vif."]},
  {id:20,name:"Chili Maigre",emoji:"🌶️",cat:"main",time:30,srv:3,cal:350,p:28,c:35,f:10,tags:["halal"],ing:["Bœuf","Haricots rouges","Tomates","Cumin"],steps:["Dorer.","Mijoter 25min."]},
  {id:21,name:"Gratin Courgettes",emoji:"🧀",cat:"main",time:30,srv:2,cal:280,p:20,c:18,f:14,tags:["french","vegetarian"],ing:["Courgettes","Œufs","Fromage"],steps:["Trancher.","Four 20min."]},
  {id:22,name:"Falafel Bowl",emoji:"🧆",cat:"main",time:35,srv:2,cal:450,p:18,c:55,f:18,tags:["vegan","halal"],ing:["Pois chiches","Herbes","Quinoa","Tahini"],steps:["Mixer.","Four.","Assembler."]},
  {id:23,name:"Taboulé Libanais",emoji:"🥗",cat:"main",time:20,srv:2,cal:320,p:8,c:42,f:14,tags:["vegan","halal"],ing:["Boulgour","Tomate","Persil","Citron"],steps:["Cuire boulgour.","Mélanger."]},
  {id:24,name:"Energy Balls",emoji:"🟤",cat:"snack",time:15,srv:8,cal:95,p:4,c:10,f:5,tags:["vegan","halal"],ing:["Avoine","Beurre cacahuète","Cacao"],steps:["Mélanger.","Former boules.","Frigo."]},
  {id:25,name:"Houmous Maison",emoji:"🫘",cat:"snack",time:10,srv:4,cal:180,p:7,c:20,f:8,tags:["vegan","halal","quick"],ing:["Pois chiches","Tahini","Citron"],steps:["Mixer tout."]},
  {id:26,name:"Pudding Chia",emoji:"🫙",cat:"snack",time:5,srv:1,cal:220,p:8,c:24,f:10,tags:["vegan","halal","quick"],ing:["Chia","Lait amande","Myrtilles"],steps:["Mélanger.","Frigo 4h."]},
  {id:27,name:"Smoothie Green",emoji:"🥤",cat:"shake",time:5,srv:1,cal:280,p:28,c:32,f:5,tags:["quick","vegetarian"],ing:["Whey","Lait amande","Banane","Épinards"],steps:["Blender."]},
  {id:28,name:"Smoothie Tropical",emoji:"🥭",cat:"shake",time:5,srv:1,cal:310,p:30,c:38,f:6,tags:["quick","halal"],ing:["Whey vanille","Lait amande","Mangue"],steps:["Blender."]},
  {id:29,name:"Shake Choco-Banane",emoji:"🍫",cat:"shake",time:3,srv:1,cal:350,p:35,c:40,f:6,tags:["quick","vegetarian"],ing:["Whey choco","Lait","Banane","Beurre cacahuète"],steps:["Blender."]},
  {id:30,name:"Tartine Avocat Saumon",emoji:"🥑",cat:"breakfast",time:8,srv:1,cal:420,p:24,c:28,f:22,tags:["french","quick"],ing:["Pain complet","Avocat","Saumon fumé","Citron"],steps:["Écraser avocat.","Disposer saumon."]}
];