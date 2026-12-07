import { cn } from '@/lib/utils'

type StepperProps = {
  /** Total number of steps (e.g. 2, 3, 5) */
  steps: number
  /** Current active step (1-indexed) */
  activeStep: number
  className?: string
  /** Optional override for the content inside each step circle */
  renderStepLabel?: (step: number) => React.ReactNode
  /** Style hooks */
  stepClassName?: string
  /** Applied to steps < activeStep */
  completedStepClassName?: string
  activeStepClassName?: string
  inactiveStepClassName?: string
  connectorClassName?: string
  activeConnectorClassName?: string
  inactiveConnectorClassName?: string
}

export const Stepper = ({
  steps,
  activeStep,
  className,
  renderStepLabel,
  stepClassName,
  completedStepClassName,
  activeStepClassName,
  inactiveStepClassName,
  connectorClassName,
  activeConnectorClassName,
  inactiveConnectorClassName
}: StepperProps) => {
  const safeSteps = Math.max(1, Math.floor(steps))
  const safeActive = Math.min(Math.max(1, Math.floor(activeStep)), safeSteps)

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {Array.from({ length: safeSteps }, (_, idx) => {
        const step = idx + 1
        const isActive = step === safeActive
        const isCompleted = step < safeActive
        const isConnectorActive = step < safeActive
        let stepState: 'active' | 'completed' | 'inactive' = 'inactive'
        if (isActive) stepState = 'active'
        else if (isCompleted) stepState = 'completed'

        let stateClassName: string
        if (stepState === 'active') {
          stateClassName = activeStepClassName ?? 'bg-gray-900 text-white'
        } else if (stepState === 'completed') {
          stateClassName =
            completedStepClassName ??
            activeStepClassName ??
            'bg-gray-900 text-white'
        } else {
          stateClassName = inactiveStepClassName ?? 'bg-gray-200 text-gray-500'
        }

        return (
          <div key={step} className="contents">
            <div
              className={cn(
                'flex items-center justify-center rounded-full text-[16px] leading-6',
                stepClassName ?? 'size-8',
                stateClassName
              )}
              aria-current={isActive ? 'step' : undefined}
            >
              {renderStepLabel ? renderStepLabel(step) : step}
            </div>

            {step < safeSteps && (
              <div
                className={cn(
                  'h-1 rounded-full',
                  connectorClassName ?? 'w-20',
                  isConnectorActive
                    ? (activeConnectorClassName ?? 'bg-gray-900')
                    : (inactiveConnectorClassName ?? 'bg-gray-200')
                )}
                aria-hidden="true"
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default Stepper
