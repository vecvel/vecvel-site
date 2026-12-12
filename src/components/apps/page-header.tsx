import type { ReactNode } from "react";

/** Title block at the top of every public page: a frosted copper panel. */
export function PageHeader({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="tone-card hero-tone space-y-2 rounded-md px-6 py-7 sm:px-10 sm:py-9">
      <h1 className="flex items-center gap-3 text-2xl font-extrabold tracking-tight font-display sm:text-4xl">
        {icon}
        {title}
      </h1>
      {description ? (
        <p className="tone-sub max-w-3xl text-base leading-relaxed">
          {description}
        </p>
      ) : null}
      {children}
    </header>
  );
}

export function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {action}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="tone-card tone-surface flex flex-col items-center gap-3 rounded-md px-6 py-12 text-center">
      <div className="tone-sub">{icon}</div>
      <p className="font-semibold">{title}</p>
      <p className="tone-sub max-w-md text-sm">{description}</p>
    </div>
  );
}
