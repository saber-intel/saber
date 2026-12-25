const features = [
  {
    title: "Intent first",
    description:
      "Candidates describe the work they want. Recruiters describe the problem the role has to solve.",
  },
  {
    title: "Hidden identity",
    description:
      "Names and profile links stay closed while either side is still deciding.",
  },
  {
    title: "Mutual match",
    description:
      "A conversation opens only after both the candidate and the recruiter say yes.",
  },
  {
    title: "Clear constraints",
    description:
      "Location, compensation, and non-negotiables are part of the match, not a later surprise.",
  },
];

export function FeaturesSectionWithHoverEffects() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-b border-neutral-200">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
        <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
          How matching works
        </h2>
        <p className="mt-3 max-w-2xl text-neutral-600">
          The product is a two-sided review. Neither side has to reveal who they are to start.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="rounded-2xl border border-neutral-200 bg-white p-6"
            >
              <h3 className="text-base font-semibold text-neutral-950">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
