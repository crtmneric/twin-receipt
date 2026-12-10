import { ReceiptShell } from "@/components/receipt-shell";
import { parseSolanaAddress } from "@/lib/address";
import { redirect } from "next/navigation";

export default async function WalletPage({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address: raw } = await params;
  const address = parseSolanaAddress(decodeURIComponent(raw));
  if (!address) redirect("/");
  return <ReceiptShell address={address} />;
}
