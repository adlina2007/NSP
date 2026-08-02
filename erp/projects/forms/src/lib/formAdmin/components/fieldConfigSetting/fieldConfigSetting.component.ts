import { Component, EventEmitter, Input, OnChanges, Output, output, SimpleChanges } from '@angular/core';
import { FormAdminService } from '../../services/form-admin.service';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ActivatedRoute } from '@angular/router';
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { FormsHttpService } from 'common-services';
import { LoginRegisterService } from 'shareAdminAuthDashboard';

@Component({
  selector: 'fieldConfigSetting',
  templateUrl: './fieldConfigSetting.component.html',
  standalone: false,
})
export class FieldConfigSettingComponent implements OnChanges {
  g = globalization;
  constructor(
   public _language: LanguageService,
    private _FormAdminService: FormAdminService,
    private nzMessageService: NzMessageService,
    private _formsService: FormsHttpService,
    private route: ActivatedRoute,
    private _Auth: LoginRegisterService,
  ) {}
  fields: Array<any> = [];
  allFields: Array<any> = [];
  FormMetadata: Array<any> = [];
  formSections: any;
  showSpinner: boolean = true;
  @Input() entityName: string = '';
  @Output() fieldInfo = new EventEmitter<any>();
  tableName: string = '';
  schema: string = '';
  activePanelIndex: number = 0; // Default to first panel
  inactivePanelIndex: number;
    allGroups:any;
  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['entityName'].currentValue != changes['entityName'].previousValue
    ) {
      // if(changes['entityName'].currentValue=='undefined.undefined'){
      // return;
      // }
      var split = this.entityName.split('.');
      this.schema = split[0];
      this.tableName = split[1];
      this.getMetaData(1);
      this.getFormInfo();
      this.getAllGroups();
    }
  }
      async getAllGroups() {
    let resp = await this._Auth.request({
      action: this._Auth.actions.getAllGroups,
      method: ApiMethods.get,
    });
    this.allGroups = resp.data;
    
  }
  // ngOnInit(): void {
  //   var url = new URL(window.location as any);
  //   this.tableName = url.searchParams.get('tableName');
  //   var split = this.tableName.split('.');
  //   this.schema = split[0];
  //   this.tableName = split[1];
  //   this.getMetaData(1);
  //   this.getFormInfo();
  // }
  onTableNameChange(name: any) {
    this.entityName = name;
  }
  search(e) {
    var val = e.target.value.toLowerCase();
    if (!val) {
      this.fields = this.allFields;
    }
    this.fields = this.allFields.filter(
      (t) => t.labelTitle && t.labelTitle.toLowerCase().includes(val)
    );
  }

  onPanelChange(isActive: boolean, index: number) {
    if (isActive) {
      setTimeout(() => {
        this.activePanelIndex = null;
        setTimeout(() => {
          this.activePanelIndex = index;
        }, 1);
      }, 1);
    } else {
      setTimeout(() => {
        this.inactivePanelIndex =null;
        setTimeout(() => {
          this.inactivePanelIndex = index;
        }, 1);
      }, 1);
    }
  }
  getMetaData(PageNumber) {
    this._FormAdminService
      .request({
        action: this._formsService.actions.getFormFieldMetadata,
        method: ApiMethods.get,
        query: this._formsService.encodeQueryData({
          TableName: this.tableName,
          Schema: this.schema,
          PageNumber: PageNumber,
        }),
      })
      .then((resp) => {
        if (resp.succeed) {
          this.showSpinner = false;
           
          resp.data.fields.forEach((el, i) => {
            if (el.formControlType != null) {
              el.fieldFormations = resp.data.fieldFormations.filter(
                (t) => t.fieldConfigId == el.fieldId
              );
              el.validators = resp.data.validators.filter(
                (t) => t.fieldConfigId == el.fieldId
              );
              this.fields.push(el);
              this.allFields.push(el);
              this.fieldInfo.emit(this.allFields)
              // setTimeout(() => {

              // }, 5000);
            }
          });
          if (resp.data.pagination.hasMore) {
            this.getMetaData(PageNumber + 1);
          } else {
          }
        } else {
          this.showSpinner = false;
          this.nzMessageService.error(this.g[this._language.lang][resp.message]);
        }
      });
  }
  getFormInfo() {
    this._FormAdminService
      .request({
        action: this._formsService.actions.getFormSections,
        method: ApiMethods.get,
        query: this._formsService.encodeQueryData({}),
      })
      .then((resp) => {
        if (resp.succeed) {
          this.formSections = resp.data;
        } else {
          this.nzMessageService.error(this.g[this._language.lang][resp.message]);
        }
      });
    this._FormAdminService
      .request({
        action: this._FormAdminService.actions.getMetaData,
        method: ApiMethods.get,
        query: this._formsService.encodeQueryData({}),
      })
      .then((resp) => {
        if (resp.succeed) {
          this.FormMetadata = resp.data;
        } else {
          this.nzMessageService.error(this.g[this._language.lang][resp.message]);
        }
      });
  }
}
