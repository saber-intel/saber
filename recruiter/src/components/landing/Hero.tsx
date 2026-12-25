import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className="border-b border-neutral-200">
      <div className="mx-auto grid max-w-6xl items-start gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:py-24">
        <div>
          <p className="mb-5 text-sm font-medium text-neutral-500">
            Intent matching for hiring
          </p>
          <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-neutral-950 sm:text-5xl sm:leading-[1.1]">
            Candidates and recruiters match on intent. Names stay hidden until both sides agree.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
            Saber shows the work, the constraints, and the reason someone is looking.
            Identity is revealed only after a mutual match.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/login"
              className="inline-flex h-11 items-center justify-center rounded-md bg-neutral-950 px-5 text-sm font-medium text-white hover:bg-neutral-800"
            >
              Sign in as a recruiter
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex h-11 items-center justify-center rounded-md border border-neutral-200 bg-white px-5 text-sm font-medium text-neutral-900 hover:border-neutral-400"
            >
              See how matching works
            </a>
          </div>
        </div>
        <aside className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8">
          <p className="text-sm font-medium text-neutral-500">What stays private</p>
          <ul className="mt-5 space-y-4 text-sm leading-relaxed text-neutral-700">
            <li>Names, photos, and profile links stay hidden during review.</li>
            <li>Each side reviews intent, skills, and constraints.</li>
            <li>A match opens the conversation. A pass leaves identity closed.</li>
          </ul>
        </aside>
      </div>
    </section>
  );
}
