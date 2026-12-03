import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { WIZARD_STEPS, stepChanged } from './wizardSlice';

/** Clickable progress bar. Steps after "Member" unlock once a member is chosen. */
export default function WizardStepper() {
  const dispatch = useAppDispatch();
  const { step, memberId } = useAppSelector((state) => state.wizard);

  return (
    <ol className="stepper">
      {WIZARD_STEPS.map((label, index) => {
        const reachable = index === 0 || memberId !== null;
        const state = index === step ? 'current' : index < step ? 'done' : 'todo';
        return (
          <li key={label} className={`stepper__item stepper__item--${state}`}>
            <button type="button" disabled={!reachable} onClick={() => dispatch(stepChanged(index))}>
              <span className="stepper__num">{index + 1}</span> {label}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
