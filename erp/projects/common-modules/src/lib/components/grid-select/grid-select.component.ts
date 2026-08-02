import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
  ElementRef,
  ViewChild,
  ViewChildren,
  QueryList,
  HostListener,
  Renderer2,
  OnInit,
  OnDestroy,
  SimpleChanges,
  ChangeDetectorRef,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { globalization, LanguageService } from 'common-services';

interface TreeNode {
  [key: string]: any;
  children?: TreeNode[];
  level?: number;
  expanded?: boolean;
  parent?: TreeNode;
}

interface DropdownPosition {
  top: number;
  left: number;
  width: number;
  openLeft: boolean;
}

@Component({
  selector: 'app-grid-select',
  templateUrl: './grid-select.component.html',
  styleUrls: ['./grid-select.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => GridSelectComponent),
      multi: true,
    },
  ],
  standalone: false,
})
export class GridSelectComponent
  implements ControlValueAccessor, OnInit, OnDestroy
{
  columns: { key: string; header: string }[] = [];
  treeData: TreeNode[] = [];
  flatData: TreeNode[] = [];
 globalSearchTerm: string = '';
  filteredOptions: any[] = [];
  private originalOptionsBackup: any[] = [];

  @Input() options: any[] = [];
  @Input() placeholder: string = 'Select an option';
  @Input() displayValue: any;
  @Input() displayProperty: string = '';
  @Input() gridValue: any;
  @Input() multiple: boolean = false;
  @Input() maxSelections: number = 0;
  @Input() maxVisibleItems: number = 3;
  @Input() showCheckboxes: boolean = true;
  @Input() expandAll: boolean = false;
  @Input() isReadOnly: boolean = false
  @Output() selectionChange = new EventEmitter<any>();
  @Output() nodeToggle = new EventEmitter<{
    node: TreeNode;
    expanded: boolean;
  }>();

  @ViewChild('triggerElement') triggerElement!: ElementRef;
  @ViewChild('searchGridInput') searchGridInput!: ElementRef;
  // مرجع به کامپوننت nz-table برای دسترسی به داده‌های صفحه‌ی فعلی (basicTable.data)
  @ViewChild('basicTable') basicTable: any;
  // مرجع به تمام سطرهای <tr> رندرشده، برای اسکرول‌کردن خودکار به سطر هایلایت‌شده
  @ViewChildren('rowRef') rowElements!: QueryList<ElementRef>;

  columnFilters: { [key: string]: string } = {};
  filterVisible: boolean[] = [];
  originalOptions: any[] = [];
  g = globalization;
  selectedOption: any | null = null;
  selectedOptions: any[] = [];
  isOpen = false;
  dropdownPosition: DropdownPosition = {
    top: 0,
    left: 0,
    width: 0,
    openLeft: false,
  };

  // ایندکس سطری که با کیبورد (Arrow Up/Down) هایلایت شده؛ -1 یعنی چیزی هایلایت نیست
  highlightedIndex: number = -1;

  private documentClickListener?: () => void;
  isEqual: boolean = false;
  isTreeView: boolean = false;
  private parentIdProperty: string = '';
  private onChange = (value: any) => {};
  private onTouched = () => {};

  constructor(
    private renderer: Renderer2,
    private elementRef: ElementRef,
    private cdRef: ChangeDetectorRef,
    public _language: LanguageService
  ) {}

  ngOnInit() {
    this.displayValue == this.displayProperty
      ? (this.isEqual = true)
      : (this.isEqual = false);

    this.documentClickListener = this.renderer.listen(
      'document',
      'click',
      (event: Event) => {
        if (!this.elementRef.nativeElement.contains(event.target)) {
          this.closeDropdown();
        }
      },
    );
    if(this.options){
    this.filteredOptions = [...this.options];
    this.originalOptionsBackup = [...this.options];
    }

  
  }


  async ngOnChanges(changes: SimpleChanges) {
 
    if (changes['options']?.currentValue) {
      this.originalOptions = [...this.options];
       this.originalOptionsBackup = [...this.options];
      this.columns = this.generateColumnsFromOptions(this.options);
      this.detectParentIdProperty();
      this.buildTreeData();
      this.filterVisible = this.columns.map(() => false);
    }

    if (!!this.gridValue && !!this.options) {
      if (this.multiple && Array.isArray(JSON.parse(this.gridValue))) {
        this.selectedOptions = this.options.filter((option) =>
          this.gridValue?.toString().includes(option[this.displayValue]),
        );
      } else {
        var d = this.gridValue?.toString().split('***');
        if (d.length == 2) {
          const option = this.options.filter(
            (t) => t[this.displayValue] == d[0],
          );
          this.selectedOption = option[0] || null;
          //this.selectOption(option[0] || {});
        } else {
          const option = this.options.filter(
            (t) => t[this.displayValue] == this.gridValue,
          );
          this.selectedOption = option[0] || null;
          //this.selectOption(option[0] || {});
        }
        this.selectionChange.emit(this.selectedOption);
      }
    }
    // if (changes['gridValue']?.currentValue) {
    // }

    if (changes['expandAll']?.currentValue) {
      this.toggleAllNodes(this.expandAll);
    }
  }

  ngOnDestroy() {
    if (this.documentClickListener) {
      this.documentClickListener();
    }
  }
   applyGlobalSearch() {
    if (!this.globalSearchTerm || this.globalSearchTerm.trim() === '') {
      this.filteredOptions = [...this.originalOptionsBackup];
      this.options = [...this.originalOptionsBackup];
    } else {
      const searchTerm = this.globalSearchTerm.toLowerCase().trim();

      this.filteredOptions = this.originalOptionsBackup.filter(item => {
        return Object.keys(item).some(key => {
         
          if (key === 'SelfId' || key.endsWith('_Id') || key.endsWith('_λ')) {
            return false;
          }
          
          const value = item[key];
          if (value === null || value === undefined) return false;
          
          return value.toString().toLowerCase().includes(searchTerm);
        });
      });
      
      this.options = [...this.filteredOptions];
    }
    this.buildTreeData();
    // با هر تغییر نتایج جستجو، هایلایت کیبورد ریست می‌شود
    this.highlightedIndex = -1;
    this.cdRef.detectChanges();
  }

  clearGlobalSearch(event: Event) {
    event.stopPropagation();
    this.globalSearchTerm = '';
    this.filteredOptions = [...this.originalOptionsBackup];
    this.options = [...this.originalOptionsBackup];
    this.buildTreeData();
    this.highlightedIndex = -1;
    this.cdRef.detectChanges();
  }

  onFilterIconClick(index: number, event: Event) {
    event.stopPropagation();
    this.filterVisible = this.filterVisible.map((v, i) =>
      i === index ? !v : false,
    );
  }

  applyFilters() {
    this.options = this.originalOptions.filter((item) => {
      return Object.keys(this.columnFilters).every((key) => {
        const filterValue = this.columnFilters[key];
        if (!filterValue) return true;

        return item[key]
          ?.toString()
          .toLowerCase()
          .includes(filterValue.toLowerCase());
      });
    });

    this.buildTreeData();
    this.highlightedIndex = -1;
  }

  clearFilter(key: string, index: number) {
    this.columnFilters[key] = '';
    this.filterVisible[index] = false;
    this.options = [...this.originalOptions];
    this.buildTreeData();
    this.highlightedIndex = -1;
  }

  private detectParentIdProperty(): void {
    if (!this.options || this.options.length === 0) return;

    const sample = this.options[0];
    const idProperties = Object.keys(sample).filter(
      (key) => key.endsWith('_Id') && key !== 'SelfId',
    );

    // کلید اصلی (مثلاً Category_Id یا Product_Id)
    this.parentIdProperty = idProperties.length > 0 ? idProperties[0] : '';
  }

  private buildTreeData(): void {
    // 
    if (!this.options || this.options.length === 0) {
      this.treeData = [];
      this.flatData = [];
      return;
    }

    const itemsMap = new Map<string, TreeNode>();
    const roots: TreeNode[] = [];

    // ساخت نودها با کلید اصلی
    this.options.forEach((item) => {
      const mainKey = Object.keys(item).find(
        (k) => k.endsWith('_Id') && k !== 'SelfId',
      );
      if (!mainKey) return;

      const node: TreeNode = {
        ...item,
        children: [],
        expanded: this.expandAll,
      };

      itemsMap.set(item[mainKey], node);
    });

    // ساخت رابطه والد-فرزند
    this.options.forEach((item) => {
      const mainKey = Object.keys(item).find(
        (k) => k.endsWith('_Id') && k !== 'SelfId',
      );
      if (!mainKey) return;

      const node = itemsMap.get(item[mainKey])!;
      const parentId = item.SelfId; // ریلیشن
      if (parentId && itemsMap.has(parentId)) {
        this.isTreeView = true;
        const parent = itemsMap.get(parentId)!;
        node.parent = parent;
        node.level = (parent.level ?? 0) + 1;
        parent.children.push(node);
      } else {
        node.level = 0;
        if (!roots.includes(node)) {
          roots.push(node);
        }
      }
    });

    this.treeData = roots;
    this.flatData = this.flattenTreeData(roots);
  }

  private flattenTreeData(
    nodes: TreeNode[],
    result: TreeNode[] = [],
  ): TreeNode[] {
    for (const node of nodes) {
      result.push(node);
      if (node.children?.length && node.expanded) {
        this.flattenTreeData(node.children, result);
      }
    }
    return result;
  }

  toggleNode(node: TreeNode, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }

    node.expanded = !node.expanded;
    this.flatData = this.flattenTreeData(this.treeData);
    this.nodeToggle.emit({ node, expanded: node.expanded });
  }

  toggleAllNodes(expanded: boolean): void {
    const toggleNodes = (nodes: TreeNode[]) => {
      nodes.forEach((node) => {
        node.expanded = expanded;
        if (node.children) {
          toggleNodes(node.children);
        }
      });
    };

    toggleNodes(this.treeData);
    this.flatData = this.flattenTreeData(this.treeData);
  }

  hasChildren(node: TreeNode): boolean {
    return !!(node.children && node.children.length > 0);
  }

  getVisibleSelectedOptions(): any[] {
    if (
      !this.multiple ||
      !this.selectedOptions ||
      this.selectedOptions.length === 0
    ) {
      return [];
    }
    return this.selectedOptions.slice(0, this.maxVisibleItems);
  }

  getHiddenItemsCount(): number {
    if (
      !this.multiple ||
      !this.selectedOptions ||
      this.selectedOptions.length <= this.maxVisibleItems
    ) {
      return 0;
    }
    return this.selectedOptions.length - this.maxVisibleItems;
  }

  toggleDropdown(event?: Event) {
      
    if(this.isReadOnly){
      return
    }
    if (event) {
      event.stopPropagation();
    }

    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      // هر بار که دراپ‌داون باز می‌شود، هایلایت کیبورد از نو شروع می‌شود
      this.highlightedIndex = -1;
      this.calculateDropdownPosition();
      this.onTouched();
    }
  }

  generateColumnsFromOptions(
    options: any[],
  ): { key: string; header: string }[] {
    if (!options || options.length === 0) return [];

    const sample = options[0];
    return Object.keys(sample)
      .filter(
        (key) =>
          key.endsWith('_λ') &&
          key !== 'SelfId' &&
          key !== this.parentIdProperty &&
          !key.endsWith('_Id')&&
          !key.endsWith('_Id_λ'),
      )
      .map((key) => ({
        key: key,
        header: this.formatHeader(key.replace(/_λ$/, '')),
      }));
  }

  private formatHeader(key: string): string {
    return key
      .replace(/_/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

calculateDropdownPosition() {

  const trigger = this.triggerElement.nativeElement as HTMLElement;
  const rect = trigger.getBoundingClientRect();
  
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
  const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft || 0;
  
  // محاسبه ارتفاع واقعی dropdown
  const dropdownElement = this.elementRef.nativeElement.querySelector('.dropdown-table');
  let dropdownWidth = 400;
  let dropdownHeight = 300; // مقدار پیش‌فرض
  
  if (dropdownElement) {
    // اگر dropdown قبلا رندر شده، ارتفاع واقعی آن را بگیر
    const dropdownRect = dropdownElement.getBoundingClientRect();
    if (dropdownRect.height > 0) {
      dropdownHeight = dropdownRect.height;
    }
    // عرض را هم از استایل محاسبه کن
    const computedStyle = window.getComputedStyle(dropdownElement);
    if (computedStyle.width && computedStyle.width !== 'auto') {
      dropdownWidth = parseInt(computedStyle.width, 10);
    }
  }
  
  // محدود کردن ارتفاع برای نمایش بهتر
  const maxHeight = Math.min(dropdownHeight, 400);
  dropdownHeight = Math.max(dropdownHeight, 200);
  
  const isRTL = document.body.getAttribute('dir') === 'rtl';
  
  let left: number;
  if (isRTL) {
    const rightEdge = window.innerWidth - rect.right;
    left = scrollLeft + window.innerWidth - rightEdge - dropdownWidth;
    left = Math.max(scrollLeft + 10, Math.min(left, scrollLeft + window.innerWidth - dropdownWidth - 10));
  } else {
    left = rect.left + scrollLeft;
    left = Math.min(left, scrollLeft + window.innerWidth - dropdownWidth - 10);
    left = Math.max(scrollLeft + 10, left);
  }
  
  let top = rect.bottom + scrollTop;
  const spaceBelow = window.innerHeight - rect.bottom - 10; // 10px margin
  const spaceAbove = rect.top - 10;
  
  // بررسی فضای موجود و تصمیم‌گیری برای نمایش dropdown
  if (spaceBelow < dropdownHeight && spaceAbove > dropdownHeight) {
    top = rect.top + scrollTop - dropdownHeight;
  } else if (spaceBelow < dropdownHeight) {
    // اگر فضای کافی در پایین و بالا نیست، محدود به فضای موجود کن
    top = rect.bottom + scrollTop;
    // ارتفاع را محدود کن
    const availableHeight = Math.max(spaceBelow, spaceAbove);
    if (availableHeight > 100) {
      // تنظیم max-height روی dropdown-table در CSS
      const dropdownTable = this.elementRef.nativeElement.querySelector('.dropdown-table');
      if (dropdownTable) {
        dropdownTable.style.maxHeight = Math.min(availableHeight - 20, 400) + 'px';
      }
    }
  }
  
  this.dropdownPosition = {
    top: Math.max(scrollTop + 5, top),
    left,
    width: dropdownWidth,
    openLeft: isRTL ? true : (left + dropdownWidth > scrollLeft + window.innerWidth)
  };
  if (!this.triggerElement) return;
  setTimeout(() => {
  this.searchGridInput.nativeElement.focus();
  }, 300);
}
  @HostListener('window:resize')
  onWindowResize() {
    if (this.isOpen) {
      this.calculateDropdownPosition();
    }
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    if (this.isOpen) {
      this.calculateDropdownPosition();
    }
  }

  /**
   * هندلر کیبورد روی اینپوت سرچ:
   * - ArrowDown / ArrowUp: جابه‌جایی هایلایت بین سطرهای صفحه‌ی جاری جدول (basicTable.data)
   * - Enter: انتخاب سطر هایلایت‌شده (همان رفتار کلیک روی سطر)
   * - Escape: بستن دراپ‌داون
   */
  onSearchKeydown(event: KeyboardEvent) {
    const data: any[] = this.basicTable?.data || [];

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!data.length) return;
        this.highlightedIndex =
          this.highlightedIndex < data.length - 1
            ? this.highlightedIndex + 1
            : 0;
        this.scrollToHighlighted();
        break;

      case 'ArrowUp':
        event.preventDefault();
        if (!data.length) return;
        this.highlightedIndex =
          this.highlightedIndex > 0
            ? this.highlightedIndex - 1
            : data.length - 1;
        this.scrollToHighlighted();
        break;

      case 'Enter':
        event.preventDefault();
        event.stopPropagation();
      let selected = false;
      if (this.highlightedIndex >= 0 && this.highlightedIndex < data.length) {
        this.selectOption(data[this.highlightedIndex]);
        selected = true;
      } else if (data.length > 0) {
        this.selectOption(data[0]);
        selected = true;
      }
     if (selected && !this.multiple) {
        setTimeout(() => {
          const hostEl = this.elementRef.nativeElement as HTMLElement;
          hostEl.dispatchEvent(
            new KeyboardEvent('keydown', {
              key: 'Enter',
              bubbles: true,
              cancelable: true,
            }),
          );
        });
      }
      break;

      case 'Escape':
            event.preventDefault();
      event.stopPropagation();
      this.closeDropdown();
        break;
    }
  }

  /** اسکرول خودکار به سطر هایلایت‌شده در صورتی که خارج از دید باشد */
  private scrollToHighlighted(): void {
    // یک tick صبر می‌کنیم تا view آپدیت شود و QueryList رفرش شود
    setTimeout(() => {
      const rows = this.rowElements?.toArray();
      const rowEl = rows?.[this.highlightedIndex]?.nativeElement as
        | HTMLElement
        | undefined;
      if (rowEl) {
        rowEl.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  selectOption(option: TreeNode) {
    if (this.multiple) {
      this.toggleOptionSelection(option);
    } else {
      this.selectedOption = option;
      this.closeDropdown();
      this.onChange(option[this.displayValue]);
      this.selectionChange.emit(option);
      this.cdRef.detectChanges();
    }
  }

  toggleOptionSelection(option: TreeNode, event?: Event) {
    if (event) {
      event.stopPropagation();
    }

    const isSelected = this.isOptionSelected(option);

    if (isSelected) {
      this.selectedOptions = this.selectedOptions.filter(
        (selected) => selected[this.displayValue] !== option[this.displayValue],
      );
    } else {
      if (
        this.maxSelections > 0 &&
        this.selectedOptions.length >= this.maxSelections
      ) {
        return;
      }
      this.selectedOptions = [...this.selectedOptions, option];
    }

    this.emitMultipleSelectionChange();
  }

  removeOption(option: any, event: Event) {
    event.stopPropagation();
    this.selectedOptions = this.selectedOptions.filter(
      (selected) => selected[this.displayValue] !== option[this.displayValue],
    );
    this.emitMultipleSelectionChange();
  }

  isOptionSelected(option: any): boolean {
    if (this.multiple) {
      return this.selectedOptions.some(
        (selected) => selected[this.displayValue] === option[this.displayValue],
      );
    } else {
      return (
        this.selectedOption?.[this.displayValue] === option[this.displayValue]
      );
    }
  }

  isAllSelected(): boolean {
    if (!this.multiple || this.flatData.length === 0) return false;
    return this.selectedOptions.length === this.flatData.length;
  }

  toggleSelectAll(event: Event) {
    event.stopPropagation();

    if (this.isAllSelected()) {
      this.selectedOptions = [];
    } else {
      if (this.maxSelections > 0) {
        this.selectedOptions = this.flatData.slice(0, this.maxSelections);
      } else {
        this.selectedOptions = [...this.flatData];
      }
    }

    this.emitMultipleSelectionChange();
  }

  private emitMultipleSelectionChange() {
    if (this.multiple) {
      const values = this.selectedOptions.map(
        (option) => option[this.displayValue],
      );
      this.onChange(values);
      this.selectionChange.emit(this.selectedOptions);
    }
    this.cdRef.detectChanges();
  }

  clearAll() {
    if (this.multiple) {
      this.selectedOptions = [];
      this.emitMultipleSelectionChange();
    } else {
      this.selectedOption = null;
      this.onChange(null);
      this.selectionChange.emit(null);
    }
    this.closeDropdown();
  }

  writeValue(value: any): void {
    if (this.multiple) {
      if (value && Array.isArray(value)) {
        this.selectedOptions =
          this.options.filter((option) =>
            value.includes(option[this.displayValue]),
          ) || [];
      } else {
        this.selectedOptions = [];
      }
    } else {
      if (value) {
        this.selectedOption =
          this.options.find((opt) => opt[this.displayValue] === value) || null;
      } else {
        this.selectedOption = null;
      }
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  getDisplayValue(): string {
    if (this.multiple) {
      if (this.selectedOptions.length === 0) {
        return this.placeholder;
      }
      const visibleItems = this.getVisibleSelectedOptions();
      const displayText = visibleItems
        .map((opt) => opt[this.displayProperty])
        .join(', ');

      if (this.selectedOptions.length > this.maxVisibleItems) {
        return `${displayText} +${this.getHiddenItemsCount()} more`;
      }
      return displayText;
    } else {
      return this.selectedOption
        ? this.selectedOption[this.displayProperty]
        : this.placeholder;
    }
  }
get isBodyRTL(): boolean {
  return document.body.getAttribute('dir') === 'rtl';
}
  closeDropdown() {
    this.isOpen = false;
  }
}