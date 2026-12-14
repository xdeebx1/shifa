/* مستخرج من model.joblib — متولّد آليًا، متعدّلوش يدوي */
window.ShifaModelParams = window.ShifaModelParams || {};
window.ShifaModelParams.diabetes = {
  "features": [
    "Age",
    "Gender",
    "Polyuria",
    "Polydipsia",
    "sudden weight loss",
    "weakness",
    "Polyphagia",
    "Genital thrush",
    "visual blurring",
    "Itching",
    "Irritability",
    "delayed healing",
    "partial paresis",
    "muscle stiffness",
    "Alopecia",
    "Obesity"
  ],
  "transformed_order": [
    "Gender",
    "Polyuria",
    "Polydipsia",
    "sudden weight loss",
    "weakness",
    "Polyphagia",
    "Genital thrush",
    "visual blurring",
    "Itching",
    "Irritability",
    "delayed healing",
    "partial paresis",
    "muscle stiffness",
    "Alopecia",
    "Obesity",
    "Age"
  ],
  "categories": {
    "Gender": [
      "Female",
      "Male"
    ],
    "symptoms": [
      [
        "No",
        "Yes"
      ],
      [
        "No",
        "Yes"
      ],
      [
        "No",
        "Yes"
      ],
      [
        "No",
        "Yes"
      ],
      [
        "No",
        "Yes"
      ],
      [
        "No",
        "Yes"
      ],
      [
        "No",
        "Yes"
      ],
      [
        "No",
        "Yes"
      ],
      [
        "No",
        "Yes"
      ],
      [
        "No",
        "Yes"
      ],
      [
        "No",
        "Yes"
      ],
      [
        "No",
        "Yes"
      ],
      [
        "No",
        "Yes"
      ],
      [
        "No",
        "Yes"
      ]
    ]
  },
  "symptom_features": [
    "Polyuria",
    "Polydipsia",
    "sudden weight loss",
    "weakness",
    "Polyphagia",
    "Genital thrush",
    "visual blurring",
    "Itching",
    "Irritability",
    "delayed healing",
    "partial paresis",
    "muscle stiffness",
    "Alopecia",
    "Obesity"
  ],
  "class_log_prior": [
    -1.1687441124421918,
    -0.3721613446340042
  ],
  "feature_log_prob": [
    [
      -0.16251892949777424,
      -2.5902671654458262,
      -2.7725887222397807,
      -1.8971199848858809,
      -0.6443570163905128,
      -1.437587655507441,
      -1.8971199848858809,
      -1.2039728043259355,
      -0.6443570163905128,
      -2.1848020573376616,
      -0.7711087220296569,
      -1.6739764335716711,
      -1.1631508098056806,
      -0.693147180559945,
      -1.9841313618755105,
      -0.012578782206859707
    ],
    [
      -0.6214911916535106,
      -0.31275571000389757,
      -0.3689954283267731,
      -0.6214911916535106,
      -0.38566248081198484,
      -0.5596157879354227,
      -1.1217347060889642,
      -0.6761496041913748,
      -0.6988778552689308,
      -1.005902890563843,
      -0.6649763035932494,
      -0.5696661237889247,
      -0.8472978603872043,
      -1.213542255342087,
      -1.609437912434101,
      -0.005730674708985362
    ]
  ],
  "classes": [
    0,
    1
  ],
  "binarize": 0.0,
  "threshold": 0.101,
  "classes_map": {
    "0": "Negative",
    "1": "Positive"
  },
  "trained_on": "UCI 529 early stage diabetes, 251 rows after drop_duplicates"
};
