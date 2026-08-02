import { Component, Output, EventEmitter, Input, SimpleChanges } from "@angular/core";
import { HandelerService } from 'common-services';
import { IFormsMetadata } from "../../models/data.model";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { FormAdminService } from "../../services/form-admin.service";
import { ApiMethods } from 'common-services'
import { NzMessageService } from "ng-zorro-antd/message";
import { Router } from "@angular/router";
import { globalization } from 'common-services'
import { LanguageService } from "common-services";

@Component({
  selector: 'uploder',
  templateUrl: './uploder.component.html',
  styleUrls: ['./uploder.component.scss'],
  standalone: false
})
export class UploderComponent {
  form: FormGroup;
  uploderImport = new FormGroup({});
  disableSetting = true;
  tableName: string = "";
  schema: string = "udt";
  @Input() fieldInfo: any;
  @Input() entityName: string = '';
  @Input() existingData: any;
  @Output() IndexItemEvent = new EventEmitter<number>();
  g = globalization;
  isEditMode: boolean = false;

  constructor(
    private fb: FormBuilder,
    private _FormAdminService: FormAdminService,
    private nzMessageService: NzMessageService,
    public _language: LanguageService
  ) {
    this.form = this.fb.group({
      credentials: this.fb.array([]),
    });
  }

  ngOnInit(): void {
    this.initializeFormWithData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['entityName'].currentValue != changes['entityName'].previousValue) {
      var split = this.entityName.split('.');
      this.schema = split[0];
      this.tableName = split[1];
    }
    
    if (changes['fieldInfo'] && !changes['fieldInfo'].firstChange) {
      this.initializeFormWithData();
    }

    if (changes['existingData'] && changes['existingData'].currentValue) {
      this.initializeFormWithExistingData();
    }
  }

  private initializeFormWithData(): void {
    while (this.credentials.length) {
      this.credentials.removeAt(0);
    }

    const fileFields = this.fieldInfo?.filter(field => field.formControlType === "file") || [];

    if (fileFields.length === 0) {
      this.addForm(false);
      return;
    }

    fileFields.forEach(field => {
      const uploaderName = field.formControlName || '';
      const uploaderLabel = field.labelTitle || '';
      
      let sizeLimit = '';
      let allowedTypes: string[] = [];
      let id;
      if (field.validators && field.validators.length > 0) {
        const validator = field.validators[0];
        sizeLimit = validator.maxLength ? validator.maxLength.toString() : '';
        id=validator.id
        if (validator.pattern) {
          allowedTypes = validator.pattern.split(';').map(type => type.trim().toLowerCase());
        }
      }

      const sizeLimitBytes = this.getSizeLimitInBytes(sizeLimit);
      const credentialsForm = this.fb.group({
        uploaderLabel: [uploaderLabel, [Validators.required]],
        uploaderName: [{ value: uploaderName, disabled: true }, [Validators.required]],
        sizeLimit: [sizeLimitBytes, [Validators.required]],
        allowedTypes: [allowedTypes, [Validators.required]],
        isFromDb: [true],
        id: [id]
      });
      
      this.credentials.push(credentialsForm);
    });
  }

  private initializeFormWithExistingData(): void {
    while (this.credentials.length) {
      this.credentials.removeAt(0);
    }

    if (!this.existingData || !this.existingData.uploaderName) {
      this.addForm(false);
      return;
    }

    const uploaderNames = this.existingData.uploaderName.split(';');
    const uploaderLabels = this.existingData.uploaderLabel.split(';');
    const sizeLimits = this.existingData.sizeLimit.split(';');
    const allowedTypesArray = this.existingData.allowedTypes.split(';');

    for (let i = 0; i < uploaderNames.length; i++) {
      const sizeLimitBytes = this.getSizeLimitInBytes(sizeLimits[i]);
      const allowedTypes = allowedTypesArray[i] ? allowedTypesArray[i].split(',').map(t => t.trim()) : [];

      const credentialsForm = this.fb.group({
        uploaderLabel: [uploaderLabels[i] || '', [Validators.required]],
        uploaderName: [{ value: uploaderNames[i] || '', disabled: true }, [Validators.required]],
        sizeLimit: [sizeLimitBytes, [Validators.required]],
        allowedTypes: [allowedTypes, [Validators.required]],
        isFromDb: [true],
        id: [this.existingData.id || null]
      });
      
      this.credentials.push(credentialsForm);
    }
  }

  private getSizeLimitInBytes(sizeLimitStr: string): number {
    const sizeMap: { [key: string]: number } = {
      '1': 1024 * 1024,
      '2': 1024 * 1024 * 2,
      '5': 1024 * 1024 * 5,
      '10': 1024 * 1024 * 10,
      '15': 1024 * 1024 * 15,
      '20': 1024 * 1024 * 20,
      '30': 1024 * 1024 * 30,
      '50': 1024 * 1024 * 50,
      '100': 1024 * 1024 * 100
    };
    
    if (!isNaN(Number(sizeLimitStr))) {
      const targetSize = Number(sizeLimitStr);
      let closestKey = '1';
      let closestDiff = Infinity;
      
      for (const [key, value] of Object.entries(sizeMap)) {
        const diff = Math.abs(value - targetSize);
        if (diff < closestDiff) {
          closestDiff = diff;
          closestKey = key;
        }
      }
      
      return sizeMap[closestKey];
    }
    
    if (sizeLimitStr && sizeMap[sizeLimitStr]) {
      return sizeMap[sizeLimitStr];
    }
    
    return 1024 * 1024;
  }

  omit_char(event) {
    var k;
    k = event.charCode;
    return ((k > 64 && k < 91) || (k > 96 && k < 123) || k == 8 || k == 32 || (k >= 48 && k <= 57));
  }

  addForm(isFromDb: boolean = false) {
    const credentialsForm = this.fb.group({
      uploaderLabel: ['', [Validators.required]],
      uploaderName: [{ value: '', disabled: isFromDb }, [Validators.required]],
      sizeLimit: ['', [Validators.required]],
      allowedTypes: [[], [Validators.required]],
      isFromDb: [isFromDb],
      id: [null]
    });
    this.credentials.push(credentialsForm);
  }

  deleteForm(index) {
    if (this.credentials.at(index).get('isFromDb')?.value) {
        this.deleteFromDatabase(index);
      
    } else {
      this.credentials.removeAt(index);
    }
  }

  private async deleteFromDatabase(index: number) {
    const formGroup = this.credentials.at(index).getRawValue();
    formGroup.entityName  = this.entityName;
    let resp = await this._FormAdminService.request({
          action: this._FormAdminService.actions.deleteUploder,
          method: ApiMethods.post,
          body: formGroup
        });
        if(resp.succeed){
      this.credentials.removeAt(index);
      this.nzMessageService.success('آیتم با موفقیت حذف شد');
        }

  }

 async updateForm(index) {
    const formGroup = this.credentials.at(index);
    if (formGroup.invalid) {
      this.nzMessageService.error('لطفاً تمام فیلدها را تکمیل کنید');
      return;
    }

    const data = {
      id: formGroup.get('id')?.value,
      uploaderName: formGroup.get('uploaderName')?.value,
      uploaderLabel: formGroup.get('uploaderLabel')?.value,
      sizeLimit: formGroup.get('sizeLimit')?.value,
      allowedTypes: formGroup.get('allowedTypes')?.value.toString(),
      entityName:this.entityName
    };
     
    let resp = await this._FormAdminService.request({
          action: this._FormAdminService.actions.updateUploder,
          method: ApiMethods.post,
          body: data
        });
        
        if (resp.succeed) {

        }
    this.nzMessageService.success('آیتم با موفقیت به‌روزرسانی شد');
  }

  get credentials() {
    return this.form.controls["credentials"] as FormArray;
  }

  async importUploder() {
    if (this.form.valid && this.uploderImport.valid) {
      var data = this.form.controls['credentials'] as any;
      var model = this.uploderImport.value as any;
      
      // Separate new and existing items
      var newUploaderLabel = [];
      var newUploaderName = [];
      var newSizeLimit = [];
      var newAllowedTypes = [];
      
      var existingUploaderLabel = [];
      var existingUploaderName = [];
      var existingSizeLimit = [];
      var existingAllowedTypes = [];

      for (let index = 0; index < data.controls.length; index++) {
        const control = data.controls[index];
        const isFromDb = control.get('isFromDb')?.value;
        
        if (isFromDb) {
          // Existing items - skip for creation, only for update
          existingUploaderName.push(control.value.uploaderName);
          existingUploaderLabel.push(control.value.uploaderLabel);
          existingSizeLimit.push(control.value.sizeLimit);
          existingAllowedTypes.push(control.value.allowedTypes);
        } else {
          // New items - will be created
          newUploaderName.push(control.value.uploaderName);
          newUploaderLabel.push(control.value.uploaderLabel);
          newSizeLimit.push(control.value.sizeLimit);
          newAllowedTypes.push(control.value.allowedTypes);
        }
      }

      // Only create new items if there are any
      if (newUploaderName.length > 0) {
        model.uploaderName = newUploaderName.join(";");
        model.uploaderLabel = newUploaderLabel.join(";");
        model.sizeLimit = newSizeLimit.join(";");
        model.allowedTypes = newAllowedTypes.join(";");
        model.entityName = this.schema + '.' + this.tableName;
        
        let resp = await this._FormAdminService.request({
          action: this._FormAdminService.actions.createUploder,
          method: ApiMethods.post,
          body: model
        });
        
        if (resp.succeed) {
          if (resp.message.substring(0, 3) == 'msg') {
            this.nzMessageService.success(this.g[this._language.lang][resp.message]);
          }
          else {
            this.nzMessageService.success(resp.message);
          }
          this.IndexItemEvent.emit(3);
        }
        else {
          if (resp.message.substring(0, 3) == 'msg') {
            this.nzMessageService.error(this.g[this._language.lang][resp.message]);
          }
          else {
            this.nzMessageService.error(resp.message);
          }
        }
      } else {
        this.nzMessageService.info('هیچ آیتم جدیدی برای ذخیره وجود ندارد');
      }
    }
    else {
      let msg = this.g[this._language.lang].pleaseCompleteRrequiredAmount;
      this.nzMessageService.error(msg)
    }
  }
}