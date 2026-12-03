/** Rendered instead of the app when .env.local is missing values — a clear message beats a blank page. */
export default function ConfigErrorPage({ missing }: { missing: string[] }) {
  return (
    <main className="login">
      <div className="card login__card">
        <h1>Setup needed</h1>
        <p>These environment variables are empty:</p>
        <ul>
          {missing.map((name) => (
            <li key={name}>
              <code>{name}</code>
            </li>
          ))}
        </ul>
        <p className="muted">
          Copy <code>.env.example</code> to <code>.env.local</code>, fill in the Entra IDs, then restart{' '}
          <code>npm run dev</code>.
        </p>
      </div>
    </main>
  );
}
