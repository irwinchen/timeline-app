export type Category = 
  | "Oral"
  | "Writing"
  | "Print"
  | "Visual"
  | "Audio"
  | "Electronic"
  | "Broadcast"
  | "Digital"
  | "Infrastructure";

export interface Technology {
  id: string;
  Watershed: string;
  Category: Category;
  Year_Numeric: number;
  Speed_MPH: number;
  Access_Pop_Percent: number;
  Description: string;
  // Optional fields for enhanced features
  image_url?: string;
  details?: string;
  Impact?: string;
  Evolution?: string;
}

export interface TimePoint {
  year: number;
  value: number;
}

export interface ProcessedTechnology extends Technology {
  series: TimePoint[];
}

export interface DeclineInfo {
  declineStart: number;
  declineYears: number;
  endYear: number;
  gradient: boolean;
  fadeOpacity: number;
}

export interface ExternalEvent {
  id: string;
  title: string;
  year: number;
  description: string;
}
