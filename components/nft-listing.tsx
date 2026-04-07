'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ShoppingBag, Clock, Zap } from 'lucide-react';
import { AdPaymentButton } from '@/components/ad-payment-button';
import { usePiAuth } from '@/contexts/pi-auth-context';
import { fetchNftsByOwner, type NftRecord } from '@/lib/marketplace';
import { useMarketplaceListings } from '@/hooks/use-marketplace-listings';

interface NFTListingProps {
  onBack: () => void;
}

/** Convert Pi human amount to stroops string (7 decimals) */
function piToStroops(pi: string): string {
  const n = parseFloat(pi);
  if (Number.isNaN(n) || n < 0) return '0';
  return BigInt(Math.round(n * 10_000_000)).toString();
}

export function NFTListing({ onBack }: NFTListingProps) {
  const { walletAddress } = usePiAuth();
  const { data: mp } = useMarketplaceListings();
  const platformFeePct = mp?.platformFeePercent ?? 2;
  const creatorRoyaltyMax = mp?.creatorRoyaltyMaxPercent ?? 50;
  /** Example / planning: creator-chosen royalty (0–max%). Not yet stored per collection in UI. */
  const [creatorRoyaltyPct, setCreatorRoyaltyPct] = useState(5);

  const [listingType, setListingType] = useState('fixed');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('7');
  const [selectedNFT, setSelectedNFT] = useState<string | null>(null);
  const [userNFTs, setUserNFTs] = useState<NftRecord[]>([]);
  const [loadingNfts, setLoadingNfts] = useState(false);

  const loadNfts = useCallback(async () => {
    if (!walletAddress) return;
    setLoadingNfts(true);
    try {
      const rows = await fetchNftsByOwner(walletAddress);
      setUserNFTs(rows);
    } catch (e) {
      console.error(e);
      setUserNFTs([]);
    } finally {
      setLoadingNfts(false);
    }
  }, [walletAddress]);

  useEffect(() => {
    void loadNfts();
  }, [loadNfts]);

  const handleAdSuccess = (result: { productId: string; paymentId: string; txid: string }) => {
    console.log('Ad payment successful:', result);
  };

  const handleAdError = (error: string) => {
    console.log('Ad payment error:', error);
  };

  const selected = userNFTs.find((n) => n.id === selectedNFT);
  const priceNum = parseFloat(price) || 0;
  const royaltyClamped = Math.min(Math.max(creatorRoyaltyPct, 0), creatorRoyaltyMax);
  const sellerApprox =
    priceNum * (1 - platformFeePct / 100 - royaltyClamped / 100);

  const registerListing = async () => {
    if (!selected || !walletAddress || !priceNum || !mp?.marketplaceContractId || !mp?.nftContractId) {
      alert(
        'Set NFT, price, and ensure backend env CONTRACT_ID_MARKETPLACE / CONTRACT_ID_NFT are configured.'
      );
      return;
    }
    if (selected.sorobanTokenId == null) {
      alert('This NFT is not a Soroban mint (no token id). Use legacy listing flow or mint via Soroban first.');
      return;
    }
    const stroops = piToStroops(price);
    const { listNftWithPiWallet } = await import('@/lib/soroban-pi');
    try {
      const { onChainListingId, txHash } = await listNftWithPiWallet({
        rpcUrl: mp.piRpcUrl,
        prepareBody: {
          source: walletAddress,
          seller: walletAddress,
          marketplaceContractId: mp.marketplaceContractId,
          nftContractId: mp.nftContractId,
          tokenId: selected.sorobanTokenId,
          priceStroops: stroops
        },
        nftMintId: selected.id
      });
      alert(`Listed on-chain and registered. Listing id ${onChainListingId}, tx ${txHash.slice(0, 10)}…`);
    } catch (e) {
      console.error(e);
      alert(
        e instanceof Error
          ? e.message
          : 'Listing failed. Ensure window.__MINTARA_SIGN_SOROBAN is set for Pi wallet signing, then retry.'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Sell Your NFT</h2>
        <p className="text-sm text-muted-foreground">
          Each purchase includes a {platformFeePct}% Mintara platform fee (in addition to Pi network fees). Creator
          royalties are separate — you choose {mp?.creatorRoyaltyMinPercent ?? 0}–{creatorRoyaltyMax}% per creator rules.
        </p>
      </div>

      {!walletAddress && (
        <p className="text-sm text-amber-600">
          Pi wallet not linked to your profile yet. Complete Pi authentication in the Pi Browser.
        </p>
      )}

      {loadingNfts && <p className="text-sm text-muted-foreground">Loading your NFTs…</p>}

      <div>
        <label className="text-sm font-semibold block mb-3">Select NFT to Sell</label>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {userNFTs.length === 0 && !loadingNfts && walletAddress && (
            <p className="text-sm text-muted-foreground">No NFTs found for this wallet.</p>
          )}
          {userNFTs.map((nft) => (
            <Card
              key={nft.id}
              className={`bg-card border-border p-3 cursor-pointer hover:border-primary transition-colors flex items-center gap-3 ${
                selectedNFT === nft.id ? 'border-primary' : ''
              }`}
              onClick={() => setSelectedNFT(nft.id)}
            >
              <div className="w-12 h-12 rounded bg-muted object-cover" />
              <div className="flex-1">
                <p className="text-sm font-semibold">{nft.id.slice(0, 8)}…</p>
                <p className="text-xs text-muted-foreground">
                  {nft.sorobanTokenId != null ? `Token #${nft.sorobanTokenId}` : 'Legacy mint'}
                </p>
              </div>
              <input type="radio" name="nft" className="w-4 h-4" readOnly checked={selectedNFT === nft.id} />
            </Card>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold block mb-3">Listing Type</label>
        <Tabs value={listingType} onValueChange={setListingType} className="w-full">
          <TabsList className="bg-card border border-border grid w-full grid-cols-2">
            <TabsTrigger value="fixed" className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Fixed Price
            </TabsTrigger>
            <TabsTrigger value="auction" className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Auction
            </TabsTrigger>
          </TabsList>

          <TabsContent value="fixed" className="mt-4 space-y-4">
            <div>
              <label className="text-sm font-semibold block mb-2">Price (π)</label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="bg-card border-border flex-1"
                  step="0.0000001"
                />
                <Badge className="self-center bg-primary/20 text-primary border-0">π</Badge>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold block mb-2">
                Planned creator royalty (0–{creatorRoyaltyMax}%)
              </label>
              <Input
                type="number"
                min={0}
                max={creatorRoyaltyMax}
                step={0.5}
                value={creatorRoyaltyPct}
                onChange={(e) => setCreatorRoyaltyPct(Number(e.target.value))}
                className="bg-card border-border"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Illustrative split only — set your royalty when you configure the collection / listing policy.
              </p>
            </div>

            <Card className="bg-background/50 border-border p-4">
              <h3 className="text-sm font-semibold mb-2">
                Seller approx. after {platformFeePct}% platform fee + {royaltyClamped}% creator royalty
              </h3>
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">Approx.</p>
                <p className="text-lg font-bold text-accent">{sellerApprox.toFixed(7)} π</p>
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">
                On-chain v1 `buy_nft` currently sends {mp?.onChainMarketplaceRoyaltyToCreatorPercent ?? 3}% to the token
                creator per contract; variable 0–50% is product policy for creators — contract upgrade can align later.
              </p>
            </Card>

            <div>
              <label className="text-sm font-semibold block mb-2">Duration</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-card border border-border rounded-lg px-3 py-2 text-foreground"
              >
                <option value="1">1 Day</option>
                <option value="7">1 Week</option>
                <option value="30">1 Month</option>
                <option value="90">3 Months</option>
              </select>
            </div>
          </TabsContent>

          <TabsContent value="auction" className="mt-4 space-y-4">
            <p className="text-sm text-muted-foreground">
              Auctions require additional Soroban logic — use fixed price for now.
            </p>
          </TabsContent>
        </Tabs>
      </div>

      <Button
        type="button"
        disabled={!price || !selected}
        onClick={() => void registerListing()}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-base font-semibold"
      >
        <ShoppingBag className="w-4 h-4 mr-2" />
        List NFT (prepare → sign → register)
      </Button>

      <Card className="bg-background/50 border-border p-4">
        <p className="text-xs text-muted-foreground">
          <strong>Flow:</strong> backend prepares <code className="text-[10px]">list_nft</code> → your app signs via{' '}
          <code className="text-[10px]">window.__MINTARA_SIGN_SOROBAN</code> → RPC submit → backend verifies and mirrors
          the listing. Buys include a {platformFeePct}% platform fee; creator royalties are separate (0–{creatorRoyaltyMax}
          % per policy). Pi network fees apply separately.
        </p>
      </Card>

      <div className="border-t border-border pt-6">
        <h3 className="text-lg font-semibold mb-4">Promote Your NFT</h3>
        <AdPaymentButton
          collectionName={selected?.id.slice(0, 12) || 'Your NFT'}
          onSuccess={handleAdSuccess}
          onError={handleAdError}
        />
      </div>

      <Button type="button" variant="ghost" className="w-full" onClick={onBack}>
        Back
      </Button>
    </div>
  );
}
