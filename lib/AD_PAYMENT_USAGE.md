# Ad Payment Button Implementation Guide

## Overview

The `AdPaymentButton` component provides a seamless way to integrate Pi Network payments for the Ad feature (1.0 Pi per hour) into your NFT marketplace application. This component handles the complete payment flow including product lookup, purchase processing, and error handling.

## Product Configuration

- **Product ID**: `69cb3f6faa263ec820b5243c`
- **Product Name**: Ad feature for collections or products
- **Price**: 1.0 Pi
- **Duration**: 1 hour of ad running
- **Type**: Consumable (can be purchased multiple times)

## Component Props

```typescript
interface AdPaymentButtonProps {
  collectionName?: string;        // Name of collection/NFT being advertised (default: "Your Collection")
  onSuccess?: (result: {          // Callback fired on successful payment
    productId: string;
    paymentId: string;
    txid: string;
  }) => void;
  onError?: (error: string) => void;  // Callback fired on error
  className?: string;             // Additional CSS classes
}
```

## Usage Examples

### Basic Usage in Collection Creator

```typescript
import { AdPaymentButton } from '@/components/ad-payment-button';

export function CollectionCreator() {
  const handleAdSuccess = (result) => {
    console.log('Ad activated:', result);
    // Update collection status or refresh data
  };

  return (
    <div>
      {/* ... collection form ... */}
      <AdPaymentButton
        collectionName="My NFT Collection"
        onSuccess={handleAdSuccess}
      />
    </div>
  );
}
```

### With Error Handling in NFT Listing

```typescript
export function NFTListing() {
  const handleAdError = (error) => {
    console.error('Ad payment failed:', error);
    // Show toast or handle error
  };

  return (
    <div>
      {/* ... listing form ... */}
      <AdPaymentButton
        collectionName={selectedNFT?.title}
        onError={handleAdError}
      />
    </div>
  );
}
```

## Technical Implementation Details

### Authentication Flow

The component uses the `usePiAuth()` hook to access:
- `sdk`: SDKLite instance for making purchases
- `products`: Array of available products from Pi Network
- `restoredPurchases`: User's previous purchases

### Product Lookup

```typescript
const productId = PRODUCT_CONFIG.PRODUCT_69cb3f6faa263ec820b5243c;
const product = products?.find((p) => p.id === productId);
```

### Purchase Process

1. **Validate Product**: Checks if product exists in products array
2. **Initiate Purchase**: Calls `sdk.makePurchase(product.slug)`
3. **Consume Product**: Calls `sdk.state.consume(product.slug, 1)` to mark ad as used
4. **Handle Response**: Returns `{ productId, paymentId, txid }`

### Error Handling

The component catches and handles three error types:
- `product_not_found`: Product configuration issue
- `purchase_cancelled`: User cancelled payment
- `purchase_error`: Payment processing error

## Features

- ✅ Automatic product discovery from Pi Network
- ✅ Real-time price display
- ✅ Purchase quantity tracking
- ✅ Consumable product support (1 ad per purchase)
- ✅ Success and error states with visual feedback
- ✅ Loading state with spinner
- ✅ Accessible error messages
- ✅ Responsive design
- ✅ Dark mode support

## Component States

### Loading
- Spinner animation with "Processing..." text
- Button disabled during transaction

### Success
- Green success card with celebration emoji
- Shows collection name and duration
- Auto-clears after 3 seconds

### Error
- Red error card with icon
- Displays specific error message
- Non-dismissible (user can retry)

### Product Not Available
- Gray info card
- Suggests refreshing or contacting support

## Integration Checklist

- [ ] Component is imported in your page/component
- [ ] `usePiAuth()` context is available (wrapped in `PiAuthProvider`)
- [ ] PRODUCT_CONFIG is properly configured with the product ID
- [ ] Success/error callbacks are implemented (optional but recommended)
- [ ] Mobile styling is verified
- [ ] Error messages are user-friendly

## Troubleshooting

### Button appears disabled
- Ensure SDK is initialized: Check `usePiAuth()?.sdk` is not null
- Verify Pi Network authentication completed successfully

### Product not found error
- Check PRODUCT_CONFIG.PRODUCT_69cb3f6faa263ec820b5243c exists
- Verify products array is populated from Pi Network

### Purchase cancelled message
- User deliberately cancelled the payment
- This is expected behavior, not an error

### Payment fails with "purchase_error"
- Check network connectivity
- Verify user has sufficient Pi balance
- Try again after a few seconds

## Best Practices

1. **Always provide collectionName** for better UX context
2. **Implement success callbacks** to update UI after payment
3. **Handle errors gracefully** with user-friendly messages
4. **Test in sandbox mode** before deploying to production
5. **Monitor payment success rate** through onSuccess callbacks

## Related Files

- `/components/ad-payment-button.tsx` - Main component
- `/lib/product-config.ts` - Product configuration (LOCKED)
- `/lib/pi-payment.ts` - Payment utilities
- `/contexts/pi-auth-context.tsx` - Authentication context
- `/components/collection-creator.tsx` - Usage example
- `/components/nft-listing.tsx` - Usage example

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the console logs for detailed error information
3. Verify all Pi Network SDKs are loaded correctly
4. Check that environment variables are set properly
