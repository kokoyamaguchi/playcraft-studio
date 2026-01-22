/**
 * Design Token Types
 */

export type TokenValue = string | number;

export type TokenReference = string;

export interface BrandToken {
  value: TokenValue;
  type: 'color' | 'spacing' | 'typography' | 'sizing' | 'borderRadius';
}

export interface AliasToken {
  value: TokenReference; // References a Brand token
  type: 'color' | 'spacing' | 'typography' | 'sizing' | 'borderRadius';
}

export interface MappedToken {
  value: TokenReference; // References an Alias token
  type: 'color' | 'spacing' | 'typography' | 'sizing' | 'borderRadius';
}

export interface TokenCollection<T> {
  [key: string]: T | TokenCollection<T>;
}

export type ResolvedToken = {
  value: TokenValue;
  type: 'color' | 'spacing' | 'typography' | 'sizing' | 'borderRadius';
  path: string;
};
