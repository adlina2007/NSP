import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { ApiMethods, FormsHttpService, globalization, LanguageService } from 'common-services';
@Component({
  selector: 'toolbox1',
  standalone: false,
  templateUrl: './toolbox1.component.html',
})
export class Toolbox1Component {

  @Input() formKey: string;
  @Input() editId: number;
  @Output() resetForm1 = new EventEmitter<any>();
  @Output() editForm1 = new EventEmitter<any>();
  @Output() saveForm = new EventEmitter<any>();
  @Output() saveNewForm = new EventEmitter<any>();
  @Output() getFormTemplate1 = new EventEmitter<any>();
  @Input() hasCleanForm: boolean;
  @Input() hasCopyRecord: boolean;
  @Input() loading: boolean=false;

  specialAccesses: any[] = [];
  g = globalization;
  constructor(
    private _formsService: FormsHttpService
    , public _language: LanguageService) { }
  ngOnInit() {
    this.getSpecialAccess();
    console.log('editId =>',this.editId);
    console.log('formKey =>',this.formKey);
    console.log('hasCleanForm =>',this.hasCleanForm);
    console.log('hasCopyRecord =>',this.hasCopyRecord);
  }
    ngOnChanges(changes: SimpleChanges) {
    if (changes['loading']) {
       
   // this.loading=true;
    }

  }
  resetForm() {
      
    this.resetForm1.emit(true);
  }
  async getSpecialAccess() {
    let resp = await this._formsService.request({
      action: this._formsService.actions.getSpecialAccess,
      method: ApiMethods.post,
      body: {
        formKey: this.formKey,
        recordId: this.editId,
      },
    });
    if (resp.succeed) {
      let data = JSON.parse(resp.data || '[]');
      this.specialAccesses = data;
    } else {
      console.error('special access error --> ', resp);
    }
  }  
  checkSpecialAccess(key: string) {
    if (this.specialAccesses.length == 0) {
      return true;
    } else if (
      !this.specialAccesses.find((s) => s.targetForm == this.formKey)
    ) {
      return true;
    } else {
      let access = this.specialAccesses.find((s) => s.key == key);
      if (!access) {
        return true;
      } else {
        return access.value;
      }
    }
  }
  getFormTemplate() {
    this.getFormTemplate1.emit(true);
  }
  save() {
    this.saveForm.emit(true);
  }
  saveNew() {
    this.saveNewForm.emit(true);
  }

  edit() {
      
    this.editForm1.emit(true);
  }
}
