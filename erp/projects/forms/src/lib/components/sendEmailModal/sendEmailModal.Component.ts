import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import {
  ApiMethods,
  IResponseModel,
  IArchiveItemModel,
  globalization,
  LanguageService,
} from 'common-services';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { UdtService } from '../../services/udt.service';
import { DataEntryComponent } from '../data-entry/data-entry.component';
import { MailHttpService } from '../../services/mail.http.service';

@Component({
  selector: 'app-sendEmailModal',
  templateUrl: './sendEmailModal.Component.html',
  standalone: false,
})
export class SendEmailModalComponent implements OnInit {
  g = globalization;
  @Input() record: any;
  @Input() recordId: number;
  @Input() formKey: string;
  @Input() parentId: number;
  tableDate: any;

  recipients: FormControl = new FormControl('', [Validators.required, Validators.pattern('^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$')]);
  body: FormControl = new FormControl('', []);
  subject: FormControl = new FormControl('', [Validators.required]);

  myForm: FormGroup = new FormGroup({
    body: this.body,
    recipients: this.recipients,
    subject: this.subject
  });

  constructor(
    private _nzModalService: NzModalService,
    private mailService: MailHttpService,
    private nzMessageService: NzMessageService,
    private _modal: NzModalService,
    public _language: LanguageService,
    private fb: FormBuilder // Inject FormBuilder
  ) { }

  async ngOnInit() {
    await this.initialModalContext();
  }

  async initialModalContext() {
     ;
    let resp = await this.mailService.request({
      action: this.mailService.actions.getSendInformation,
      method: ApiMethods.post,
      body: {
        EntityName: this.formKey,
        RecordId: this.recordId,
      },
    });

    if (resp.succeed) {
      this.resetForm(); // Reset the form after successful submission
      this.myForm.get('body')?.setValue(resp.data.context);
      this.myForm.get('subject')?.setValue(resp.data.title);
      this.myForm.get('recipients')?.setValue(resp.data.senders);

    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      } else {
        this.nzMessageService.error(resp.message);
      }
    }
  }

  // Custom validator for comma separated emails
  validateEmailList() {
    return (control: FormControl) => {
      const value = control.value;
      if (!value) return null; // Allow empty if required is handled elsewhere

      const emailArray = value.split(',').map(email => email.trim());
      for (const email of emailArray) {
        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
          return { invalidEmailList: true }; // Return an error object if any email is invalid
        }
      }

      return null; // Valid list of emails
    };
  }


  async onSubmit() {
    ;
    if (this.myForm.valid) {
      await this.onSendEmail();
    } else {
      // Form validation errors will be displayed by Angular automatically
      this.myForm.markAllAsTouched(); // Mark all controls as touched to show errors
    }
  }

  async onSendEmail() {
    const recipients = this.myForm.get('recipients')?.value;
    let resp = await this.mailService.request({
      action: this.mailService.actions.sendBulkEmail,
      method: ApiMethods.post,
      body: {
        message: {
          subject: this.myForm.get('subject')?.value,
          recipients: recipients,
          body: this.myForm.get('body')?.value.editor?.getData()
        }
      },
    });

    console.log(resp);

    if (resp.succeed) {
      this.resetForm(); // Reset the form after successful submission
    } else {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      } else {
        this.nzMessageService.error(resp.message);
      }
    }
  }

  resetForm() {
    this.myForm.reset(); // Reset the form to its initial state
  }

  onChange($event) {
    ;
    console.log($event);
    // Update the body field in the form control
    this.myForm.get('body')?.setValue($event.getData());
  }
}
