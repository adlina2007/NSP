import { Injectable } from '@angular/core';
import { BaseService, environment } from 'common-services';

const actions = {
    GetCodeList: 'GetCodeList',
    GetCodeStructures: 'GetCodeStructures',
    CreateCodeStructure: 'CreateCodeStructure',
    UpdateCodeStructure: 'UpdateCodeStructure',
    DeleteCodeStructure: 'DeleteCodeStructure',
    ActivateCodeStructure: 'ActivateCodeStructure',
    GetCodeStructure: 'GetCodeStructure'

};

@Injectable()
export class CodeStructureService extends BaseService {
    override name: string = 'CodeStructure';
    actions = actions;
    constructor() {
        super();
        this.baseUrl = environment.path;
    }
}