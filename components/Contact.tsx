import InView from "./InView";
import Magnetic from "./Magnetic";
import Roll from "./Roll";

const EMAIL = "hello@itshirusha.me";

const socials = [
  { label: "GitHub", href: "https://github.com/dantsin" },
  { label: "LinkedIn", href: "https://linkedin.com/in/hirusha-danthasinghe" },
  { label: "Dev.to", href: "https://dev.to/dantsin" },
];

export default function Contact() {
  return (
    <InView
      as="section"
      id="contact"
      className="relative flex min-h-[100svh] flex-col justify-between px-5 pb-28 pt-[14vh] sm:px-8 sm:pb-32"
    >
      <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-wider text-dim">
        <span>(03) Contact</span>
        <div className="h-px flex-1 bg-line" />
        <span className="flex items-center gap-2 text-paper">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
          </span>
          Open
        </span>
      </div>

      <div className="flex flex-col gap-12">
        <div className="flex flex-col items-start gap-10 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="inview text-[24vw] sm:text-[clamp(4.5rem,17vw,19rem)] font-semibold leading-[0.8] tracking-[-0.06em]">
            Say
            <br />
            <span className="font-serif font-normal italic tracking-[-0.03em] text-signal">
              hello
            </span>
          </h2>

          <div className="inview self-end lg:self-auto">
            <Magnetic strength={0.4}>
              <a
                href={`mailto:${EMAIL}`}
                aria-label={`Email ${EMAIL}`}
                className="group relative flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border border-paper/30 text-4xl sm:h-48 sm:w-48 sm:text-5xl"
              >
                <span className="absolute inset-0 translate-y-full rounded-full bg-signal transition-transform duration-700 ease-out-expo group-hover:translate-y-0" />
                <span className="relative transition-[color,transform] duration-500 ease-out-expo group-hover:rotate-45 group-hover:text-ink">
                  ↗
                </span>
              </a>
            </Magnetic>
          </div>
        </div>

        <div
          className="inview flex flex-col gap-6 border-t border-line pt-6 md:flex-row md:items-center md:justify-between"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          <a
            href={`mailto:${EMAIL}`}
            className="roll-host -mx-2 -my-3 self-start px-2 py-3 text-[clamp(1.4rem,3.4vw,3rem)] font-medium tracking-[-0.03em] md:self-auto"
          >
            <Roll text={EMAIL} />
          </a>

          <div className="-mx-2 -my-3 flex gap-2 font-mono text-[11px] uppercase tracking-wider">
            {socials.map((s) => (
              <a
                key={s.href}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="roll-host px-2 py-3 text-paper/70 hover:text-paper"
              >
                <Roll text={s.label} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </InView>
  );
}
