
import { Injectable } from '@angular/core';
import { BaseService  } from '../services/base.service';
import {environment  } from '../environment/environment';

const actions = {
    getFormMetaDataList: 'GetUdtTable',
    getDependents: 'GetDependents',
    getDependentsBatch: 'GetDependentsBatch',
    getDependentsJsonBatch: 'getDependentsJsonBatch',
    getResultSetColumns: 'GetResultSetColumns',
    getSpecialAccess: 'GetSpecialAccess',
    getFormSections:'GetFormSections',
    entityColumns:'GetEntityColumns',
    getSpecialConstraints: 'GetSpecialConstraints',
    CreateArcArchiveTable:'ImportArcArchive',
    getFormFieldMetadata:'getFormFieldMetadata',
    getFormMetaData:"getFormMetaData",
    calculateFormulaSf: 'CalculateFormulaSf',
}

@Injectable()
export class FormsHttpService extends BaseService {
   override name: string = 'Forms';
    actions = actions;

    constructor() {
        super();
        this.baseUrl = environment.path;
    }
}