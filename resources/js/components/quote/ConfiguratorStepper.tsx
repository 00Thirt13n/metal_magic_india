import React from 'react';
import { Check } from 'lucide-react';
import { QUOTE_STEPS } from '@/components/quote/types';

interface ConfiguratorStepperProps {
    currentStep: number;
    maxVisitedStep: number;
    onSelectStep: (stepIndex: number) => void;
    bagMode?: boolean;
}

export const ConfiguratorStepper: React.FC<ConfiguratorStepperProps> = ({
    currentStep,
    maxVisitedStep,
    onSelectStep,
    bagMode = false,
}) => {
    const progressPct = ((currentStep + 1) / QUOTE_STEPS.length) * 100;

    return (
        <nav aria-label="Quotation progress" className="mb-8 sm:mb-10">
            <ol className="grid grid-cols-4 gap-2 sm:gap-5 list-none m-0 p-0">
                {QUOTE_STEPS.map((step, idx) => {
                    const isCurrent = idx === currentStep;
                    const isCompleted = idx < currentStep;
                    const canJump = idx <= maxVisitedStep;
                    const desktopLabel =
                        idx === 0 && bagMode ? 'Shortlist' : step.label;
                    const mobileLabel =
                        idx === 0 && bagMode ? 'Bag' : step.shortLabel;

                    return (
                        <li key={step.id} className="min-w-0">
                            <button
                                type="button"
                                disabled={!canJump}
                                aria-current={isCurrent ? 'step' : undefined}
                                onClick={() => {
                                    if (canJump && idx !== currentStep) {
                                        onSelectStep(idx);
                                    }
                                }}
                                className={`group w-full text-left pt-2 pb-3 border-b-2 transition-colors min-h-[48px] flex flex-col justify-between ${
                                    isCurrent
                                        ? 'border-[#B9653D] text-[#141616]'
                                        : isCompleted
                                          ? 'border-[#191B1B]/45 text-[#141616] hover:border-[#B9653D] cursor-pointer'
                                          : canJump
                                            ? 'border-[#141616]/18 text-[#4A4E4C] hover:border-[#141616]/50 cursor-pointer'
                                            : 'border-[#141616]/12 text-[#6B6F6C] cursor-not-allowed'
                                }`}
                            >
                                <span className="flex items-center justify-between gap-1.5">
                                    <span
                                        className={`font-mono-tech text-[11px] tracking-[0.12em] ${
                                            isCurrent
                                                ? 'text-[#8F4524] font-semibold'
                                                : isCompleted
                                                  ? 'text-[#141616]'
                                                  : 'text-[#6B6F6C]'
                                        }`}
                                    >
                                        {step.code}
                                    </span>
                                    {isCompleted && (
                                        <span
                                            className="w-4 h-4 rounded-full bg-[#191B1B] text-[#FAFAF8] inline-flex items-center justify-center shrink-0"
                                            aria-hidden="true"
                                        >
                                            <Check className="w-2.5 h-2.5" />
                                        </span>
                                    )}
                                </span>

                                <span className="mt-1 block truncate text-xs sm:text-[13px] leading-tight">
                                    <span
                                        className={`hidden sm:inline ${
                                            isCurrent ? 'font-semibold' : 'font-medium'
                                        }`}
                                    >
                                        {desktopLabel}
                                    </span>
                                    <span
                                        className={`sm:hidden ${
                                            isCurrent ? 'font-semibold' : 'font-medium'
                                        }`}
                                    >
                                        {mobileLabel}
                                    </span>
                                    {isCompleted && (
                                        <span className="visually-hidden"> (completed)</span>
                                    )}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ol>

            {/* Hairline architectural progress bar */}
            <div
                aria-hidden="true"
                className="relative h-[2px] w-full bg-[#141616]/8 -mt-[2px] pointer-events-none overflow-hidden"
            >
                <div
                    className="h-full bg-[#B9653D] origin-left transition-transform duration-300 ease-out"
                    style={{ transform: `scaleX(${progressPct / 100})` }}
                />
            </div>
        </nav>
    );
};
