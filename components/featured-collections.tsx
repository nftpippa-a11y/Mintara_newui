'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TrendingUp, Users } from 'lucide-react';

export function FeaturedCollections() {
  const collections = [
    {
      id: 1,
      name: 'Genesis Collective',
      image: '/placeholder.svg?height=200&width=200',
      creator: '@Luna Studios',
      items: 1200,
      floorPrice: 0.5,
      volume: 342.8,
      verified: true,
    },
    {
      id: 2,
      name: 'Abstract Dreams',
      image: '/placeholder.svg?height=200&width=200',
      creator: '@Pixel Masters',
      items: 890,
      floorPrice: 0.8,
      volume: 215.4,
      verified: true,
    },
    {
      id: 3,
      name: 'Cyber Punk Era',
      image: '/placeholder.svg?height=200&width=200',
      creator: '@Digital Revolution',
      items: 545,
      floorPrice: 1.2,
      volume: 589.2,
      verified: false,
    },
  ];

  const artists = [
    {
      id: 1,
      name: 'Luna Studios',
      avatar: '/placeholder.svg?height=100&width=100',
      followers: '12.4K',
      nfts: 342,
    },
    {
      id: 2,
      name: 'Pixel Masters',
      avatar: '/placeholder.svg?height=100&width=100',
      followers: '8.9K',
      nfts: 256,
    },
    {
      id: 3,
      name: 'Digital Revolution',
      avatar: '/placeholder.svg?height=100&width=100',
      followers: '15.2K',
      nfts: 178,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Featured Collections */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-accent" />
          <h2 className="text-xl font-bold">Featured Collections</h2>
        </div>

        <div className="space-y-3">
          {collections.map((col, idx) => (
            <Card
              key={col.id}
              className="bg-card border border-border p-4 cursor-pointer hover:border-primary transition-colors group"
            >
              <div className="flex items-start gap-3">
                <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 group-hover:shadow-lg group-hover:shadow-primary/20 transition-all">
                  <img
                    src={col.image}
                    alt={col.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm text-muted-foreground font-medium">#{idx + 1}</span>
                    <h3 className="font-semibold truncate">{col.name}</h3>
                    {col.verified && (
                      <Badge variant="outline" className="text-xs border-primary/50 bg-primary/5">
                        ✓ Verified
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{col.creator}</p>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">Items</p>
                      <p className="font-semibold">{col.items}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Floor</p>
                      <p className="font-semibold text-primary">{col.floorPrice} π</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Volume</p>
                      <p className="font-semibold text-accent">{col.volume} π</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Trending Artists */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-bold">Trending Artists</h2>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {artists.map((artist, idx) => (
            <Card
              key={artist.id}
              className="bg-card border border-border p-4 cursor-pointer hover:border-primary transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                    <img
                      src={artist.avatar}
                      alt={artist.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-sm text-muted-foreground">#{idx + 1}</span>
                      <h3 className="font-semibold">{artist.name}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {artist.followers} followers • {artist.nfts} NFTs
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="border-border hover:bg-background hover:border-primary">
                  Follow
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
