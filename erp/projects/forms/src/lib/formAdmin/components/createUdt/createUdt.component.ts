import { Component, Output, EventEmitter, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { FormAdminService } from '../../services/form-admin.service';
import { ApiMethods } from 'common-services';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Router } from '@angular/router';
import { FormsHttpService } from 'common-services';
import { globalization, LanguageService } from 'common-services';
import { FormTypetHttpService } from '../../../services/formType.http.service';
import { TableRolesService } from '../../services/table-roles.service';
import { UdtService } from '../../../services/udt.service';
import { NzModalService } from 'ng-zorro-antd/modal';
import { FlowsService } from '../../../services/flows.http.service';


@Component({
  selector: 'createUdt',
  templateUrl: './createUdt.component.html',
  styleUrl: './createUdt.component.scss',
  standalone: false,
})

export class CreateUdtComponent implements OnChanges {
  form: FormGroup;
  flowDataList: any;
  @Output() IndexItemEvent = new EventEmitter<any>();
  @Output() TableNameEvent = new EventEmitter<any>();
  @Input() tableName: string = '';
  @Input() parentEntityName: string = null;

  @Input() fields;

  //@Input() subForm: boolean = false;
  feildLength: number = 0;
  formTypesData: any;
  formTypeTitle: string;
  modulesData: any;
  codeList: any = [];
  isEditMode: boolean = false;
  showCodeList: boolean = false;
  isUpdateMod: boolean = false;
  resourceExcelFile: File = null;
  url: string;
  tableImport = new FormGroup({
    tableDesc: new FormControl<string>('', [
      Validators.minLength(3),
      Validators.required,
    ]),
    entityName: new FormControl<string>('', [
      Validators.minLength(3),
      Validators.required,
    ]),
    tableKind: new FormControl<number>(0, []),
    cfG_CodesList_Id: new FormControl<number>(null, []),
    hasSysColumn: new FormControl<boolean>(false, []),
    hasActiveColumn: new FormControl<boolean>(false, []),
    hasEmail: new FormControl<boolean>(false, []),
    subFormInTab: new FormControl<boolean>(false, []),
    editebleGrid: new FormControl<boolean>(false, []),
    formMode: new FormControl<string>('collapse', []),
    formType: new FormControl<string>('', [Validators.required]),
    cFG_Module_Id: new FormControl<string>('', [Validators.required]),
    formKey: new FormControl<string>('', []),
    indicatorResetParam: new FormControl<string>('', []),
    indicatorPattern: new FormControl<string>('', []),
    defaultColumn: new FormControl<string>('', []),
    workFlowCode: new FormControl<string>('', []),
    sequenceLenght: new FormControl<number>(null, []),
    idFormMetaData: new FormControl<number>(null, []),
    sortFieldName: new FormControl<string>(null, []),
    sortAsc: new FormControl<boolean>(null, []),

  });
  indexWarning: boolean = false;
  tableRoles: any;
  cfG_TablesRole_Id: FormControl = new FormControl();
  g = globalization;
  showSpinner: boolean = false;
  constructor(
    private fb: FormBuilder,
    private _FormAdminService: FormAdminService,
    private nzMessageService: NzMessageService,
    private router: Router,
    private _formsService: FormsHttpService,
    private _FormTypetHttpService: FormTypetHttpService,
    public _language: LanguageService,
    private _tableRolesService: TableRolesService,
    private _udt: UdtService,
    private _modalService: NzModalService,
    private _flowService: FlowsService,

  ) {
    this.url = window.origin;
    this.getFormTypes();
    this.getCodeList();
    this.form = this.fb.group({
      credentials: this.fb.array([]),
    });

  }
  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['tableName'].currentValue != changes['tableName'].previousValue
    ) {
      if (this.tableName) {
        this.getTableInfo();
        this.isUpdateMod = true;
        this.getFormMetadata();
      }
    }
  }
  ngOnInit(): void {
    this.getTableRoles();
    this.getFlowHistory();
  }
  async getFlowHistory() {
    this.flowDataList = [];
    let resp = await this._flowService.request({
      action: this._flowService.actions.GetProcesses,
      method: ApiMethods.get,
      query: this._flowService.encodeQueryData({}),
    });
    if (resp.succeed) {
      this.flowDataList = resp.data;
    } else {
      console.log('flow history error --> ', resp.message);
    }
  }
  async getTableRoles(id?) {
    let resp = await this._udt.request({
      action: this._udt.actions.queryOnUdt,
      method: ApiMethods.post,
      body: {
        entityName: 'core.CFG_TablesRole',
        pageSize: 9999999,
        pageIndex: 0,
        sorts: [],
        allCols: true,
        hasChildren: false,
        filters: [],
      },
    });
    if (resp.succeed) {
      let respData = JSON.parse(resp.data?.list || '[]');
      // if (!id) {
      this.tableRoles = respData;
      // }
      // else {
      //   var list = [];
      //   respData.forEach(element => {
      //     list.push(element.CFG_TablesRole_Id)
      //   });
      //   this.cfG_TablesRole_Id.setValue(list);
      // }           
    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      } else {
        this.nzMessageService.error(resp.message);
      }
    }
  }
  async getFormMetadata() {
    this.isEditMode = true;
    let resp = await this._formsService.request({
      action: this._formsService.actions.getFormMetaData,
      method: ApiMethods.get,
      query: this._formsService.encodeQueryData({
        FormKey: this.tableName,
      }),
    });
    if (resp.succeed) {

      this.getTableRoles(resp.data.id);
      this.tableImport.controls['idFormMetaData'].setValue(resp.data.id);

      this.tableImport.controls['sortFieldName'].setValue(resp.data.sortFieldName);
      this.tableImport.controls['sortAsc'].setValue(resp.data.sortAsc);


      this.tableImport.controls['tableKind'].setValue(
        resp.data.isList ? 1 : resp.data.hierarchyKey ? 2 : 0, { emitEvent: false }
      );
      this.tableImport.controls['hasEmail'].setValue(
        resp.data.hasEmail ?? false
      );
      this.tableImport.controls['hasSysColumn'].setValue(
        resp.data.hasSysColumn
      );
      this.tableImport.controls['cfG_CodesList_Id'].setValue(
        resp.data.cfG_CodesList_Id
      );
      this.tableImport.controls['hasActiveColumn'].setValue(
        resp.data.hasActiveColumn
      );
      this.tableImport.controls['subFormInTab'].setValue(
        resp.data.subFormInTab
      );
      this.tableImport.controls['editebleGrid'].setValue(
        resp.data.editebleGrid
      );
      this.tableImport.controls['formMode'].setValue(resp.data.formMode);
      this.tableImport.controls['indicatorResetParam'].setValue(
        resp.data.indicatorResetParam
      );
      this.tableImport.controls['formKey'].setValue(resp.data.formKey);
      this.tableImport.controls['indicatorPattern'].setValue(
        resp.data.indicatorPattern
      );
      this.tableImport.controls['defaultColumn'].setValue(
        resp.data.defaultColumn
      );
      this.tableImport.controls['sequenceLenght'].setValue(
        resp.data.sequenceLenght
      );
      this.tableImport.controls['workFlowCode'].setValue(
        resp.data.workFlowCode
      );
      this.tableImport.controls['cFG_Module_Id'].setValue(
        resp.data.entityName.split('.')[1].split('_')[0]
      );

      if (this.tableImport.controls['tableKind']?.value == 2)
        this.showCodeList = true;

      this.tableImport.controls['tableKind'].disable();
      this.tableImport.controls['formType'].disable();
      // this.tableImport.controls['cfG_CodesList_Id'].disable();
      this.tableImport.controls['cFG_Module_Id'].disable();
      this.tableImport.controls['hasActiveColumn'].disable();
      this.tableImport.controls['hasSysColumn'].disable();
      resp.data.indicatorPattern
        ? ''
        : this.tableImport.controls['indicatorPattern'].disable();
      resp.data.sequenceLenght
        ? ''
        : this.tableImport.controls['sequenceLenght'].disable();
    }
  }
  async getFormTypes() {
    let resp = await this._FormTypetHttpService.request({
      action: this._FormTypetHttpService.actions.getModuleGoups,
      method: ApiMethods.get,
      query: this._FormTypetHttpService.encodeQueryData({}),
    });
    if (resp.succeed) {
      this.formTypesData = resp.data;
      console.log(resp.data);
    }
  }
  async onModuleGoupsChange(value: any) {
    if (!this.tableImport.controls['cFG_Module_Id'].value) {
      this.tableImport.controls['cFG_Module_Id'].setValue(null);
    }
    this.formTypeTitle = value;
    await this.getModulesData(this.formTypesData.filter((c) => c.title == value)[0].cfG_ModuleG_Id);
  }
  async getModulesData(id: any) {
    let resp = await this._FormTypetHttpService.request({
      action: this._FormTypetHttpService.actions.getModules,
      method: ApiMethods.get,
      query: this._FormTypetHttpService.encodeQueryData({ CFG_ModuleG_Id: id }),
    });
    if (resp.succeed) {
      this.modulesData = resp.data;
      console.log(resp.data);
    }
  }
  async getCodeList() {
    let resp = await this._udt.request({
      action: this._udt.actions.queryOnUdt,
      method: ApiMethods.post,
      body: {
        entityName: 'core.CFG_CodesList',
        pageSize: 9999999,
        pageIndex: 0,
        sorts: [],
        allCols: true,
        hasChildren: false,
        filters: [],
      },
    });
    if (resp.succeed) {
      this.codeList = JSON.parse(resp.data?.list || '[]');
    }
    else {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      } else {
        this.nzMessageService.error(resp.message);
      }
    }
  }
  onTableKindChange(value: any): void {
    if (!this.isEditMode)
      if (value === 2)
        this._modalService.confirm({
          nzTitle: 'تأیید تغییر نوع جدول',
          nzContent: 'آیا فرم درختی شما از ساختار کد تبعیت میکند؟',
          nzOkText: 'بله',
          nzCancelText: 'خیر',
          nzOnOk: () => { this.showCodeList = true; },
          nzOnCancel: () => {
            this.showCodeList = false;
            this.tableImport.controls['cfG_CodesList_Id']?.setValue(0);
          }
        });
      else {
        this.tableImport.controls['cfG_CodesList_Id']?.setValue(null);
        this.showCodeList = false;
      }

  }

  async resourceExcelChanged(e: any) {
    if (e.target.files?.length > 0) {
      if (!this.tableImport.controls['entityName'].value) {
        let msg = this.g[this._language.lang].pleaseInputFormName;
        this.nzMessageService.error(msg);
        return;
      }
      if (!this.tableImport.controls['tableDesc'].value) {
        let msg = this.g[this._language.lang].pleaseInputFormTitle;
        this.nzMessageService.error(msg);
        return;
      }
      this.resourceExcelFile = e.target.files[0];

      const formData = new FormData();
      formData.append('entityModel', this.resourceExcelFile);
      formData.append(
        'entityName',
        this.tableImport.controls['entityName'].value
      );
      formData.append(
        'tableLabel',
        this.tableImport.controls['tableDesc'].value
      );

      let resp = await this._FormAdminService.request({
        action: this._FormAdminService.actions.createTableFromExcel,
        method: ApiMethods.post,
        body: formData,
        contentType: 'multipart/form-data',
      });
      if (resp.succeed) {
        if (resp.message.substring(0, 3) == 'msg') {
          this.nzMessageService.success(
            this.g[this._language.lang][resp.message]
          );
        } else {
          this.nzMessageService.success(resp.message);
        }
      } else {
        if (resp.message.substring(0, 3) == 'msg') {
          this.nzMessageService.success(
            this.g[this._language.lang][resp.message]
          );
        } else {
          this.nzMessageService.success(resp.message);
        }
      }
    } else {
      this.resourceExcelFile = null;
    }
  }
  async getTableInfo() {
    let split = this.tableName.split('.');
    let resp = await this._FormAdminService.request({
      action: this._FormAdminService.actions.getTableInfo,
      method: ApiMethods.get,
      query: this._formsService.encodeQueryData({
        tableName: split[1],
        schema: split[0],
      }),
    });
    if (resp.succeed) {
      this.tableImport.controls['entityName'].setValue(
        resp.data.table.tableName
      );
      this.tableImport.controls['entityName'].disable();
      this.tableImport.controls['tableDesc'].setValue(
        resp.data.table.description
      );
      this.tableImport.controls['formType'].setValue(split[0]);
      this.tableImport.controls['formType'].disable();
      let field = resp.data.feild.filter(
        (t) => t.formControlType != 'file' && t.formControlType != 'matrix'
      );
      if (resp.data.table.formRoleIds) {
        this.cfG_TablesRole_Id.setValue(resp.data.table.formRoleIds.split(',').map(s => Number(s)));
      }

      this.feildLength = field.length;
      for (let index = 0; index < field.length; index++) {
        this.addForm(field[index]);
      }
    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      } else {
        this.nzMessageService.error(resp.message);
      }
    }
  }
  async editFormAbility() {

    var model = this.tableImport.value;
    let resp = await this._FormAdminService.request({
      action: this._FormAdminService.actions.updateFormMetaData,
      method: ApiMethods.put,
      body: model,
    });
    if (resp.succeed) {

      this.editFormRole();
      if (resp.message == "") {
        this.nzMessageService.success(
          this.g[this._language.lang].msg1
        );
      }
      else if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.success(
          this.g[this._language.lang][resp.message]
        );
      } else {
        this.nzMessageService.success(resp.message);
      }
    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      } else {
        this.nzMessageService.error(resp.message);
      }
    }
  }
  omit_char(event) {
    var k;
    k = event.charCode;
    return (
      (k > 64 && k < 91) ||
      (k > 96 && k < 123) ||
      k == 8 ||
      k == 32 ||
      (k >= 48 && k <= 57)
    );
  }
  addForm(data?) {
    if (data?.formControlType == 'file') {
      return;
    }   
    const credentialsForm = this.fb.group({
      colDescs: [
        { value: data?.labelTitle || '', disabled: false },
        [Validators.required],
      ],
      colNames: [
        { value: data?.formControlName || '', disabled: data ? true : false },
        [Validators.required],
      ],
      colTypes: [
        {
          value:
            data?.dbType === 'nvarchar'
              ? `${data.dbType}(${data.columnLength / 2 === 4000 ? 'Max' : data.columnLength / 2})`
              : data?.dbType || '',
          disabled: data?.isSys === true,
        },
        [Validators.required],
      ],
      unique: [
        { value: data?.unique ? data.unique : false, disabled: this.tableName && !data ? true : false },
        [],
      ],
      
      virtualField: [
        { value:data?.virtualField?data.virtualField:false , disabled:(this.tableName&&!data||!this.tableImport.controls['idFormMetaData'].value)? false:true },
        [],
      ],
      isIndex: [
        { value: data?.isIndex ? data.isIndex : false, disabled: this.tableName && !data ? true : false },
        [],
      ],
    });
    this.credentials.push(credentialsForm);
  }
  deleteForm(index) {
    this.credentials.removeAt(index);
  }
  get credentials() {
    return this.form.controls['credentials'] as FormArray;
  }
  async importTable() {

    var model = { ...this.tableImport.value } as any;
    if ((this.form.valid || model.tableKind) && this.tableImport.valid) {
      var data = this.form.controls['credentials'] as any;
      var colNames = [];
      var colDescs = [];
      var colTypes = [];
      var unique = [];
      var indexes = [];
      var virtualField = [];
      if (this.parentEntityName) {
        model.parentEntityName = this.parentEntityName;
      }
      for (let index = 0; index < data.controls.length; index++) {
        colNames.push(data.controls[index].value.colNames);
        colDescs.push(data.controls[index].value.colDescs);
        colTypes.push(data.controls[index].value.colTypes);
        unique.push(data.controls[index].value.unique);
         ;
        indexes.push(data.controls[index].value.isIndex);
        virtualField.push(data.controls[index].value.virtualField);
      }
      model.indexes = indexes.join(';');
      model.colTypes = colTypes.join(';');
      model.unique = unique.join(';');
      model.virtualField = virtualField.join(';');
       ;
      // model.colNames = colNames.join(";");
      model.colNames = colNames
        .map((colName) => colName.replace(/\s+/g, '_'))
        .join(';');

      model.colDescs = colDescs.join(';');
      model.entityName =
        this.formTypeTitle + '.' + model.cFG_Module_Id + '_' + model.entityName.replace(/\s+/g, '_').trim();

      if (model.tableKind == 2 && model.cfG_CodesList_Id == null)
        model.cfG_CodesList_Id = 0;

      if (model.tableKind != 2)
        model.cfG_CodesList_Id = null;
      if(!model.virtualField.includes('false')){
this.nzMessageService.error(this.g[this._language.lang].msg78);
      }
  this.showSpinner=true;
      let resp = await this._FormAdminService.request({
        action: model.parentEntityName
          ? this._FormAdminService.actions.createSubForm
          : this._FormAdminService.actions.createTable,
        method: ApiMethods.post,
        body: model,
      });
      if (resp.succeed) {
        this.showSpinner = false;
        if (resp.message.substring(0, 3) == 'msg') {
          if (this.cfG_TablesRole_Id.value) {
            this.saveTableRole(model.entityName);
          }
          this.nzMessageService.success(
            this.g[this._language.lang][resp.message]
          );
        } else {
          this.nzMessageService.success(resp.message);
        }
        this.IndexItemEvent.emit(1);
        this.TableNameEvent.emit(model.entityName);
      } else {
        this.showSpinner = false;
        if (resp.message.length > 0) {
          if (resp.message.substring(0, 3) == 'msg') {
            this.nzMessageService.error(
              this.g[this._language.lang][resp.message]
            );
          } else if (resp.message == 'Word Error') {
            this.nzMessageService.error(
              `Plese Rename These Words ${resp.data}`
            );
          } else {
            this.nzMessageService.error(resp.message);
          }
        }
      }
    } else {
      this.showSpinner = false;

      let msg = this.g[this._language.lang].pleaseCompleteRrequiredAmount;
      this.nzMessageService.error(msg);
    }
  }
  async saveTableRole(tableName) {
    var model = { tableName: tableName, cfG_TablesRole_Id: JSON.stringify(this.cfG_TablesRole_Id.value) };
    let resp = await this._tableRolesService.request({
      action: this._tableRolesService.actions.CreateTableRole,
      method: ApiMethods.post,
      body: model,
    });
    if (resp.succeed) {
    } else {
      //this._messageBox.error(resp.message || resp['errors'][0]);

      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      } else {
        this.nzMessageService.error(resp.message);
      }
    }
  }
  async editFormRole() {
    var model = {
      formMetaId: this.tableImport.controls['idFormMetaData'].value,
      cfG_TablesRole_Id: JSON.stringify(this.cfG_TablesRole_Id.value)
    };
    let resp = await this._tableRolesService.request({
      action: this._tableRolesService.actions.UpdateTableRole,
      method: ApiMethods.put,
      body: model,
    });
    if (resp.succeed) {
    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        //this._messageBox.error(this.g[this._language.lang][resp.message]);
      } else {
        // this._messageBox.error(resp.message);
      }
    }
  }
  async editTableDesc() {
    let split = this.tableName.split('.');
    var model = {
      tableName: split[1],
      SchemaName: split[0],
      TableDesc: this.tableImport.controls['tableDesc'].value,
    };
    let resp = await this._FormAdminService.request({
      action: this._FormAdminService.actions.updateTableDesc,
      method: ApiMethods.post,
      body: model,
    });
    if (resp.succeed) {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.success(
          this.g[this._language.lang][resp.message]
        );
      } else {
        this.nzMessageService.success(resp.message);
      }
    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      } else {
        this.nzMessageService.error(resp.message);
      }
    }
  }
  async deleteColumnDb(index) {
    let data = this.credentials.controls[index] as any;

    //  let split = this.tableName.split('.');
    var model = {
      EntityName: this.tableName,
      ColName: data.controls.colNames.value,
    };

    let resp = await this._FormAdminService.request({
      action: this._FormAdminService.actions.deleteColumn,
      method: ApiMethods.post,
      body: model,
    });
    if (resp.succeed) {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.success(
          this.g[this._language.lang][resp.message]

        );
        this.feildLength = this.feildLength - 1;
        this.credentials.removeAt(index);
      } else {
        this.feildLength = this.feildLength - 1;

        this.nzMessageService.success(resp.message);
      }
    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      } else {
        this.nzMessageService.error(resp.message);
      }
    }
  }
  IndexChange(): void {
    if (!this.indexWarning && this.credentials.controls.filter(control => control.get('isIndex')?.value == true).length > 3) {
      this.nzMessageService.warning(this.g[this._language.lang].indexWarning);
      this.indexWarning = true;
    }
  }
  async editColumnDesc(index) {
    let data = this.credentials.controls[index] as any;

    let split = this.tableName.split('.');
    var model = {
      TableName: split[1],
      SchemaName: split[0],
      ColDesc: data.controls.colDescs.value,
      ColName: data.controls.colNames.value,
      Unique: data.controls.unique.touched ? data.controls.unique.value : null,
      VirtualField: data.controls.virtualField.touched ? data.controls.virtualField.value : null,
      FieldType: data.controls.colTypes.touched
        ? data.controls.colTypes.value
        : '',
    };

    let resp = await this._FormAdminService.request({
      action: this._FormAdminService.actions.updateColumnDesc,
      method: ApiMethods.post,
      body: model,
    });
    if (resp.succeed) {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.success(
          this.g[this._language.lang][resp.message]
        );
      } else {
        this.nzMessageService.success(resp.message);
      }
    } else {

      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      } else {
        this.nzMessageService.error(resp.message);
      }
    }
    if (data.controls.isIndex.touched) {
      let respIndex = await this._udt.request({
        action: data.controls.isIndex.value ? this._udt.actions.CreateIndex : this._udt.actions.DeleteIndex,
        method: ApiMethods.post,
        body: { FormMetaDataId: this.tableImport.controls.idFormMetaData.value, ColumnName: model.ColName },
      });
      if (respIndex.succeed) {
        if (respIndex.message.substring(0, 3) == 'msg') {
          this.nzMessageService.success(
            this.g[this._language.lang][respIndex.message]
          );
        } else {
          this.nzMessageService.success(respIndex.message);
        }
      } else {

        if (respIndex.message.substring(0, 3) == 'msg') {
          this.nzMessageService.error(this.g[this._language.lang][respIndex.message]);
        } else {
          this.nzMessageService.error(respIndex.message);
        }
      }
    }

  }
  async updateColumn() {

    // let split = this.tableName.split('.');
    if (this.form.valid) {

      var data = this.form.controls['credentials'] as any;
      let m = data.controls.splice(this.feildLength);
      var colNames = [];
      var colDescs = [];
      var colTypes = [];
      var unique = [];
      var virtualField = [];
      for (let index = 0; index < m.length; index++) {
        colNames.push(m[index].value.colNames);
        colDescs.push(m[index].value.colDescs);
        colTypes.push(m[index].value.colTypes);
        unique.push(m[index].value.unique);
        virtualField.push(m[index].value.virtualField);
      }
      let model = {
        EntityName: this.tableName,
        ModelString: [],
      };
      //model.colNames = colNames.map(colName => colName.replace(/\s+/g, '_')).join(";");
      for (let index = 0; index < colNames.length; index++) {
        model.ModelString.push({
          ColName: colNames[index].replace(/\s+/g, '_'),
          ColType: colTypes[index],
          Unique: unique[index],
          VirtualField: virtualField[index],
          ColDesc: colDescs[index],
        });
      }

      let str = JSON.stringify(model.ModelString);

      model.ModelString = str as any;
      let resp = await this._FormAdminService.request({
        action: this._FormAdminService.actions.addColumn,
        method: ApiMethods.post,
        body: model,
      });
      if (resp.succeed) {
        if (resp.message.substring(0, 3) == 'msg') {
          this.nzMessageService.success(
            this.g[this._language.lang][resp.message]
          );
        } else {
          this.nzMessageService.success(resp.message);
        }
        // this.router.navigate(['/panel/formAdmin/createForm'], {
        //   queryParams: { tableName: this.tableName },
        // });
        this.IndexItemEvent.emit(1);
      } else {
        if (resp.message.substring(0, 3) == 'msg') {
          this.nzMessageService.error(
            this.g[this._language.lang][resp.message]
          );
        } else {
          this.nzMessageService.error(resp.message);
        }
      }
    } else {
      let msg = this.g[this._language.lang].pleaseCompleteRrequiredAmount;
      this.nzMessageService.error(msg);
    }
  }
}
