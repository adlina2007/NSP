import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FormAdminService } from '../../services/form-admin.service';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ApiMethods, LanguageService } from 'common-services';
import { FormsHttpService } from 'common-services';
import { globalization } from 'common-services';
import { CreateFormComponent } from '../createForm/createForm.component';
import { NzModalService } from 'ng-zorro-antd/modal';
import { iconKeys } from 'common-modules';
@Component({
  selector: 'Collapse',
  templateUrl: './collapse.component.html',
  standalone: false,
})
export class CollapseComponent {
  icon: string[] = [];
  showForm: boolean = false;
  g = globalization;
  constructor(
    private fb: FormBuilder,
    private _FormAdminService: FormAdminService,
    private nzMessageService: NzMessageService,
    private _formsService: FormsHttpService,
    private _modalService: NzModalService,
    public _language: LanguageService,
  ) {
    // this.icon = ['startFlow', 'newForm', 'Save', 'Edit', 'saveNew',
    //   'money', 'text', 'sea', 'sun', 'moon', 'drop', 'wind', 'snow',
    //   'rain', 'tunderstorm', 'folder', 'fileClude', 'audio', 'microphone', 'video',
    //   'image', 'upload', 'download', 'undo', 'redo', 'refresh', 'user', 'addUser',
    //   'editUser', 'deleteUser', 'confirmUser', 'manageUsers', 'addRoleUser', 'roleManagement',
    //   'airPlain', 'ship', 'car', 'add', 'elimination', 'message', 'print', 'earth',
    //   'location', 'addLocation', 'removeLocation', 'time', 'degree', 'selectPoint', 'book', 'delivery', 'security', 'key', 'alarm', 'lock', 'unlock', 'erase', 'meaure', 'ruler', 'gride', 'editGride', 'shoppingCart', 'changeCurrency', 'file', 'note', 'addNote', 'relation', 'recyclebin', 'filter', 'wifi', 'star', 'dislike', 'like', 'notification', 'setting', 'archive', 'clock', 'bluetooth', 'search',
    //   'OrganizationRole', 'chartReport', 'call',
    // ];
    for (const key in iconKeys) {
      if (!Object.hasOwn(iconKeys, key)) continue;
      this.icon.push(key);
    }
  }
  @Input() FormMetadata: Array<any> = [];
  @Input() formSections: any;
  @Input() allGroups: any;
  @Input() fields: any;
  @Input() item: any;
  @Input() i: any;
  @Input() inactivePanelIndex: any;
  @Input() activePanelIndex: any;
  @Output() TableName = new EventEmitter<any>();
  dependent: any;
  dependentJson: any;
  formationForm = new FormGroup({
    formatType: new FormControl(),
    pattern: new FormControl(),
    fieldConfigId: new FormControl(),
    id: new FormControl(0),
  });
  settingForm = new FormGroup({
    priority: new FormControl(),
    cssClass: new FormControl(),
    sectionId: new FormControl(null),
    dependentTo: new FormControl(),
    baseLink: new FormControl(),
    dependentFilter: new FormControl('1=1'),
    accessByTask: new FormControl(''),
    accessByRole: new FormControl(''),
    accessByGroup: new FormControl(''),
    fieldDescription: new FormControl(''),
    readOnlyMode: new FormControl(),
    fromBase: new FormControl(''),
    readOnlyCondition: new FormControl(''),
    atResultSet: new FormControl(false),
    isWorkFlowVariable: new FormControl(false),
    isFinancialDocument: new FormControl(false),
    isInboxTitle: new FormControl(false),
    groupAccess: new FormControl(false),
    dependentField: new FormControl(),
    dependentJsonTo: new FormControl(),
    dependentJsonField: new FormControl(),
    dependentDisplay: new FormControl(),
    dependentList: new FormControl([]),
    dataEntryHidden: new FormControl(),
    isReadOnly: new FormControl(),
    inherited: new FormControl(),
    fieldType: new FormControl(),
    fieldId: new FormControl(),
    dependentFormControl: new FormControl(),
    dependentDataField: new FormControl([]),
    dependentDataList: new FormControl([]),
    formula: new FormControl(),
    defaultValue: new FormControl(),
    toggle: new FormControl(),
    showByFormControl: new FormControl(),
    showByValue: new FormControl(),
    icon: new FormControl(),
    FromFlow: new FormControl(),
    // Oprator: new FormControl(),

    showByValue2: new FormControl(),
    Oprator2: new FormControl(),
    colorConfig: new FormControl(),
  });
  ngOnInit(): void {
    if (this.i == 0) {
      this.showForm = true;
    }
    this.settingForm.controls['priority'].setValue(this.item.priority);
    this.settingForm.controls['cssClass'].setValue(this.item.cssClass);
    //
    this.settingForm.controls['FromFlow'].setValue(this.item.fromFlow);
    this.settingForm.controls['sectionId'].setValue(`${this.item.sectionId}`);
    this.settingForm.controls['atResultSet'].setValue(this.item.atResultSet);

    this.settingForm.controls['isWorkFlowVariable'].setValue(
      this.item.isWorkFlowVariable ? true : false,
    );
    this.settingForm.controls['isFinancialDocument'].setValue(
      this.item.isFinancialDocument ? true : false,
    );
    this.settingForm.controls['isFinancialDocument'].setValue(
      this.item.isFinancialDocument ? true : false,
    );
    this.settingForm.controls['isInboxTitle'].setValue(
      this.item.isInboxTitle ? true : false,
    );
    this.settingForm.controls['groupAccess'].setValue(
      this.item.groupAccess ? true : false,
    );
    this.settingForm.controls['dependentTo'].setValue(
      `${this.item.dependentTo}`,
    );
     this.settingForm.controls['dependentJsonTo'].setValue(
      `${this.item.dependentJsonTo}`,
    );
    this.settingForm.controls['baseLink'].setValue(`${this.item.baseLink}`);
    this.settingForm.controls['dependentFormControl'].setValue(
      `${this.item.dependentFormControl}`,
    );
    this.settingForm.controls['formula'].setValue(
      `${this.item.formula ? this.item.formula : ''}`,
    );
    this.settingForm.controls['defaultValue'].setValue(
      `${this.item.defaultValue ? this.item.defaultValue : ''}`,
    );
    this.settingForm.controls['toggle'].setValue(
      `${this.item.toggle ? this.item.toggle : ''}`,
    );
    this.settingForm.controls['showByFormControl'].setValue(
      `${this.item.showByFormControl}`,
    );
    // if (this.item.showByValue) {

    //   var split = this.item.showByValue.split('@');
    //   if (split.length > 1) {
    //     this.settingForm.controls['showByValue'].setValue(`${split[0].trim()}`);
    //     this.settingForm.controls['Oprator'].setValue(`${split[1].trim()}`);
    //   } else {
    //     this.settingForm.controls['showByValue'].setValue(
    //       `${this.item.showByValue ? this.item.showByValue : ''}`
    //     );
    //   }
    // } else {
    this.settingForm.controls['showByValue'].setValue(
      this.item.showByValue ? this.item.showByValue : ``,
    );
    // }

    if (this.item.colorConfig) {
      var split = this.item.colorConfig.split('@');
      if (split.length > 1) {
        this.settingForm.controls['showByValue2'].setValue(
          `${split[0].trim()}`,
        );
        this.settingForm.controls['Oprator2'].setValue(`${split[1].trim()}`);
        this.settingForm.controls['colorConfig'].setValue(`${split[2].trim()}`);
      } else {
        this.settingForm.controls['showByValue2'].setValue(
          `${this.item.showByValue2 ? this.item.showByValue2 : ''}`,
        );
      }
    } else {
      this.settingForm.controls['showByValue2'].setValue(``);
    }

    this.settingForm.controls['icon'].setValue(
      `${this.item.icon ? this.item.icon : ''}`,
    );
    if (this.item.dependentTo) {
      this.changeTable(this.item.dependentTo);
    }
     if (this.item.dependentJsonTo) {
       
      this.changeTable(this.item.dependentJsonTo,false,true);
    }

    this.settingForm.controls['dependentField'].setValue(`${null}`);
    this.settingForm.controls['dependentDisplay'].setValue(`${null}`);
    this.settingForm.controls['dependentJsonField'].setValue(`${null}`);
    this.settingForm.controls['dependentList'].setValue([]);
    this.settingForm.controls['dependentDataField'].setValue([]);
    this.settingForm.controls['dependentDataList'].setValue([]);
    this.settingForm.controls['dependentFilter'].setValue(
      this.item.dependentFilter,
    );
    this.settingForm.controls['accessByTask'].setValue(this.item.accessByTask);
    this.settingForm.controls['accessByRole'].setValue(this.item.accessByRole);
    this.settingForm.controls['accessByGroup'].setValue(
      `${this.item.accessByGroup}`,
    );
    this.settingForm.controls['fieldDescription'].setValue(
      this.item.fieldDescription,
    );
    this.settingForm.controls['readOnlyMode'].setValue(this.item.readOnlyMode);
    this.settingForm.controls['readOnlyCondition'].setValue(
      this.item.readOnlyCondition,
    );
    this.settingForm.controls['fromBase'].setValue(this.item.fromBase);
    this.settingForm.controls['fieldType'].setValue(`${this.item.fieldType}`);
    this.settingForm.controls['dataEntryHidden'].setValue(
      this.item.dataEntryHidden,
    );

    this.settingForm.controls['isReadOnly'].setValue(!!this.item.isReadOnly);
    this.settingForm.controls['inherited'].setValue(!!this.item.inherited);
    this.settingForm.controls['fieldId'].setValue(this.item.fieldId);
    if (this.item.fieldFormations.length > 0) {
      this.formationForm.controls['id'].setValue(
        this.item.fieldFormations[0].id,
      );
      this.formationForm.controls['formatType'].setValue(
        `${this.item.fieldFormations[0].formatType}`,
      );
      this.formationForm.controls['pattern'].setValue(
        this.item.fieldFormations[0].pattern
          ? this.item.fieldFormations[0].pattern
          : '',
      );
      this.formationForm.controls['fieldConfigId'].setValue(
        this.item.fieldFormations[0].fieldConfigId,
      );
    } else {
      this.formationForm.controls['fieldConfigId'].setValue(this.item.fieldId);
    }
  }
  ngOnChanges(changes: SimpleChanges) {
    if (changes['inactivePanelIndex']) {
      if (this.inactivePanelIndex == this.i) {
        this.showForm = false;
      }
    }
    if (changes['activePanelIndex']) {
      if (this.activePanelIndex == this.i) {
        this.showForm = true;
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
      k == 45 ||
      (k >= 48 && k <= 57)
    );
  }
  async changeTable(e: any, isEmpty?: boolean, isFromJson?: boolean) {
    if (e) {
      var split = e.split('.');
      var obj;
      if (split.length == 3) {
        obj = {
          TableName: split[2],
          Schema: split[1],
          DatabaseName: split[0],
        };
      } else {
        obj = { TableName: split[1], Schema: split[0], DatabaseName: null };
      }
      let resp = await this._FormAdminService.request({
        action: this._formsService.actions.entityColumns,
        method: ApiMethods.get,
        query: this._formsService.encodeQueryData(obj),
      });
      if (resp.succeed) {
        let data = resp.data;
        if (isFromJson) {
          this.dependentJson = [];
          this.dependentJson = data;
          this.settingForm.controls['dependentJsonField'].setValue(
            `${this.item.dependentJsonField}`,
          );
        } else {
          this.dependent = [];
          this.dependent = data;

          this.settingForm.controls['dependentField'].setValue(
            `${this.item.dependentField}`,
          );

          this.settingForm.controls['dependentList'].setValue(
            this.item.dependentList
              ? this.item.dependentList?.split(',')
              : null,
          );
          this.settingForm.controls['dependentDataField'].setValue(
            this.item.dependentDataField
              ? this.item.dependentDataField?.split(',')
              : null,
          );

          this.settingForm.controls['dependentDataList'].setValue(
            this.item.dependentDataList
              ? this.item.dependentDataList?.split(',')
              : null,
          );
          this.settingForm.controls['dependentDisplay'].setValue(
            this.item.dependentDisplay,
          );
        }

        if (isEmpty) {
          this.settingForm.controls['dependentField'].setValue(`${null}`);
          this.settingForm.controls['dependentDisplay'].setValue(`${null}`);
          this.settingForm.controls['dependentJsonField'].setValue(`${null}`);
          this.settingForm.controls['dependentList'].setValue([]);
          this.settingForm.controls['dependentDataField'].setValue([]);
          this.settingForm.controls['dependentDataList'].setValue([]);
        }
      } else {
        this.nzMessageService.error(resp.message);
      }
    }
  }
  allOptions = [
    {
      value: 'col-xxl-2 col-lg-3 col-md-6 col-12',
      label: 'col-xxl-2 col-lg-3 col-md-6 col-12',
    },
    {
      value: 'col-xxl-3 col-lg-4 col-md-8 col-12',
      label: 'col-xxl-3 col-lg-4 col-md-8 col-12',
    },
    {
      value: 'col-xxl-4 col-lg-6 col-md-6 col-12',
      label: 'col-xxl-4 col-lg-6 col-md-6 col-12',
    },
    {
      value: 'col-xxl-5 col-lg-6 col-md-8 col-12',
      label: 'col-xxl-5 col-lg-6 col-md-8 col-12',
    },
    {
      value: 'col-xxl-6 col-lg-6 col-md-8 col-12',
      label: 'col-xxl-6 col-lg-6 col-md-8 col-12',
    },
    { value: 'col-12', label: 'col-12' },
     { value: 'd-none', label: 'd-none' },
  ];

  filteredOptions = this.allOptions;

  // Filter function
  onSearchChange(value: string) {
    if (!value || value.trim() === '') {
      this.filteredOptions = this.allOptions;
      return;
    }

    const searchLower = value.toLowerCase().trim();
    this.filteredOptions = this.allOptions.filter((option) =>
      option.label.toLowerCase().includes(searchLower),
    );
  }

  async save() {
    var obj = this.settingForm.value;
    // obj.showByValue = obj.Oprator
    //   ? obj.showByValue + '@' + obj.Oprator
    //   : obj.showByValue;

    if (obj.showByValue2 == null) {
      obj.colorConfig = null;
    } else {
      obj.colorConfig =
        obj.showByValue2 + '@' + obj.Oprator2 + '@' + obj.colorConfig;
    }
    var model = {};
    for (const key in obj) {
      if (`${obj[key]}` == 'null') {
        model[`${key}`] = null;
      } else if (`${obj[key]}` == 'true') {
        model[`${key}`] = true;
      } else if (`${obj[key]}` == 'false') {
        model[`${key}`] = false;
      } else {
        model[`${key}`] = `${obj[key]}`;
      }
    }
    //UpdateDependent
    let resp = await this._FormAdminService.request({
      action: this._FormAdminService.actions.updateDependent,
      method: ApiMethods.put,
      body: model,
    });
    if (resp.succeed) {
      let msg = '';
      if (resp.message.substring(0, 3) == 'msg') {
        msg = this.g[this._language.lang][resp.message];
      } else {
        msg = resp.message;
      }
      this.nzMessageService.success(msg);
    } else {
      // add thes code for get message code from backend and show message in specifiction language
      let msg = '';
      if (resp.message.substring(0, 3) == 'msg') {
        msg = this.g[this._language.lang][resp.message];
      } else {
        msg = resp.message;
      }
      this.nzMessageService.error(msg);

      //this.nzMessageService.error(resp.message);
    }
  }
  linkClicked(item: any) {
    //
    let split = item.formControlName.replace('_Grid');
    this.TableName.emit(split);
    let modal = this._modalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: CreateFormComponent,
      nzData: { isSubForm: true, tableName: item.dependentTo },
      nzTitle: item.dependentTo,
      nzWrapClassName: 'create-form-modal',
      nzFooter: '   ',
      nzWidth: '100vw',
      nzStyle: {
        height: '100vh',
        padding: '0',
        margin: '0',
        overflow: 'hidden',
        top: '10px',
      },
      nzBodyStyle: {
        height: 'calc(95vh - 4rem)',
        overflow: 'auto',
      },
    });
    modal.afterOpen.subscribe((e) => {
      modal.componentInstance.tableName = item.dependentTo;
      modal.componentInstance.isSubform = false;
    });
    modal.afterClose.subscribe((e) => {});
  }
  async saveFormation() {
    //AddOrEditFieldFormations
    var model = this.formationForm.value;
    let resp = await this._FormAdminService.request({
      action: this._FormAdminService.actions.addOrEditFieldFormations,
      method: ApiMethods.post,
      body: { model: model },
    });
    if (resp.succeed) {
      let msg = '';
      if (resp.message.substring(0, 3) == 'msg') {
        msg = this.g[this._language.lang][resp.message];
      } else {
        msg = resp.message;
      }
      this.nzMessageService.success(msg);
    } else {
      let msg = '';
      if (resp.message.substring(0, 3) == 'msg') {
        msg = this.g[this._language.lang][resp.message];
      } else {
        msg = resp.message;
      }
      this.nzMessageService.success(msg);
    }
  }
}
