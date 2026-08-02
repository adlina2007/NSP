import { Component, inject, Input, OnInit } from '@angular/core';
import {globalization, LanguageService} from 'common-services';
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { UdtService } from '../../services/udt.service';

@Component({
  selector: 'app-recordHistoryGrid',
  templateUrl: './recordHistoryGrid.Component.html',
  standalone: false,
})
export class RecordHistoryGridComponent implements OnInit {
  g = globalization;
  @Input() record: any;
  @Input() formKey: string;
  @Input() parentId: number;
  
  tableData: any[] = [];
  allFieldNames: string[] = []; // لیست تمام فیلدهای موجود در هر دو رکورد
  changedFieldsMap: Map<number, string[]> = new Map();
  readonly _modalRef: any = null;
  readonly modalData: {
    orginalData: any;
    changedData: any;
  } = null;

  constructor(
    private _nzModalService: NzModalService,
    private _udtService: UdtService,
    private _messageBoxService: NzMessageService,
    private _modal: NzModalService,
    public _language: LanguageService
  ) {
    try {
      this.modalData = inject(NZ_MODAL_DATA);
      this._modalRef = inject(NzModalRef);
    } catch (error) { }
  }

  ngOnInit() {
    this.processModalData();
  }

  processModalData() {
    if (!this.modalData) return;

    const { orginalData, changedData } = this.modalData;
    
    try {
      const originalRecords = JSON.parse(orginalData);
      const changedRecords = JSON.parse(changedData);

      this.allFieldNames = this.getAllFieldNames(originalRecords, changedRecords);
      

      const normalizedOriginal = this.normalizeData(originalRecords[0], this.allFieldNames);
      const normalizedChanged = this.normalizeData(changedRecords[0], this.allFieldNames);
      
      this.tableData = [normalizedOriginal, normalizedChanged];

      this.compareAndFindChangedFields(normalizedOriginal, normalizedChanged);
    } catch (error) {
      console.error('Error parsing modal data:', error);
    }
  }

  getAllFieldNames(originalRecords: any[], changedRecords: any[]): string[] {
    const fieldNames = new Set<string>();
    if (originalRecords && originalRecords.length > 0) {
      Object.keys(originalRecords[0]).forEach(key => {
        if (!this.shouldExcludeField(key)) {
          fieldNames.add(key);
        }
      });
    }

    if (changedRecords && changedRecords.length > 0) {
      Object.keys(changedRecords[0]).forEach(key => {
        if (!this.shouldExcludeField(key)) {
          fieldNames.add(key);
        }
      });
    }

    const excludedFields = ['isOriginal', 'isChanged', 'rawData'];
    excludedFields.forEach(field => fieldNames.delete(field));
    
    return Array.from(fieldNames);
  }

  shouldExcludeField(fieldName: string): boolean {
    if (fieldName === 'CreatorId' || fieldName === 'CreateDate') {
      return true;
    }

    if (fieldName.endsWith('_Id') || fieldName.endsWith('_id')) {
      return true;
    }
    
    return false;
  }

  normalizeData(record: any, allFieldNames: string[]): any {
    if (!record) return {};
    
    const normalized: any = {};
    
    allFieldNames.forEach(fieldName => {
      if (record.hasOwnProperty(fieldName)) {
        normalized[fieldName] = record[fieldName];
      } else {
        normalized[fieldName] = null;
      }
    });
    
    return normalized;
  }

  compareAndFindChangedFields(originalRecord: any, changedRecord: any) {
    const changedFields: string[] = [];
    
    // Compare each field
    this.allFieldNames.forEach(fieldName => {
      const originalValue = originalRecord[fieldName];
      const changedValue = changedRecord[fieldName];
      const strOriginal = this.normalizeValue(originalValue);
      const strChanged = this.normalizeValue(changedValue);
      
      if (strOriginal !== strChanged) {
        changedFields.push(fieldName);
      }
    });
    if (changedFields.length > 0) {
      this.changedFieldsMap.set(1, changedFields);
    }
  }

  normalizeValue(value: any): string {
    if (value === null || value === undefined) {
      return '';
    }
    if (typeof value === 'string' || typeof value === 'number') {
      return String(value).trim();
    }

    return JSON.stringify(value);
  }

  isFieldChanged(rowIndex: number, fieldName: string): boolean {
    if (rowIndex !== 1) return false;
    
    const changedFields = this.changedFieldsMap.get(rowIndex);
    return changedFields ? changedFields.includes(fieldName) : false;
  }

  getFieldValue(record: any, fieldName: string): string {
    if (!record || !record.hasOwnProperty(fieldName)) return '';
    
    const value = record[fieldName];
    return value !== undefined && value !== null 
      ? String(value) 
      : '';
  }
  
  isFieldEmpty(record: any, fieldName: string): boolean {
    if (!record || !record.hasOwnProperty(fieldName)) return true;
    
    const value = record[fieldName];
    return value === null || value === undefined || value === '';
  }
}