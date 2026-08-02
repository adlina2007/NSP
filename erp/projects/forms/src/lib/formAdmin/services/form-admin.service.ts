import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, Optional } from '@angular/core';
import { BaseService,environment  } from 'common-services';

const actions = {
  createTable: 'ImportTable',
  createTableFromExcel: 'ImportFromExcel',
  createSubForm: 'ImportSubFrom',
  getMetaData: 'GetMetaData',
  updateDependent: 'UpdateDependent',
  addOrEditFieldFormations: 'AddOrEditFieldFormations',
  getUdtTable: 'GetUdtTable',
  createUploder: 'ImportUdtArchive',
  updateFieldValidators:'UpdateFieldValidators',
  addfieldValidators:'AddfieldValidators',
  getTableInfo: 'GetTableInfo',
  updateTableDesc: 'UpdateTableDesc',
  updateFormMetaData: 'UpdateFormMetaData',
  updateColumnDesc: 'UpdateColumnDesc',
  deleteColumn: 'DeleteColumn',
  addColumn: 'AddColumn',
  getFormSections: 'GetFormSections',
  addOrEditFormSections: 'AddOrEditFormSections',
  deleteFormSections: 'DeleteFormSections',
  getModuleGoups: 'GetModuleGoups',
  deleteForm:'deleteForm',
  updateUploder:'UpdateUploder',
  deleteUploder:'DeleteUploder',
}
@Injectable()
export class FormAdminService extends BaseService {
  override name: string = 'Forms';
  actions = actions;
  constructor() {
    super();
    this.baseUrl = environment.path;
  }
}
