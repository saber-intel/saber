import type { ReactNode } from "react";

type PageStateProps = {
  title: string;
  body: string;
  action?: ReactNode;
};

export default function PageState({ title, body, action }: PageStateProps) {
  return (
    <div className="border border-neutral-200 rounded-2xl px-6 py-16 text-center bg-white">
      <h2 className="text-xl font-semibold tracking-tight text-neutral-900 mb-2">
        {title}
      </h2>
      <p className="text-sm text-neutral-500 max-w-md mx-auto leading-relaxed">
        {body}
      </p>
      {action ? <div className="mt-8 flex justify-center">{action}</div> : null}
    </div>
  );
}
