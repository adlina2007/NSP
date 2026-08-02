import { Injectable } from '@angular/core';
import { BaseService  } from '../services/base.service';
import {environment  } from '../environment/environment';

const actions = {
  getAllLookups: 'GetAllLookup',
  AllLookupByCode:'AllLookupByCode',
  savelookupType: 'SaveLookupType',
  deleteLookup: 'DeleteLookup',
  saveLookup: 'SaveLookup',

}
@Injectable()
export class LookupsService extends BaseService {
  override name: string = 'Lookups';
  actions = actions;
  constructor() {
    super();
    this.baseUrl =environment.path;
  }
}
