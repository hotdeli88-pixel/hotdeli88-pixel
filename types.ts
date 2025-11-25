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
  viewRotation: { x: number; y: number }; // For 3D mode: x (tilt), y (spin)
}

export type DimensionMode = '2D' | '3D';

export enum SimulationType {
  // 2D Shapes
  RECTANGLE = 'RECTANGLE',   // Becomes Parallelogram when sheared
  TRIANGLE = 'TRIANGLE',     // Oblique Triangle
  SEMI_CIRCLE = 'SEMI_CIRCLE', // Semi-circle area
  
  // 3D Shapes
  PRISM = 'PRISM',           // Cylinder, Rectangular Prism
  PYRAMID = 'PYRAMID',       // Cone, Pyramid
  HEMISPHERE = 'HEMISPHERE'  // Hemisphere
}