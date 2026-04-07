'use client';

import { useCallback, useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Copy, ExternalLink, Settings, LogOut } from 'lucide-react';
import { usePiAuth } from '@/contexts/pi-auth-context';
import { fetchNftsByOwner, type NftRecord } from '@/lib/marketplace';

export function UserProfile() {
  const { walletAddress, piUsername } = usePiAuth();
  const [userNFTs, setUserNFTs] = useState<NftRecord[]>([]);

  const load = useCallback(async () => {
    if (!walletAddress) return;
    try {
      const rows = await fetchNftsByOwner(walletAddress);
      setUserNFTs(rows);
    } catch {
      setUserNFTs([]);
    }
  }, [walletAddress]);

  useEffect(() => {
    void load();
  }, [load]);

  const stats = {
    nftsOwned: userNFTs.length,
    collections: 0,
    floorValue: 0,
    totalVolume: 0,
  };

  const transactions = [
    { id: 1, type: 'bought', title: 'Aurora Glow', price: 2.9, date: '2 days ago', status: 'completed' },
    { id: 2, type: 'sold', title: 'Stellar Voyage', price: 3.7, date: '5 days ago', status: 'completed' },
    { id: 3, type: 'listed', title: 'Mystic Portal', price: 4.1, date: 'Now', status: 'active' },
  ];

  const displayWallet = walletAddress || '—';
  const copyToClipboard = () => {
    if (walletAddress) navigator.clipboard.writeText(walletAddress);
  };

  return (
    <div className="space-y-6">
      {/* Wallet Header */}
      <Card className="bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30 p-6">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent mx-auto mb-4" />
          <p className="text-sm text-muted-foreground mb-1">Your Wallet</p>
          <p className="text-sm font-medium mb-1">{piUsername ? `@${piUsername}` : 'Pi user'}</p>
          <div className="flex items-center justify-center gap-2 mb-4">
            <p className="font-mono text-xs break-all max-w-[280px]">{displayWallet}</p>
            <button
              onClick={copyToClipboard}
              className="p-1.5 hover:bg-background rounded transition-colors"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
          <Button size="sm" variant="outline" className="border-border hover:bg-background hover:border-primary">
            Disconnect
          </Button>
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-card border border-border p-4 text-center">
          <p className="text-2xl font-bold text-primary">{stats.nftsOwned}</p>
          <p className="text-xs text-muted-foreground mt-1">NFTs Owned</p>
        </Card>
        <Card className="bg-card border border-border p-4 text-center">
          <p className="text-2xl font-bold text-accent">{stats.collections}</p>
          <p className="text-xs text-muted-foreground mt-1">Collections</p>
        </Card>
        <Card className="bg-card border border-border p-4 text-center">
          <p className="text-2xl font-bold text-primary">{stats.floorValue}</p>
          <p className="text-xs text-muted-foreground mt-1">π Floor Value</p>
        </Card>
        <Card className="bg-card border border-border p-4 text-center">
          <p className="text-2xl font-bold text-accent">{stats.totalVolume}</p>
          <p className="text-xs text-muted-foreground mt-1">Total Volume (π)</p>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="nfts" className="w-full">
        <TabsList className="bg-card border border-border grid w-full grid-cols-2">
          <TabsTrigger value="nfts">My NFTs</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="nfts" className="mt-4">
          <div className="grid grid-cols-2 gap-3">
            {userNFTs.length === 0 && (
              <p className="text-sm text-muted-foreground col-span-2">No NFTs loaded for this wallet.</p>
            )}
            {userNFTs.map((nft) => (
              <Card
                key={nft.id}
                className="bg-card border border-border overflow-hidden cursor-pointer hover:border-primary transition-colors group"
              >
                <div className="aspect-square overflow-hidden relative">
                  <img
                    src="/placeholder.svg?height=150&width=150"
                    alt={nft.id}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                    <Button size="sm" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                      Sell
                    </Button>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold truncate">{nft.id.slice(0, 10)}…</p>
                  <p className="text-xs text-muted-foreground">{nft.status}</p>
                  {nft.sorobanTokenId != null && (
                    <p className="text-xs text-accent font-bold mt-1">Token #{nft.sorobanTokenId}</p>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          <div className="space-y-2">
            {transactions.map((tx) => (
              <Card key={tx.id} className="bg-card border border-border p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold capitalize">{tx.type}</p>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          tx.status === 'completed'
                            ? 'bg-primary/10 text-primary border-primary/30'
                            : 'bg-accent/10 text-accent border-accent/30'
                        }`}
                      >
                        {tx.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{tx.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{tx.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-accent">{tx.price} π</p>
                    <button className="text-primary hover:text-primary/80 mt-1">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Settings */}
      <Card className="bg-card border border-border p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Settings</h3>
          <Settings className="w-5 h-5 text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <button className="w-full text-left px-3 py-2 rounded hover:bg-background/50 transition-colors text-sm">
            Edit Profile
          </button>
          <button className="w-full text-left px-3 py-2 rounded hover:bg-background/50 transition-colors text-sm">
            Notifications
          </button>
          <button className="w-full text-left px-3 py-2 rounded hover:bg-background/50 transition-colors text-sm text-destructive">
            <LogOut className="w-4 h-4 inline mr-2" />
            Log Out
          </button>
        </div>
      </Card>
    </div>
  );
}
