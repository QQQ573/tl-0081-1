export interface ExtractionPoint {
  time: number;
  temperature: number;
  flavorIndex: number;
  bitterness: number;
}

export interface OriginData {
  id: string;
  name: string;
  color: string;
  standardTemp: number;
  standardTime: number;
  points: ExtractionPoint[];
}

export interface ControlPoint {
  originId: string;
  timeOffset: number;
}

export interface PredictionResult {
  originId: string;
  predictedTime: number;
  predictedFlavor: number;
  predictedBitterness: number;
}

export interface ChartDimensions {
  width: number;
  height: number;
  margin: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}
