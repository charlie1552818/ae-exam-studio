import type { VisualQuestionInput } from '../utils/questionVisualAnalyzer';
import { AeAnalogLabShell } from '../visuals/AeAnalogLabShell';
import { mapQuestionToEChartsPlate } from '../visuals/mapQuestionToPlate';

interface QuestionVisualStudioProps {
  question: VisualQuestionInput;
  compact?: boolean;
  bare?: boolean;
}

export function QuestionVisualStudio({
  question,
  compact = false,
  bare = false,
}: QuestionVisualStudioProps) {
  const plateId = mapQuestionToEChartsPlate(question);
  const height = compact ? 260 : 310;

  if (bare) {
    return <AeAnalogLabShell key={`${question.id}-${plateId}`} plateId={plateId} height={height} />;
  }

  return (
    <section className="qviz-echarts-wrap" aria-label="高精度交互仿真可视化实验台">
      <AeAnalogLabShell key={`${question.id}-${plateId}`} plateId={plateId} height={height} />
    </section>
  );
}
