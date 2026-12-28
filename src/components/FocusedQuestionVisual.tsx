import {
  analyzeQuestionVisuals,
  type VisualQuestionInput,
} from '../utils/questionVisualAnalyzer';
import { AeAnalogLabShell } from '../visuals/AeAnalogLabShell';
import { mapQuestionToEChartsPlate } from '../visuals/mapQuestionToPlate';

interface FocusedQuestionVisualProps {
  question: VisualQuestionInput;
}

interface StepItem {
  head: string;
  body: string;
}

function DeductionStepsStrip({ steps }: { steps: StepItem[] }) {
  return (
    <div className="fqv__steps" aria-label="四步解题推导流程">
      {steps.slice(0, 4).map((st, idx) => (
        <div key={idx} className="fqv__step-slot">
          <div className="fqv__step-box">
            <div className="fqv__step-head">{st.head}</div>
            <div className="fqv__step-body">{st.body}</div>
          </div>
          {idx < 3 && (
            <svg width="14" height="12" viewBox="0 0 14 12" className="fqv__step-arrow" aria-hidden="true">
              <path d="M1 6H11M8 2.5L12 6L8 9.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}

export function FocusedQuestionVisual({ question }: FocusedQuestionVisualProps) {
  const plateId = mapQuestionToEChartsPlate(question);
  const spec = analyzeQuestionVisuals(question);
  const steps: StepItem[] =
    spec.flowSteps.length >= 4
      ? spec.flowSteps.slice(0, 4).map((s) => ({ head: s.tag, body: s.title }))
      : [
          { head: '已知对象', body: spec.familyLabel },
          { head: '等效模型', body: spec.equivModel.title },
          { head: '核心方程', body: spec.equivModel.gainFormula },
          { head: '结果核对', body: '检查单位、相位与工作区' },
        ];

  return (
    <div className="fqv fqv--echarts">
      <AeAnalogLabShell key={`${question.id}-${plateId}`} plateId={plateId} height={300} />
      <DeductionStepsStrip steps={steps} />
    </div>
  );
}
