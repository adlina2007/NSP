import {
  Component,
  AfterViewChecked,
  OnInit,
  Input,
  OnChanges,
  SimpleChanges,
  inject,
} from '@angular/core';
import {
  globalization,
  LanguageService,
  StorageService,
} from 'common-services';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';

@Component({
  selector: 'createForm',
  templateUrl: './createForm.component.html',
  styleUrls: ['./createForm.component.scss'],
  standalone: false,
})
export class CreateFormComponent implements AfterViewChecked, OnChanges {
  constructor(
    private _Storage: StorageService,
    public _language: LanguageService,
  ) {
    try {
      this.nzModalData = inject(NZ_MODAL_DATA);
    } catch (error) {}
  }
  g = globalization;
  index = 1;
  disable = true;
  fieldInfo: any;
  @Input() tableName: string;
  @Input() isSubform: boolean;
  nzModalData: {
    isSubForm: boolean;
    tableName: string;
    parentEntityName: string;
  } = null;
  ngOnInit(): void {
    // = inject(NZ_MODAL_DATA)
    if (this.nzModalData) {
      var tableName = this.nzModalData.tableName;
      var subForm = this.nzModalData.isSubForm;
      this.tableName = tableName;
      if (tableName && !subForm) {
        this.disable = false;
        this.index = 1;
      } else {
        this.index = 0;
      }
    } else {
      this.tableName = '';
      this.index = 0;
    }
    /**************************** */
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['tableName'].currentValue != changes['tableName'].previousValue &&
      !this.isSubform
    ) {
      this.disable = false;
      this.index = 1;
    }
  }
  onTableNameChange(name: any) {
    this.tableName = name;
  }
  onIndexChange(index: any): void {
    this.disable = false;
    this.index = index;
  }
  field(data) {
    this.fieldInfo = data;
  }
  readLanguage() {
    //
    if (this._Storage.read('language') == null) {
      this._Storage.save('fa', 'language');
      //change attr
      document.body.attributes['dir'].nodeValue = 'rtl';
    } else if (
      this._Storage.read('language') == 'fa' ||
      this._Storage.read('language') == 'ar'
    ) {
      //change attr
      document.body.attributes['dir'].nodeValue = 'rtl';
    } else {
      //change attr
      document.body.attributes['dir'].nodeValue = 'ltr';
    }
    return this._Storage.read('language');
  }
  ngAfterViewChecked() {
    this.setDiretion(this.readLanguage());
  }
  setDiretion(lang: string) {
    //
    let step = document.getElementsByTagName('nz-steps');
    let collaps = document.getElementsByTagName('nz-collaps');
    let dirRtl: boolean = true;
    if (!(lang == 'fa' || lang == 'ar')) {
      dirRtl = false;
    } else {
      dirRtl = true;
    }
    if (!dirRtl) {
      for (let i = 0; i < step.length; i++) {
        step[i].classList.remove('ant-steps-rtl');
        step[i].classList.add('direction-ltr');
      }
      for (let i = 0; i < collaps.length; i++) {
        collaps[i].classList.remove('ant-steps-rtl');
        collaps[i].classList.add('direction-ltr');
      }
    } else {
      for (let i = 0; i < step.length; i++) {
        step[i].classList.remove('direction-ltr');
        step[i].classList.add('ant-steps-rtl');
      }
      for (let i = 0; i < collaps.length; i++) {
        collaps[i].classList.remove('direction-ltr');
        collaps[i].classList.add('ant-steps-rtl');
      }
    }
  }
}
