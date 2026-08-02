
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ICaptchaModel } from '../../models/auth.model';
import { ApiMethods } from 'common-services';

@Component({
    selector: 'get-system-info',
    templateUrl: 'get-system-info.component.html',
    standalone: false
})

export class GetSystemInfoComponent implements OnInit {
    systemKey: string = '';
    licFile: File = null;

    refreshCaptcha: number = 0;
    DNTCaptchaText: string = '';
    DNTCaptchaToken: string = '';

    constructor(private _auth: AuthService) { }

    ngOnInit() { }

    async getSystemKey() {
        this.systemKey = 'please wait...';
         let resp = await  this._auth.request({
            action: this._auth.actions.getSystemInfo,
            method: ApiMethods.get
        });
        if (resp.succeed) {
            this.systemKey = resp.data;
        }
        else {
            this.systemKey = 'there is a problem on getting system info!';
        }
    }

    captchaRecieved(e: ICaptchaModel) {
        this.DNTCaptchaToken = e.dntCaptchaTokenValue;
        this.DNTCaptchaText = e.dntCaptchaTextValue;
    }

    fileChanged(e) {
        this.licFile = e.target.files[0];
        this.refreshCaptcha++;
    }
    async sendFile() {
        let formData = new FormData();
        formData.append('TheFile', this.licFile);

         let resp = await  this._auth.request({
            action: this._auth.actions.saveTheFile,
            method: ApiMethods.post,
            body: formData,
            contentType: 'multipart/form-data'
        });
        if (resp.succeed && resp.data) {
            alert('licanse saved successfully.');
        }
        else {
            alert('there is a problem on saving the file!');
        }
    }
}