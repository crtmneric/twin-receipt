export function PaperFrame({
  children,
  printing = false,
}: {
  children: React.ReactNode;
  printing?: boolean;
}) {
  return (
    <div className="flex min-h-full justify-center px-4 py-10 sm:py-16">
      <div
        className={`paper relative w-full max-w-[420px] px-8 py-10 shadow-[0_24px_80px_rgba(0,0,0,0.35)] sm:px-10 ${
          printing ? "print-in" : ""
        }`}
      >
        {children}
      </div>
    </div>
  );
}
