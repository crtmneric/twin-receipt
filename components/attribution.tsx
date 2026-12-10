export function Attribution({ onPaper = false }: { onPaper?: boolean }) {
  return (
    <a
      href="https://www.coingecko.com/en/api?utm_source=twin&utm_medium=referral"
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 text-[11px] tracking-wide ${
        onPaper ? "text-mute" : "text-paper/50"
      }`}
    >
      {/* Official CoinGecko mark, unmodified */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/coingecko.png"
        alt=""
        width={14}
        height={14}
        className="h-3.5 w-3.5"
      />
      <span>Data provided by CoinGecko</span>
    </a>
  );
}
