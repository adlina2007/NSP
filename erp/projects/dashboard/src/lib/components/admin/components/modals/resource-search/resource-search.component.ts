import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { globalization, LanguageService } from 'common-services';

export enum resourceType {
  Sql = 1,
  Excel = 2
}

export enum dataTransferType {
  immediate = 1,
  scheduled = 2,
  online = 3,
}

export enum resourceTypeItem {
  query = 1,
  table = 2,
  view = 3,
  form = 4
}

@Component({
  selector: 'app-resource-search',
  templateUrl: './resource-search.component.html',
  styleUrls: ['./resource-search.component.scss'],
  standalone: false
})
export class ResourceSearchComponent implements OnInit {
  @Output() onOk = new EventEmitter<any>();
  @Output() onCancel = new EventEmitter<void>();
  @Input() filterFormValues: any = {};

  filterForm: FormGroup;
  g = globalization;
  resourceTypes = [];
  dataTransferTypes = [];
  resourceTypeItems = [];
  constructor(private fb: FormBuilder, public _language: LanguageService) {
    this.filterForm = this.fb.group({
      id: [null],
      name: [null],
      resourceTypeId: [null],
      dataTransferType: [null],
      generatedTableName: [null],
      categoryId: [null],
      resourceTypeItemId: [null],
      originResourceName: [null]
    });
    this.resourceTypes.push(
      { id: resourceType.Sql, title: this.g[this._language.lang].SQL },
      { id: resourceType.Excel, title: this.g[this._language.lang].excell }
    );

    this.dataTransferTypes.push(
      { id: dataTransferType.immediate, title: this.g[this._language.lang].Immediately},
      {id: dataTransferType.scheduled, title: this.g[this._language.lang].scheduled},
      { id: dataTransferType.online, title: this.g[this._language.lang].online }
    );

    this.resourceTypeItems.push(
      {
        id: resourceTypeItem.query, title: this.g[this._language.lang].Query
      },
      {
        id: resourceTypeItem.table, title: this.g[this._language.lang].Table
      },
      {
        id: resourceTypeItem.view, title: this.g[this._language.lang].View
      },
      { id: resourceTypeItem.form, title: this.g[this._language.lang].form },
    );
  }

  ngOnInit() {
    // Initialize the form with passed values
    if (this.filterFormValues) {
      this.filterForm.patchValue(this.filterFormValues);
    }
  }

  handleOk(): void {
    this.onOk.emit(this.filterForm.value);
  }

  handleCancel(): void {
    this.onCancel.emit();
  }
}
