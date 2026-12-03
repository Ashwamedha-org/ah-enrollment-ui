import { useAppSelector } from '../../app/hooks';
import MemberStep from './steps/MemberStep';
import PlanStep from './steps/PlanStep';
import ReviewStep from './steps/ReviewStep';
import WizardStepper from './WizardStepper';
import { LAST_STEP, STEP_PRODUCT } from './wizardSlice';

/** Container: reads the current step from Redux and renders the matching step component. */
export default function QuoteWizardPage() {
  const step = useAppSelector((state) => state.wizard.step);
  const product = STEP_PRODUCT[step];

  return (
    <>
      <h1>New quote</h1>
      <WizardStepper />
      {step === 0 && <MemberStep />}
      {product && <PlanStep key={product} product={product} />}
      {step === LAST_STEP && <ReviewStep />}
    </>
  );
}
