import { Link } from "react-router-dom";

export default function CallToAction() {
  return (
    <section className="border-b border-neutral-200 bg-neutral-950 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-16 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div className="max-w-xl">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Open a recruiter workspace
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
            Post a role, review intent, and match when the fit is mutual.
          </p>
        </div>
        <Link
          to="/login"
          className="inline-flex h-11 items-center justify-center rounded-md bg-white px-5 text-sm font-medium text-neutral-950 hover:bg-neutral-100"
        >
          Sign in
        </Link>
      </div>
    </section>
  );
}
