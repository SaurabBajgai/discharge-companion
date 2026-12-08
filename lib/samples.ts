/**
 * Sample letters. Both are made up. No real patient, doctor or hospital.
 */

import type { Locale } from "./locale.ts";

const UK = `Discharge Summary: Internal Medicine

Patient: Mr. X (fictional sample)
Ward: 4, Acute Medicine        Consultant: Dr. Y (fictional)
Follow-up: Nurse-led review in 3 weeks, community phlebotomy monthly.

Presenting complaint: Four-day history of increasing confusion, reduced oral intake and two witnessed falls at home, found by his wife on the morning of admission.

Background: Atrial fibrillation on anticoagulation, type 2 diabetes on insulin, CKD3 with recurrent falls and one prior admission under the orthogeriatric team.

Diagnosis: Delirium secondary to urinary sepsis against a background of dehydration; sepsis screen negative (CRP 24) and blood cultures to date have produced no growth.

Management: Intravenous antibiotics for 48 hours, stepped down to oral co-amoxiclav 625mg TDS for a further 5 days, with oral fluids encouraged between meals and physiotherapy for mobility retraining, at this stage mobilising with the assistance of one person and reviewed twice daily by the therapy team.

On discharge: Apyrexic for 72 hours, haemodynamically stable, and oxygen saturations of 96% on room air with no focal neurology demonstrated on examination throughout the admission.

Plan: Community phlebotomy for FBC, U&E and INR monitoring, glucose monitoring QDS with insulin doses as per the current regimen, and if the confusion recurs escalate via the GP in the first instance.

Noted red flags: fever, rigors, reduced urine output or further falls.

Discharged on: co-amoxiclav, warfarin at a dose per the latest INR, gliclazide and furosemide 40mg mane.`;

const US = `Discharge Summary: Hospital Medicine

Patient: Ms. Z (fictional sample)
Attending: Dr. Q, hospitalist (fictional)
Follow-up: Follow up with PCP in 1 week. Outpatient cardiology in 4 weeks.

Hospital course: Admitted via the ER with three days of worsening dyspnea and bilateral lower extremity edema. Found to have an acute CHF exacerbation in the setting of AFib with rapid ventricular response; diuresed with IV Lasix and rate controlled, with improvement in symptoms by hospital day 3.

Diagnoses: CHF exacerbation, atrial fibrillation, hypertension, CKD3, COPD.

Condition at discharge: Afebrile, hemodynamically stable, ambulating with a walker, oxygen saturations 95% on room air.

Plan: Daily weights; call PCP if weight increases by more than 3 lb in a day or 5 lb in a week. BMP in 1 week to monitor creatinine and electrolytes. Continue PT/OT through home health. NPO after midnight before the outpatient echocardiogram.

Discharge medications: furosemide 40 mg PO BID, apixaban 5 mg PO BID, metoprolol 25 mg PO BID, acetaminophen 650 mg PO q6h PRN pain.

Return precautions: Return to the ER or call 911 for chest pain, worsening shortness of breath, or fainting.`;

export const SAMPLES: Record<Locale, string> = { uk: UK, us: US };
