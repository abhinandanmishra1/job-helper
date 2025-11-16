
import React from 'react';
import { Step } from '../types';

interface StepIndicatorProps {
    currentStep: Step;
}

const StepItem: React.FC<{ stepNumber: number; label: string; isActive: boolean; isCompleted: boolean }> = ({ stepNumber, label, isActive, isCompleted }) => {
    const baseClasses = "w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300";
    const activeClasses = "bg-blue-600 text-white shadow-lg scale-110";
    const completedClasses = "bg-green-500 text-white";
    const inactiveClasses = "bg-gray-200 text-gray-500";

    const getStepClasses = () => {
        if (isActive) return activeClasses;
        if (isCompleted) return completedClasses;
        return inactiveClasses;
    };

    return (
        <div className="flex flex-col items-center">
            <div className={`${baseClasses} ${getStepClasses()}`}>
                {isCompleted && !isActive ? '✔' : stepNumber}
            </div>
            <p className={`mt-2 text-xs text-center font-semibold ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>{label}</p>
        </div>
    );
};

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
    const steps = [
        { id: Step.Input, label: 'Job Info' },
        { id: Step.Verify, label: 'Verify Details' },
        { id: Step.Result, label: 'Get Message' },
    ];
    
    return (
        <div className="flex justify-between items-start max-w-md mx-auto mb-6">
            {steps.map((step, index) => (
                <React.Fragment key={step.id}>
                    <StepItem
                        stepNumber={step.id}
                        label={step.label}
                        isActive={currentStep === step.id}
                        isCompleted={currentStep > step.id}
                    />
                    {index < steps.length - 1 && (
                        <div className={`flex-1 h-1 self-start mt-4 mx-2 rounded-full ${currentStep > step.id ? 'bg-green-500' : 'bg-gray-200'}`} />
                    )}
                </React.Fragment>
            ))}
        </div>
    );
};

export default StepIndicator;
