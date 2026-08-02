
import { Injectable } from '@angular/core';
import { BaseService,environment } from 'common-services';

const actions = {


    addFormWidget:'AddFormWidget',
    getFormWidget:'GetFormWidget',
    updateFormWidget:'UpdateFormWidget',
    deleteFormWidget:'DeleteFormWidget',

}

@Injectable()
export class FormWidgetService extends BaseService {
    override name: string = 'FormWidget';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.path;
    }
}