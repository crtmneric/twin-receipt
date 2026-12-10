export type PresetWallet = {
  label: string;
  hint: string;
  address: string;
};

/** Public wallets with enough Solana DEX history to print a receipt. */
export const PRESET_WALLETS: PresetWallet[] = [
  {
    label: "Trader",
    hint: "108 tokens",
    address: "5anmkDHciDB9uVfMVNy1pckYyow3pe7wyhV5bWzwCG6J",
  },
  {
    label: "Desk",
    hint: "heavy flow",
    address: "AgmLJBMDCqWynYnQiPCuj9ewsNNsBJXyzoUhD9LJzN51",
  },
  {
    label: "Machine",
    hint: "a bot",
    address: "FHpcNSe6tb2n15bAdq4BkeYWGyZKFD7yLYrH92ng7wCT",
  },
];
