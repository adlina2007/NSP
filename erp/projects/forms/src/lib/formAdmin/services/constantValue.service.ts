import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, Optional } from '@angular/core';
import { BaseService,environment  } from 'common-services';

const actions = {
  getAllConstantValue: 'GetConstantValue',
  addConstantValue: 'AddConstantValue',
  getRuleEngine: 'GetRuleEngine',
  addRules: 'AddRules',
  deleteRuleEngine: 'DeleteRuleEngine',


}
@Injectable()
export class constantValueService extends BaseService {
  override name: string = 'RulesEngine';
  actions = actions;
  constructor() {
    super();
    this.baseUrl = environment.path;
  }
}
