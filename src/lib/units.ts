export type UnitDef={label:string;factor:number};
export const unitGroups:Record<string,Record<string,UnitDef>>={
 "Length":{mm:{label:"Millimetre (mm)",factor:.001},cm:{label:"Centimetre (cm)",factor:.01},m:{label:"Metre (m)",factor:1},km:{label:"Kilometre (km)",factor:1000},in:{label:"Inch (in)",factor:.0254},ft:{label:"Foot (ft)",factor:.3048},yd:{label:"Yard (yd)",factor:.9144},mi:{label:"Mile (mi)",factor:1609.344}},
 "Weight":{mcg:{label:"Microgram (mcg)",factor:.000001},mg:{label:"Milligram (mg)",factor:.001},g:{label:"Gram (g)",factor:1},kg:{label:"Kilogram (kg)",factor:1000},oz:{label:"Ounce (oz)",factor:28.349523125},lb:{label:"Pound (lb)",factor:453.59237}},
 "Pressure":{Pa:{label:"Pascal (Pa)",factor:1},kPa:{label:"Kilopascal (kPa)",factor:1000},mmHg:{label:"Millimetre of mercury (mmHg)",factor:133.322387415},cmH2O:{label:"Centimetre water (cmH₂O)",factor:98.0665},mmH2O:{label:"Millimetre water (mmH₂O)",factor:9.80665},bar:{label:"Bar",factor:100000},psi:{label:"PSI",factor:6894.757293}},
 "Volume":{uL:{label:"Microlitre (µL)",factor:.000001},mL:{label:"Millilitre (mL)",factor:.001},dL:{label:"Decilitre (dL)",factor:.1},L:{label:"Litre (L)",factor:1},tsp:{label:"Teaspoon (US)",factor:.004928921594},tbsp:{label:"Tablespoon (US)",factor:.01478676478},floz:{label:"Fluid ounce (US)",factor:.02957352956},cup:{label:"Cup (US)",factor:.2365882365}}
};
export const labAnalytes:Record<string,{name:string;mw:number;valence:number}>={
 glucose:{name:"Glucose",mw:180.156,valence:0},
 urea:{name:"Urea",mw:60.06,valence:0},
 bun:{name:"BUN (as nitrogen)",mw:28.014,valence:0},
 creatinine:{name:"Creatinine",mw:113.12,valence:0},
 cholesterol:{name:"Cholesterol",mw:386.65,valence:0},
 uric:{name:"Uric acid",mw:168.11,valence:0},
 bilirubin:{name:"Bilirubin",mw:584.66,valence:0},
 sodium:{name:"Sodium",mw:22.989,valence:1},
 potassium:{name:"Potassium",mw:39.098,valence:1},
 calcium:{name:"Calcium",mw:40.078,valence:2},
 magnesium:{name:"Magnesium",mw:24.305,valence:2}
};
export function convertStandard(value:number,group:string,from:string,to:string){
 if (!Number.isFinite(value) || value < 0) throw new Error("Enter a finite, non-negative value.");
 const units=unitGroups[group];if(!units||!units[from]||!units[to])throw new Error("Select valid units from the same category.");
 return value*units[from].factor/units[to].factor;
}
export function convertLab(value:number,analyte:string,from:string,to:string){
 if (!Number.isFinite(value) || value < 0) throw new Error("Enter a finite, non-negative laboratory value.");
 const item=labAnalytes[analyte];if(!item)throw new Error("Choose a laboratory analyte.");
 // mEq/L is meaningful here only for ionic electrolytes with a defined valence.
 if ((from === "mEq/L" || to === "mEq/L") && item.valence <= 0) {
  throw new Error("mEq/L conversion is only supported for electrolytes with a defined ionic valence (Na, K, Ca, Mg). Choose a molar unit for this analyte.");
 }
 // Convert to mmol/L as the common intermediate unit.
 let mmol:number;
 if(from==="mmol/L")mmol=value;
 else if(from==="µmol/L")mmol=value/1000;
 else if(from==="mg/dL")mmol=value*10/item.mw;
 else if(from==="mg/L")mmol=value/item.mw;
 else if(from==="mEq/L")mmol=value/item.valence;
 else throw new Error("Unsupported source unit.");
 if(to==="mmol/L")return mmol;
 if(to==="µmol/L")return mmol*1000;
 if(to==="mg/dL")return mmol*item.mw/10;
 if(to==="mg/L")return mmol*item.mw;
 if(to==="mEq/L")return mmol*item.valence;
 throw new Error("Unsupported target unit.");
}
