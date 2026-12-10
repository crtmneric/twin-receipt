export const metadata = {
  title: "Twin — demo",
  description:
    "Two-minute sell: you versus a twin that only bought SOL. Data provided by CoinGecko.",
};

export default function Watch() {
  return (
    <main className="flex min-h-full flex-col items-center px-6 py-16">
      <div className="w-full max-w-[960px]">
        <p className="font-serif text-[13px] tracking-[0.22em] text-mute uppercase">
          Twin
        </p>
        <h1 className="font-serif mt-6 text-[36px] leading-[1.05] text-paper sm:text-[48px]">
          Did you beat holding SOL?
        </h1>
        <video
          className="mt-12 w-full bg-black"
          src="/twin-demo.mp4"
          poster="/demo-poster.png"
          controls
          playsInline
          preload="metadata"
        />
        <p className="mt-8 text-[14px] text-mute">
          Two minutes. One receipt. Data provided by CoinGecko.
        </p>
        <a
          href="/"
          className="mt-8 inline-block text-[13px] tracking-[0.18em] text-paper uppercase"
        >
          Print a receipt
        </a>
      </div>
    </main>
  );
}
