import type { ReactNode, Ref } from "react";

type PageHeroProps = {
  title: ReactNode;
  description: ReactNode;
  headingRef?: Ref<HTMLHeadingElement>;
};

export function PageHero({ title, description, headingRef }: PageHeroProps) {
  return (
    <section className="pt-7 pb-6">
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-[clamp(30px,5vw,42px)] leading-tight font-extrabold tracking-tight outline-none"
      >
        {title}
      </h1>
      <p className="text-text-muted mt-3">{description}</p>
    </section>
  );
}
