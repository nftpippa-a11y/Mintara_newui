'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Zap, CheckCircle } from 'lucide-react';
import { usePiAuth } from '@/contexts/pi-auth-context';
import { PRODUCT_CONFIG } from '@/lib/product-config';
import type { Product } from '@/lib/sdklite-types';

interface AdPaymentButtonProps {
  collectionName?: string;
  onSuccess?: (result: { productId: string; paymentId: string; txid: string }) => void;
  onError?: (error: string) => void;
  className?: string;
}

export function AdPaymentButton({
  collectionName = 'Your Collection',
  onSuccess,
  onError,
  className = '',
}: AdPaymentButtonProps) {
  const { sdk, products, restoredPurchases } = usePiAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Find the Ad product from the product config
  const productId = PRODUCT_CONFIG.PRODUCT_69cb3f6faa263ec820b5243c;
  const product: Product | undefined = products?.find((p) => p.id === productId);

  // Get the current purchase quantity
  const quantity =
    restoredPurchases?.find((p) => p.productId === product?.slug)?.quantity ?? 0;

  // Check if product is available
  const isProductAvailable = !!product;
  const price = product?.price_in_pi ?? 1.0;

  const handlePurchase = async () => {
    if (!sdk || !product) {
      const error = 'Payment system not initialized. Please refresh and try again.';
      setErrorMessage(error);
      onError?.(error);
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    setIsSuccess(false);

    try {
      // Make the purchase
      const result = await sdk.makePurchase(product.slug);

      if (!result.ok) {
        throw new Error('Purchase failed. Please try again.');
      }

      // Consume the product (since this is consumable - 1 hour of ads)
      try {
        await sdk.state.consume(product.slug, 1);
        console.log('[AdPayment] Ad purchase consumed successfully');
      } catch (consumeError) {
        console.warn('[AdPayment] Failed to consume ad:', consumeError);
        // Continue even if consume fails
      }

      // Show success state
      setSuccessMessage(
        `🎉 Ad activated! Your collection "${collectionName}" will be featured for 1 hour.`
      );
      setIsSuccess(true);

      // Call the success callback
      onSuccess?.({
        productId: result.productId,
        paymentId: result.paymentId,
        txid: result.txid,
      });

      // Reset success state after 3 seconds
      setTimeout(() => {
        setIsSuccess(false);
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      let errorMsg = 'Payment failed. Please try again.';

      if (err instanceof Error) {
        if ('code' in err) {
          const errorCode = (err as any).code;
          if (errorCode === 'product_not_found') {
            errorMsg = 'Product configuration error. Please contact support.';
          } else if (errorCode === 'purchase_cancelled') {
            errorMsg = 'Payment was cancelled.';
          } else if (errorCode === 'purchase_error') {
            errorMsg = 'Payment error occurred. Please try again.';
          } else {
            errorMsg = err.message;
          }
        } else {
          errorMsg = err.message;
        }
      }

      setErrorMessage(errorMsg);
      onError?.(errorMsg);
      console.error('[AdPayment] Purchase error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isProductAvailable) {
    return (
      <Card className="bg-background/50 border-border p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
          <p className="text-sm text-muted-foreground">
            Ad feature is currently unavailable. Please try again later.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {isSuccess ? (
        <Card className="bg-green-500/10 border-green-500/30 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-green-700 dark:text-green-400">{successMessage}</p>
          </div>
        </Card>
      ) : errorMessage ? (
        <Card className="bg-destructive/10 border-destructive/30 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
            <p className="text-sm text-destructive">{errorMessage}</p>
          </div>
        </Card>
      ) : null}

      <Card className="bg-card border-border p-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-500" />
                Boost Your Collection
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Featured for 1 hour • Active purchases: {quantity}
              </p>
            </div>
            <Badge className="bg-primary/20 text-primary border-0 text-lg font-bold">
              {price} π
            </Badge>
          </div>

          <div className="text-xs text-muted-foreground space-y-1 bg-background/50 rounded p-2">
            <p>
              <strong>How it works:</strong>
            </p>
            <ul className="list-disc list-inside space-y-0.5">
              <li>Your collection appears in featured section</li>
              <li>Increased visibility for 1 hour</li>
              <li>Boost as many times as you want</li>
            </ul>
          </div>

          <Button
            onClick={handlePurchase}
            disabled={isLoading || !sdk}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
          >
            {isLoading ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                Processing...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Boost Collection ({price} π)
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}
