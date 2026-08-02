
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { ISqlConnectionModel } from '../../../../../models/connections.model';
import { globalization, LanguageService } from 'common-services';

@Component({
    selector: 'sql-connection.component',
    templateUrl: 'sql-connection.component.html',
    styleUrl: 'sql-connection.component.scss',
    standalone:false
})

export class SqlConnectionComponent implements OnInit {
    readonly _modalRef = inject(NzModalRef);
    readonly nzModalData: { sqlConnection: ISqlConnectionModel } = inject(NZ_MODAL_DATA);
      g = globalization;
    id: FormControl = new FormControl(0, []);
    name: FormControl = new FormControl('', [Validators.required]);
    dataSource: FormControl = new FormControl('', [Validators.required]);
    databaseName: FormControl = new FormControl('', [Validators.required]);
    userName: FormControl = new FormControl('', [Validators.required]);
    password: FormControl = new FormControl('', [Validators.required]);
    myForm: FormGroup = new FormGroup({
        id: this.id,
        name: this.name,
        dataSource: this.dataSource,
        databaseName: this.databaseName,
        userName: this.userName,
        password: this.password
    });

    constructor( public _language: LanguageService) { }

    ngOnInit() {         
        if (this.nzModalData.sqlConnection?.id) {
            this.myForm.patchValue(this.nzModalData.sqlConnection);
        }
    }

    destroyModal() {
        this._modalRef.close(null);
    }
    save() { 
        if (this.myForm.valid) {
            this._modalRef.close({
                mode: 'save',
                data: this.myForm.value
            });
        }
    }
    remove() {
        if(this.id.value > 0) {
            this._modalRef.close({
                mode: 'remove',
                data: this.myForm.value
            });
        }
    }
}