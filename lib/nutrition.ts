export type FoodGroupId = 'carbs' | 'proteins' | 'produce' | 'dairy_fats';
export type MealType = 'Desayuno' | 'Snack' | 'Almuerzo' | 'Cena';

export type FoodItem = {
  id: string;
  name: string;
  group: FoodGroupId;
  category: string;
  calories: number;
  carbs: number;
  fat: number;
  protein: number;
  portionGrams: number;
  portionMeasure: string;
};

export type MealDistribution = {
  Desayuno: number;
  Snack: number;
  Almuerzo: number;
  Cena: number;
};

export type MealTemplateItem = { foodId: string; exchanges: number };
export type MealTemplate = {
  id: string;
  type: MealType;
  name: string;
  description: string;
  image: string;
  items: MealTemplateItem[];
};

export type ScaledMealItem = MealTemplateItem & {
  food: FoodItem;
  grams: number;
  calories: number;
  carbs: number;
  fat: number;
  protein: number;
};

export type ScaledMeal = {
  template: MealTemplate;
  targetCalories: number;
  calories: number;
  carbs: number;
  fat: number;
  protein: number;
  scale: number;
  items: ScaledMealItem[];
};

export const FOOD_GROUPS: { id: FoodGroupId; label: string; subtitle: string; icon: string }[] = [
  { id: 'carbs', label: 'Cereales y carbohidratos', subtitle: 'Cereales, panes, papas y similares', icon: '🌾' },
  { id: 'proteins', label: 'Proteínas', subtitle: 'Carnes, pescados, huevos y legumbres', icon: '🍗' },
  { id: 'produce', label: 'Frutas y verduras', subtitle: 'Frutas, verduras y vegetales de libre consumo', icon: '🥦' },
  { id: 'dairy_fats', label: 'Lácteos y grasas', subtitle: 'Lácteos, quesos, aceites, frutos secos y palta', icon: '🥛' },
];

// Valores tomados de la tabla de equivalentes alimentarios proporcionada por el usuario.
// Cada alimento hereda los macronutrientes del grupo de intercambio al que pertenece en el PDF.
export const FOOD_DATABASE: FoodItem[] = [
  // Cereales, papas y similares: 140 kcal · 30 CHO · 1 grasa · 3 proteína
  { id:'avena', name:'Avena', group:'carbs', category:'Cereales', calories:140, carbs:30, fat:1, protein:3, portionGrams:40, portionMeasure:'6 cucharadas o ½ taza' },
  { id:'arroz_integral', name:'Arroz integral cocido', group:'carbs', category:'Cereales', calories:140, carbs:30, fat:1, protein:3, portionGrams:120, portionMeasure:'¾ taza' },
  { id:'arroz_blanco', name:'Arroz cocido', group:'carbs', category:'Cereales', calories:140, carbs:30, fat:1, protein:3, portionGrams:100, portionMeasure:'¾ taza' },
  { id:'quinoa', name:'Quínoa', group:'carbs', category:'Cereales', calories:140, carbs:30, fat:1, protein:3, portionGrams:40, portionMeasure:'4 cucharadas o ¼ taza' },
  { id:'fideos', name:'Fideos cocidos', group:'carbs', category:'Cereales', calories:140, carbs:30, fat:1, protein:3, portionGrams:110, portionMeasure:'¾ taza' },
  { id:'pan_integral', name:'Pan integral de molde', group:'carbs', category:'Pan', calories:140, carbs:30, fat:1, protein:3, portionGrams:50, portionMeasure:'1¼ rebanada' },
  { id:'pan_marraqueta', name:'Pan marraqueta / hallulla', group:'carbs', category:'Pan', calories:140, carbs:30, fat:1, protein:3, portionGrams:50, portionMeasure:'½ unidad' },
  { id:'pan_centeno', name:'Pan de centeno', group:'carbs', category:'Pan', calories:140, carbs:30, fat:1, protein:3, portionGrams:50, portionMeasure:'1¼ rebanada' },
  { id:'papa', name:'Papa cocida', group:'carbs', category:'Tubérculos', calories:140, carbs:30, fat:1, protein:3, portionGrams:150, portionMeasure:'1 unidad regular' },
  { id:'camote', name:'Camote', group:'carbs', category:'Tubérculos', calories:140, carbs:30, fat:1, protein:3, portionGrams:120, portionMeasure:'½ taza' },
  { id:'choclo', name:'Choclo cocido', group:'carbs', category:'Cereales', calories:140, carbs:30, fat:1, protein:3, portionGrams:160, portionMeasure:'1 taza' },
  { id:'cornflakes', name:'Cornflakes', group:'carbs', category:'Cereales', calories:140, carbs:30, fat:1, protein:3, portionGrams:40, portionMeasure:'1½ taza' },

  // Proteínas bajas en grasa: 65 kcal · 1 CHO · 2 grasa · 11 proteína
  { id:'pollo', name:'Pollo cocido', group:'proteins', category:'Ave', calories:65, carbs:1, fat:2, protein:11, portionGrams:50, portionMeasure:'trozo aprox. 6×6×1 cm' },
  { id:'pavo', name:'Pavo', group:'proteins', category:'Ave', calories:65, carbs:1, fat:2, protein:11, portionGrams:50, portionMeasure:'trozo aprox. 6×6×2 cm' },
  { id:'filete_vacuno', name:'Filete de vacuno', group:'proteins', category:'Carne magra', calories:65, carbs:1, fat:2, protein:11, portionGrams:50, portionMeasure:'trozo aprox. 6×6×1 cm' },
  { id:'posta', name:'Posta negra o rosada', group:'proteins', category:'Carne magra', calories:65, carbs:1, fat:2, protein:11, portionGrams:50, portionMeasure:'trozo aprox. 6×6×1 cm' },
  { id:'atun_agua', name:'Atún al agua', group:'proteins', category:'Pescado', calories:65, carbs:1, fat:2, protein:11, portionGrams:60, portionMeasure:'⅓ taza' },
  { id:'reineta', name:'Reineta', group:'proteins', category:'Pescado', calories:65, carbs:1, fat:2, protein:11, portionGrams:80, portionMeasure:'trozo aprox. 10×6×1 cm' },
  { id:'merluza', name:'Merluza', group:'proteins', category:'Pescado', calories:65, carbs:1, fat:2, protein:11, portionGrams:80, portionMeasure:'trozo aprox. 10×6×1 cm' },
  { id:'camaron', name:'Camarón', group:'proteins', category:'Mariscos', calories:65, carbs:1, fat:2, protein:11, portionGrams:60, portionMeasure:'½ taza o 20 unidades' },
  { id:'jamon_pavo', name:'Jamón de pavo', group:'proteins', category:'Procesados', calories:65, carbs:1, fat:2, protein:11, portionGrams:50, portionMeasure:'1 lámina' },
  { id:'clara_huevo', name:'Claras de huevo', group:'proteins', category:'Huevos', calories:65, carbs:1, fat:2, protein:11, portionGrams:100, portionMeasure:'3 unidades' },
  // Huevo entero figura en el mismo grupo de intercambio en la tabla.
  { id:'huevo', name:'Huevo entero', group:'proteins', category:'Huevos', calories:65, carbs:1, fat:2, protein:11, portionGrams:50, portionMeasure:'1 unidad' },
  // Leguminosas secas: 170 kcal · 30 CHO · 1 grasa · 11 proteína
  { id:'lentejas', name:'Lentejas cocidas', group:'proteins', category:'Legumbres', calories:170, carbs:30, fat:1, protein:11, portionGrams:140, portionMeasure:'¾ taza' },
  { id:'garbanzos', name:'Garbanzos cocidos', group:'proteins', category:'Legumbres', calories:170, carbs:30, fat:1, protein:11, portionGrams:130, portionMeasure:'¾ taza' },
  { id:'porotos', name:'Porotos cocidos', group:'proteins', category:'Legumbres', calories:170, carbs:30, fat:1, protein:11, portionGrams:100, portionMeasure:'¾ taza' },

  // Frutas: 65 kcal · 15 CHO · 0 grasa · 1 proteína
  { id:'frutillas', name:'Frutillas', group:'produce', category:'Fruta', calories:65, carbs:15, fat:0, protein:1, portionGrams:200, portionMeasure:'1 taza' },
  { id:'manzana', name:'Manzana', group:'produce', category:'Fruta', calories:65, carbs:15, fat:0, protein:1, portionGrams:100, portionMeasure:'1 unidad chica' },
  { id:'kiwi', name:'Kiwi', group:'produce', category:'Fruta', calories:65, carbs:15, fat:0, protein:1, portionGrams:100, portionMeasure:'2 unidades chicas' },
  { id:'platano', name:'Plátano', group:'produce', category:'Fruta', calories:65, carbs:15, fat:0, protein:1, portionGrams:60, portionMeasure:'½ unidad' },
  { id:'naranja', name:'Naranja', group:'produce', category:'Fruta', calories:65, carbs:15, fat:0, protein:1, portionGrams:120, portionMeasure:'1 unidad regular' },
  { id:'pera', name:'Pera', group:'produce', category:'Fruta', calories:65, carbs:15, fat:0, protein:1, portionGrams:100, portionMeasure:'1 unidad chica' },
  { id:'pina', name:'Piña', group:'produce', category:'Fruta', calories:65, carbs:15, fat:0, protein:1, portionGrams:120, portionMeasure:'¾ taza o 1 rodela' },
  { id:'melon', name:'Melón', group:'produce', category:'Fruta', calories:65, carbs:15, fat:0, protein:1, portionGrams:180, portionMeasure:'1 taza' },
  { id:'sandia', name:'Sandía', group:'produce', category:'Fruta', calories:65, carbs:15, fat:0, protein:1, portionGrams:200, portionMeasure:'1 taza' },
  // Verduras: 30 kcal · 5 CHO · 0 grasa · 2 proteína
  { id:'brocoli', name:'Brócoli', group:'produce', category:'Verdura', calories:30, carbs:5, fat:0, protein:2, portionGrams:100, portionMeasure:'1 taza' },
  { id:'espinaca', name:'Espinaca cocida', group:'produce', category:'Verdura', calories:30, carbs:5, fat:0, protein:2, portionGrams:130, portionMeasure:'½ taza' },
  { id:'tomate', name:'Tomate', group:'produce', category:'Verdura', calories:30, carbs:5, fat:0, protein:2, portionGrams:120, portionMeasure:'1 unidad regular' },
  { id:'zanahoria', name:'Zanahoria', group:'produce', category:'Verdura', calories:30, carbs:5, fat:0, protein:2, portionGrams:50, portionMeasure:'½ taza cruda o 1 taza cocida' },
  { id:'champinones', name:'Champiñones', group:'produce', category:'Verdura', calories:30, carbs:5, fat:0, protein:2, portionGrams:100, portionMeasure:'¾ taza cocidos o 1½ taza crudos' },
  { id:'zapallo_italiano', name:'Zapallo italiano', group:'produce', category:'Verdura', calories:30, carbs:5, fat:0, protein:2, portionGrams:110, portionMeasure:'1 taza' },
  { id:'coliflor', name:'Coliflor', group:'produce', category:'Verdura', calories:30, carbs:5, fat:0, protein:2, portionGrams:110, portionMeasure:'1 taza' },
  // Verduras libre consumo: 10 kcal · 2.5 CHO
  { id:'lechuga', name:'Lechuga', group:'produce', category:'Verdura libre', calories:10, carbs:2.5, fat:0, protein:0, portionGrams:50, portionMeasure:'1 taza' },
  { id:'pepino', name:'Pepino de ensalada', group:'produce', category:'Verdura libre', calories:10, carbs:2.5, fat:0, protein:0, portionGrams:100, portionMeasure:'1 taza' },
  { id:'pimenton', name:'Pimentón', group:'produce', category:'Verdura libre', calories:10, carbs:2.5, fat:0, protein:0, portionGrams:60, portionMeasure:'½ taza' },

  // Lácteos bajos: 70 kcal · 10 CHO · 0 grasa · 7 proteína
  { id:'leche_descremada', name:'Leche descremada', group:'dairy_fats', category:'Lácteo bajo en grasa', calories:70, carbs:10, fat:0, protein:7, portionGrams:200, portionMeasure:'1 taza' },
  { id:'quesillo', name:'Quesillo', group:'dairy_fats', category:'Lácteo bajo en grasa', calories:70, carbs:10, fat:0, protein:7, portionGrams:60, portionMeasure:'1 rodela de 3 cm' },
  // Lácteo medio: 85 kcal · 9 CHO · 3 grasa · 5 proteína
  { id:'yogurt_diet', name:'Yogurt batido diet', group:'dairy_fats', category:'Lácteo medio en grasa', calories:85, carbs:9, fat:3, protein:5, portionGrams:150, portionMeasure:'1 unidad' },
  { id:'ricota', name:'Ricota', group:'dairy_fats', category:'Lácteo medio en grasa', calories:85, carbs:9, fat:3, protein:5, portionGrams:30, portionMeasure:'2 cucharadas' },
  { id:'tofu', name:'Tofu', group:'dairy_fats', category:'Alternativa láctea', calories:85, carbs:9, fat:3, protein:5, portionGrams:70, portionMeasure:'1 rebanada' },
  // Quesos: 80 kcal · 1 CHO · 6 grasa · 5 proteína
  { id:'queso_gauda', name:'Queso gauda', group:'dairy_fats', category:'Queso', calories:80, carbs:1, fat:6, protein:5, portionGrams:25, portionMeasure:'½ lámina' },
  { id:'parmesano', name:'Queso parmesano', group:'dairy_fats', category:'Queso', calories:80, carbs:1, fat:6, protein:5, portionGrams:15, portionMeasure:'3 cucharadas rasas o 6 cucharaditas' },
  // Grasas: 180 kcal · 20 grasa
  { id:'aceite_oliva', name:'Aceite de oliva', group:'dairy_fats', category:'Aceite', calories:180, carbs:0, fat:20, protein:0, portionGrams:20, portionMeasure:'4 cucharaditas' },
  { id:'aceite_canola', name:'Aceite de canola', group:'dairy_fats', category:'Aceite', calories:180, carbs:0, fat:20, protein:0, portionGrams:20, portionMeasure:'4 cucharaditas' },
  // Ricos en lípidos: 175 kcal · 5 CHO · 15 grasa · 5 proteína
  { id:'almendras', name:'Almendras', group:'dairy_fats', category:'Frutos secos', calories:175, carbs:5, fat:15, protein:5, portionGrams:25, portionMeasure:'26 unidades' },
  { id:'nueces', name:'Nueces', group:'dairy_fats', category:'Frutos secos', calories:175, carbs:5, fat:15, protein:5, portionGrams:25, portionMeasure:'5 unidades' },
  { id:'mani', name:'Maní', group:'dairy_fats', category:'Frutos secos', calories:175, carbs:5, fat:15, protein:5, portionGrams:30, portionMeasure:'30 unidades' },
  { id:'palta', name:'Palta', group:'dairy_fats', category:'Grasa saludable', calories:175, carbs:5, fat:15, protein:5, portionGrams:90, portionMeasure:'3 cucharadas' },
];

export const DEFAULT_ALLOWED_FOOD_IDS = FOOD_DATABASE.map(food => food.id);
export const DEFAULT_MEAL_DISTRIBUTION: MealDistribution = { Desayuno: 25, Snack: 10, Almuerzo: 35, Cena: 30 };

const img = (type: MealType) => ({ Desayuno:'/meals/breakfast.svg', Snack:'/meals/snack.svg', Almuerzo:'/meals/lunch.svg', Cena:'/meals/dinner.svg' }[type]);
const meal = (id:string,type:MealType,name:string,description:string,items:MealTemplateItem[]):MealTemplate => ({id,type,name,description,image:img(type),items});

export const MEAL_TEMPLATES: MealTemplate[] = [
  // 15 desayunos
  meal('d01','Desayuno','Avena con leche, frutillas y quesillo','Desayuno completo con cereal, fruta y proteína.',[{foodId:'avena',exchanges:1},{foodId:'leche_descremada',exchanges:1},{foodId:'frutillas',exchanges:1},{foodId:'quesillo',exchanges:1}]),
  meal('d02','Desayuno','Pan integral con huevo, quesillo y kiwi','Alternativa salada con fruta fresca.',[{foodId:'pan_integral',exchanges:1},{foodId:'huevo',exchanges:2},{foodId:'quesillo',exchanges:1},{foodId:'kiwi',exchanges:1}]),
  meal('d03','Desayuno','Yogurt con avena, manzana y almendras','Bowl práctico con cereal y frutos secos.',[{foodId:'yogurt_diet',exchanges:1},{foodId:'avena',exchanges:1},{foodId:'manzana',exchanges:1},{foodId:'almendras',exchanges:.5}]),
  meal('d04','Desayuno','Tostadas con palta, huevo y tomate','Desayuno salado con grasa saludable.',[{foodId:'pan_integral',exchanges:1},{foodId:'palta',exchanges:.5},{foodId:'huevo',exchanges:2},{foodId:'tomate',exchanges:1}]),
  meal('d05','Desayuno','Omelette de espinaca con pan y naranja','Omelette acompañado de cereal y fruta.',[{foodId:'huevo',exchanges:2},{foodId:'clara_huevo',exchanges:1},{foodId:'espinaca',exchanges:1},{foodId:'pan_integral',exchanges:1},{foodId:'naranja',exchanges:1}]),
  meal('d06','Desayuno','Avena con plátano, leche y nueces','Bowl tibio de avena y fruta.',[{foodId:'avena',exchanges:1},{foodId:'platano',exchanges:1},{foodId:'leche_descremada',exchanges:1},{foodId:'nueces',exchanges:.5}]),
  meal('d07','Desayuno','Pan de centeno con pavo, quesillo y tomate','Alternativa alta en proteína y fácil de preparar.',[{foodId:'pan_centeno',exchanges:1},{foodId:'pavo',exchanges:1.5},{foodId:'quesillo',exchanges:1},{foodId:'tomate',exchanges:1}]),
  meal('d08','Desayuno','Yogurt con frutillas, avena y maní','Bowl frío con fruta y cereal.',[{foodId:'yogurt_diet',exchanges:1},{foodId:'frutillas',exchanges:1},{foodId:'avena',exchanges:1},{foodId:'mani',exchanges:.5}]),
  meal('d09','Desayuno','Quínoa con leche, manzana y canela','Alternativa de cereal diferente a la avena.',[{foodId:'quinoa',exchanges:1},{foodId:'leche_descremada',exchanges:1},{foodId:'manzana',exchanges:1},{foodId:'almendras',exchanges:.5}]),
  meal('d10','Desayuno','Pan integral con atún, tomate y fruta','Desayuno salado con pescado.',[{foodId:'pan_integral',exchanges:1},{foodId:'atun_agua',exchanges:1.5},{foodId:'tomate',exchanges:1},{foodId:'kiwi',exchanges:1}]),
  meal('d11','Desayuno','Huevos revueltos con pan integral y palta','Clásico desayuno salado.',[{foodId:'huevo',exchanges:2},{foodId:'pan_integral',exchanges:1},{foodId:'palta',exchanges:.5},{foodId:'tomate',exchanges:1}]),
  meal('d12','Desayuno','Avena con yogurt, kiwi y quesillo','Combinación de cereal, lácteo y fruta.',[{foodId:'avena',exchanges:1},{foodId:'yogurt_diet',exchanges:1},{foodId:'kiwi',exchanges:1},{foodId:'quesillo',exchanges:1}]),
  meal('d13','Desayuno','Tostadas con ricota, pavo y naranja','Alternativa salada con lácteo medio en grasa.',[{foodId:'pan_integral',exchanges:1},{foodId:'ricota',exchanges:1},{foodId:'pavo',exchanges:1},{foodId:'naranja',exchanges:1}]),
  meal('d14','Desayuno','Cornflakes con leche, frutillas y huevo','Alternativa rápida y simple.',[{foodId:'cornflakes',exchanges:1},{foodId:'leche_descremada',exchanges:1},{foodId:'frutillas',exchanges:1},{foodId:'huevo',exchanges:1}]),
  meal('d15','Desayuno','Camote con huevo, quesillo y tomate','Desayuno sin pan con tubérculo.',[{foodId:'camote',exchanges:1},{foodId:'huevo',exchanges:2},{foodId:'quesillo',exchanges:1},{foodId:'tomate',exchanges:1}]),

  // 15 snacks
  meal('s01','Snack','Yogurt con kiwi','Snack fresco y simple.',[{foodId:'yogurt_diet',exchanges:1},{foodId:'kiwi',exchanges:1}]),
  meal('s02','Snack','Manzana con almendras','Fruta con una pequeña porción de frutos secos.',[{foodId:'manzana',exchanges:1},{foodId:'almendras',exchanges:.5}]),
  meal('s03','Snack','Quesillo con tomate','Snack salado rico en proteína.',[{foodId:'quesillo',exchanges:1},{foodId:'tomate',exchanges:1}]),
  meal('s04','Snack','Frutillas con yogurt','Bowl pequeño de fruta y lácteo.',[{foodId:'frutillas',exchanges:1},{foodId:'yogurt_diet',exchanges:1}]),
  meal('s05','Snack','Huevo con manzana','Proteína y fruta.',[{foodId:'huevo',exchanges:1},{foodId:'manzana',exchanges:1}]),
  meal('s06','Snack','Atún con tomate','Snack salado bajo en carbohidratos.',[{foodId:'atun_agua',exchanges:1},{foodId:'tomate',exchanges:1}]),
  meal('s07','Snack','Kiwi con quesillo','Fruta fresca con lácteo bajo en grasa.',[{foodId:'kiwi',exchanges:1},{foodId:'quesillo',exchanges:1}]),
  meal('s08','Snack','Palta con tomate y pimentón','Alternativa vegetal con grasa saludable.',[{foodId:'palta',exchanges:.5},{foodId:'tomate',exchanges:1},{foodId:'pimenton',exchanges:1}]),
  meal('s09','Snack','Yogurt con avena','Snack más saciante con cereal.',[{foodId:'yogurt_diet',exchanges:1},{foodId:'avena',exchanges:.5}]),
  meal('s10','Snack','Frutillas con almendras','Fruta con frutos secos.',[{foodId:'frutillas',exchanges:1},{foodId:'almendras',exchanges:.5}]),
  meal('s11','Snack','Pera con quesillo','Fruta con proteína láctea.',[{foodId:'pera',exchanges:1},{foodId:'quesillo',exchanges:1}]),
  meal('s12','Snack','Huevo duro con tomate','Snack salado muy simple.',[{foodId:'huevo',exchanges:1},{foodId:'tomate',exchanges:1}]),
  meal('s13','Snack','Leche con plátano','Alternativa líquida y fruta.',[{foodId:'leche_descremada',exchanges:1},{foodId:'platano',exchanges:1}]),
  meal('s14','Snack','Yogurt con manzana','Lácteo y fruta.',[{foodId:'yogurt_diet',exchanges:1},{foodId:'manzana',exchanges:1}]),
  meal('s15','Snack','Kiwi con nueces','Fruta con grasa saludable.',[{foodId:'kiwi',exchanges:1},{foodId:'nueces',exchanges:.5}]),

  // 15 almuerzos
  meal('a01','Almuerzo','Pollo con arroz integral y brócoli','Plato equilibrado con cereal, proteína y verduras.',[{foodId:'pollo',exchanges:2},{foodId:'arroz_integral',exchanges:1.5},{foodId:'brocoli',exchanges:2},{foodId:'tomate',exchanges:1},{foodId:'aceite_oliva',exchanges:.25}]),
  meal('a02','Almuerzo','Atún con quínoa y ensalada','Pescado con cereal y vegetales frescos.',[{foodId:'atun_agua',exchanges:2},{foodId:'quinoa',exchanges:1.5},{foodId:'tomate',exchanges:1},{foodId:'lechuga',exchanges:1},{foodId:'palta',exchanges:.5}]),
  meal('a03','Almuerzo','Lentejas con huevo y verduras','Legumbres acompañadas de huevo y verduras.',[{foodId:'lentejas',exchanges:1.5},{foodId:'huevo',exchanges:1},{foodId:'espinaca',exchanges:1},{foodId:'tomate',exchanges:1},{foodId:'aceite_oliva',exchanges:.25}]),
  meal('a04','Almuerzo','Pollo con garbanzos y ensalada','Proteína magra con legumbre.',[{foodId:'pollo',exchanges:2},{foodId:'garbanzos',exchanges:1.25},{foodId:'lechuga',exchanges:1},{foodId:'tomate',exchanges:1},{foodId:'palta',exchanges:.5}]),
  meal('a05','Almuerzo','Reineta con arroz integral y verduras','Pescado con arroz integral.',[{foodId:'reineta',exchanges:2},{foodId:'arroz_integral',exchanges:1.5},{foodId:'brocoli',exchanges:1},{foodId:'zanahoria',exchanges:1},{foodId:'aceite_oliva',exchanges:.25}]),
  meal('a06','Almuerzo','Pollo con quínoa y brócoli','Plato simple y alto en proteína.',[{foodId:'pollo',exchanges:2.5},{foodId:'quinoa',exchanges:1.5},{foodId:'brocoli',exchanges:2},{foodId:'palta',exchanges:.5}]),
  meal('a07','Almuerzo','Atún con lentejas y tomate','Pescado y legumbres.',[{foodId:'atun_agua',exchanges:1.5},{foodId:'lentejas',exchanges:1.5},{foodId:'tomate',exchanges:1},{foodId:'pepino',exchanges:1}]),
  meal('a08','Almuerzo','Filete con arroz y verduras','Carne magra con arroz y vegetales.',[{foodId:'filete_vacuno',exchanges:2},{foodId:'arroz_blanco',exchanges:1.5},{foodId:'zapallo_italiano',exchanges:1},{foodId:'tomate',exchanges:1},{foodId:'aceite_oliva',exchanges:.25}]),
  meal('a09','Almuerzo','Pollo con camote y ensalada','Ave con tubérculo y vegetales frescos.',[{foodId:'pollo',exchanges:2.5},{foodId:'camote',exchanges:1.5},{foodId:'lechuga',exchanges:1},{foodId:'tomate',exchanges:1},{foodId:'palta',exchanges:.5}]),
  meal('a10','Almuerzo','Garbanzos con huevo y verduras','Alternativa basada en legumbres.',[{foodId:'garbanzos',exchanges:1.5},{foodId:'huevo',exchanges:2},{foodId:'espinaca',exchanges:1},{foodId:'tomate',exchanges:1}]),
  meal('a11','Almuerzo','Pavo con arroz integral y brócoli','Ave magra con cereal integral.',[{foodId:'pavo',exchanges:2.5},{foodId:'arroz_integral',exchanges:1.5},{foodId:'brocoli',exchanges:2},{foodId:'aceite_oliva',exchanges:.25}]),
  meal('a12','Almuerzo','Merluza con quínoa y ensalada','Pescado blanco con quínoa.',[{foodId:'merluza',exchanges:2},{foodId:'quinoa',exchanges:1.5},{foodId:'lechuga',exchanges:1},{foodId:'tomate',exchanges:1},{foodId:'palta',exchanges:.5}]),
  meal('a13','Almuerzo','Lentejas con pollo y verduras','Legumbre y pollo en un mismo plato.',[{foodId:'lentejas',exchanges:1.25},{foodId:'pollo',exchanges:2},{foodId:'zanahoria',exchanges:1},{foodId:'espinaca',exchanges:1}]),
  meal('a14','Almuerzo','Atún con camote y ensalada','Atún con tubérculo y vegetales.',[{foodId:'atun_agua',exchanges:2},{foodId:'camote',exchanges:1.5},{foodId:'lechuga',exchanges:1},{foodId:'pepino',exchanges:1},{foodId:'palta',exchanges:.5}]),
  meal('a15','Almuerzo','Pollo con porotos y verduras','Ave con legumbre tradicional.',[{foodId:'pollo',exchanges:2},{foodId:'porotos',exchanges:1.25},{foodId:'tomate',exchanges:1},{foodId:'pimenton',exchanges:1},{foodId:'aceite_oliva',exchanges:.25}]),

  // 15 cenas
  meal('c01','Cena','Ensalada de atún, huevo y palta','Cena fresca con pescado, huevo y vegetales.',[{foodId:'atun_agua',exchanges:2},{foodId:'huevo',exchanges:1},{foodId:'palta',exchanges:.5},{foodId:'lechuga',exchanges:2},{foodId:'tomate',exchanges:1}]),
  meal('c02','Cena','Pollo con brócoli y espinaca','Cena basada en proteína y verduras.',[{foodId:'pollo',exchanges:2.5},{foodId:'brocoli',exchanges:2},{foodId:'espinaca',exchanges:1},{foodId:'palta',exchanges:.5}]),
  meal('c03','Cena','Omelette con espinaca y quesillo','Omelette completo con verduras.',[{foodId:'huevo',exchanges:2},{foodId:'clara_huevo',exchanges:1},{foodId:'espinaca',exchanges:1},{foodId:'quesillo',exchanges:1},{foodId:'tomate',exchanges:1}]),
  meal('c04','Cena','Garbanzos con atún y tomate','Legumbres con pescado.',[{foodId:'garbanzos',exchanges:1},{foodId:'atun_agua',exchanges:1.5},{foodId:'tomate',exchanges:1},{foodId:'lechuga',exchanges:1}]),
  meal('c05','Cena','Pollo con ensalada y palta','Cena ligera con ave y vegetales.',[{foodId:'pollo',exchanges:2.5},{foodId:'lechuga',exchanges:2},{foodId:'tomate',exchanges:1},{foodId:'palta',exchanges:.5}]),
  meal('c06','Cena','Atún con verduras y palta','Pescado con verduras frescas.',[{foodId:'atun_agua',exchanges:2},{foodId:'brocoli',exchanges:1},{foodId:'tomate',exchanges:1},{foodId:'palta',exchanges:.5}]),
  meal('c07','Cena','Huevos con brócoli y quesillo','Huevos con lácteo y verduras.',[{foodId:'huevo',exchanges:2},{foodId:'clara_huevo',exchanges:1},{foodId:'brocoli',exchanges:2},{foodId:'quesillo',exchanges:1}]),
  meal('c08','Cena','Lentejas con verduras y huevo','Legumbres en una cena controlada.',[{foodId:'lentejas',exchanges:1},{foodId:'huevo',exchanges:1},{foodId:'espinaca',exchanges:1},{foodId:'tomate',exchanges:1}]),
  meal('c09','Cena','Pavo con ensalada y palta','Ave magra con vegetales.',[{foodId:'pavo',exchanges:2.5},{foodId:'lechuga',exchanges:2},{foodId:'tomate',exchanges:1},{foodId:'palta',exchanges:.5}]),
  meal('c10','Cena','Merluza con brócoli y tomate','Pescado blanco con verduras.',[{foodId:'merluza',exchanges:2.5},{foodId:'brocoli',exchanges:2},{foodId:'tomate',exchanges:1},{foodId:'aceite_oliva',exchanges:.25}]),
  meal('c11','Cena','Pollo con espinaca y quesillo','Ave con vegetales y lácteo.',[{foodId:'pollo',exchanges:2},{foodId:'espinaca',exchanges:1},{foodId:'quesillo',exchanges:1},{foodId:'tomate',exchanges:1}]),
  meal('c12','Cena','Atún con huevo y ensalada','Pescado y huevo con vegetales.',[{foodId:'atun_agua',exchanges:2},{foodId:'huevo',exchanges:1},{foodId:'lechuga',exchanges:2},{foodId:'tomate',exchanges:1}]),
  meal('c13','Cena','Garbanzos con pollo y verduras','Legumbre con pollo en porción moderada.',[{foodId:'garbanzos',exchanges:1},{foodId:'pollo',exchanges:2},{foodId:'zapallo_italiano',exchanges:1},{foodId:'tomate',exchanges:1}]),
  meal('c14','Cena','Omelette de tomate, pimentón y quesillo','Cena de huevos con verduras.',[{foodId:'huevo',exchanges:2},{foodId:'clara_huevo',exchanges:1},{foodId:'tomate',exchanges:1},{foodId:'pimenton',exchanges:1},{foodId:'quesillo',exchanges:1}]),
  meal('c15','Cena','Pollo con brócoli, palta y pepino','Cena fresca con proteína y verduras.',[{foodId:'pollo',exchanges:2.5},{foodId:'brocoli',exchanges:1.5},{foodId:'palta',exchanges:.5},{foodId:'pepino',exchanges:1}]),
];

export const MEAL_TYPES: MealType[] = ['Desayuno','Snack','Almuerzo','Cena'];

export function getFood(foodId: string) {
  return FOOD_DATABASE.find(food => food.id === foodId);
}

export function getMealTemplates(type: MealType) {
  return MEAL_TEMPLATES.filter(template => template.type === type);
}

export function mealIsAllowed(template: MealTemplate, allowedFoodIds: string[]) {
  const allowed = new Set(allowedFoodIds);
  return template.items.every(item => allowed.has(item.foodId));
}

function roundQuarter(value: number) {
  return Math.max(.25, Math.round(value * 4) / 4);
}

export function scaleMeal(template: MealTemplate, targetCalories: number): ScaledMeal {
  const base = template.items.reduce((sum, item) => {
    const food = getFood(item.foodId);
    return sum + (food ? food.calories * item.exchanges : 0);
  }, 0) || 1;
  const rawScale = Math.max(.55, Math.min(2.25, targetCalories / base));
  const items: ScaledMealItem[] = template.items.flatMap(item => {
    const food = getFood(item.foodId);
    if (!food) return [];
    const exchanges = roundQuarter(item.exchanges * rawScale);
    return [{
      ...item,
      exchanges,
      food,
      grams: Math.round(food.portionGrams * exchanges),
      calories: Math.round(food.calories * exchanges),
      carbs: Math.round(food.carbs * exchanges * 10) / 10,
      fat: Math.round(food.fat * exchanges * 10) / 10,
      protein: Math.round(food.protein * exchanges * 10) / 10,
    }];
  });
  const total = items.reduce((a, item) => ({cal:a.cal+item.calories,cho:a.cho+item.carbs,fat:a.fat+item.fat,pro:a.pro+item.protein}), {cal:0,cho:0,fat:0,pro:0});
  return { template, targetCalories, calories: total.cal, carbs: Math.round(total.cho*10)/10, fat: Math.round(total.fat*10)/10, protein: Math.round(total.pro*10)/10, scale: rawScale, items };
}

export function formatExchange(value: number) {
  const rounded = Math.round(value * 100) / 100;
  if (rounded === .25) return '¼';
  if (rounded === .5) return '½';
  if (rounded === .75) return '¾';
  if (Number.isInteger(rounded)) return String(rounded);
  const whole = Math.floor(rounded);
  const frac = rounded - whole;
  const f = frac === .25 ? '¼' : frac === .5 ? '½' : frac === .75 ? '¾' : String(Math.round(frac*100)/100).replace('0.','');
  return whole ? `${whole}${f}` : f;
}

export function formatMealItem(item: ScaledMealItem) {
  if (item.exchanges === 1) return `${item.food.name} · ${item.grams} g · ${item.food.portionMeasure}`;
  return `${item.food.name} · ${item.grams} g · ${formatExchange(item.exchanges)} porciones (1 porción = ${item.food.portionMeasure})`;
}

export function mealTargetCalories(dailyCalories: number, distribution: MealDistribution, mealType: MealType) {
  return Math.round(dailyCalories * (distribution[mealType] || 0) / 100);
}
