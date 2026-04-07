'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Heart, Share2, Eye } from 'lucide-react';

interface NFTDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nft?: {
    id: number;
    title: string;
    creator: string;
    price: number;
    image: string;
    collection: string;
    liked?: boolean;
  };
}

export function NFTDetailModal({ open, onOpenChange, nft }: NFTDetailModalProps) {
  if (!nft) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle>{nft.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* NFT Image */}
          <div className="aspect-square rounded-lg overflow-hidden bg-background/50">
            <img
              src={nft.image}
              alt={nft.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Details */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Created by</p>
                <p className="font-semibold">{nft.creator}</p>
              </div>
              <Badge variant="outline">{nft.collection}</Badge>
            </div>

            <Card className="bg-background/50 border-border p-3">
              <p className="text-xs text-muted-foreground mb-1">Current Price</p>
              <p className="text-2xl font-bold text-accent">{nft.price} π</p>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2">
              <Card className="bg-background/50 border-border p-3 text-center">
                <Eye className="w-4 h-4 mx-auto text-primary mb-1" />
                <p className="text-xs font-semibold">2.4K</p>
                <p className="text-xs text-muted-foreground">Views</p>
              </Card>
              <Card className="bg-background/50 border-border p-3 text-center">
                <Heart className="w-4 h-4 mx-auto text-accent mb-1" />
                <p className="text-xs font-semibold">348</p>
                <p className="text-xs text-muted-foreground">Likes</p>
              </Card>
              <Card className="bg-background/50 border-border p-3 text-center">
                <Share2 className="w-4 h-4 mx-auto text-primary mb-1" />
                <p className="text-xs font-semibold">156</p>
                <p className="text-xs text-muted-foreground">Shares</p>
              </Card>
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2 pt-4">
            <Button
              variant="outline"
              className="border-border hover:bg-background hover:border-primary"
            >
              Make Offer
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              Buy Now
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
