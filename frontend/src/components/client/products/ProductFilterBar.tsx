import React from 'react';
import { SearchInput } from '../../common/SearchInput';
import { FilterTabs, type FilterTabOption } from '../../common/FilterTabs';

interface ProductFilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedFilter: string;
  onFilterChange: (id: string) => void;
  filterOptions: FilterTabOption[];
}

export const ProductFilterBar: React.FC<ProductFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedFilter,
  onFilterChange,
  filterOptions,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5">
      <div className="w-full sm:w-72">
        <SearchInput
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Search by serial, model or name..."
        />
      </div>
      <FilterTabs
        options={filterOptions}
        activeId={selectedFilter}
        onSelect={onFilterChange}
      />
    </div>
  );
};
