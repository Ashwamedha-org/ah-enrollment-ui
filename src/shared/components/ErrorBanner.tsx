import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { describeError } from '../utils/apiError';

interface Props {
  error: FetchBaseQueryError | SerializedError | undefined;
  title?: string;
}

/** Shows a friendly message plus the correlation id support needs to find the server logs. */
export default function ErrorBanner({ error, title = 'Something went wrong' }: Props) {
  if (!error) return null;
  const { code, message, correlationId } = describeError(error);
  return (
    <div className="alert alert--error" role="alert">
      <strong>{title}</strong>
      <p>{message}</p>
      <small className="muted">
        {code}
        {correlationId && <> · ref {correlationId}</>}
      </small>
    </div>
  );
}
