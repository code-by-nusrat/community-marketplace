import Link from "next/link";

type PlaceholderPageProps = {
  eyebrow: string;
  title: string;
  description: string;
};

/** Temporary route shell so navigation works before each feature is implemented. */
export function PlaceholderPage({ eyebrow, title, description }: PlaceholderPageProps) {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-start justify-center px-4 py-20 sm:px-6 lg:px-8">
      <span className="text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
        {eyebrow}
      </span>
      <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h1>
      <p className="mt-4 max-w-xl text-pretty text-base leading-7 text-muted-foreground">
        {description}
      </p>
      <Link
        href="/"
        className="button button--outline button--md mt-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Back to home
      </Link>
    </section>
  );
}
