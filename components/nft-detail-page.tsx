'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Heart, Share2, Eye, BarChart3, Clock, DollarSign, Award } from 'lucide-react';

interface NFTDetailPageProps {
  nftId?: string;
}

export function NFTDetailPage({ nftId }: NFTDetailPageProps) {
  const [liked, setLiked] = useState(false);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerPrice, setOfferPrice] = useState('');

  // Mock NFT data
  const nft = {
    id: 1,
    title: 'Cosmic Dreams #042',
    creator: '@luna_art',
    creatorName: 'Luna Studios',
    creatorVerified: true,
    description:
      'A mesmerizing digital artwork capturing the essence of cosmic dreams. Each piece is uniquely generated combining ethereal colors with surreal landscapes.',
    price: 2.5,
    image: '/placeholder.svg?height=400&width=400',
    collection: 'Genesis Collective',
    collectionFloor: 0.5,
    owner: '@collector_pro',
    likes: 348,
    views: 2400,
    shares: 156,
    royalty: 10,
    chainId: 1,
    contractAddress: '0x1234...5678',
    tokenId: '042',
    isOwned: false,
    listings: [
      { price: 2.5, from: '@luna_art', date: '2 days ago' },
      { price: 2.8, from: '@digital_collector', date: '1 week ago' },
    ],
    history: [
      { event: 'Minted', from: 'Contract', to: '@luna_art', date: '30 days ago', price: 0 },
      { event: 'Sold', from: '@luna_art', to: '@collector_pro', date: '15 days ago', price: 1.8 },
      {
        event: 'Sold',
        from: '@collector_pro',
        to: '@current_owner',
        date: '2 days ago',
        price: 2.5,
      },
    ],
    attributes: [
      { trait: 'Background', value: 'Starfield', rarity: '5%' },
      { trait: 'Color Palette', value: 'Blue-Purple', rarity: '8%' },
      { trait: 'Elements', value: 'Nebula', rarity: '3%' },
      { trait: 'Style', value: 'Surreal', rarity: '12%' },
    ],
  };

  const handleMakeOffer = () => {
    if (offerPrice) {
      console.log('Offer made:', offerPrice);
      setShowOfferForm(false);
      setOfferPrice('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Image and Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Image Section */}
        <div className="space-y-3">
          <div className="aspect-square rounded-lg overflow-hidden bg-background/50 border border-border">
            <img src={nft.image} alt={nft.title} className="w-full h-full object-cover" />
          </div>

          {/* Social Stats */}
          <div className="grid grid-cols-3 gap-2">
            <Card className="bg-card border border-border p-3 text-center">
              <Eye className="w-4 h-4 mx-auto text-primary mb-1" />
              <p className="text-sm font-semibold">{nft.views}</p>
              <p className="text-xs text-muted-foreground">Views</p>
            </Card>
            <Card className="bg-card border border-border p-3 text-center">
              <Heart className="w-4 h-4 mx-auto text-accent mb-1" />
              <p className="text-sm font-semibold">{nft.likes}</p>
              <p className="text-xs text-muted-foreground">Likes</p>
            </Card>
            <Card className="bg-card border border-border p-3 text-center">
              <Share2 className="w-4 h-4 mx-auto text-primary mb-1" />
              <p className="text-sm font-semibold">{nft.shares}</p>
              <p className="text-xs text-muted-foreground">Shares</p>
            </Card>
          </div>
        </div>

        {/* Info Section */}
        <div className="space-y-4">
          {/* Title and Creator */}
          <div>
            <div className="flex items-start justify-between mb-2">
              <div>
                <h1 className="text-2xl font-bold mb-1">{nft.title}</h1>
                <p className="text-sm text-muted-foreground">in {nft.collection}</p>
              </div>
              <button
                onClick={() => setLiked(!liked)}
                className={`p-2 rounded-lg transition-all ${
                  liked
                    ? 'bg-accent/20 text-accent'
                    : 'bg-background border border-border text-muted-foreground hover:text-accent'
                }`}
              >
                <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          {/* Creator Info */}
          <Card className="bg-card border border-border p-4">
            <p className="text-xs text-muted-foreground mb-2">Created by</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent" />
              <div className="flex-1">
                <p className="font-semibold text-sm">
                  {nft.creatorName}
                  {nft.creatorVerified && <span className="text-primary ml-1">✓</span>}
                </p>
                <p className="text-xs text-muted-foreground">{nft.creator}</p>
              </div>
            </div>
          </Card>

          {/* Price Info */}
          <Card className="bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30 p-4">
            <p className="text-xs text-muted-foreground mb-1">Current Price</p>
            <p className="text-3xl font-bold text-accent mb-3">{nft.price} π</p>

            <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Floor Price</p>
                <p className="font-semibold text-primary">{nft.collectionFloor} π</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Royalty</p>
                <p className="font-semibold">{nft.royalty}%</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Buy Now
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowOfferForm(!showOfferForm)}
                className="border-border hover:bg-background hover:border-primary"
              >
                Make Offer
              </Button>
            </div>
          </Card>

          {/* Make Offer Form */}
          {showOfferForm && (
            <Card className="bg-card border border-border p-4 space-y-3">
              <label className="text-sm font-semibold block">Your Offer (π)</label>
              <input
                type="number"
                placeholder="0.00"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground"
                step="0.01"
              />
              <div className="flex gap-2">
                <Button
                  onClick={handleMakeOffer}
                  disabled={!offerPrice}
                  className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Submit Offer
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowOfferForm(false)}
                  className="flex-1 border-border hover:bg-background hover:border-primary"
                >
                  Cancel
                </Button>
              </div>
            </Card>
          )}

          {/* Details */}
          <Card className="bg-card border border-border p-4">
            <h3 className="font-semibold mb-3">Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Contract</span>
                <span className="font-mono text-xs">{nft.contractAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Token ID</span>
                <span className="font-mono">{nft.tokenId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Owner</span>
                <span className="font-mono text-xs">{nft.owner}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Tabs Section */}
      <Tabs defaultValue="attributes" className="w-full">
        <TabsList className="bg-card border border-border grid w-full grid-cols-3">
          <TabsTrigger value="attributes">Attributes</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="offers">Offers</TabsTrigger>
        </TabsList>

        {/* Attributes */}
        <TabsContent value="attributes" className="mt-4">
          <div className="grid grid-cols-2 gap-2">
            {nft.attributes.map((attr, idx) => (
              <Card key={idx} className="bg-card border border-border p-3 text-center hover:border-primary transition-colors">
                <p className="text-xs text-muted-foreground mb-1">{attr.trait}</p>
                <p className="font-semibold text-sm">{attr.value}</p>
                <p className="text-xs text-accent mt-1">{attr.rarity} have this</p>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Activity */}
        <TabsContent value="activity" className="mt-4">
          <div className="space-y-2">
            {nft.history.map((item, idx) => (
              <Card key={idx} className="bg-card border border-border p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Award className="w-4 h-4 text-primary" />
                      <p className="text-sm font-semibold">{item.event}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      from {item.from} to {item.to}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">{item.date}</p>
                  </div>
                  {item.price > 0 && (
                    <p className="text-sm font-bold text-accent">{item.price} π</p>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Offers */}
        <TabsContent value="offers" className="mt-4">
          <div className="space-y-2">
            {nft.listings.map((listing, idx) => (
              <Card key={idx} className="bg-card border border-border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold mb-1">{listing.from}</p>
                    <p className="text-xs text-muted-foreground">{listing.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-accent">{listing.price} π</p>
                    <Button size="sm" className="mt-2 bg-primary hover:bg-primary/90 text-primary-foreground">
                      Buy
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Description */}
      <Card className="bg-card border border-border p-4">
        <h3 className="font-semibold mb-3">About</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{nft.description}</p>
      </Card>
    </div>
  );
}
