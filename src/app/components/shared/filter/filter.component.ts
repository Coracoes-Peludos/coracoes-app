import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface FilterGroup {
  title: string;
  expanded?: boolean;
  items: { id: string; title: string }[];
}

@Component({
  selector: 'app-filter',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './filter.component.html',
  styleUrl: './filter.component.css',
})
export class FilterComponent {
  @Input() items: FilterGroup[] = [];

  @Input() selectedFilters: Record<string, string[]> = {};

  @Input() imageSrc?: string;

  @Output() filtersChange = new EventEmitter<Record<string, string[]>>();

  toggleFilter(group: string, id: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    if (!this.selectedFilters[group]) {
      this.selectedFilters[group] = [];
    }

    if (checked) {
      if (!this.selectedFilters[group].includes(id)) {
        this.selectedFilters[group].push(id);
      }
    } else {
      this.selectedFilters[group] = this.selectedFilters[group].filter(
        (x) => x !== id
      );
    }

    this.filtersChange.emit(this.selectedFilters);
  }

  isChecked(group: string, id: string): boolean {
    return this.selectedFilters[group]?.includes(id) ?? false;
  }

  toggleExpand(menu: FilterGroup): void {
    menu.expanded = !menu.expanded;
  }
}
