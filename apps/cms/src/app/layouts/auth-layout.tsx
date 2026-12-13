import { Outlet } from "react-router";
import { BrandMark } from "./components/brand-mark";

/** Sign-in screens: a spruce panel with the sunrise on the left, the form on the right. */
export function AuthLayout() {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex lg:flex-col">
        <BrandMark />
        <div className="relative z-10 mt-auto max-w-md">
          <h1 className="text-5xl font-extrabold leading-[1.05] text-white">
            Fifteen minutes. Everyone in sync.
          </h1>
          <p className="mt-5 text-lg text-sidebar-muted">
            Run the daily scrum, hand out today's work and see who is blocked before it slows the
            sprint down.
          </p>
        </div>
        {/* the sun rising over the horizon line */}
        <svg
          aria-hidden
          className="pointer-events-none absolute -right-24 bottom-72 h-[420px] w-[420px]"
          viewBox="0 0 200 200"
        >
          <circle cx="100" cy="100" r="98" fill="none" stroke="#185a51" strokeWidth="1" />
          <circle cx="100" cy="100" r="74" fill="none" stroke="#185a51" strokeWidth="1" />
          <circle cx="100" cy="100" r="50" fill="#ffb547" />
        </svg>
        <div aria-hidden className="absolute inset-x-0 bottom-72 h-px bg-sidebar-muted/40" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-72 bg-sidebar" />
      </aside>
      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <BrandMark dark />
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
