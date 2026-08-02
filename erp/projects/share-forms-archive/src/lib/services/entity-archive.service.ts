
import { Injectable } from '@angular/core';
import { BaseService } from 'common-services';

const actions = {
    saveEntityArchive: 'SaveEntityArchive',
    deleteEntityArchive: 'DeleteEntityArchive',//in archive backend
    queryOnArchives: 'QueryOnArchives'
}

@Injectable()
export class EntityArchiveService extends BaseService {
    override name: string = 'Archive';
    actions = actions;

    constructor() {
        super();
    }    
}