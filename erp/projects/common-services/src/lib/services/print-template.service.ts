import { Injectable } from '@angular/core';
import { BaseService } from './base.service';
import { environment } from '../environment/environment';

const actions = {
    getReportFile: 'GetReportFile',
    addPrintTemplate: 'AddPrintTemplate',
    getPrintTemplatesByEntity: 'GetPrintTemplatesByEntity',
    deletePrintTemplate: 'DeletePrintTemplate',
}

@Injectable()
export class PrintTemplateService extends BaseService {
    override name: string = 'PrintTemplate';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.path;
    }
}