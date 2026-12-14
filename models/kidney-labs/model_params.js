/* موديل الكلى الموحّد — Logistic على eGFR (CKD-EPI 2021) + اليوريا · معايرة على نص مرضى كوهورت مستشفى خارجي */
window.ShifaModelParams = window.ShifaModelParams || {};
window.ShifaModelParams["kidney-labs"] = {"linear": {"scIdx": 2, "ageIdx": 0, "buIdx": 1, "coef": [-0.05553, 0.01235], "intercept": 3.11839, "threshold": 0.5516, "egfr": "CKD-EPI 2021 sex-neutral (kappa 0.8)", "calibration": "patient-disjoint half of MIMIC-IV patients (seed 0)"}};
