'use client';

import { useState } from 'react';
import { useMarketplaceListings } from '@/hooks/use-marketplace-listings';
import { stroopsToPi } from '@/lib/marketplace';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingBag, Zap, Palette, Search, Home, Wand2, Plus, User, ArrowLeft } from 'lucide-react';
import { AIGenerator } from '@/components/ai-generator';
import { CollectionCreator } from '@/components/collection-creator';
import { NFTListing } from '@/components/nft-listing';
import { UserProfile } from '@/components/user-profile';
import { FeaturedCollections } from '@/components/featured-collections';
import { SearchFilters } from '@/components/search-filters';

function shortAddr(a: string) {
  if (!a || a.length < 12) return a || '—';
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}

export default function HomePage() {
  const [activeNav, setActiveNav] = useState('marketplace');
  const [searchQuery, setSearchQuery] = useState('');
  const [subView, setSubView] = useState<string | null>(null);

  const { data: marketplaceData, loading: listingsLoading, error: listingsError } =
    useMarketplaceListings();

  const listingCards = marketplaceData?.listings ?? [];
  const platformFeePct = marketplaceData?.platformFeePercent ?? 2;
  const creatorRoyaltyMax = marketplaceData?.creatorRoyaltyMaxPercent ?? 50;

  const q = searchQuery.trim().toLowerCase();
  const filteredListings = listingCards.filter(
    (l) =>
      !q ||
      l.seller.toLowerCase().includes(q) ||
      String(l.tokenId).includes(q) ||
      l.nftContractId.toLowerCase().includes(q)
  );

  const collections = [
    { id: 1, name: 'Genesis', floor: 1.2, items: 420 },
    { id: 2, name: 'Abstracts', floor: 0.8, items: 890 },
    { id: 3, name: 'Cyber', floor: 2.1, items: 345 },
  ];

  const renderMarketplace = () => (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
        <Input
          placeholder="Search NFTs, creators..."
          className="pl-10 bg-card border-border"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Search Filters */}
      <SearchFilters />

      {/* Filter Tabs */}
      <Tabs defaultValue="trending" className="w-full">
        <TabsList className="bg-card border border-border grid w-full grid-cols-4">
          <TabsTrigger value="trending">Trending</TabsTrigger>
          <TabsTrigger value="new">New</TabsTrigger>
          <TabsTrigger value="collections">Collections</TabsTrigger>
          <TabsTrigger value="featured">Featured</TabsTrigger>
        </TabsList>

        <TabsContent value="trending" className="mt-6 space-y-4">
          {listingsLoading && (
            <p className="text-sm text-muted-foreground text-center py-8">Loading marketplace…</p>
          )}
          {listingsError && (
            <p className="text-sm text-destructive text-center py-4">{listingsError}</p>
          )}
          {!listingsLoading && filteredListings.length === 0 && !listingsError && (
            <p className="text-sm text-muted-foreground text-center py-8">
              No active listings yet. List an NFT from Create → Sell Your NFTs.
            </p>
          )}
          <div className="grid grid-cols-2 gap-4">
            {filteredListings.map((nft) => (
              <Card key={nft.id} className="nft-card overflow-hidden">
                <div className="relative aspect-square bg-card/50 overflow-hidden group">
                  <img
                    src="/placeholder.svg?height=300&width=300"
                    alt={`Token ${nft.tokenId}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <button type="button" className="absolute top-2 right-2 p-2 rounded-lg bg-background/80 hover:bg-primary hover:text-primary-foreground transition-colors opacity-0 group-hover:opacity-100">
                    <Heart className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-sm truncate">NFT #{nft.tokenId}</h3>
                  <p className="text-xs text-muted-foreground">{shortAddr(nft.seller)}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <Badge variant="secondary" className="text-xs">Soroban</Badge>
                    <div className="text-right">
                      <p className="text-sm font-bold text-accent">{stroopsToPi(nft.priceStroops)} π</p>
                      <p className="text-[10px] text-muted-foreground">
                        +{platformFeePct}% platform fee · creator royalty 0–{creatorRoyaltyMax}%
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="new" className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {filteredListings.slice(0, 4).map((nft) => (
              <Card key={nft.id} className="nft-card overflow-hidden">
                <div className="relative aspect-square bg-card/50 overflow-hidden group">
                  <img
                    src="/placeholder.svg?height=300&width=300"
                    alt={`Token ${nft.tokenId}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <Badge className="absolute top-2 left-2 badge-gradient">NEW</Badge>
                </div>
                <div className="p-3">
                  <h3 className="text-sm font-semibold truncate">NFT #{nft.tokenId}</h3>
                  <p className="text-xs text-muted-foreground">{shortAddr(nft.seller)}</p>
                  <p className="text-sm font-bold text-accent mt-2">{stroopsToPi(nft.priceStroops)} π</p>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="collections" className="mt-6 space-y-3">
          {collections.map((col, idx) => (
            <Card key={col.id} className="bg-card border border-border p-4 cursor-pointer hover:border-primary transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">
                    <span className="text-muted-foreground mr-3">#{idx + 1}</span>
                    {col.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">{col.items} items</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-accent">{col.floor} π</p>
                  <p className="text-xs text-muted-foreground">Floor</p>
                </div>
              </div>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="featured" className="mt-6">
          <FeaturedCollections />
        </TabsContent>
      </Tabs>
    </div>
  );

  const renderCreate = () => {
    if (subView === 'ai-generate') {
      return (
        <div className="space-y-4">
          <button
            onClick={() => setSubView(null)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Create
          </button>
          <AIGenerator onBack={() => setSubView(null)} />
        </div>
      );
    }

    if (subView === 'collection') {
      return (
        <div className="space-y-4">
          <button
            onClick={() => setSubView(null)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Create
          </button>
          <CollectionCreator onBack={() => setSubView(null)} />
        </div>
      );
    }

    if (subView === 'list-nft') {
      return (
        <div className="space-y-4">
          <button
            onClick={() => setSubView(null)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Create
          </button>
          <NFTListing onBack={() => setSubView(null)} />
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <Card className="bg-card border border-border p-6 text-center hover:border-primary transition-colors cursor-pointer" onClick={() => setSubView('ai-generate')}>
          <Wand2 className="w-12 h-12 mx-auto text-primary mb-4" />
          <h2 className="text-xl font-bold mb-2">Create with AI</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Use our AI to generate unique NFTs. Describe your vision!
          </p>
          <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
            Generate NFT
          </Button>
        </Card>

        <Card className="bg-card border border-border p-6 text-center hover:border-primary transition-colors cursor-pointer" onClick={() => setSubView('collection')}>
          <Plus className="w-12 h-12 mx-auto text-accent mb-4" />
          <h2 className="text-xl font-bold mb-2">Launch Collection</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Create your own NFT collection and start selling.
          </p>
          <Button variant="outline" className="w-full border-border hover:bg-card hover:border-primary">
            Create Collection
          </Button>
        </Card>

        <Card className="bg-card border border-border p-6 text-center hover:border-primary transition-colors cursor-pointer" onClick={() => setSubView('list-nft')}>
          <ShoppingBag className="w-12 h-12 mx-auto text-accent mb-4" />
          <h2 className="text-xl font-bold mb-2">Sell Your NFTs</h2>
          <p className="text-sm text-muted-foreground mb-4">
            List your NFTs for sale on the marketplace.
          </p>
          <Button variant="outline" className="w-full border-border hover:bg-card hover:border-primary">
            List NFT
          </Button>
        </Card>
      </div>
    );
  };

  const renderProfile = () => (
    <UserProfile />
  );

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-black bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Mintara
          </h1>
          <Zap className="w-6 h-6 text-accent" />
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6 max-w-2xl mx-auto">
        {activeNav === 'marketplace' && renderMarketplace()}
        {activeNav === 'create' && renderCreate()}
        {activeNav === 'profile' && renderProfile()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-xl border-t border-border">
        <div className="flex items-center justify-around px-4 py-3 max-w-2xl mx-auto w-full">
          <button
            onClick={() => setActiveNav('marketplace')}
            className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
              activeNav === 'marketplace'
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Home className="w-6 h-6" />
            <span className="text-xs font-medium">Market</span>
          </button>
          <button
            onClick={() => setActiveNav('create')}
            className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
              activeNav === 'create'
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Palette className="w-6 h-6" />
            <span className="text-xs font-medium">Create</span>
          </button>
          <button
            onClick={() => setActiveNav('profile')}
            className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
              activeNav === 'profile'
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <User className="w-6 h-6" />
            <span className="text-xs font-medium">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
