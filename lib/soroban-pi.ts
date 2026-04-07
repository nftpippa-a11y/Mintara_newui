/**
 * Soroban flows for Pi Browser: backend prepares unsigned XDR; the wallet signs;
 * this module submits via JSON-RPC and optionally polls for inclusion.
 */

import { api } from '@/lib/api';

export type PrepareListResponse = {
  transactionXdr: string;
  networkPassphrase: string;
};

/**
 * Injected by the host (Pi Browser app) to sign prepared Soroban transactions.
 * Assign: `window.__MINTARA_SIGN_SOROBAN = async (xdr, passphrase) => signedXdr`
 */
declare global {
  interface Window {
    __MINTARA_SIGN_SOROBAN?: (
      unsignedTransactionXdr: string,
      networkPassphrase: string
    ) => Promise<string>;
  }
}

export async function signPreparedTransaction(
  unsignedXdr: string,
  networkPassphrase: string
): Promise<string> {
  if (typeof window !== 'undefined' && typeof window.__MINTARA_SIGN_SOROBAN === 'function') {
    return window.__MINTARA_SIGN_SOROBAN(unsignedXdr, networkPassphrase);
  }
  throw new Error(
    'No wallet signer: set window.__MINTARA_SIGN_SOROBAN(unsignedXdr, passphrase) => Promise<signedXdr> using the Pi wallet / Stellar SDK.'
  );
}

async function rpcCall<T>(rpcUrl: string, method: string, params: object): Promise<T> {
  const res = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method,
      params
    })
  });
  const json = (await res.json()) as { result?: T; error?: { message?: string } };
  if (json.error) {
    throw new Error(json.error.message ?? 'RPC error');
  }
  if (json.result === undefined) {
    throw new Error('Invalid RPC response');
  }
  return json.result;
}

export async function sendTransaction(rpcUrl: string, signedTransactionXdr: string): Promise<{
  hash: string;
  status: string;
}> {
  const result = await rpcCall<{ hash: string; status: string }>(rpcUrl, 'sendTransaction', {
    transaction: signedTransactionXdr
  });
  return result;
}

export async function getTransaction(rpcUrl: string, hash: string): Promise<{
  status: string;
}> {
  return rpcCall(rpcUrl, 'getTransaction', { hash });
}

export async function prepareListNft(body: {
  source: string;
  seller: string;
  marketplaceContractId: string;
  nftContractId: string;
  tokenId: number;
  priceStroops: string;
}): Promise<PrepareListResponse> {
  const { data } = await api.post<PrepareListResponse>('/api/soroban/prepare-list', body);
  return data;
}

export async function registerListingMirror(body: {
  onChainListingId: string;
  marketplaceContractId: string;
  nftContractId: string;
  tokenId: number;
  seller: string;
  priceStroops: string;
  listTxHash: string;
  nftMintId?: string;
}): Promise<void> {
  await api.post('/api/marketplace/listings/register', body);
}

/**
 * Full list flow: prepare → sign → send → resolve listing id from verify endpoint → register mirror.
 */
export async function listNftWithPiWallet(params: {
  rpcUrl: string;
  prepareBody: Parameters<typeof prepareListNft>[0];
  nftMintId?: string;
}): Promise<{ txHash: string; onChainListingId: string }> {
  const prep = await prepareListNft(params.prepareBody);
  const signed = await signPreparedTransaction(prep.transactionXdr, prep.networkPassphrase);
  const sent = await sendTransaction(params.rpcUrl, signed);
  if (sent.status === 'ERROR') {
    throw new Error(`sendTransaction: ${sent.status}`);
  }
  const txHash = sent.hash;

  let onChainListingId: string | undefined;
  for (let i = 0; i < 24; i++) {
    const { data } = await api.post<{
      successful: boolean;
      returnValue?: unknown;
    }>('/api/soroban/verify-transaction', {
      txHash,
      kind: 'list_nft',
      marketplaceContractId: params.prepareBody.marketplaceContractId
    });
    if (data.returnValue !== undefined && data.returnValue !== null) {
      onChainListingId = String(data.returnValue);
      break;
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  if (!onChainListingId) {
    throw new Error('Timed out waiting for list_nft return value; try register with tx hash manually.');
  }

  await registerListingMirror({
    onChainListingId,
    marketplaceContractId: params.prepareBody.marketplaceContractId,
    nftContractId: params.prepareBody.nftContractId,
    tokenId: params.prepareBody.tokenId,
    seller: params.prepareBody.seller,
    priceStroops: params.prepareBody.priceStroops,
    listTxHash: txHash,
    nftMintId: params.nftMintId
  });
  return { txHash, onChainListingId };
}
