import { Component, inject } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NzModalRef } from 'ng-zorro-antd/modal';
import { globalization, LanguageService } from 'common-services';

@Component({
  selector: 'new-folder',
  templateUrl: './new-folder.component.html',
  styleUrl: './new-folder.component.scss',
  standalone:false
})
export class NewFolderComponent {
  folderName: FormControl = new FormControl('', {});
  myForm: FormGroup = new FormGroup({
    folderName: this.folderName
  });

  readonly modalRef = inject(NzModalRef);
  g = globalization;
  constructor( public _language: LanguageService) { }

  ngOnInit() { }

  destroyModal() {
    this.modalRef.destroy(null);
  }

  approve() {
    this.modalRef.destroy(this.myForm.value);
  }
}
