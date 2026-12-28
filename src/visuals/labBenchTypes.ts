export interface LabControlSlider {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface LabPresetBtn {
  label: string;
  values: Record<string, number>;
}

export interface LabMeterReading {
  label: string;
  value: string;
  tone?: 'normal' | 'gold' | 'green' | 'red' | 'blue';
}
