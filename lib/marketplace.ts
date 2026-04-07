import { api } from '@/lib/api';

export type MarketplaceListingRow = {
  id: string;
  onChainListingId: string;
  marketplaceContractId: string;
  nftContractId: string;
  tokenId: number;
  seller: string;
  priceStroops: string;
  status: string;
  listTxHash: string | null;
  settleTxHash: string | null;
  nftMintId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MarketplaceListingsResponse = {
  listings: MarketplaceListingRow[];
  /** Mintara platform fee (e.g. 2%) — funds app development; separate from creator royalties. */
  platformFeeBps: number;
  platformFeePercent: number;
  creatorRoyaltyMinPercent: number;
  creatorRoyaltyMaxPercent: number;
  creatorRoyaltyMinBps: number;
  creatorRoyaltyMaxBps: number;
  /** Current v1 Soroban marketplace contract: fixed share to token creator on `buy_nft`. */
  onChainMarketplaceRoyaltyToCreatorBps: number;
  onChainMarketplaceRoyaltyToCreatorPercent: number;
  /** @deprecated Ambiguous; use `onChainMarketplaceRoyaltyToCreatorPercent` */
  royaltyBps?: number;
  royaltyPercent?: number;
  marketplaceContractId: string | null;
  nftContractId: string | null;
  nativeTokenContractId: string | null;
  piRpcUrl: string;
};

export async function fetchMarketplaceListings(): Promise<MarketplaceListingsResponse> {
  const { data } = await api.get<MarketplaceListingsResponse>('/api/marketplace/listings');
  return data;
}

export type NftRecord = {
  id: string;
  owner: string;
  metadataCid?: string;
  imageCid?: string;
  requestId: string;
  status: string;
  collectionId?: string;
  assetCode?: string;
  txHash?: string;
  issuer?: string;
  nftContractId?: string | null;
  sorobanTokenId?: number | null;
  creatorAddress?: string | null;
  createdAt: string;
  updatedAt: string;
};

export async function fetchNftsByOwner(owner: string): Promise<NftRecord[]> {
  const { data } = await api.get<NftRecord[]>(`/api/nfts/owner/${encodeURIComponent(owner)}`);
  return data;
}

/** Stroops to human Pi (1 Pi = 10^7 stroops) */
export function stroopsToPi(stroops: string): string {
  const n = BigInt(stroops);
  const whole = n / 10_000_000n;
  const frac = n % 10_000_000n;
  if (frac === 0n) return whole.toString();
  const fracStr = frac.toString().padStart(7, '0').replace(/0+$/, '');
  return `${whole}.${fracStr}`;
}
