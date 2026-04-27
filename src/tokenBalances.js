import { createPublicClient, erc20Abi, formatUnits, http } from 'viem';
import { CHAINS } from './chains.js';

export async function loadTokenBalances(address) {
  const chains = await Promise.all(
    CHAINS.map(async (chain) => {
      const client = createPublicClient({
        chain: {
          id: chain.id,
          name: chain.name,
          nativeCurrency: {
            name: chain.nativeSymbol,
            symbol: chain.nativeSymbol,
            decimals: 18
          },
          rpcUrls: {
            default: { http: [chain.rpcUrl] }
          }
        },
        transport: http(chain.rpcUrl)
      });
      const nativeBalance = await client.getBalance({ address });
      const tokens = await Promise.all(
        chain.tokens.map(async (token) => {
          try {
            const raw = await client.readContract({
              address: token.address,
              abi: erc20Abi,
              functionName: 'balanceOf',
              args: [address]
            });
            return {
              ...token,
              balance: formatBalance(formatUnits(raw, token.decimals)),
              raw: raw.toString()
            };
          } catch (error) {
            return { ...token, balance: 'Unavailable', error: error.message };
          }
        })
      );

      return {
        ...chain,
        nativeBalance: formatBalance(formatUnits(nativeBalance, 18)),
        tokens
      };
    })
  );

  return chains;
}

function formatBalance(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return value;
  if (number === 0) return '0';
  if (number < 0.0001) return '< 0.0001';
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: number > 1 ? 4 : 8
  }).format(number);
}
