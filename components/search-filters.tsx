'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Filter, X } from 'lucide-react';
import { useState } from 'react';

interface SearchFiltersProps {
  onFiltersChange?: (filters: FilterState) => void;
}

export interface FilterState {
  minPrice?: number;
  maxPrice?: number;
  collection?: string;
  sortBy?: string;
  verified?: boolean;
}

export function SearchFilters({ onFiltersChange }: SearchFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    sortBy: 'trending',
  });

  const collections = ['Genesis', 'Abstracts', 'Cyber', 'Mystical', 'Light', 'Space'];
  const sortOptions = [
    { value: 'trending', label: 'Trending' },
    { value: 'newest', label: 'Newest' },
    { value: 'pricelow', label: 'Price: Low to High' },
    { value: 'pricehigh', label: 'Price: High to Low' },
    { value: 'oldest', label: 'Oldest' },
  ];

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange?.(newFilters);
  };

  const handleReset = () => {
    setFilters({ sortBy: 'trending' });
    onFiltersChange?.({ sortBy: 'trending' });
  };

  const activeFilterCount = Object.entries(filters).filter(
    ([key, value]) => value && key !== 'sortBy'
  ).length;

  return (
    <div className="space-y-4">
      {/* Filter Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 bg-card border border-border rounded-lg hover:border-primary transition-colors"
      >
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5" />
          <span className="font-medium">Filters & Sort</span>
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="bg-primary/20 text-primary border-0">
              {activeFilterCount}
            </Badge>
          )}
        </div>
        <span className="text-muted-foreground">{isOpen ? '−' : '+'}</span>
      </button>

      {/* Filters Panel */}
      {isOpen && (
        <Card className="bg-card border border-border p-4 space-y-4">
          {/* Sort */}
          <div>
            <label className="text-sm font-semibold block mb-2">Sort By</label>
            <select
              value={filters.sortBy || 'trending'}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground text-sm"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div>
            <label className="text-sm font-semibold block mb-2">Price Range (π)</label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={filters.minPrice || ''}
                onChange={(e) => handleFilterChange('minPrice', e.target.value ? parseFloat(e.target.value) : undefined)}
                className="bg-background border-border text-sm"
                step="0.01"
              />
              <Input
                type="number"
                placeholder="Max"
                value={filters.maxPrice || ''}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value ? parseFloat(e.target.value) : undefined)}
                className="bg-background border-border text-sm"
                step="0.01"
              />
            </div>
          </div>

          {/* Collections */}
          <div>
            <label className="text-sm font-semibold block mb-2">Collections</label>
            <div className="flex flex-wrap gap-2">
              {collections.map((col) => (
                <button
                  key={col}
                  onClick={() => handleFilterChange('collection', filters.collection === col ? undefined : col)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                    filters.collection === col
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-background border border-border text-foreground hover:border-primary'
                  }`}
                >
                  {col}
                </button>
              ))}
            </div>
          </div>

          {/* Verified Only */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="verified"
              checked={filters.verified || false}
              onChange={(e) => handleFilterChange('verified', e.target.checked ? true : undefined)}
              className="w-4 h-4"
            />
            <label htmlFor="verified" className="text-sm font-medium cursor-pointer">
              Verified Collections Only
            </label>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border">
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="border-border hover:bg-background hover:border-primary"
            >
              Reset
            </Button>
            <Button
              size="sm"
              onClick={() => setIsOpen(false)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Apply
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
