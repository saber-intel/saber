type ConfigStateProps = {
  title: string;
  body: string;
  missing?: string[];
};

export default function ConfigState({ title, body, missing }: ConfigStateProps) {
  return (
    <div className="min-h-screen bg-white text-neutral-900 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg">
        <p className="text-sm font-medium text-neutral-500 mb-3">Saber</p>
        <h1 className="text-3xl font-semibold tracking-tight mb-4">{title}</h1>
        <p className="text-neutral-600 leading-relaxed mb-8">{body}</p>
        {missing && missing.length > 0 && (
          <div className="border border-neutral-200 rounded-xl p-5 bg-neutral-50">
            <p className="text-xs font-medium uppercase tracking-wide text-neutral-500 mb-3">
              Missing values
            </p>
            <ul className="space-y-2">
              {missing.map((key) => (
                <li key={key} className="font-mono text-sm text-neutral-800">
                  {key}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
