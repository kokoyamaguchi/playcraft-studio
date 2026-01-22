/**
 * Token Resolver
 */

import { brand } from './brand';
import { alias } from './alias';
import { mapped } from './mapped';
import type { TokenValue, ResolvedToken } from './types';

type TokenCollection = Record<string, any>;

function getNestedValue(obj: TokenCollection, path: string): any {
  return path.split('.').reduce((current, key) => current?.[key], obj);
}

function resolveReference(
  reference: string,
  visited: Set<string> = new Set()
): TokenValue {
  if (visited.has(reference)) {
    throw new Error(`Circular reference detected: ${reference}`);
  }
  visited.add(reference);

  const [collection, ...pathParts] = reference.split('.');
  const path = pathParts.join('.');

  let token: any;

  switch (collection) {
    case 'brand': token = getNestedValue(brand, path); break;
    case 'alias': token = getNestedValue(alias, path); break;
    case 'mapped': token = getNestedValue(mapped, path); break;
    default: throw new Error(`Unknown collection: ${collection}`);
  }

  if (!token) throw new Error(`Token not found: ${reference}`);

  if (typeof token.value === 'string' && (token.value.startsWith('brand.') || token.value.startsWith('alias.') || token.value.startsWith('mapped.'))) {
    return resolveReference(token.value, visited);
  }

  return token.value;
}

export function flattenTokens(collection: 'brand' | 'alias' | 'mapped'): Record<string, TokenValue> {
  const tokens: Record<string, TokenValue> = {};
  const source = collection === 'brand' ? brand : collection === 'alias' ? alias : mapped;

  function traverse(obj: any, prefix: string = '') {
    for (const [key, value] of Object.entries(obj)) {
      const path = prefix ? `${prefix}.${key}` : key;
      if (value && typeof value === 'object' && 'value' in value && 'type' in value) {
        try {
          tokens[path] = resolveReference(`${collection}.${path}`);
        } catch (error) {
          console.warn(`Failed to resolve token ${collection}.${path}:`, error);
        }
      } else if (value && typeof value === 'object') {
        traverse(value, path);
      }
    }
  }

  traverse(source);
  return tokens;
}
