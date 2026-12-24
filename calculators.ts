export type Field = { key:string; label:string; unit?:string; hint?:string; defaultValue?:number };
export type Calc = { id:string; name:string; category:string; desc:string; fields:Field[]; formula:string; run:(v:Record<string,number>)=>string; note?:string };
const f=(key:string,label:string,unit?:string,hint?:string):Field=>({key,label,unit,hint});
const n=(v:Record<string,number>,k:string)=>v[k]??0;
const fmt=(x:number,d=2)=>Number.isFinite(x)?x.toFixed(d):"Check inputs";
export const calcs:Calc[]=[
{id:"dose",name:"Drug dose",category:"Drug & infusion",desc:"Required dose = desired ÷ available × quantity.",fields:[f("d","Desired dose","mg"),f("h","Dose on hand","mg"),f("q","Quantity supplied","mL/tablets")],formula:"D ÷ H × Q",run:v=>`${fmt(n(v,"d")/n(v,"h")*n(v,"q"))} mL / units`,note:"Ensure desired and available doses use the same units."},
{id:"weightdose",name:"Weight-based dose",category:"Drug & infusion",desc:"Dose per kilogram multiplied by body weight.",fields:[f("dose","Ordered dose","mg/kg"),f("kg","Weight","kg")],formula:"mg/kg × kg",run:v=>`${fmt(n(v,"dose")*n(v,"kg"))} mg`},
{id:"drops",name:"IV drops/min",category:"Drug & infusion",desc:"Manual gravity infusion rate.",fields:[f("vol","Volume","mL"),f("factor","Drop factor","gtt/mL"),f("time","Time","minutes")],formula:"(Volume × drop factor) ÷ time",run:v=>`${fmt(n(v,"vol")*n(v,"factor")/n(v,"time"))} gtt/min`},
{id:"mlhr",name:"IV pump rate",category:"Drug & infusion",desc:"Volumetric pump rate.",fields:[f("vol","Volume","mL"),f("hours","Time","hours")],formula:"Volume ÷ hours",run:v=>`${fmt(n(v,"vol")/n(v,"hours"))} mL/hr`},
{id:"parkland",name:"Parkland burn formula",category:"Emergency & critical care",desc:"Fluid estimate using selected coefficient and %TBSA.",fields:[f("kg","Weight","kg"),f("tbsa","Burn area","% TBSA"),f("coef","Coefficient","mL/kg/%TBSA","2 adult thermal; 4 only when directed by applicable protocol")],formula:"Coefficient × kg × %TBSA",run:v=>{const total=n(v,"coef")*n(v,"kg")*n(v,"tbsa");return `${fmt(total,0)} mL total; first 8 hr: ${fmt(total/2,0)} mL; next 16 hr: ${fmt(total/2,0)} mL`},note:"Timing is counted from time of burn, not arrival. Electrical and pediatric burn resuscitation require specialist protocols; do not assume 4 is universally appropriate."},
{id:"ef",name:"Ejection fraction",category:"Cardiac",desc:"Left ventricular ejection fraction estimate.",fields:[f("edv","End-diastolic volume","mL"),f("esv","End-systolic volume","mL")],formula:"(EDV − ESV) ÷ EDV × 100",run:v=>`${fmt((n(v,"edv")-n(v,"esv"))/n(v,"edv")*100)} %`},
{id:"sv",name:"Stroke volume",category:"Cardiac",desc:"Volume ejected per beat.",fields:[f("edv","EDV","mL"),f("esv","ESV","mL")],formula:"EDV − ESV",run:v=>`${fmt(n(v,"edv")-n(v,"esv"))} mL/beat`},
{id:"co",name:"Cardiac output",category:"Cardiac",desc:"Heart rate multiplied by stroke volume.",fields:[f("hr","Heart rate","beats/min"),f("sv","Stroke volume","mL/beat")],formula:"HR × SV",run:v=>`${fmt(n(v,"hr")*n(v,"sv")/1000)} L/min`},
{id:"map",name:"Mean arterial pressure",category:"Cardiac",desc:"Approximation at a regular heart rate.",fields:[f("sbp","Systolic BP","mmHg"),f("dbp","Diastolic BP","mmHg")],formula:"(SBP + 2 × DBP) ÷ 3",run:v=>`${fmt((n(v,"sbp")+2*n(v,"dbp"))/3)} mmHg`},
{id:"bmi",name:"BMI",category:"General & body measurements",desc:"Body mass index.",fields:[f("kg","Weight","kg"),f("m","Height","metres")],formula:"kg ÷ m²",run:v=>`${fmt(n(v,"kg")/(n(v,"m")**2))} kg/m²`},
{id:"bsa",name:"BSA (Mosteller)",category:"General & body measurements",desc:"Body surface area estimate.",fields:[f("cm","Height","cm"),f("kg","Weight","kg")],formula:"√(cm × kg ÷ 3600)",run:v=>`${fmt(Math.sqrt(n(v,"cm")*n(v,"kg")/3600))} m²`},
{id:"clark",name:"Clark's rule",category:"Pediatric",desc:"Historical weight-based estimate; not a substitute for pediatric dosing references.",fields:[f("lb","Weight","lb"),f("adult","Adult dose","mg")],formula:"(lb ÷ 150) × adult dose",run:v=>`${fmt(n(v,"lb")/150*n(v,"adult"))} mg`,note:"Do not use as a prescribing rule. Verify pediatric dose using current drug-specific references and maximum dose."},
{id:"young",name:"Young's rule",category:"Pediatric",desc:"Historical age-based estimate.",fields:[f("age","Age","years"),f("adult","Adult dose","mg")],formula:"age ÷ (age + 12) × adult dose",run:v=>`${fmt(n(v,"age")/(n(v,"age")+12)*n(v,"adult"))} mg`,note:"Not recommended for clinical pediatric prescribing. Use validated age/weight-based drug references."},
{id:"dilution",name:"Dilution",category:"Drug & infusion",desc:"Solve for final volume using C₁V₁ = C₂V₂.",fields:[f("c1","Stock concentration C₁",""),f("v1","Stock volume V₁","mL"),f("c2","Target concentration C₂","")],formula:"V₂ = C₁ × V₁ ÷ C₂",run:v=>`${fmt(n(v,"c1")*n(v,"v1")/n(v,"c2"))} mL final volume`,note:"Concentration units must match."},
{id:"urine",name:"Urine output",category:"Renal & laboratory",desc:"Hourly urine output normalized by weight.",fields:[f("ml","Urine volume","mL"),f("kg","Weight","kg"),f("hr","Duration","hours")],formula:"mL ÷ kg ÷ hr",run:v=>`${fmt(n(v,"ml")/n(v,"kg")/n(v,"hr"))} mL/kg/hr`},
{id:"minute",name:"Minute ventilation",category:"Respiratory",desc:"Total expired volume per minute estimate.",fields:[f("vt","Tidal volume","mL"),f("rr","Respiratory rate","/min")],formula:"VT × RR",run:v=>`${fmt(n(v,"vt")*n(v,"rr")/1000)} L/min`},
{id:"alveolar",name:"Alveolar ventilation",category:"Respiratory",desc:"Estimated alveolar ventilation.",fields:[f("vt","Tidal volume","mL"),f("vd","Dead space","mL"),f("rr","Respiratory rate","/min")],formula:"(VT − VD) × RR",run:v=>`${fmt((n(v,"vt")-n(v,"vd"))*n(v,"rr")/1000)} L/min`},
{id:"anion",name:"Anion gap",category:"Renal & laboratory",desc:"Without potassium.",fields:[f("na","Sodium","mmol/L"),f("cl","Chloride","mmol/L"),f("hco3","Bicarbonate","mmol/L")],formula:"Na − (Cl + HCO₃)",run:v=>`${fmt(n(v,"na")-(n(v,"cl")+n(v,"hco3")))} mmol/L`},
{id:"pulse",name:"Pulse pressure",category:"Cardiac",desc:"Difference between systolic and diastolic pressure.",fields:[f("sbp","SBP","mmHg"),f("dbp","DBP","mmHg")],formula:"SBP − DBP",run:v=>`${fmt(n(v,"sbp")-n(v,"dbp"))} mmHg`},
{id:"infusionmcg",name:"Infusion rate (mcg/kg/min)",category:"Drug & infusion",desc:"Calculate pump rate for a weight-based infusion.",fields:[f("dose","Ordered dose","mcg/kg/min"),f("kg","Weight","kg"),f("conc","Concentration","mcg/mL")],formula:"(dose × kg × 60) ÷ concentration",run:v=>`${fmt(n(v,"dose")*n(v,"kg")*60/n(v,"conc"))} mL/hr`},
{id:"infusionhr",name:"Infusion rate (dose/hr)",category:"Drug & infusion",desc:"Dose per hour divided by concentration per mL.",fields:[f("dose","Ordered dose","mg/hr or units/hr"),f("conc","Concentration","mg/mL or units/mL")],formula:"Ordered dose/hr ÷ concentration",run:v=>`${fmt(n(v,"dose")/n(v,"conc"))} mL/hr`,note:"Dose and concentration units must be identical (mg with mg, units with units)."},
{id:"concentration",name:"Drug concentration",category:"Drug & infusion",desc:"Convert total drug amount to mcg/mL.",fields:[f("mg","Total drug","mg"),f("vol","Total volume","mL")],formula:"(Total mg × 1000) ÷ volume",run:v=>`${fmt(n(v,"mg")*1000/n(v,"vol"))} mcg/mL`},
{id:"shock",name:"Shock index",category:"Emergency & critical care",desc:"Heart rate divided by systolic pressure.",fields:[f("hr","Heart rate","bpm"),f("sbp","SBP","mmHg")],formula:"HR ÷ SBP",run:v=>fmt(n(v,"hr")/n(v,"sbp"))},
{id:"cpp",name:"Cerebral perfusion pressure",category:"Emergency & critical care",desc:"Uses MAP and ICP.",fields:[f("map","MAP","mmHg"),f("icp","ICP","mmHg")],formula:"MAP − ICP",run:v=>`${fmt(n(v,"map")-n(v,"icp"))} mmHg`},
{id:"correctna",name:"Corrected sodium",category:"Renal & laboratory",desc:"Hyperglycemia correction using 1.6 mmol/L per 100 mg/dL glucose above 100.",fields:[f("na","Measured sodium","mmol/L"),f("glu","Glucose","mg/dL")],formula:"Na + 0.016 × (glucose − 100)",run:v=>`${fmt(n(v,"na")+0.016*(n(v,"glu")-100))} mmol/L`,note:"Correction factor varies in marked hyperglycemia; interpret clinically."},
{id:"correctca",name:"Corrected calcium",category:"Renal & laboratory",desc:"Albumin correction in conventional units.",fields:[f("ca","Measured calcium","mg/dL"),f("alb","Albumin","g/dL")],formula:"Ca + 0.8 × (4.0 − albumin)",run:v=>`${fmt(n(v,"ca")+0.8*(4-n(v,"alb")))} mg/dL`,note:"Estimate only; ionized calcium is preferred when clinically indicated."},
{id:"osm",name:"Serum osmolality",category:"Renal & laboratory",desc:"Calculated estimate using conventional units.",fields:[f("na","Sodium","mmol/L"),f("glu","Glucose","mg/dL"),f("bun","BUN","mg/dL")],formula:"2Na + glucose/18 + BUN/2.8",run:v=>`${fmt(2*n(v,"na")+n(v,"glu")/18+n(v,"bun")/2.8)} mOsm/kg`},
{id:"water",name:"Free water deficit",category:"Renal & laboratory",desc:"Uses estimated total body water (TBW) in litres.",fields:[f("tbw","Total body water","L"),f("na","Current sodium","mmol/L")],formula:"TBW × [(Na ÷ 140) − 1]",run:v=>`${fmt(n(v,"tbw")*(n(v,"na")/140-1))} L`,note:"TBW estimate and correction rate require clinician assessment; avoid rapid sodium correction."},
{id:"winter",name:"Winter's formula",category:"Respiratory",desc:"Expected compensatory PaCO₂ in metabolic acidosis.",fields:[f("hco3","Bicarbonate","mmol/L")],formula:"1.5 × HCO₃ + 8 ± 2",run:v=>`${fmt(1.5*n(v,"hco3")+8)} ± 2 mmHg`},
{id:"pf",name:"P/F ratio",category:"Respiratory",desc:"PaO₂ divided by FiO₂ entered as decimal.",fields:[f("pao2","PaO₂","mmHg"),f("fio2","FiO₂","decimal e.g. 0.21")],formula:"PaO₂ ÷ FiO₂",run:v=>fmt(n(v,"pao2")/n(v,"fio2"),0),note:"Enter FiO₂ as a decimal, not a percentage."},
{id:"cylinder",name:"O₂ cylinder duration",category:"Respiratory",desc:"Estimated duration using cylinder factor.",fields:[f("psi","Cylinder pressure","PSI"),f("factor","Tank factor","L/PSI"),f("flow","Flow rate","L/min")],formula:"[(PSI − 200) × tank factor] ÷ flow",run:v=>`${fmt((n(v,"psi")-200)*n(v,"factor")/n(v,"flow"),0)} minutes`,note:"Tank factors vary by cylinder type. Confirm the correct local factor and reserve pressure."},
{id:"maintenance",name:"Maintenance fluids (4-2-1)",category:"Pediatric",desc:"Hourly maintenance estimate by weight bands.",fields:[f("kg","Weight","kg")],formula:"4 mL/kg first 10 kg + 2 next 10 kg + 1 thereafter",run:v=>{let w=n(v,"kg");return `${fmt(Math.min(w,10)*4+Math.max(0,Math.min(w-10,10))*2+Math.max(0,w-20))} mL/hr`},note:"Estimate only. Clinical fluid choice, deficit, ongoing losses and daily limits require assessment."},
{id:"ett",name:"Pediatric ET tube size",category:"Pediatric",desc:"Age-based estimated internal diameter.",fields:[f("age","Age","years")],formula:"Uncuffed: age/4 + 4; cuffed: subtract 0.5",run:v=>`Uncuffed ${fmt(n(v,"age")/4+4,1)} mm; cuffed ${fmt(n(v,"age")/4+3.5,1)} mm`,note:"Estimate only. Have adjacent sizes available and confirm placement clinically."},
{id:"pweight",name:"Pediatric estimated weight",category:"Pediatric",desc:"Age-based estimate for ages 1–10 years.",fields:[f("age","Age","years")],formula:"(Age + 4) × 2",run:v=>`${fmt((n(v,"age")+4)*2,1)} kg`,note:"Use measured weight whenever possible; age formula is a rough estimate."},
{id:"crcl",name:"Creatinine clearance",category:"Renal & laboratory",desc:"Cockcroft–Gault estimate.",fields:[f("age","Age","years"),f("kg","Weight","kg"),f("cr","Serum creatinine","mg/dL"),f("female","Female correction","0 or 1","Enter 1 to apply ×0.85")],formula:"[(140 − age) × kg] ÷ (72 × Cr) × 0.85 if female",run:v=>`${fmt((140-n(v,"age"))*n(v,"kg")/(72*n(v,"cr"))*(n(v,"female")?0.85:1))} mL/min`,note:"Choice of weight and equation limitations matter; not reliable in rapidly changing renal function."},
{id:"qtc",name:"Corrected QT (Bazett)",category:"Cardiac",desc:"QT and RR must be in seconds.",fields:[f("qt","QT interval","seconds"),f("rr","RR interval","seconds")],formula:"QT ÷ √RR",run:v=>`${fmt(n(v,"qt")/Math.sqrt(n(v,"rr")),3)} seconds`,note:"Bazett may over/under-correct at extremes of heart rate; clinician interpretation required."}
];


/** Validate calculator inputs before running formulas that contain divisors or clinical bounds. */
export function validateCalcInputs(id: string, v: Record<string, number>): string | null {
  if (Object.values(v).some((value) => !Number.isFinite(value))) return "Enter a valid number in every field.";
  if (Object.values(v).some((value) => value < 0)) return "Negative values are not valid for these measurements.";
  const positive = (...keys: string[]) => keys.every((key) => (v[key] ?? 0) > 0);
  switch (id) {
    case "dose": if (!positive("d", "h", "q")) return "Desired dose, dose on hand and supplied quantity must be greater than zero."; break;
    case "weightdose": if (!positive("dose", "kg")) return "Ordered dose and weight must be greater than zero."; break;
    case "drops": if (!positive("vol", "factor", "time")) return "Volume, drop factor and time must be greater than zero."; break;
    case "mlhr": if (!positive("vol", "hours")) return "Volume and time must be greater than zero."; break;
    case "parkland": if (!positive("kg", "tbsa", "coef") || (v.tbsa ?? 0) > 100) return "Enter positive weight, TBSA greater than 0 and up to 100%, and a positive coefficient."; break;
    case "ef": if (!positive("edv") || (v.esv ?? 0) > (v.edv ?? 0)) return "EDV must be greater than zero and ESV cannot exceed EDV."; break;
    case "sv": if (!positive("edv") || (v.edv ?? 0) < (v.esv ?? 0)) return "EDV must be greater than zero and greater than or equal to ESV."; break;
    case "co": if (!positive("hr", "sv")) return "Heart rate and stroke volume must be greater than zero."; break;
    case "map": if (!positive("sbp", "dbp") || (v.sbp ?? 0) < (v.dbp ?? 0)) return "Enter valid blood pressure values (SBP must be at least DBP)."; break;
    case "bmi": if (!positive("kg", "m")) return "Weight and height must be greater than zero."; break;
    case "bsa": if (!positive("cm", "kg")) return "Height and weight must be greater than zero."; break;
    case "clark": if (!positive("lb", "adult")) return "Weight and adult dose must be greater than zero."; break;
    case "young": if (!positive("adult") || (v.age ?? 0) < 1 || (v.age ?? 0) > 12) return "Young’s rule is a historical estimate intended for ages 1–12 years; do not use it for prescribing."; break;
    case "dilution": if (!positive("c1", "v1", "c2")) return "Stock concentration, stock volume and target concentration must be greater than zero."; break;
    case "urine": if (!positive("kg", "hr")) return "Weight and duration must be greater than zero."; break;
    case "minute": if (!positive("vt", "rr")) return "Tidal volume and respiratory rate must be greater than zero."; break;
    case "alveolar": if (!positive("vt", "rr") || (v.vd ?? 0) > (v.vt ?? 0)) return "Respiratory rate must be positive and dead space cannot exceed tidal volume."; break;
    case "infusionmcg": if (!positive("dose", "kg", "conc")) return "Ordered dose, weight and concentration must be greater than zero."; break;
    case "infusionhr": if (!positive("dose", "conc")) return "Ordered dose and concentration must be greater than zero."; break;
    case "concentration": if (!positive("mg", "vol")) return "Drug mass and final volume must be greater than zero."; break;
    case "anion": if (!positive("na", "cl", "hco3")) return "Sodium, chloride and bicarbonate must be greater than zero."; break;
    case "pulse": if (!positive("sbp", "dbp") || (v.sbp ?? 0) < (v.dbp ?? 0)) return "Enter valid blood pressure values (SBP must be at least DBP)."; break;
    case "shock": if (!positive("hr", "sbp")) return "Heart rate and systolic pressure must be greater than zero."; break;
    case "cpp": if (!positive("map")) return "MAP must be greater than zero."; break;
    case "correctna": if (!positive("na", "glu")) return "Measured sodium must be greater than zero."; break;
    case "correctca": if (!positive("ca", "alb")) return "Albumin must be greater than zero."; break;
    case "osm": if (!positive("na")) return "Sodium must be greater than zero."; break;
    case "water": if (!positive("tbw", "na") || (v.na ?? 0) <= 140) return "Enter positive total body water and sodium above 140 mmol/L for a free-water deficit estimate."; break;
    case "winter": if (!positive("hco3")) return "Bicarbonate must be greater than zero."; break;
    case "pf": if ((v.fio2 ?? 0) < 0.21 || (v.fio2 ?? 0) > 1 || (v.pao2 ?? 0) <= 0) return "Enter FiO₂ as a decimal from 0.21 to 1.0 and a positive PaO₂."; break;
    case "cylinder": if (!positive("factor", "flow") || (v.psi ?? 0) <= 200) return "Enter a positive tank factor and flow, and cylinder pressure above the 200 PSI reserve."; break;
    case "maintenance": if (!positive("kg")) return "Weight must be greater than zero."; break;
    case "ett": if ((v.age ?? 0) < 2 || (v.age ?? 0) > 18) return "This age-based ET-tube estimate is intended for children aged 2–18 years; use an age/size-appropriate airway reference for younger children."; break;
    case "pweight": if ((v.age ?? 0) < 1 || (v.age ?? 0) > 10) return "This estimate is intended for ages 1–10 years."; break;
    case "crcl": if ((v.age ?? 0) < 18 || (v.age ?? 0) > 120 || !positive("kg", "cr") || ![0, 1].includes(v.female ?? -1)) return "Cockcroft–Gault is an adult estimate: enter age 18–120 years, positive weight and creatinine, and female correction as 0 or 1."; break;
    case "qtc": if (!positive("qt", "rr")) return "QT and RR intervals must be greater than zero."; break;
  }
  return null;
}
