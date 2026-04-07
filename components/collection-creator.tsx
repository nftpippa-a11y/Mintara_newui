'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, FileUp } from 'lucide-react';
import { AdPaymentButton } from '@/components/ad-payment-button';

interface CollectionCreatorProps {
  onBack: () => void;
}

export function CollectionCreator({ onBack }: CollectionCreatorProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    symbol: '',
    royalty: 5,
    maxSupply: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'royalty' || name === 'maxSupply' ? parseInt(value) || '' : value,
    }));
  };

  const handleSubmit = () => {
    // Handle collection creation
    console.log('Creating collection:', formData);
  };

  const handleAdSuccess = (result: { productId: string; paymentId: string; txid: string }) => {
    console.log('Ad payment successful:', result);
    // You can add additional logic here, like updating the collection status
  };

  const handleAdError = (error: string) => {
    console.log('Ad payment error:', error);
    // Error is already displayed in the component
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Launch Collection</h2>
        <p className="text-sm text-muted-foreground">
          Create your own NFT collection and start minting
        </p>
      </div>

      <div className="space-y-4">
        {/* Collection Banner Upload */}
        <div>
          <label className="text-sm font-semibold block mb-2">Collection Banner</label>
          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer bg-background/50">
            <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm font-medium">Drag and drop or click to upload</p>
            <p className="text-xs text-muted-foreground mt-1">PNG, JPG, GIF (Max 10MB)</p>
          </div>
        </div>

        {/* Collection Name */}
        <div>
          <label className="text-sm font-semibold block mb-2">Collection Name</label>
          <Input
            name="name"
            placeholder="e.g., My Cosmic Collection"
            value={formData.name}
            onChange={handleChange}
            className="bg-card border-border"
          />
        </div>

        {/* Symbol */}
        <div>
          <label className="text-sm font-semibold block mb-2">Symbol</label>
          <Input
            name="symbol"
            placeholder="e.g., COSMIC"
            maxLength={5}
            value={formData.symbol}
            onChange={handleChange}
            className="bg-card border-border uppercase"
          />
          <p className="text-xs text-muted-foreground mt-1">Max 5 characters</p>
        </div>

        {/* Description */}
        <div>
          <label className="text-sm font-semibold block mb-2">Description</label>
          <Textarea
            name="description"
            placeholder="Tell collectors about your collection..."
            value={formData.description}
            onChange={handleChange}
            className="bg-card border-border resize-none"
            rows={4}
          />
        </div>

        {/* Max Supply */}
        <div>
          <label className="text-sm font-semibold block mb-2">Maximum Supply</label>
          <Input
            name="maxSupply"
            type="number"
            placeholder="e.g., 1000 (leave blank for unlimited)"
            value={formData.maxSupply}
            onChange={handleChange}
            className="bg-card border-border"
          />
        </div>

        {/* Royalty */}
        <div>
          <label className="text-sm font-semibold block mb-2">
            Creator Royalty: <span className="text-primary">{formData.royalty}%</span>
          </label>
          <div className="space-y-2">
            <input
              type="range"
              min="0"
              max="50"
              value={formData.royalty}
              onChange={(e) => setFormData(prev => ({ ...prev, royalty: parseInt(e.target.value) }))}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              You choose {formData.royalty}% creator royalty on secondary sales (0–50%). This is separate from Mintara&apos;s
              2% platform fee and Pi network fees.
            </p>
          </div>
        </div>

        {/* Features Grid */}
        <Card className="bg-background/50 border-border p-4">
          <h3 className="text-sm font-semibold mb-3">Collection Features</h3>
          <div className="grid grid-cols-2 gap-2">
            <Badge variant="outline" className="justify-center py-2">
              ✓ Verified Badge
            </Badge>
            <Badge variant="outline" className="justify-center py-2">
              ✓ Discord Integration
            </Badge>
            <Badge variant="outline" className="justify-center py-2">
              ✓ Whitelist System
            </Badge>
            <Badge variant="outline" className="justify-center py-2">
              ✓ Analytics Dashboard
            </Badge>
          </div>
        </Card>

        {/* Create Button */}
        <Button
          onClick={handleSubmit}
          disabled={!formData.name || !formData.symbol}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-base font-semibold"
        >
          <FileUp className="w-4 h-4 mr-2" />
          Launch Collection
        </Button>
      </div>

      <Card className="bg-background/50 border-border p-4">
        <p className="text-xs text-muted-foreground">
          📋 <strong>Note:</strong> You&apos;ll need to pay a small creation fee to launch your collection.
        </p>
      </Card>

      {/* Ad Payment Section */}
      <div className="border-t border-border pt-6">
        <h3 className="text-lg font-semibold mb-4">Promote Your Collection</h3>
        <AdPaymentButton
          collectionName={formData.name || 'Your Collection'}
          onSuccess={handleAdSuccess}
          onError={handleAdError}
        />
      </div>
    </div>
  );
}
