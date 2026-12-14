/*
 * ملف مولّد آليًا — متعدّلوش بإيدك.
 * المصدر: models/<id>/meta.json  ·  التجديد: node dev/sync-registry.mjs
 */
window.SHIFA_REGISTRY = {
  "models": [
    {
      "id": "diabetes",
      "route": "diabetes",
      "status": "live",
      "order": 1,
      "navLabel": "السكري",
      "name": "مؤشر خطر السكري",
      "specialty": "السكري",
      "short": "مؤشر خطر من العمر والجنس و١٤ عرض، بنموذج Bernoulli Naive Bayes على UCI 529. الموديل ده مالوش تحقق خارجي، ومش تشخيص.",
      "icon": "pulse-heart",
      "navIcon": "heart-outline",
      "tile": "tile-mint",
      "cards": [
        {
          "value": "بدون",
          "label": "تحقق خارجي للموديل الحالي"
        },
        {
          "value": "0.795",
          "label": "AUC خارجي للنسخة البديلة (NHANES→BRFSS)"
        },
        {
          "value": "50.8%",
          "label": "استرجاع عند تخصيص 85% · فشل في البار"
        }
      ],
      "page": {
        "title": "Shifa — مؤشر خطر السكري"
      },
      "assets": [
        "models/diabetes/model_params.js",
        "models/diabetes/inference.js",
        "models/diabetes/explain.js",
        "models/diabetes/page.js"
      ],
      "styles": [
        "models/diabetes/styles.css"
      ],
      "params": "models/diabetes/model_params.json",
      "meta": {
        "id": "diabetes",
        "route": "diabetes",
        "name": "مؤشر خطر السكري",
        "pageTitle": "مؤشر خطر السكري (مش تشخيص)",
        "navLabel": "السكري",
        "specialty": "السكري",
        "status": "live",
        "order": 1,
        "icon": "pulse-heart",
        "navIcon": "heart-outline",
        "tile": "tile-mint",
        "short": "مؤشر خطر من العمر والجنس و١٤ عرض، بنموذج Bernoulli Naive Bayes على UCI 529. الموديل ده مالوش تحقق خارجي، ومش تشخيص.",
        "eyebrow": "Bernoulli Naive Bayes · UCI 529 · مؤشر خطر مش تشخيص",
        "lead": "الأداة دي مؤشر خطر، مش تشخيص: بتوريك إزاي النموذج بيحسب من الأعراض، ومفيش نسخة منها متحققة على كوهورت خارجي. جرّبنا نسخة بديلة على استبيانات (NHANES للتدريب وBRFSS للاختبار) فوصلت AUC 0.795 واسترجاع 50.8% عند تخصيص 85%، وده فشل في البار (85/85)، فسايبين الأداة مؤشر خطر بس.",
        "cards": [
          {
            "value": "بدون",
            "label": "تحقق خارجي للموديل الحالي"
          },
          {
            "value": "0.795",
            "label": "AUC خارجي للنسخة البديلة (NHANES→BRFSS)"
          },
          {
            "value": "50.8%",
            "label": "استرجاع عند تخصيص 85% · فشل في البار"
          }
        ],
        "model": {
          "algorithm": "Bernoulli Naive Bayes (العمر + الجنس + ١٤ عرض)",
          "dataset": "UCI 529 (251 صف) للتدريب · مفيش كوهورت خارجي للموديل ده",
          "threshold": 0.101,
          "accuracyTest": "مفيش رقم خارجي للموديل الحالي · النسخة البديلة: AUC 0.795 خارجي وفشلت في البار",
          "accuracyLabel": "مؤشر خطر مش تشخيص"
        },
        "accuracy": {
          "threshold": 0.101,
          "rawRows": 520,
          "rows": 251,
          "externalAUC": "0.795",
          "externalRecall": "50.8%",
          "externalSpec": "85%",
          "externalTrain": "NHANES 2017–2018 (4,666 بالغ)",
          "externalTest": "BRFSS 2015 (225,152 مشارك)",
          "note": "النسخة البديلة دي موديل استبيان مختلف عن الموديل اللي شغّال هنا، فالأرقام دي بتقول إن الاستبيانات لوحدها مش كفاية، مش بتوصف الموديل الحالي."
        },
        "params": "model_params.json",
        "fields": [
          {
            "key": "Age",
            "type": "number",
            "label": "العمر",
            "en": "Age",
            "unit": "سنة",
            "min": 1,
            "max": 120,
            "placeholder": "40"
          },
          {
            "key": "Gender",
            "type": "choice",
            "label": "الجنس",
            "en": "Gender",
            "options": [
              {
                "value": "Male",
                "label": "ذكر"
              },
              {
                "value": "Female",
                "label": "أنثى"
              }
            ]
          },
          {
            "key": "Polyuria",
            "type": "boolean",
            "label": "كثرة التبول",
            "en": "Polyuria",
            "note": "من أشهر علامات ارتفاع السكر: الكلى بتحاول تتخلص من الجلوكوز الزائد في البول."
          },
          {
            "key": "Polydipsia",
            "type": "boolean",
            "label": "العطش الشديد",
            "en": "Polydipsia",
            "note": "العطش الشديد بييجي بعد كثرة التبول، لأن الجسم بيفقد سوائل."
          },
          {
            "key": "sudden weight loss",
            "type": "boolean",
            "label": "نزول وزن مفاجئ",
            "en": "Sudden weight loss",
            "note": "لما السكر ميدخلش الخلايا، الجسم يبدأ يحرق دهون وعضلات، فالوزن ينزل من غير سبب واضح."
          },
          {
            "key": "weakness",
            "type": "boolean",
            "label": "ضعف عام",
            "en": "Weakness",
            "note": "الخلايا مش بتاخد طاقة كفاية من الجلوكوز، فبيبقى فيه إحساس بالإجهاد."
          },
          {
            "key": "Polyphagia",
            "type": "boolean",
            "label": "جوع شديد / أكل زيادة",
            "en": "Polyphagia",
            "note": "الجسم مش بيستفيد من السكر اللي في الدم، فبيطلب أكل أكتر."
          },
          {
            "key": "Genital thrush",
            "type": "boolean",
            "label": "التهاب فطري تناسلي",
            "en": "Genital thrush",
            "note": "نسبة السكر العالية في الدم بتشجّع نمو الفطريات، خصوصًا في المناطق الرطبة."
          },
          {
            "key": "visual blurring",
            "type": "boolean",
            "label": "زغللة في الرؤية",
            "en": "Visual blurring",
            "note": "تغيّر نسبة السوائل في عدسة العين بسبب تقلّب السكر بيأثر على وضوح الرؤية."
          },
          {
            "key": "Itching",
            "type": "boolean",
            "label": "حكة في الجسم",
            "en": "Itching",
            "note": "جفاف الجلد وتأثر الأعصاب الطرفية ممكن يعملوا حكة مستمرة."
          },
          {
            "key": "Irritability",
            "type": "boolean",
            "label": "عصبية وسرعة انفعال",
            "en": "Irritability",
            "note": "تقلّب مستوى السكر بيرتبط بتغيّر المزاج والعصبية."
          },
          {
            "key": "delayed healing",
            "type": "boolean",
            "label": "تأخر شفاء الجروح",
            "en": "Delayed healing",
            "note": "السكر العالي بيأثر على الدورة الدموية الدقيقة وعلى المناعة، فالجروح بتتأخر في الشفا."
          },
          {
            "key": "partial paresis",
            "type": "boolean",
            "label": "ضعف جزئي في العضلات",
            "en": "Partial paresis",
            "note": "من مضاعفات ارتفاع السكر المزمن على الأعصاب الطرفية."
          },
          {
            "key": "muscle stiffness",
            "type": "boolean",
            "label": "تيبس العضلات",
            "en": "Muscle stiffness",
            "note": "التيبس ممكن يرتبط بتأثر الأعصاب والعضلات مع ارتفاع السكر المزمن."
          },
          {
            "key": "Alopecia",
            "type": "boolean",
            "label": "تساقط الشعر",
            "en": "Alopecia",
            "note": "الإجهاد المستمر والتغيّر الهرموني ممكن يزوّد تساقط الشعر."
          },
          {
            "key": "Obesity",
            "type": "boolean",
            "label": "سمنة",
            "en": "Obesity",
            "note": "السمنة عامل خطر معروف للنوع التاني من السكري، وهي هنا إجابة نعم/لا مش رقم."
          }
        ],
        "experimental": true
      }
    },
    {
      "id": "diabetes-cohort",
      "route": "diabetes-cohort",
      "status": "live",
      "order": 1.5,
      "navLabel": "السكري (كوهورت)",
      "name": "خطر السكري · كوهورت",
      "specialty": "السكري",
      "short": "تقدير احتمال السكري من ٥ عوامل متاحة في أي عيادة، متدرّب على مسح NHANES الأمريكي ومختبر على مسح BRFSS مستقل — برقم خارجي مقاس مش متوقع.",
      "icon": "pulse-heart",
      "navIcon": "heart-outline",
      "tile": "tile-mint",
      "cards": [
        {
          "value": "0.735",
          "label": "AUC على BRFSS (خارجي)"
        },
        {
          "value": "0.825",
          "label": "AUC داخلي 5-fold على NHANES"
        },
        {
          "value": "5",
          "label": "حقول للموديل"
        }
      ],
      "page": {
        "title": "Shifa — خطر السكري · كوهورت"
      },
      "assets": [
        "models/diabetes-cohort/model_params.js",
        "models/diabetes-cohort/page.js"
      ],
      "styles": [
        "models/diabetes-cohort/styles.css"
      ],
      "params": "models/diabetes-cohort/model_params.json",
      "meta": {
        "id": "diabetes-cohort",
        "route": "diabetes-cohort",
        "name": "خطر السكري · كوهورت",
        "pageTitle": "تقدير احتمال السكري من العمر والوزن والضغط",
        "navLabel": "السكري (كوهورت)",
        "specialty": "السكري",
        "status": "live",
        "order": 1.5,
        "icon": "pulse-heart",
        "navIcon": "heart-outline",
        "tile": "tile-mint",
        "nav": true,
        "short": "تقدير احتمال السكري من ٥ عوامل متاحة في أي عيادة، متدرّب على مسح NHANES الأمريكي ومختبر على مسح BRFSS مستقل — برقم خارجي مقاس مش متوقع.",
        "eyebrow": "Gradient Boosting · NHANES → BRFSS",
        "lead": "املأ العمر والطول والوزن والضغط وحالة التدخين، والنموذج يحسب احتمال الإصابة بالسكري في المتصفح. الرقم اللي فوق مقاس على مسح تاني مختلف.",
        "cards": [
          {
            "value": "0.735",
            "label": "AUC على BRFSS (خارجي)"
          },
          {
            "value": "0.825",
            "label": "AUC داخلي 5-fold على NHANES"
          },
          {
            "value": "5",
            "label": "حقول للموديل"
          }
        ],
        "model": {
          "algorithm": "Gradient Boosting (JS)",
          "dataset": "NHANES 2021-23 (8,240 شخص) · اختبار: BRFSS 2015 (253,680)",
          "threshold": 0.246,
          "accuracyTest": "AUC 0.735 خارجي",
          "accuracyLabel": "AUC خارجي (BRFSS)"
        },
        "groups": [
          {
            "id": "basic",
            "label": "البيانات الأساسية",
            "desc": "العمر والنوع والوزن"
          },
          {
            "id": "risk",
            "label": "عوامل الخطر",
            "desc": "الضغط والتدخين"
          }
        ],
        "fields": [
          {
            "key": "age",
            "type": "number",
            "label": "العمر",
            "en": "age",
            "group": "basic",
            "unit": "سنة",
            "min": 18,
            "max": 100,
            "placeholder": "45"
          },
          {
            "key": "sex",
            "type": "choice",
            "label": "النوع",
            "en": "sex",
            "group": "basic",
            "wide": false,
            "options": [
              {
                "value": 1,
                "label": "ذكر"
              },
              {
                "value": 0,
                "label": "أنثى"
              }
            ]
          },
          {
            "key": "bmi",
            "type": "number",
            "label": "مؤشر كتلة الجسم (BMI)",
            "en": "bmi",
            "group": "basic",
            "unit": "kg/m²",
            "min": 12,
            "max": 60,
            "placeholder": "27.5",
            "step": 0.1
          },
          {
            "key": "htn",
            "type": "choice",
            "label": "ضغط مرتفع (140/90 أو أكتر)",
            "en": "htn",
            "group": "risk",
            "wide": true,
            "options": [
              {
                "value": 0,
                "label": "لا"
              },
              {
                "value": 1,
                "label": "نعم"
              }
            ]
          },
          {
            "key": "smoker",
            "type": "choice",
            "label": "مدخّن حاليًا",
            "en": "smoker",
            "group": "risk",
            "wide": true,
            "options": [
              {
                "value": 0,
                "label": "لا"
              },
              {
                "value": 1,
                "label": "نعم"
              }
            ]
          }
        ],
        "tabular": {
          "numeric": [
            "age",
            "sex",
            "bmi",
            "htn",
            "smoker"
          ],
          "missingIndicators": [],
          "categorical": [],
          "inputSize": 5,
          "zeroMeansMissing": false,
          "probCaption": "احتمال الإصابة بالسكري",
          "positiveLabel": "احتمال مرتفع",
          "negativeLabel": "احتمال منخفض",
          "notePositive": "الموديل شايف إن الاحتمال فوق العتبة.",
          "noteNegative": "الموديل شايف إن الاحتمال تحت العتبة.",
          "limits": "التدريب: NHANES 2021-23 (8,240 شخص، 10.3% عندهم سكري بتقرير ذاتي)، 5-fold داخلي AUC 0.825. الاختبار الخارجي: BRFSS 2015 (253,680 شخص، 13.9% سكري) — AUC 0.735، وعند عتبة 0.246 الاسترجاع 0.50 والتخصيص 0.80. الحقول موحّدة بين المسحين: الضغط في NHANES مقاس، وفي BRFSS تقرير ذاتي؛ والعمر في BRFSS فئات اتاخد midpoint بتاعها. التصنيف في المسحين تقرير ذاتي — ناس كتير عندها سكري ومش عارفة. ده تقدير إحصائي مش تشخيص، ومش بديل عن HbA1c أو سكر صايم."
        },
        "experimental": true
      }
    },
    {
      "id": "heart",
      "route": "heart",
      "status": "live",
      "order": 2,
      "navLabel": "القلب",
      "name": "تقييم خطر القلب",
      "specialty": "القلب",
      "short": "تقدير خطر ضيق الشرايين التاجية من 7 حقول متسجلة بنفس الطريقة في 4 مستشفيات، بنموذج ensemble متحقق بـleave-one-hospital-out.",
      "icon": "heart",
      "navIcon": "heart-outline",
      "tile": "tile-peach",
      "cards": [
        {
          "value": "0.806",
          "label": "AUC خارجي (leave-one-hospital-out)"
        },
        {
          "value": "0.63 / 0.85",
          "label": "استرجاع / تخصيص"
        },
        {
          "value": "7",
          "label": "حقول للموديل"
        }
      ],
      "page": {
        "title": "Shifa — تقييم خطر القلب"
      },
      "assets": [
        "models/heart/model_params.js",
        "models/heart/inference.js",
        "models/heart/explain.js",
        "models/heart/page.js"
      ],
      "styles": [
        "models/heart/styles.css"
      ],
      "params": "models/heart/model_params.json",
      "meta": {
        "id": "heart",
        "route": "heart",
        "name": "تقييم خطر القلب",
        "pageTitle": "تقييم خطر ضيق الشرايين التاجية",
        "navLabel": "القلب",
        "specialty": "القلب",
        "status": "live",
        "order": 2,
        "icon": "heart",
        "navIcon": "heart-outline",
        "tile": "tile-peach",
        "short": "تقدير خطر ضيق الشرايين التاجية من 7 حقول متسجلة بنفس الطريقة في 4 مستشفيات، بنموذج ensemble متحقق بـleave-one-hospital-out.",
        "eyebrow": "GB + RF · 7 حقول · تحقق على 4 مستشفيات",
        "lead": "أدخل البيانات السبعة، والنموذج يحسب احتمال ضيق في الشرايين التاجية أكبر من ٥٠٪. الأرقام فوق من مستشفيات تانية مش من نفس داتا التدريب.",
        "cards": [
          {
            "value": "0.806",
            "label": "AUC خارجي (leave-one-hospital-out)"
          },
          {
            "value": "0.63 / 0.85",
            "label": "استرجاع / تخصيص"
          },
          {
            "value": "7",
            "label": "حقول للموديل"
          }
        ],
        "model": {
          "algorithm": "GB + Random Forest (ensemble)",
          "dataset": "UCI Heart Disease · 4 مستشفيات · 920 حالة",
          "threshold": 0.675,
          "accuracyTest": "AUC 0.806 خارجي",
          "accuracyTestSplit": "86.7%",
          "accuracyLabel": "AUC خارجي (4 مستشفيات)"
        },
        "accuracy": {
          "threshold": 0.5,
          "test": "86.7%",
          "testCount": "52/60",
          "cv": "83.1%",
          "inSample": "84.5%",
          "inSampleCount": "251/297",
          "rows": 297,
          "rawRows": 303,
          "positives": 137,
          "negatives": 160,
          "C": 0.01
        },
        "params": "model_params.json",
        "groups": [
          {
            "id": "basic",
            "label": "البيانات الأساسية",
            "desc": "العمر والجنس والضغط"
          },
          {
            "id": "symptoms",
            "label": "الأعراض",
            "desc": "نوع ألم الصدر"
          },
          {
            "id": "exam",
            "label": "نتائج الفحص",
            "desc": "اختبار المجهود ورسم القلب"
          }
        ],
        "fields": [
          {
            "key": "age",
            "type": "number",
            "label": "العمر",
            "en": "age",
            "group": "basic",
            "unit": "سنة",
            "min": 18,
            "max": 110,
            "placeholder": "55"
          },
          {
            "key": "sex",
            "type": "choice",
            "label": "الجنس",
            "en": "sex",
            "group": "basic",
            "wide": false,
            "options": [
              {
                "value": 1,
                "label": "ذكر"
              },
              {
                "value": 0,
                "label": "أنثى"
              }
            ]
          },
          {
            "key": "trestbps",
            "type": "number",
            "label": "ضغط الدم وقت الراحة",
            "en": "trestbps",
            "group": "basic",
            "unit": "mm Hg",
            "min": 80,
            "max": 220,
            "placeholder": "130"
          },
          {
            "key": "cp",
            "type": "choice",
            "label": "نوع ألم الصدر",
            "en": "cp",
            "group": "symptoms",
            "wide": true,
            "options": [
              {
                "value": 0,
                "label": "من غير ألم"
              },
              {
                "value": 1,
                "label": "ألم غير نموذجي"
              },
              {
                "value": 2,
                "label": "ألم غير قلبي"
              },
              {
                "value": 3,
                "label": "ألم نموذجي"
              }
            ]
          },
          {
            "key": "thalch",
            "type": "number",
            "label": "أقصى معدل لضربات القلب",
            "en": "thalch",
            "group": "exam",
            "unit": "نبضة/د",
            "min": 60,
            "max": 220,
            "placeholder": "150"
          },
          {
            "key": "exang",
            "type": "choice",
            "label": "ألم صدر مع المجهود",
            "en": "exang",
            "group": "exam",
            "wide": false,
            "options": [
              {
                "value": 0,
                "label": "لا"
              },
              {
                "value": 1,
                "label": "نعم"
              }
            ]
          },
          {
            "key": "oldpeak",
            "type": "number",
            "label": "انخفاض ST مع المجهود",
            "en": "oldpeak",
            "group": "exam",
            "unit": "mm",
            "min": 0,
            "max": 7,
            "placeholder": "1.0",
            "step": 0.1
          }
        ],
        "tabular": {
          "numeric": [
            "age",
            "sex",
            "cp",
            "trestbps",
            "thalch",
            "exang",
            "oldpeak"
          ],
          "missingIndicators": [],
          "categorical": [],
          "inputSize": 7,
          "zeroMeansMissing": false,
          "probCaption": "احتمال ضيق الشرايين التاجية",
          "positiveLabel": "خطر مرتفع",
          "negativeLabel": "خطر منخفض",
          "notePositive": "الموديل شايف إن الاحتمال فوق العتبة.",
          "noteNegative": "الموديل شايف إن الاحتمال تحت العتبة.",
          "limits": "الموديل: GB + Random Forest (متوسط في فضاء الـlogit) على 7 حقول، والتحقق leave-one-hospital-out على 4 مستشفيات (920 حالة): متوسط AUC 0.806 (0.87 / 0.88 / 0.71 / 0.77). المعايرة والـOOF على نفس الـ4 مستشفيات، والعتبة 0.675: استرجاع 0.63 وتخصيص 0.85 في التقييم المتقاطع. الحقول الـ7 هي اللي بتتسجل بنفس الطريقة في المستشفيات الأربعة. الـ6 حقول اللي اتشالت (الكوليسترول، سكر صايم، رسم القلب، عدد الأوعية المصابة، نتيجة التروية، ميل ST) مش متسجلة بنفس التعريف أو ناقصة في أكتر من مركز، فوجودها كان بيضر النقل مش بيساعده. الموديل أقوى لما يتعاير لكل مستشفى على حدة (تطبيع لكل مركز رفع المتوسط لـ0.814) — أداة على النت مش عندها توزيع المستشفى الهدف، فالأرقام فوق هي المتاحة. مش تشخيص."
        },
        "experimental": true
      }
    },
    {
      "id": "breast",
      "route": "breast",
      "status": "live",
      "order": 3,
      "navLabel": "الثدي",
      "name": "تقييم سرطان الثدي",
      "specialty": "سرطان الثدي",
      "short": "تصنيف أورام الثدي من 30 قياس في خزعة (Wisconsin WDBC، 569 صف). الرقم 96.8% هو 5-fold على نفس الداتا، ومفيش كوهورت خارجي — أداة تعليمية مش تشخيص.",
      "icon": "ribbon",
      "navIcon": "ribbon",
      "tile": "tile-plum",
      "cards": [
        {
          "value": "96.8%",
          "label": "5-fold على نفس الداتا (مش خارجي)"
        },
        {
          "value": "بدون",
          "label": "تحقق خارجي"
        },
        {
          "value": "569",
          "label": "صف في الداتا"
        }
      ],
      "page": {
        "title": "Shifa — تقييم سرطان الثدي"
      },
      "assets": [
        "models/breast/model_params.js",
        "models/breast/inference.js",
        "models/breast/explain.js",
        "models/breast/page.js"
      ],
      "styles": [
        "models/breast/styles.css"
      ],
      "params": "models/breast/model_params.json",
      "meta": {
        "id": "breast",
        "route": "breast",
        "name": "تقييم سرطان الثدي",
        "pageTitle": "تقييم احتمال خباثة ورم في الثدي",
        "navLabel": "الثدي",
        "specialty": "سرطان الثدي",
        "status": "live",
        "order": 3,
        "icon": "ribbon",
        "navIcon": "ribbon",
        "tile": "tile-plum",
        "short": "تصنيف أورام الثدي من 30 قياس في خزعة (Wisconsin WDBC، 569 صف). الرقم 96.8% هو 5-fold على نفس الداتا، ومفيش كوهورت خارجي — أداة تعليمية مش تشخيص.",
        "eyebrow": "KNN · WDBC · 30 قياس",
        "lead": "الأرقام دي بتتاخد من تقرير تحليل الخزعة (الـ30 قياس بتوع النواة)، مش من إحساسك. عبّي القياسات اللي في التقرير والنموذج يحسب احتمال إن الورم خبيث في المتصفح.",
        "cards": [
          {
            "value": "96.8%",
            "label": "5-fold على نفس الداتا (مش خارجي)"
          },
          {
            "value": "بدون",
            "label": "تحقق خارجي"
          },
          {
            "value": "569",
            "label": "صف في الداتا"
          }
        ],
        "model": {
          "algorithm": "KNN (k=11، تصويت موزون بالمسافة)",
          "dataset": "Wisconsin Breast Cancer (WDBC) · 569 صف · 30 قياس",
          "threshold": 0.5,
          "accuracyTest": "96.8% (5-fold على نفس الداتا) — مفيش تحقق خارجي",
          "accuracyLabel": "داخلي — مفيش كوهورت خارجي"
        },
        "accuracy": {
          "threshold": 0.5,
          "test": "96.5%",
          "testCount": "110/114",
          "marginTest": "98.2%",
          "marginCount": "112/114",
          "cv": "98.0%",
          "inSample": "98.4%",
          "inSampleCount": "560/569",
          "rows": 569,
          "malignant": 212,
          "benign": 357
        },
        "params": "model_params.json",
        "prefillNote": "الحقول متعبّاة بمتوسط الداتا عشان تقدر تجرب بسرعة. بدّل القيم بالأرقام اللي في تقرير التحليل بتاعك.",
        "groups": [
          {
            "id": "mean",
            "label": "متوسط القياسات",
            "desc": "المتوسط الحسابي للقياسات العشرة من صورة الخزعة"
          },
          {
            "id": "error",
            "label": "خطأ القياس",
            "desc": "الانحراف المعياري للقياس (standard error)"
          },
          {
            "id": "worst",
            "label": "أسوأ قيمة اتقاست",
            "desc": "أكبر قيمة ظهرت للقياس في الصورة"
          }
        ],
        "fields": [
          {
            "key": "mean radius",
            "type": "number",
            "label": "متوسط نصف القطر",
            "en": "mean radius",
            "group": "mean",
            "min": 5.5848,
            "max": 32.3265,
            "step": "any",
            "prefill": 14.067,
            "placeholder": "14.07"
          },
          {
            "key": "mean texture",
            "type": "number",
            "label": "متوسط تباين النسيج",
            "en": "mean texture",
            "group": "mean",
            "min": 7.768,
            "max": 45.172,
            "step": "any",
            "prefill": 19.247,
            "placeholder": "19.25"
          },
          {
            "key": "mean perimeter",
            "type": "number",
            "label": "متوسط المحيط",
            "en": "mean perimeter",
            "group": "mean",
            "min": 35.032,
            "max": 216.775,
            "step": "any",
            "prefill": 91.557,
            "placeholder": "91.56"
          },
          {
            "key": "mean area",
            "type": "number",
            "label": "متوسط المساحة",
            "en": "mean area",
            "group": "mean",
            "min": 114.8,
            "max": 2876.15,
            "step": "any",
            "prefill": 648.54,
            "placeholder": "648.5"
          },
          {
            "key": "mean smoothness",
            "type": "number",
            "label": "متوسط النعومة",
            "en": "mean smoothness",
            "group": "mean",
            "min": 0.042104,
            "max": 0.18791,
            "step": "any",
            "prefill": 0.0962,
            "placeholder": "0.0962"
          },
          {
            "key": "mean compactness",
            "type": "number",
            "label": "متوسط التماسك",
            "en": "mean compactness",
            "group": "mean",
            "min": 0.015504,
            "max": 0.39721,
            "step": "any",
            "prefill": 0.1039,
            "placeholder": "0.1039"
          },
          {
            "key": "mean concavity",
            "type": "number",
            "label": "متوسط التقعّر",
            "en": "mean concavity",
            "group": "mean",
            "min": 0,
            "max": 0.49082,
            "step": "any",
            "prefill": 0.0892,
            "placeholder": "0.0892"
          },
          {
            "key": "mean concave points",
            "type": "number",
            "label": "متوسط نقاط التقعّر",
            "en": "mean concave points",
            "group": "mean",
            "min": 0,
            "max": 0.23138,
            "step": "any",
            "prefill": 0.0483,
            "placeholder": "0.0483"
          },
          {
            "key": "mean symmetry",
            "type": "number",
            "label": "متوسط التماثل",
            "en": "mean symmetry",
            "group": "mean",
            "min": 0.0848,
            "max": 0.3496,
            "step": "any",
            "prefill": 0.1806,
            "placeholder": "0.1806"
          },
          {
            "key": "mean fractal dimension",
            "type": "number",
            "label": "متوسط البُعد الكسري",
            "en": "mean fractal dimension",
            "group": "mean",
            "min": 0.039968,
            "max": 0.112056,
            "step": "any",
            "prefill": 0.0628,
            "placeholder": "0.0628"
          },
          {
            "key": "radius error",
            "type": "number",
            "label": "خطأ نصف القطر",
            "en": "radius error",
            "group": "error",
            "min": 0.0892,
            "max": 3.30395,
            "step": "any",
            "prefill": 0.399,
            "placeholder": "0.399"
          },
          {
            "key": "texture error",
            "type": "number",
            "label": "خطأ تباين النسيج",
            "en": "texture error",
            "group": "error",
            "min": 0.28816,
            "max": 5.61775,
            "step": "any",
            "prefill": 1.219,
            "placeholder": "1.22"
          },
          {
            "key": "perimeter error",
            "type": "number",
            "label": "خطأ المحيط",
            "en": "perimeter error",
            "group": "error",
            "min": 0.6056,
            "max": 25.277,
            "step": "any",
            "prefill": 2.823,
            "placeholder": "2.82"
          },
          {
            "key": "area error",
            "type": "number",
            "label": "خطأ المساحة",
            "en": "area error",
            "group": "error",
            "min": 5.4416,
            "max": 623.53,
            "step": "any",
            "prefill": 39.244,
            "placeholder": "39.24"
          },
          {
            "key": "smoothness error",
            "type": "number",
            "label": "خطأ النعومة",
            "en": "smoothness error",
            "group": "error",
            "min": 0.00137,
            "max": 0.035799,
            "step": "any",
            "prefill": 0.00708,
            "placeholder": "0.0071"
          },
          {
            "key": "compactness error",
            "type": "number",
            "label": "خطأ التماسك",
            "en": "compactness error",
            "group": "error",
            "min": 0.001802,
            "max": 0.15571,
            "step": "any",
            "prefill": 0.0255,
            "placeholder": "0.0255"
          },
          {
            "key": "concavity error",
            "type": "number",
            "label": "خطأ التقعّر",
            "en": "concavity error",
            "group": "error",
            "min": 0,
            "max": 0.4554,
            "step": "any",
            "prefill": 0.0326,
            "placeholder": "0.0326"
          },
          {
            "key": "concave points error",
            "type": "number",
            "label": "خطأ نقاط التقعّر",
            "en": "concave points error",
            "group": "error",
            "min": 0,
            "max": 0.060708,
            "step": "any",
            "prefill": 0.0117,
            "placeholder": "0.0117"
          },
          {
            "key": "symmetry error",
            "type": "number",
            "label": "خطأ التماثل",
            "en": "symmetry error",
            "group": "error",
            "min": 0.006306,
            "max": 0.090792,
            "step": "any",
            "prefill": 0.0208,
            "placeholder": "0.0208"
          },
          {
            "key": "fractal dimension error",
            "type": "number",
            "label": "خطأ البُعد الكسري",
            "en": "fractal dimension error",
            "group": "error",
            "min": 0.000716,
            "max": 0.034316,
            "step": "any",
            "prefill": 0.0038,
            "placeholder": "0.0038"
          },
          {
            "key": "worst radius",
            "type": "number",
            "label": "أسوأ نصف القطر",
            "en": "worst radius",
            "group": "worst",
            "min": 6.344,
            "max": 41.446,
            "step": "any",
            "prefill": 16.177,
            "placeholder": "16.18"
          },
          {
            "key": "worst texture",
            "type": "number",
            "label": "أسوأ تباين النسيج",
            "en": "worst texture",
            "group": "worst",
            "min": 9.616,
            "max": 56.971,
            "step": "any",
            "prefill": 25.647,
            "placeholder": "25.65"
          },
          {
            "key": "worst perimeter",
            "type": "number",
            "label": "أسوأ المحيط",
            "en": "worst perimeter",
            "group": "worst",
            "min": 40.328,
            "max": 288.88,
            "step": "any",
            "prefill": 106.63,
            "placeholder": "106.6"
          },
          {
            "key": "worst area",
            "type": "number",
            "label": "أسوأ المساحة",
            "en": "worst area",
            "group": "worst",
            "min": 148.16,
            "max": 4892.1,
            "step": "any",
            "prefill": 869.03,
            "placeholder": "869.0"
          },
          {
            "key": "worst smoothness",
            "type": "number",
            "label": "أسوأ النعومة",
            "en": "worst smoothness",
            "group": "worst",
            "min": 0.056936,
            "max": 0.25599,
            "step": "any",
            "prefill": 0.1323,
            "placeholder": "0.1323"
          },
          {
            "key": "worst compactness",
            "type": "number",
            "label": "أسوأ التماسك",
            "en": "worst compactness",
            "group": "worst",
            "min": 0.021832,
            "max": 1.2167,
            "step": "any",
            "prefill": 0.2543,
            "placeholder": "0.2543"
          },
          {
            "key": "worst concavity",
            "type": "number",
            "label": "أسوأ التقعّر",
            "en": "worst concavity",
            "group": "worst",
            "min": 0,
            "max": 1.4398,
            "step": "any",
            "prefill": 0.2766,
            "placeholder": "0.2766"
          },
          {
            "key": "worst concave points",
            "type": "number",
            "label": "أسوأ نقاط التقعّر",
            "en": "worst concave points",
            "group": "worst",
            "min": 0,
            "max": 0.33465,
            "step": "any",
            "prefill": 0.1139,
            "placeholder": "0.1139"
          },
          {
            "key": "worst symmetry",
            "type": "number",
            "label": "أسوأ التماثل",
            "en": "worst symmetry",
            "group": "worst",
            "min": 0.1252,
            "max": 0.76337,
            "step": "any",
            "prefill": 0.2909,
            "placeholder": "0.2909"
          },
          {
            "key": "worst fractal dimension",
            "type": "number",
            "label": "أسوأ البُعد الكسري",
            "en": "worst fractal dimension",
            "group": "worst",
            "min": 0.044032,
            "max": 0.238625,
            "step": "any",
            "prefill": 0.0839,
            "placeholder": "0.0839"
          }
        ],
        "limits": "الموديل KNN (k=11، تصويت موزون بالمسافة) على نفس داتا WDBC اللي الموديل القديم اتدرب عليها: 569 صف، 30 قياس، تعيير StandardScaler. الدقة 96.8% بتحقق متقاطع 5-fold على نفس الداتا — **مفيش كوهورت خارجي** فيه نفس الـ30 قياس، فالرقم ده بيقيس ملاءمة الموديل للداتا مش أداءه على مرضى جداد. للمقارنة على نفس الداتا: SVM (RBF) بيوصل 97.7% بـ5-fold، بس الطريقة المطلوبة هنا KNN. المدخلات لازم تكون من تقرير تحليل الخزعة، مش من إحساس المريض. مش تشخيص، ومش بديل عن الباثولوجي.",
        "experimental": true
      }
    },
    {
      "id": "pressure",
      "route": "pressure",
      "status": "soon",
      "order": 3,
      "navLabel": "الضغط",
      "name": "ضغط الدم",
      "specialty": "ضغط الدم",
      "short": "تقدير احتمالية ارتفاع ضغط الدم من العوامل المتاحة.",
      "icon": "gauge",
      "navIcon": "gauge",
      "tile": "tile-lilac",
      "cards": []
    },
    {
      "id": "covid-xray",
      "route": "covid-xray",
      "status": "soon",
      "order": 5,
      "navLabel": "الأشعة",
      "name": "أشعة الصدر · COVID-19",
      "specialty": "أشعة الصدر",
      "short": "نسخة COVID مسحوبة: الترتيب الخارجي جيد (AUC 0.951) لكن العتبة مش بتنتقل بين المراكز (تخصيص 0/44 على موقع محجوز).",
      "icon": "xray",
      "navIcon": "xray",
      "tile": "tile-blue",
      "cards": [
        {
          "value": "94.2%",
          "label": "حساسية (475/504 خارجي)"
        },
        {
          "value": "33.1%",
          "label": "تخصيص (41/124 خارجي)"
        },
        {
          "value": "فشل",
          "label": "البار 85/85"
        }
      ],
      "soonNote": "مسحوبة: الترتيب الخارجي عدّى (AUC 0.951 على موقع محجوز) لكن نقطة التشغيل مش بتنتقل بين المراكز — عند العتبة المتظبطة على مواقع التدريب، تخصيص الموقع المحجوز (Shenzhen، 44 صورة سليمة) = 0/44. يعني الموديل بيفرّق لكن العتبة بتفشل في مركز جديد."
    },
    {
      "id": "tb-xray",
      "route": "tb-xray",
      "status": "soon",
      "order": 6,
      "navLabel": "السل",
      "name": "أشعة الصدر · السل",
      "specialty": "أشعة الصدر · السل",
      "short": "تصنيف صورة أشعة الصدر: طبيعي أو التهاب رئوي أو اشتباه بنمط السل — موديل اتدرب على صور حقيقية وبيشتغل في المتصفح.",
      "icon": "xray",
      "navIcon": "xray",
      "tile": "tile-blue",
      "cards": [
        {
          "value": "0.783",
          "label": "AUC على مستشفى محجوز (Shenzhen)"
        },
        {
          "value": "49%",
          "label": "استرجاع عند 10% إنذار كاذب"
        },
        {
          "value": "فشل",
          "label": "البار 85/85"
        }
      ],
      "soonNote": "مسحوبة مش تحت التطوير. التدريب على Qatar/Dhaka والاختبار على مستشفى تالت محجوز (Shenzhen، 95 صورة): AUC 0.783، استرجاع 49% عند 10% إنذار كاذب، و53% عند 15%. جربنا بعدها مميزات ImageNet مجمّدة (AUC 0.607) ومميزات DenseNet من torchxrayvision (0.441-0.567) وموديل ViT جاهز (0.528) — كلها أسوأ. البار 85/85 محتاج تدريب يغطي سكانرز الموقع الهدف أو كوهورت محلي."
    },
    {
      "id": "skin-lesions",
      "route": "skin-lesions",
      "status": "soon",
      "order": 7,
      "navLabel": "الجلد",
      "name": "آفات جلدية · ٨ فئات",
      "specialty": "الجلد",
      "short": "تصنيف تجريبي لصورة آفة جلدية على ٨ فئات (AK · BCC · BKL · DF · MEL · NV · SCC · VASC) — بيشتغل في المتصفح.",
      "icon": "skin",
      "navIcon": "skin",
      "tile": "tile-sand",
      "cards": [
        {
          "value": "82.3%",
          "label": "دقة مسجّلة"
        },
        {
          "value": "8",
          "label": "فئات"
        },
        {
          "value": "16 MB",
          "label": "حجم الموديل"
        }
      ],
      "soonNote": "الأداة **مسحوبة** مش تحت التطوير. بتعريف موحّد للفئة الموجبة (خبيث = MEL+BCC في HAM، وMEL+BCC+SCC في PAD؛ التهاب القرنية الشعاعي سالب في المجموعتين) الاختبار على صور موبايل حقيقية من PAD-UFES-20 (٢٢٩٨ صورة، ١٣٧٣ مريض، ما دخلتش التدريب) أدّى AUC 0.504 في ٥ تقسيمات (المدى 0.458–0.553) — يعني مستوى الصدفة. مش بنعرض أي تحليل ولا أي رقم دقة. ترجع بس لما يتوفر مجموعة صور موبايل مسماة بنفس التعريف من موقع واحد."
    },
    {
      "id": "kidney-labs",
      "route": "kidney-labs",
      "status": "live",
      "order": 7.5,
      "navLabel": "الكلى (معامل)",
      "name": "وظائف الكلى · تحاليل المعمل",
      "specialty": "الكلى",
      "short": "نسخة من موديل الكلى بتحسب eGFR من الكرياتينين والعمر وتستخدمه مع اليوريا، ومتحققة على كوهورت مستشفى تاني.",
      "icon": "pulse-heart",
      "navIcon": "heart-outline",
      "tile": "tile-mint",
      "cards": [
        {
          "value": "0.922",
          "label": "AUC خارجي (بوسطن)"
        },
        {
          "value": "0.865 / 0.828",
          "label": "استرجاع / تخصيص (متوسط ١٠ تقسيمات)"
        },
        {
          "value": "0.673",
          "label": "أدنى تخصيص في تقسيمة"
        }
      ],
      "page": {
        "title": "Shifa — وظائف الكلى · تحاليل المعمل"
      },
      "assets": [
        "models/kidney-labs/model_params.js",
        "models/kidney-labs/page.js"
      ],
      "styles": [
        "models/kidney-labs/styles.css"
      ],
      "params": "models/kidney-labs/model_params.json",
      "meta": {
        "id": "kidney-labs",
        "route": "kidney-labs",
        "name": "وظائف الكلى · تحاليل المعمل",
        "pageTitle": "تقييم احتمال ضعف وظائف الكلى من ٨ تحاليل",
        "navLabel": "الكلى (معامل)",
        "specialty": "الكلى",
        "status": "live",
        "order": 7.5,
        "icon": "pulse-heart",
        "navIcon": "heart-outline",
        "tile": "tile-mint",
        "nav": true,
        "short": "نسخة من موديل الكلى بتحسب eGFR من الكرياتينين والعمر وتستخدمه مع اليوريا، ومتحققة على كوهورت مستشفى تاني.",
        "eyebrow": "Logistic · eGFR + يوريا · تحقق خارجي",
        "lead": "املأ التحاليل اللي عندك، والنموذج يحسب eGFR من الكرياتينين والعمر ويستخدمه مع اليوريا في المتصفح. الرقم مبني على اختبار خارجي حقيقي، ومكتوب معاه حدوده.",
        "cards": [
          {
            "value": "0.922",
            "label": "AUC خارجي (بوسطن)"
          },
          {
            "value": "0.865 / 0.828",
            "label": "استرجاع / تخصيص (متوسط ١٠ تقسيمات)"
          },
          {
            "value": "0.673",
            "label": "أدنى تخصيص في تقسيمة"
          }
        ],
        "model": {
          "algorithm": "Logistic على eGFR (CKD-EPI 2021) + يوريا",
          "dataset": "UCI CKD (400 حالة) للتدريب · MIMIC-IV demo (100 مريض) للاختبار",
          "threshold": 0.5516,
          "accuracyTest": "AUC 0.922 خارجي",
          "accuracyLabel": "AUC خارجي (كوهورت بوسطن)"
        },
        "groups": [
          {
            "id": "patient",
            "label": "بيانات المريض",
            "desc": "العمر"
          },
          {
            "id": "labs",
            "label": "تحاليل الدم",
            "desc": "كرياتينين ويوريا وأملاح وصورة دم"
          }
        ],
        "fields": [
          {
            "key": "age",
            "type": "number",
            "label": "العمر",
            "en": "age",
            "group": "patient",
            "unit": "سنة",
            "min": 1,
            "max": 110,
            "placeholder": "55"
          },
          {
            "key": "sc",
            "type": "number",
            "label": "كرياتينين المصل",
            "en": "sc",
            "group": "labs",
            "unit": "mg/dL",
            "min": 0.1,
            "max": 25,
            "placeholder": "1.2",
            "step": 0.1
          },
          {
            "key": "bu",
            "type": "number",
            "label": "يوريا الدم (BUN)",
            "en": "bu",
            "group": "labs",
            "unit": "mg/dL",
            "min": 1,
            "max": 300,
            "placeholder": "36"
          },
          {
            "key": "sod",
            "type": "number",
            "label": "الصوديوم",
            "en": "sod",
            "group": "labs",
            "unit": "mEq/L",
            "min": 90,
            "max": 180,
            "placeholder": "138"
          },
          {
            "key": "pot",
            "type": "number",
            "label": "البوتاسيوم",
            "en": "pot",
            "group": "labs",
            "unit": "mEq/L",
            "min": 1,
            "max": 9,
            "placeholder": "4.2",
            "step": 0.1
          },
          {
            "key": "hemo",
            "type": "number",
            "label": "الهيموجلوبين",
            "en": "hemo",
            "group": "labs",
            "unit": "g/dL",
            "min": 1,
            "max": 22,
            "placeholder": "12.5",
            "step": 0.1
          },
          {
            "key": "wc",
            "type": "number",
            "label": "كرات الدم البيضاء",
            "en": "wc",
            "group": "labs",
            "unit": "cells/cmm",
            "min": 0.1,
            "max": 100,
            "placeholder": "8.5",
            "step": 0.1
          },
          {
            "key": "rc",
            "type": "number",
            "label": "كرات الدم الحمراء",
            "en": "rc",
            "group": "labs",
            "unit": "million/cmm",
            "min": 0.1,
            "max": 9,
            "placeholder": "4.2",
            "step": 0.1
          }
        ],
        "tabular": {
          "numeric": [
            "age",
            "bu",
            "sc",
            "sod",
            "pot",
            "hemo",
            "wc",
            "rc"
          ],
          "missingIndicators": [],
          "categorical": [],
          "inputSize": 10,
          "zeroMeansMissing": false,
          "probCaption": "احتمال ضعف وظائف الكلى",
          "positiveLabel": "احتمال مرتفع",
          "negativeLabel": "احتمال منخفض",
          "notePositive": "الموديل شايف إن الاحتمال فوق العتبة.",
          "noteNegative": "الموديل شايف إن الاحتمال تحت العتبة.",
          "limits": "التحقق الخارجي: مستشفى بوسطن (MIMIC-IV demo، ١٠٠ مريض، التشخيص بكود ICD). الموديل بيحسب eGFR من الكرياتينين والعمر بمعادلة CKD-EPI 2021 (بمعامل محايد للجنس) وبيستخدمه مع اليوريا. تحذير مهم: الـeGFR نفسه هو المعيار السريري لتعريف CKD، والتشخيص هنا كود ICD — يعني الموديل بيعيد اشتقاق جزء من التعريف، فالرقم العالي مش دليل على قدرة تشخيصية إضافية. AUC 0.922 خارجي. وعلى ١٠ تقسيمات مرضى مستقلة (العتبة من نص المرضى والتقييم على النص التاني): الاسترجاع متوسط 0.865 (أدنى 0.825)، لكن التخصيص متوسط 0.828 وأدنى قيمة 0.673 — يعني العتبة مش مستقرة على كل تقسيمة، ومفيش تقسيمة واحدة تعدّي 85/85 بشكل موثوق. مش بيشخّص ولا بيغني عن تحليل معمل حقيقي.",
          "derived": [
            {
              "name": "bu_sc",
              "op": "div",
              "a": "bu",
              "b": "sc"
            },
            {
              "name": "sc_age",
              "op": "mul_log",
              "a": "sc",
              "b": "age"
            }
          ]
        },
        "experimental": true
      }
    },
    {
      "id": "kidney",
      "route": "kidney",
      "status": "live",
      "order": 8,
      "navLabel": "الكلى",
      "name": "وظائف الكلى",
      "specialty": "الكلى",
      "short": "تقييم احتمال وجود مرض في الكلى من ١٤ قياس معملي و١٠ عوامل سريرية — بنموذج شجرة معزّزة (ONNX) بيشتغل في المتصفح.",
      "icon": "gauge",
      "navIcon": "gauge",
      "tile": "tile-lilac",
      "cards": [
        {
          "value": "99.75%",
          "label": "دقة 5-fold (مقاسة عندنا)"
        },
        {
          "value": "48",
          "label": "حقل للموديل"
        },
        {
          "value": "JS",
          "label": "الحساب في المتصفح"
        }
      ],
      "page": {
        "title": "Shifa — وظائف الكلى"
      },
      "assets": [
        "models/kidney/model_params.js",
        "models/kidney/page.js"
      ],
      "styles": [
        "models/kidney/styles.css"
      ],
      "params": "models/kidney/model_params.json",
      "meta": {
        "id": "kidney",
        "route": "kidney",
        "name": "وظائف الكلى",
        "pageTitle": "تقييم احتمال مرض في الكلى",
        "navLabel": "الكلى",
        "specialty": "الكلى",
        "status": "live",
        "order": 8,
        "icon": "gauge",
        "navIcon": "gauge",
        "tile": "tile-lilac",
        "nav": false,
        "short": "تقييم احتمال وجود مرض في الكلى من ١٤ قياس معملي و١٠ عوامل سريرية — بنموذج شجرة معزّزة (ONNX) بيشتغل في المتصفح.",
        "eyebrow": "Tree Ensemble · ONNX",
        "lead": "املأ القياسات اللي عندك، والنموذج يحسب الاحتمال في المتصفح ويطلعلك تقدير إحصائي — مش تشخيص.",
        "cards": [
          {
            "value": "99.75%",
            "label": "دقة 5-fold (مقاسة عندنا)"
          },
          {
            "value": "48",
            "label": "حقل للموديل"
          },
          {
            "value": "JS",
            "label": "الحساب في المتصفح"
          }
        ],
        "model": {
          "algorithm": "Tree Ensemble (ONNX)",
          "dataset": "Chronic Kidney Disease (UCI)",
          "threshold": 0.5,
          "accuracyTest": "99.75%",
          "accuracyLabel": "دقة 5-fold (مقاسة عندنا)",
          "limits": "قياسنا: 99.75% ± 0.50 بـ5-fold على نفس داتا UCI CKD. أول تحقق خارجي (NHANES 2021-23، 11,933 صف، المرض معرّف بـeGFR<60): AUC 0.699، استرجاع 44%، تخصيص 98.7% — يعني بيمسك أقل من نص الحالات الحقيقية. متستخدمش النتيجة لتشخيص مرض الكلى أو استبعاده."
        },
        "groups": [
          {
            "id": "basic",
            "label": "بيانات المريض",
            "desc": "العمر والضغط والبول"
          },
          {
            "id": "labs",
            "label": "تحاليل الدم",
            "desc": "سكر ويوريا وكرياتينين وصورة دم"
          },
          {
            "id": "history",
            "label": "التاريخ المرضي",
            "desc": "ضغط وسكري وأعراض"
          }
        ],
        "fields": [
          {
            "key": "age",
            "type": "number",
            "label": "العمر",
            "en": "age",
            "group": "basic",
            "unit": "سنة",
            "min": 1,
            "max": 100,
            "placeholder": "55"
          },
          {
            "key": "bp",
            "type": "number",
            "label": "ضغط الدم",
            "en": "bp",
            "group": "basic",
            "unit": "mm Hg",
            "min": 40,
            "max": 200,
            "placeholder": "80"
          },
          {
            "key": "sg",
            "type": "number",
            "label": "الكثافة النوعية للبول",
            "en": "sg",
            "group": "basic",
            "min": 1,
            "max": 1.03,
            "step": 0.001,
            "placeholder": "1.020"
          },
          {
            "key": "al",
            "type": "number",
            "label": "الألبيومين في البول",
            "en": "al",
            "group": "basic",
            "unit": "0-5",
            "min": 0,
            "max": 5,
            "step": 1,
            "placeholder": "1"
          },
          {
            "key": "su",
            "type": "number",
            "label": "السكر في البول",
            "en": "su",
            "group": "basic",
            "unit": "0-5",
            "min": 0,
            "max": 5,
            "step": 1,
            "placeholder": "0"
          },
          {
            "key": "rbc",
            "type": "choice",
            "label": "كرات الدم الحمراء في البول",
            "en": "rbc",
            "group": "basic",
            "wide": false,
            "options": [
              {
                "value": "normal",
                "label": "طبيعي"
              },
              {
                "value": "abnormal",
                "label": "غير طبيعي"
              }
            ]
          },
          {
            "key": "pc",
            "type": "choice",
            "label": "خلايا صديد في البول",
            "en": "pc",
            "group": "basic",
            "wide": false,
            "options": [
              {
                "value": "normal",
                "label": "طبيعي"
              },
              {
                "value": "abnormal",
                "label": "غير طبيعي"
              }
            ]
          },
          {
            "key": "pcc",
            "type": "choice",
            "label": "كتل صديد",
            "en": "pcc",
            "group": "basic",
            "wide": false,
            "options": [
              {
                "value": "present",
                "label": "موجود"
              },
              {
                "value": "notpresent",
                "label": "غير موجود"
              }
            ]
          },
          {
            "key": "ba",
            "type": "choice",
            "label": "بكتيريا في البول",
            "en": "ba",
            "group": "basic",
            "wide": false,
            "options": [
              {
                "value": "present",
                "label": "موجود"
              },
              {
                "value": "notpresent",
                "label": "غير موجود"
              }
            ]
          },
          {
            "key": "bgr",
            "type": "number",
            "label": "سكر الدم العشوائي",
            "en": "bgr",
            "group": "labs",
            "unit": "mg/dl",
            "min": 20,
            "max": 500,
            "placeholder": "120"
          },
          {
            "key": "bu",
            "type": "number",
            "label": "يوريا الدم",
            "en": "bu",
            "group": "labs",
            "unit": "mg/dl",
            "min": 1,
            "max": 400,
            "placeholder": "36"
          },
          {
            "key": "sc",
            "type": "number",
            "label": "الكرياتينين",
            "en": "sc",
            "group": "labs",
            "unit": "mg/dl",
            "min": 0.1,
            "max": 20,
            "step": 0.1,
            "placeholder": "1.2"
          },
          {
            "key": "sod",
            "type": "number",
            "label": "الصوديوم",
            "en": "sod",
            "group": "labs",
            "unit": "mEq/L",
            "min": 100,
            "max": 170,
            "placeholder": "137"
          },
          {
            "key": "pot",
            "type": "number",
            "label": "البوتاسيوم",
            "en": "pot",
            "group": "labs",
            "unit": "mEq/L",
            "min": 1,
            "max": 10,
            "step": 0.1,
            "placeholder": "4.4"
          },
          {
            "key": "hemo",
            "type": "number",
            "label": "الهيموجلوبين",
            "en": "hemo",
            "group": "labs",
            "unit": "g/dl",
            "min": 3,
            "max": 20,
            "step": 0.1,
            "placeholder": "15.4"
          },
          {
            "key": "pcv",
            "type": "number",
            "label": "حجم الخلايا المضغوطة",
            "en": "pcv",
            "group": "labs",
            "unit": "%",
            "min": 10,
            "max": 60,
            "placeholder": "44"
          },
          {
            "key": "wc",
            "type": "number",
            "label": "كرات الدم البيضاء",
            "en": "wc",
            "group": "labs",
            "unit": "cells",
            "min": 2000,
            "max": 27000,
            "placeholder": "7800"
          },
          {
            "key": "rc",
            "type": "number",
            "label": "كرات الدم الحمراء",
            "en": "rc",
            "group": "labs",
            "unit": "مليون",
            "min": 1,
            "max": 8,
            "step": 0.1,
            "placeholder": "5.2"
          },
          {
            "key": "htn",
            "type": "choice",
            "label": "ضغط مرتفع",
            "en": "htn",
            "group": "history",
            "wide": false,
            "options": [
              {
                "value": "yes",
                "label": "نعم"
              },
              {
                "value": "no",
                "label": "لا"
              }
            ]
          },
          {
            "key": "dm",
            "type": "choice",
            "label": "سكري",
            "en": "dm",
            "group": "history",
            "wide": false,
            "options": [
              {
                "value": "yes",
                "label": "نعم"
              },
              {
                "value": "no",
                "label": "لا"
              }
            ]
          },
          {
            "key": "cad",
            "type": "choice",
            "label": "شريان تاجي",
            "en": "cad",
            "group": "history",
            "wide": false,
            "options": [
              {
                "value": "yes",
                "label": "نعم"
              },
              {
                "value": "no",
                "label": "لا"
              }
            ]
          },
          {
            "key": "appet",
            "type": "choice",
            "label": "الشهية",
            "en": "appet",
            "group": "history",
            "wide": false,
            "options": [
              {
                "value": "good",
                "label": "كويسة"
              },
              {
                "value": "poor",
                "label": "ضعيفة"
              }
            ]
          },
          {
            "key": "pe",
            "type": "choice",
            "label": "وذمة (تورم)",
            "en": "pe",
            "group": "history",
            "wide": false,
            "options": [
              {
                "value": "yes",
                "label": "نعم"
              },
              {
                "value": "no",
                "label": "لا"
              }
            ]
          },
          {
            "key": "ane",
            "type": "choice",
            "label": "أنيميا",
            "en": "ane",
            "group": "history",
            "wide": false,
            "options": [
              {
                "value": "yes",
                "label": "نعم"
              },
              {
                "value": "no",
                "label": "لا"
              }
            ]
          }
        ],
        "tabular": {
          "numeric": [
            "age",
            "bp",
            "sg",
            "al",
            "su",
            "bgr",
            "bu",
            "sc",
            "sod",
            "pot",
            "hemo",
            "pcv",
            "wc",
            "rc"
          ],
          "missingIndicators": [
            "age",
            "bp",
            "sg",
            "al",
            "su",
            "bgr",
            "bu",
            "sc",
            "sod",
            "pot",
            "hemo",
            "pcv",
            "wc",
            "rc"
          ],
          "categorical": [
            {
              "name": "rbc",
              "categories": [
                "abnormal",
                "normal"
              ]
            },
            {
              "name": "pc",
              "categories": [
                "abnormal",
                "normal"
              ]
            },
            {
              "name": "pcc",
              "categories": [
                "notpresent",
                "present"
              ]
            },
            {
              "name": "ba",
              "categories": [
                "notpresent",
                "present"
              ]
            },
            {
              "name": "htn",
              "categories": [
                "no",
                "yes"
              ]
            },
            {
              "name": "dm",
              "categories": [
                "no",
                "yes"
              ]
            },
            {
              "name": "cad",
              "categories": [
                "no",
                "yes"
              ]
            },
            {
              "name": "appet",
              "categories": [
                "good",
                "poor"
              ]
            },
            {
              "name": "pe",
              "categories": [
                "no",
                "yes"
              ]
            },
            {
              "name": "ane",
              "categories": [
                "no",
                "yes"
              ]
            }
          ],
          "inputSize": 48,
          "zeroMeansMissing": true,
          "probCaption": "احتمال وجود مرض في الكلى",
          "positiveLabel": "احتمال مرتفع",
          "negativeLabel": "احتمال منخفض",
          "notePositive": "الموديل شايف إن الاحتمال فوق العتبة.",
          "noteNegative": "الموديل شايف إن الاحتمال تحت العتبة.",
          "limits": "قياسنا: 99.75% ± 0.50 بـ5-fold على نفس داتا UCI CKD. أول تحقق خارجي (NHANES 2021-23، 11,933 صف، المرض معرّف بـeGFR<60): AUC 0.699، استرجاع 44%، تخصيص 98.7% — يعني بيمسك أقل من نص الحالات الحقيقية. متستخدمش النتيجة لتشخيص مرض الكلى أو استبعاده."
        },
        "limits": "قياسنا: 99.75% ± 0.50 بـ5-fold على نفس داتا UCI CKD. أول تحقق خارجي (NHANES 2021-23، 11,933 صف، المرض معرّف بـeGFR<60): AUC 0.699، استرجاع 44%، تخصيص 98.7% — يعني بيمسك أقل من نص الحالات الحقيقية. متستخدمش النتيجة لتشخيص مرض الكلى أو استبعاده.",
        "experimental": true
      }
    },
    {
      "id": "liver",
      "route": "liver",
      "status": "soon",
      "order": 9,
      "navLabel": "الكبد",
      "name": "وظائف الكبد",
      "specialty": "الكبد",
      "short": "تقييم احتمال وجود مرض في الكبد من ١٠ قياسات لتحليل وظائف الكبد — بنموذج شجرة معزّزة (ONNX) بيشتغل في المتصفح.",
      "icon": "pulse-heart",
      "navIcon": "heart-outline",
      "tile": "tile-amber",
      "cards": [
        {
          "value": "0.805",
          "label": "AUC خارجي (HCV مصر)"
        },
        {
          "value": "33.6%",
          "label": "استرجاع عند تخصيص 97.9%"
        },
        {
          "value": "0.618",
          "label": "استرجاع عند تخصيص 85% · فشل في البار"
        }
      ],
      "soonNote": "مسحوبة مش تحت التطوير. التدريب على ILPD (الهند، 570 صف) والاختبار مرة واحدة على كوهورت تاني خالص (HCV مصر، 589 صف: 56 مريض و533 متبرع سليم، والحالات المشكوك فيها مستبعدة) بنفس الحقول المشتركة بس (العمر، الجنس، بيليروبين كلي، ALP، ALT، AST، ألبومين). النتيجة: AUC 0.805، استرجاع 33.6% (19/56، CI 22.9-47.0) عند تخصيص 97.9% (522/533، CI 96.3-98.8)، واسترجاع 61.8% عند تخصيص 85% — أقل من البار (85/85). السبب: فرق الانتشار وتركيبة الحالات (ILPD 71% إيجابي مقابل 9.5% في HCV)."
    }
  ]
};
