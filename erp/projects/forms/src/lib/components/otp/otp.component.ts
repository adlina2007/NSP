import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { globalization, LanguageService } from 'common-services';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
interface ICodeModel {
  id: number,
  code: string
}
@Component({
  selector: 'lib-otp',
  standalone: false,
  templateUrl: './otp.component.html',
  styleUrl: './otp.component.scss'
})
export class OtpComponent {
  codeVerify: string = "";
  g = globalization;
  isEdit: boolean = false;
  loading: boolean = false;
  readonly nzModalData: ICodeModel = inject(NZ_MODAL_DATA);

  code: FormControl = new FormControl(this.nzModalData.code.toString(), [Validators.required]);
  id: FormControl = new FormControl(this.nzModalData.id, []);
  myForm: FormGroup = new FormGroup({
    code: this.code,
    id: this.id
  });
  readonly #modal = inject(NzModalRef);
  constructor(public _language: LanguageService) {
  }
  ngOnInit(): void {

  }
  destroyModal(cancel: boolean) {
    this.#modal.destroy(cancel ? null : this.nzModalData);
  }
  async save(isEdit?: boolean) { }
}
