import Link from "next/link";
import RunnerGame from "@/components/RunnerGame";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 lg:pr-20">
      <header className="py-6">
        <Link
          href="/"
          className="font-mono text-xs tracking-tight text-neutral-300 transition-colors hover:text-white"
        >
          ITS / HIRUSHA.ME
        </Link>
      </header>

      <section className="grid flex-1 grid-cols-1 content-center gap-12 py-16 md:grid-cols-[180px_1fr]">
        <div className="self-start pt-2 font-mono text-xs text-neutral-500">
          <span>404 / NOT FOUND</span>
          <div className="mt-3 text-neutral-700">_</div>
        </div>

        <div className="min-w-0">
          <h1 className="text-4xl font-medium tracking-[-0.04em] text-white sm:text-5xl">
            Nothing here.
          </h1>

          <p className="mt-6 max-w-xl leading-7 text-neutral-500">
            This page doesn&apos;t exist, or it moved. You can head back, or
            stick around and see how far you get.
          </p>

          <div className="mt-12">
            <RunnerGame />
          </div>

          <Link
            href="/"
            className="group mt-12 inline-flex items-center gap-2 font-mono text-sm text-neutral-400 transition-colors hover:text-white"
          >
            <span className="text-[var(--accent)]">←</span>
            <span>back home</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
