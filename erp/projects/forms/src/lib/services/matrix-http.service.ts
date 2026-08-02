
import { Injectable } from '@angular/core';
import { BaseService } from 'common-services';

const actions = {
    getMatrix: 'GetMatrix',
    saveMatrix: 'SaveMatrix',
    getByParent: 'GetByParent',
    getMatrixMetadata: 'GetMatrixMetadata',
    getDependentsBatchMatrix: 'GetDependentsBatchMatrix',

}

@Injectable()
export class MatrixHttpService extends BaseService {
    override name: string = 'Matrices';
    actions = actions;

    constructor() {
        super();
    }
}