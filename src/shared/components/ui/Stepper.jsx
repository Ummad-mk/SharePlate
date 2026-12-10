import React from 'react';
import { Check } from 'lucide-react';

export function Stepper({ steps = [], currentStep = 0, className = '' }) {
  return (
    <div className={`sp-stepper ${className}`.trim()} aria-label="Progress">
      {steps.map((step, index) => {
        const isDone = index < currentStep;
        const isActive = index === currentStep;
        const stateClass = isDone
          ? 'sp-stepper-item--done'
          : isActive
            ? 'sp-stepper-item--active'
            : '';

        return (
          <div
            key={step.id ?? index}
            className={`sp-stepper-item ${stateClass}`.trim()}
          >
            <span className="sp-stepper-num" aria-current={isActive ? 'step' : undefined}>
              {isDone ? <Check size={14} aria-hidden="true" /> : index + 1}
            </span>
            <span className="sp-stepper-label">{step.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export default Stepper;
