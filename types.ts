export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface VizState {
  sliceCount: number;
  shearFactor: number; // -1 to 1
  shapeWidth: number;
  shapeHeight: number;
}

export enum SimulationType {
  PRISM = 'PRISM',       // Cylinder, Rectangular Prism
  PYRAMID = 'PYRAMID',   // Cone, Pyramid
  HEMISPHERE = 'HEMISPHERE' // Hemisphere, Sphere part
}