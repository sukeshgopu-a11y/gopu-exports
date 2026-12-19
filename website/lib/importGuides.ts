export const GUIDE_SLUGS = ["rice-exporters-from-india","spice-exporters-from-india","millet-suppliers-india"] as const;
export const TRANSLATIONS = ["ar", "es", "pt-br"] as const;
export type GuideSlug = typeof GUIDE_SLUGS[number];
export type Translation = typeof TRANSLATIONS[number];
export type Language = "en" | Translation;
export const LANGUAGES: Record<Language, { name: string; tag: string }> = {
  en: { name: "English", tag: "en" },
  ar: { name: "العربية", tag: "ar" },
  es: { name: "Español", tag: "es" },
  "pt-br": { name: "Português (Brasil)", tag: "pt-BR" },
};
export function isGuide(slug: string): slug is GuideSlug {
  return GUIDE_SLUGS.some(value => value === slug);
}

export function isTranslation(lang: string): lang is Translation {
  return TRANSLATIONS.some(value => value === lang);
}

export function guidePath(slug: GuideSlug, lang: Language) {
  return `/export/${slug}${lang === "en" ? "" : "/" + lang}`;
}

export function guideAlternates(slug: GuideSlug, lang: Language) {
  const english = guidePath(slug, "en");
  const languages: Record<string, string> = { en: english, "x-default": english };
  for (const key of TRANSLATIONS) languages[LANGUAGES[key].tag] = guidePath(slug, key);
  return { canonical: guidePath(slug, lang), languages };
}

export type Guide = {
  title: string;
  desc: string;
  rows: { slug: string; name: string; use: string; spec: string }[];
  note: string;
};

export const LABELS = {
  en: {
    language: "Guide language",
    option: "Product",
    use: "How to compare",
    spec: "What to specify",
    quote: "Request quote",
    quoteAll: "Request a bulk quote",
    pack: "Calculate pack quantities",
    kg: "Order weight (kg)",
    grams: "Net weight per pack (g)",
    full: "Full packs",
    remaining: "Weight left (g)",
    invalid: "Enter positive whole numbers in both fields.",
    example: "Example only. Confirm pack sizes and minimum quantities with the export team.",
    review: "Ask for a comparable offer",
    sample: "Include the product, grade, net quantity, packing, destination country and port. Ask for the currency, freight terms, lead time and quote validity.",
    also: "Other buying guides",
    products: [
      "Rice",
      "Spices",
      "Millets"
    ],
    email: "Email our export team",
    otherLang: "",
    guide: "Import guide",
    check: "Sample check"
  },
  ar: {
    language: "لغة الدليل",
    option: "المنتج",
    use: "كيف تقارن العينات",
    spec: "المواصفات المطلوبة",
    quote: "طلب سعر",
    quoteAll: "طلب عرض سعر بالجملة",
    pack: "حساب عدد العبوات",
    kg: "وزن الطلبية بالكيلوغرام",
    grams: "وزن العبوة الصافي بالغرام",
    full: "عدد العبوات الكاملة",
    remaining: "الوزن المتبقي بالغرام",
    invalid: "أدخل عدداً صحيحاً موجباً في كل حقل.",
    example: "الأرقام للتوضيح فقط. تأكد من أوزان العبوات والحد الأدنى للطلب مع فريق التصدير.",
    review: "كيف تطلب عرض سعر قابل للمقارنة؟",
    sample: "اذكر المنتج والدرجة والكمية الصافية والتعبئة وبلد الوجهة وميناء الوصول. اطلب تحديد العملة وشروط الشحن ومدة التجهيز وصلاحية العرض.",
    also: "أدلة استيراد أخرى",
    products: [
      "الأرز",
      "التوابل",
      "الدخن"
    ],
    email: "راسل فريق التصدير",
    otherLang: "نموذج الطلب والمراسلات باللغة الإنجليزية.",
    guide: "دليل المستورد",
    check: "فحص العينة"
  },
  es: {
    language: "Idioma de la guía",
    option: "Producto",
    use: "Cómo comparar",
    spec: "Qué especificar",
    quote: "Cotizar",
    quoteAll: "Solicitar cotización a granel",
    pack: "Calcular la cantidad de envases",
    kg: "Peso del pedido (kg)",
    grams: "Peso neto por envase (g)",
    full: "Envases completos",
    remaining: "Peso restante (g)",
    invalid: "Ingrese números enteros positivos en ambos campos.",
    example: "Ejemplo de cálculo. Confirme los tamaños de envase y el pedido mínimo con el equipo de exportación.",
    review: "Cómo pedir ofertas comparables",
    sample: "Indique el producto, grado, cantidad neta, empaque, país y puerto de destino. Pida la moneda, las condiciones de flete, el plazo de preparación y la vigencia de la oferta.",
    also: "Otras guías de importación",
    products: [
      "Arroz",
      "Especias",
      "Mijo"
    ],
    email: "Escribir al equipo de exportación",
    otherLang: "El formulario y la atención comercial están en inglés.",
    guide: "Guía de importación",
    check: "Evaluación de muestras"
  },
  "pt-br": {
    language: "Idioma do guia",
    option: "Produto",
    use: "Como comparar",
    spec: "O que especificar",
    quote: "Pedir cotação",
    quoteAll: "Solicitar cotação a granel",
    pack: "Calcular o número de embalagens",
    kg: "Peso do pedido (kg)",
    grams: "Peso líquido por embalagem (g)",
    full: "Embalagens completas",
    remaining: "Peso restante (g)",
    invalid: "Digite números inteiros positivos nos dois campos.",
    example: "Exemplo de cálculo. Confirme os tamanhos de embalagem e o pedido mínimo com a equipe de exportação.",
    review: "Como solicitar propostas comparáveis",
    sample: "Informe o produto, a classificação, a quantidade líquida, a embalagem, o país e o porto de destino. Peça a moeda, as condições de frete, o prazo de preparação e a validade da proposta.",
    also: "Outros guias de importação",
    products: [
      "Arroz",
      "Especiarias",
      "Milhetos"
    ],
    email: "Enviar e-mail à equipe de exportação",
    otherLang: "O formulário e o atendimento comercial são em inglês.",
    guide: "Guia de importação",
    check: "Avaliação de amostras"
  }
} satisfies Record<Language, Record<string, string | string[]>>;
export type GuideLabels = typeof LABELS.en;

export const IMPORT_COMPARISONS: Record<Language, Record<GuideSlug, Guide>> = {
  en: {
    "rice-exporters-from-india": {
      title: "Compare Indian rice before ordering",
      desc: "Use the same bag weight, freight terms and inspection requirements for each offer.",
      rows: [
        {
          slug: "basmati-1121-rice",
          name: "1121 Basmati",
          use: "For biryani or a premium retail pack, compare grain elongation and aroma after cooking.",
          spec: "Request the processing method (raw, steam or sella), crop year, average grain length and broken grain limit."
        },
        {
          slug: "non-basmati-rice",
          name: "IR64 non-basmati rice",
          use: "For bulk food service, compare white and parboiled samples after the same holding time.",
          spec: "Specify maximum broken grains, moisture, milling degree and the percentage of damaged kernels."
        },
        {
          slug: "sona-masoori-rice",
          name: "Sona Masoori",
          use: "For everyday medium-grain rice, check the texture when freshly cooked and after cooling.",
          spec: "State raw or steam processing, the preferred crop year, broken grain limit and net bag weight."
        }
      ],
      note: "Cook samples with the same water ratio and soaking time. Ask the supplier to identify the lot behind each sample and confirm that the quoted rice matches it."
    },
    "spice-exporters-from-india": {
      title: "Compare whole and ground Indian spices",
      desc: "For each spice, specify how you will use it and which results you need for the offered lot.",
      rows: [
        {
          slug: "red-chilli",
          name: "Whole red chilli",
          use: "Compare stemmed and stemless pods for your cleaning or grinding line.",
          spec: "Ask for variety, heat in SHU, colour in ASTA units, moisture and the proportion of broken pods."
        },
        {
          slug: "red-chilli-powder",
          name: "Red chilli powder",
          use: "For sauces and seasonings, compare colour and heat separately.",
          spec: "Set a target range for SHU and ASTA colour, mesh size and the permitted ingredient list."
        },
        {
          slug: "turmeric-fingers",
          name: "Dried turmeric fingers",
          use: "Whole fingers suit buyers who mill their own turmeric.",
          spec: "Specify polished or unpolished fingers, moisture, broken pieces and the curcumin test you require."
        },
        {
          slug: "turmeric-powder",
          name: "Turmeric powder",
          use: "For a dry blend, compare how the powder disperses in your recipe.",
          spec: "Request the curcumin percentage, mesh size and any residue or microbiological testing needed for your market."
        },
        {
          slug: "cumin-seeds",
          name: "Cumin seeds",
          use: "Compare aroma after roasting equal samples under the same conditions.",
          spec: "State the purity target, moisture limit, foreign matter tolerance and cleaning method."
        }
      ],
      note: "If a test report is needed, agree on the sample, test method, laboratory and who covers the fee. Match the report’s batch number to the lot offered before accepting it."
    },
    "millet-suppliers-india": {
      title: "Compare Indian millets for bulk import",
      desc: "Identify the grain and the processing stage before comparing prices per tonne.",
      rows: [
        {
          slug: "pearl-millet",
          name: "Pearl millet (bajra)",
          use: "For flour milling, compare cleaned whole grain by size and uniformity.",
          spec: "Specify moisture, damaged kernels and foreign matter limits. For flour, include grind and milling date."
        },
        {
          slug: "finger-millet",
          name: "Finger millet (ragi)",
          use: "For porridge or malt, compare grain colour and the texture of a trial batch.",
          spec: "Identify the end use, preferred colour and cleaning grade. For milling, state the flour fineness you need."
        },
        {
          slug: "foxtail-millet",
          name: "Foxtail millet",
          use: "For ready-to-cook packs, compare dehulled kernels and check texture after cooking.",
          spec: "Set limits on residual hulls, broken grain and foreign material. State whether retail packs or bulk bags are needed."
        }
      ],
      note: "Whole and dehulled grain can give different yields. To compare the cost per usable kilogram, divide the total sample cost by the weight left after the same cleaning or milling process."
    }
  },
  ar: {
    "rice-exporters-from-india": {
      title: "استيراد الأرز الهندي بالجملة من بسمتي إلى IR64",
      desc: "قارن بين أرز بسمتي 1121 وأرز IR64 وسونا ماسوري. حدّد طريقة المعالجة ونسبة الكسر ووزن الكيس وميناء الوصول لطلب عرض سعر من شركة جوبو إكسبورتس.",
      rows: [
        {
          slug: "basmati-1121-rice",
          name: "أرز بسمتي 1121",
          use: "للبرياني أو لعبوات التجزئة، قارن طول الحبة قبل الطهي وبعده والرائحة ومدى تماسك الحبوب.",
          spec: "حدّد إن كنت تريد الأرز الأبيض الخام أو المعالج بالبخار أو السيلا. اطلب سنة المحصول ومتوسط طول الحبة والحد الأقصى للكسر."
        },
        {
          slug: "non-basmati-rice",
          name: "أرز IR64 غير البسمتي",
          use: "للمطابخ المركزية، قارن الأرز الأبيض والمسلوق جزئياً بعد إبقائهما دافئين للمدة نفسها.",
          spec: "حدّد أقصى نسبة للكسر والرطوبة والحبوب التالفة ودرجة التبييض المطلوبة."
        },
        {
          slug: "sona-masoori-rice",
          name: "أرز سونا ماسوري",
          use: "أرز متوسط الحبة للوجبات اليومية. افحص قوامه بعد الطهي مباشرة وبعد أن يبرد.",
          spec: "اذكر إن كنت تفضّل الأرز الخام أو المعالج بالبخار مع سنة المحصول ونسبة الكسر ووزن الكيس الصافي."
        }
      ],
      note: "استخدم كمية الماء نفسها ومدة النقع ذاتها لكل عينة. اطلب رقم التشغيلة لكل عينة وتأكد من أن عرض السعر يخص الأرز الذي اختبرته."
    },
    "spice-exporters-from-india": {
      title: "مصدّر بهارات وتوابل هندية بالجملة",
      desc: "قارن الفلفل الأحمر الحار والكركم والكمون من الهند. تعرّف على مواصفات الحبوب والمساحيق والفحوص المطلوبة قبل طلب سعر التصدير.",
      rows: [
        {
          slug: "red-chilli",
          name: "فلفل أحمر حار مجفف",
          use: "قارن القرون بأعناقها ومن دونها بحسب طريقة التنظيف والطحن في مصنعك.",
          spec: "حدّد الصنف ودرجة الحَرَافة بوحدات سكوفيل (SHU) واللون بوحدات ASTA والرطوبة ونسبة القرون المكسورة."
        },
        {
          slug: "red-chilli-powder",
          name: "مسحوق الفلفل الأحمر الحار",
          use: "للصلصات وخلطات البهارات، قارن حدة الطعم وشدة اللون كلّاً على حدة.",
          spec: "اذكر نطاق الحَرَافة بوحدات SHU واللون بوحدات ASTA ودرجة نعومة المسحوق والمكونات المسموح بها."
        },
        {
          slug: "turmeric-fingers",
          name: "أصابع الكركم المجففة",
          use: "تناسب الأصابع الكاملة المستورد الذي يطحن الكركم بنفسه.",
          spec: "حدّد إن كنت تفضّل الأصابع المصقولة أو غير المصقولة، ونسبة الرطوبة والكسر وفحص الكركمين المطلوب."
        },
        {
          slug: "turmeric-powder",
          name: "كركم مطحون",
          use: "لاستخدامه في الخلطات الجافة، اختبر توزيع المسحوق داخل الخلطة.",
          spec: "اطلب نسبة الكركمين ودرجة النعومة وفحوص متبقيات المبيدات والفحوص الميكروبية التي يتطلبها سوقك."
        },
        {
          slug: "cumin-seeds",
          name: "حبوب الكمون",
          use: "قارن الرائحة بعد تحميص كميات متساوية في الظروف نفسها.",
          spec: "حدّد نسبة النقاء والحد الأقصى للرطوبة والشوائب وطريقة التنظيف."
        }
      ],
      note: "عند طلب تقرير فحص، اتفق مع المصدّر على العينة وطريقة الفحص والمختبر ومن يتحمل الرسوم. طابق رقم التشغيلة في التقرير مع البضاعة المعروضة."
    },
    "millet-suppliers-india": {
      title: "استيراد الدخن الهندي بالجملة",
      desc: "قارن الدخن اللؤلؤي (باجرا) والراجي ودخن ذيل الثعلب من الهند. اختر الحبوب الكاملة أو المقشورة وحدّد درجة التنظيف والتعبئة قبل طلب السعر.",
      rows: [
        {
          slug: "pearl-millet",
          name: "الدخن اللؤلؤي (باجرا)",
          use: "لإنتاج الدقيق، قارن حجم الحبوب الكاملة المنظفة ومدى تجانسها.",
          spec: "حدّد حدود الرطوبة والحبوب التالفة والشوائب. وللدقيق اذكر درجة النعومة وتاريخ الطحن المطلوب."
        },
        {
          slug: "finger-millet",
          name: "دخن الأصابع (راجي)",
          use: "لتحضير العصيدة أو منتجات الحبوب المستنبتة، قارن لون الحبوب وقوام عينة تجريبية.",
          spec: "وضّح الاستخدام النهائي واللون ودرجة التنظيف. إذا كنت ستطحن الحبوب، اذكر نعومة الدقيق المطلوبة."
        },
        {
          slug: "foxtail-millet",
          name: "دخن ذيل الثعلب",
          use: "للعبوات الجاهزة للطهي، قارن الحبوب المقشورة وافحص القوام بعد الطهي.",
          spec: "حدّد نسبة القشور المتبقية والحبوب المكسورة والشوائب، واختر بين عبوات التجزئة والأكياس الكبيرة."
        }
      ],
      note: "تختلف كمية الحبوب الصالحة للاستخدام بعد التقشير أو التنظيف. لمقارنة تكلفة الكيلوغرام الصافي، اقسم تكلفة العينة على وزن الحبوب المتبقية بعد تطبيق المعالجة نفسها."
    }
  },
  es: {
    "rice-exporters-from-india": {
      title: "Arroz basmati e IR64 de la India al por mayor",
      desc: "Compare arroz basmati 1121, IR64 y Sona Masoori de la India. Indique el proceso, el porcentaje de granos partidos y el puerto para cotizar su importación.",
      rows: [
        {
          slug: "basmati-1121-rice",
          name: "Arroz basmati 1121",
          use: "Para biryani o venta minorista, compare el aroma y cuánto se alarga el grano al cocinarse.",
          spec: "Indique el proceso (blanco sin precocción, al vapor o parbolizado tipo sella), el año de cosecha, la longitud media y el límite de granos partidos."
        },
        {
          slug: "non-basmati-rice",
          name: "Arroz IR64 no basmati",
          use: "Para comedores, compare el arroz blanco y el parbolizado tras mantenerlos calientes el mismo tiempo.",
          spec: "Especifique el grado de pulido y los límites de humedad, granos partidos y granos dañados."
        },
        {
          slug: "sona-masoori-rice",
          name: "Arroz Sona Masoori",
          use: "Para el consumo diario, evalúe la textura de este grano mediano recién cocido y después de enfriarse.",
          spec: "Indique si lo busca sin precocción o al vapor, el año de cosecha, el máximo de granos partidos y el peso neto por saco."
        }
      ],
      note: "Cocine las muestras con la misma proporción de agua y el mismo tiempo de remojo. Pida la identificación de cada lote y confirme que la cotización corresponda a la muestra evaluada."
    },
    "spice-exporters-from-india": {
      title: "Especias de la India al por mayor",
      desc: "Compare chile rojo, cúrcuma y comino de la India para importar a granel. Defina el picor, el color, la molienda y las pruebas antes de solicitar una cotización.",
      rows: [
        {
          slug: "red-chilli",
          name: "Chile rojo seco entero",
          use: "Compare chiles con y sin pedúnculo según su proceso de limpieza y molienda.",
          spec: "Pida la variedad, el picor en unidades Scoville (SHU), el color en unidades ASTA, la humedad y la proporción de chiles rotos."
        },
        {
          slug: "red-chilli-powder",
          name: "Chile rojo en polvo",
          use: "Para salsas y condimentos, evalúe el color y el picor por separado.",
          spec: "Indique los rangos de SHU y color ASTA, el tamaño de malla y los ingredientes permitidos."
        },
        {
          slug: "turmeric-fingers",
          name: "Cúrcuma seca en rizomas",
          use: "Los rizomas enteros permiten controlar la molienda en su planta.",
          spec: "Indique si los necesita pulidos o sin pulir, los límites de humedad y roturas y el análisis de curcumina requerido."
        },
        {
          slug: "turmeric-powder",
          name: "Cúrcuma en polvo",
          use: "Para mezclas secas, pruebe cómo se distribuye el polvo en su fórmula.",
          spec: "Solicite el porcentaje de curcumina, la granulometría y los análisis de residuos o microbiológicos que requiera su mercado."
        },
        {
          slug: "cumin-seeds",
          name: "Comino en grano",
          use: "Compare el aroma después de tostar cantidades iguales en las mismas condiciones.",
          spec: "Defina la pureza, la humedad máxima, la tolerancia a materias extrañas y el método de limpieza."
        }
      ],
      note: "Acuerde cómo se toma la muestra, qué método de análisis se utiliza, qué laboratorio interviene y quién paga el ensayo. Verifique que el número de lote del informe coincida con la oferta."
    },
    "millet-suppliers-india": {
      title: "Mijo indio a granel para importar (bajra y ragi)",
      desc: "Compare mijo perla, mijo africano y mijo cola de zorro de la India. Elija grano entero o descascarillado y defina el empaque para pedir una cotización.",
      rows: [
        {
          slug: "pearl-millet",
          name: "Mijo perla (bajra)",
          use: "Para producir harina, compare el tamaño y la uniformidad del grano entero limpio.",
          spec: "Indique los límites de humedad, granos dañados e impurezas. Para harina, solicite la finura y la fecha de molienda."
        },
        {
          slug: "finger-millet",
          name: "Mijo africano (ragi)",
          use: "Para papillas o malta, compare el color del grano y la textura de una preparación de prueba.",
          spec: "Especifique el uso, el color y el grado de limpieza. Si va a molerlo, indique la finura deseada."
        },
        {
          slug: "foxtail-millet",
          name: "Mijo cola de zorro",
          use: "Para envases listos para cocinar, compare el grano descascarillado y su textura después de la cocción.",
          spec: "Establezca límites para cáscaras residuales, granos partidos y materias extrañas. Indique si desea envases minoristas o sacos a granel."
        }
      ],
      note: "El rendimiento cambia con el descascarillado. Para comparar el costo por kilogramo aprovechable, divida el costo de cada muestra por el peso que queda tras aplicar el mismo proceso de limpieza o molienda."
    }
  },
  "pt-br": {
    "rice-exporters-from-india": {
      title: "Arroz basmati e IR64 da Índia no atacado",
      desc: "Compare o arroz basmati 1121, o IR64 e o Sona Masoori da Índia. Informe o beneficiamento, o limite de grãos quebrados e o porto para cotar a importação.",
      rows: [
        {
          slug: "basmati-1121-rice",
          name: "Arroz basmati 1121",
          use: "Para biryani ou venda no varejo, compare o aroma e o alongamento dos grãos após o cozimento.",
          spec: "Informe o processo desejado (branco, a vapor ou parboilizado tipo sella), a safra, o comprimento médio e o limite de grãos quebrados."
        },
        {
          slug: "non-basmati-rice",
          name: "Arroz IR64 não basmati",
          use: "Para cozinhas industriais, compare o arroz branco e o parboilizado depois de mantê-los aquecidos pelo mesmo tempo.",
          spec: "Especifique o grau de polimento e os limites de umidade, grãos quebrados e grãos avariados."
        },
        {
          slug: "sona-masoori-rice",
          name: "Arroz Sona Masoori",
          use: "Para consumo diário, avalie a textura desse arroz de grão médio logo após o preparo e depois de esfriar.",
          spec: "Indique se prefere arroz branco ou tratado a vapor, a safra, o limite de quebrados e o peso líquido por saco."
        }
      ],
      note: "Use a mesma proporção de água e o mesmo tempo de molho para todas as amostras. Peça a identificação dos lotes e confirme que a cotação corresponde à amostra avaliada."
    },
    "spice-exporters-from-india": {
      title: "Especiarias indianas no atacado",
      desc: "Compare pimenta vermelha, cúrcuma e cominho da Índia para importação a granel. Defina a ardência, a cor, a moagem e os testes antes de pedir uma cotação.",
      rows: [
        {
          slug: "red-chilli",
          name: "Pimenta vermelha seca inteira",
          use: "Compare os frutos com e sem talo conforme o processo de limpeza e moagem da sua empresa.",
          spec: "Informe a variedade, a ardência em unidades Scoville (SHU), a cor em unidades ASTA, a umidade e o limite de frutos quebrados."
        },
        {
          slug: "red-chilli-powder",
          name: "Pimenta vermelha em pó",
          use: "Para molhos e temperos, avalie separadamente a cor e a ardência.",
          spec: "Defina a faixa de SHU, a cor em unidades ASTA, a malha da peneira e os ingredientes permitidos."
        },
        {
          slug: "turmeric-fingers",
          name: "Cúrcuma em rizomas secos",
          use: "Os rizomas inteiros permitem que o comprador controle a moagem.",
          spec: "Informe se deseja rizomas polidos ou sem polimento, os limites de umidade e de pedaços quebrados e o teste de curcumina solicitado."
        },
        {
          slug: "turmeric-powder",
          name: "Cúrcuma em pó",
          use: "Para misturas secas, teste como o pó se distribui na sua formulação.",
          spec: "Peça o teor de curcumina, a granulometria e as análises de resíduos ou microbiológicas exigidas pelo seu mercado."
        },
        {
          slug: "cumin-seeds",
          name: "Cominho em grãos",
          use: "Compare o aroma após torrar quantidades iguais nas mesmas condições.",
          spec: "Especifique a pureza, a umidade máxima, a tolerância a matérias estranhas e o método de limpeza."
        }
      ],
      note: "Combine como a amostra será coletada, qual será o método de análise, qual laboratório fará o teste e quem pagará os custos. Confira se o lote do laudo é o mesmo da proposta."
    },
    "millet-suppliers-india": {
      title: "Milheto indiano a granel para importar (bajra e ragi)",
      desc: "Compare milheto pérola, ragi e painço italiano da Índia para uso alimentar. Escolha grãos inteiros ou descascados e informe a embalagem para cotação.",
      rows: [
        {
          slug: "pearl-millet",
          name: "Milheto pérola (bajra)",
          use: "Para produzir farinha, compare o tamanho e a uniformidade dos grãos inteiros limpos.",
          spec: "Estabeleça limites de umidade, grãos avariados e impurezas. Para farinha, solicite a granulometria e a data de moagem."
        },
        {
          slug: "finger-millet",
          name: "Milheto dedo (ragi)",
          use: "Para mingau ou malte, compare a cor do grão e a textura de uma preparação de teste.",
          spec: "Indique o uso final, a cor desejada e o grau de limpeza. Para moagem, especifique a finura da farinha."
        },
        {
          slug: "foxtail-millet",
          name: "Painço italiano (foxtail)",
          use: "Para embalagens de grãos prontos para cozinhar, compare os grãos descascados e a textura após o cozimento.",
          spec: "Defina limites para cascas residuais, grãos quebrados e matérias estranhas. Informe se prefere embalagens de varejo ou sacos a granel."
        }
      ],
      note: "O rendimento pode mudar com o descascamento. Para comparar o custo por quilo aproveitável, divida o custo da amostra pelo peso restante após o mesmo processo de limpeza ou moagem."
    }
  }
};
