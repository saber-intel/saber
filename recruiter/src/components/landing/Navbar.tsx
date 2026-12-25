import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link to="/" className="flex min-h-11 items-center gap-2.5">
          <img src="/saber-logo.png" alt="" className="h-7 w-7 object-contain" />
          <span className="text-base font-semibold tracking-tight text-neutral-950">
            Saber
          </span>
        </Link>
        <Link
          to="/login"
          className="inline-flex min-h-11 items-center rounded-md bg-neutral-950 px-4 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Sign in
        </Link>
      </div>
    </header>
  );
}
