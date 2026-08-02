import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { IMatrixDataModel, IMatrixModel } from '../../models/data.models';
import { MatrixHttpService } from '../../services/matrix-http.service';
import {
  ApiMethods,
  TestService,
  environment,
  BridgeService,
 // IDBService,
  globalization,
  indexedDbDataStatus,
  LanguageService,
} from 'common-services';
import { forEach } from 'mathjs';

@Component({
  selector: 'matrix',
  templateUrl: './matrix.component.html',
  styleUrl: './matrix.component.scss',
  standalone: false,
})
export class MatrixComponent implements OnDestroy, OnChanges, OnInit {
  @Output() matrixFormula: EventEmitter<any> = new EventEmitter();
  @Input() matrixName: string;
  @Input() parentId: number;
  @Input() saveHandler: number = 0;
  @Input() refresh: number = 0;
  matrixMetadata: any;
  g = globalization;

  matrixMeta: IMatrixModel = { hFactor: [], vFactor: [] };
  matrixData: IMatrixDataModel[] = [];

  constructor(
    private _matrix: MatrixHttpService,
    private _bridge: BridgeService,
    private _test: TestService,
    //private _idb: IDBService,
    public _language: LanguageService
  ) {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['parentId']?.currentValue > 0) {
      this.parentId = changes['parentId']?.currentValue;
    }
    if (changes['saveHandler']?.currentValue > 0 && this.parentId > 0)
      this.saveMatrix();
    if (changes['refresh']?.currentValue > 0) {
      //
      this.getData();
    }
  }
  clearMatrix() {
    this.matrixData.forEach((t) => (t.Value = null));
  }
  ngOnDestroy(): void {}
  calculateRowFormula(vId) {
    let formulaEntry = this.matrixMeta.hFactor.find((t) => t.formula != null);
    if (!formulaEntry) {
      return;
    }
    let formulaStr = formulaEntry.formula;
    let hFactorIdToValueMap: { [key: string]: any } = {};

    this.matrixData.forEach((el) => {
      if (el.vFactorId === vId) {
        hFactorIdToValueMap[el.hFactorId] =
          typeof el.Value === 'number'
            ? el.Value || 0
            : Number(el.Value?.toString().replace(/,/g, '')) || 0;
      }
    });

    let dynamicExpression = formulaStr.replace(/@(\d+)/g, (_, hId) => {
      return Number(hFactorIdToValueMap[hId]) || 0;
    });

    let result: number;
    try {
      result = eval(dynamicExpression);
    } catch (e) {
      console.error('Error evaluating formula:', e);
      result = 0;
    }

    // Set the result back into matrixData
    const index = this.matrixData.findIndex(
      (item) => item.vFactorId === vId && item.hFactorId === formulaEntry.Id
    );
    if (this.matrixData[index]) {
      if (formulaEntry.format == 'Money') {
        this.matrixData[index].Value = result.toLocaleString();
      } else {
        this.matrixData[index].Value = result.toString();
      }
    }
  }
  getDataVSelect(vId?, hId?) {
    if (hId) {
      var hFactorId = this.matrixMeta.hFactor.filter((t) => t.Id == hId);
      var vFactorId = this.matrixMeta.vFactor.filter((t) => t.Id == vId);
      if (hFactorId?.length > 0) {
        const isFromhFactor = this.matrixMeta.hFactor.some(
          (item) => item.dependentV && item.dependentV.includes('hFactorId')
        );
        if (isFromhFactor) {
          this.getDependentsBatch(vFactorId[0].Id, vFactorId[0].Id);
        }
      }
    }
  }
  checkRequaierd(isFormulaField?, vId?, hId?) {
    if (vId) {
      this.calculateRowFormula(vId);
    }
    if (hId) {
      var hFactorId = this.matrixMeta.hFactor.filter((t) => t.Id == hId);
      var vFactorId = this.matrixMeta.vFactor.filter((t) => t.Id == vId);
      if (hFactorId?.length > 0) {
        var exist = this.matrixMeta.hFactor.filter(
          (t) => t.dependentV == hFactorId[0].Id
        );
        var data = this.matrixData.filter(
          (t) => t.hFactorId == hId && t.vFactorId == vId
        );
        if (exist?.length > 0) {
          this.getDependentsBatch(data[0].Value, vFactorId[0].Id);
        }
        // else {
        //   const isFromhFactor = this.matrixMeta.hFactor.some(
        //     (item) => item.dependentV && item.dependentV.includes("hFactorId")
        //   );
        //   if(isFromhFactor){
        //     this.getDependentsBatch(vFactorId[0].Id, vFactorId[0].Id);
        //   }

        // }
      }
    }
    if (isFormulaField) {
      this.emitFormula();
    }
    var getRowId = [];
    this.matrixData.forEach((el) => {
      var id = document.getElementById(
        `${el.hFactorId + '***' + el.vFactorId}`
      );

      id.classList.remove('invalid-matrix');
      if (el.Value) {
        getRowId.push(el.vFactorId);
      }
    });
    var distinc = this.distinctNumbers(getRowId);

    var finalData = [];

    finalData = this.matrixData.filter(
      (t) => distinc.indexOf(t.vFactorId) > -1
    );

    /////////////////////////////////////////////////
    var errData = [];
    finalData.forEach((element) => {
      this.matrixMeta.hFactor.forEach((element2) => {
        if (
          element2.Id == element.hFactorId &&
          element2.isRequired &&
          !element.Value
        ) {
          errData.push(element);
        }
      });
    });
    errData.forEach((el) => {
      var id = document.getElementById(
        `${el.hFactorId + '***' + el.vFactorId}`
      );
      id.classList.add('invalid-matrix');
    });
    if (errData.length == 0) {
      return true;
    } else {
      return false;
    }
  }

  distinctNumbers(arr) {
    return [...new Set(arr)];
  }
  async saveMatrix() {
    const cleanedData = this.matrixData.map((item) => ({
      ...item,
      Value:
        typeof item.Value === 'number'
          ? item.Value
          : item.Value?.replace(/,/g, ''),
    }));
    let resp = await this._matrix.request({
      action: this._matrix.actions.saveMatrix,
      method: ApiMethods.post,
      body: {
        json: JSON.stringify(cleanedData),
        tableName: this.matrixName,
        parentId: this.parentId,
      },
    });
    if (!resp.succeed) {
      console.error(
        'matrix save error: ',
        this.g[this._language.lang][resp.message]
      );
    }
  }

  renderMatrix(data: any) {
    this.matrixMeta.hFactor = JSON.parse(
      data.find((d) => d.col == 'hFactor').val
    );
    this.matrixMeta.vFactor = JSON.parse(
      data.find((d) => d.col == 'vFactor').val
    );

    for (const h of this.matrixMeta.hFactor) {
      for (const v of this.matrixMeta.vFactor) {
        this.matrixData.push({
          vFactorId: v.Id,
          hFactorId: h.Id,
          Value: '',
        });
      }
    }
    this.matrixData = this.getDistinctObjects(this.matrixData);
  }
  getDistinctObjects(arr) {
    const uniqueMap = new Map();

    arr.forEach((obj) => {
      const key = `${obj.hFactorId}-${obj.vFactorId}`;
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, obj);
      }
    });

    return Array.from(uniqueMap.values());
  }
  async ngOnInit() {
    if (!this.matrixName) {
      return null;
    }
    let _ = await this._test.serverHeartbit(environment.path);
    if (_) {
      let resp = await this._matrix.request({
        action: this._matrix.actions.getMatrix,
        method: ApiMethods.get,
        query: this._matrix.encodeQueryData({
          matrixName: this.matrixName,
        }),
      });
      if (!resp.succeed) {
        return null;
      }

      let data = JSON.parse(resp.data);
      this.renderMatrix(data);
      this.getMetaData();
  
      // let current = JSON.parse(
      //   await this._idb.readData(`${this.matrixName}_meta`)
      // );
      // if (current && current.length > 0) {
      //   await this._idb.remove(`${this.matrixName}_meta`, null);
      // }
      // this._idb.addData(`${this.matrixName}_meta`, {
      //   jsonData: resp.data,
      //   status: indexedDbDataStatus.stable,
      // });
    } //else {
      // let current = JSON.parse(
      //   await this._idb.readData(`${this.matrixName}_meta`)
      // );
      // if (current && current.length > 0) {
      //   let data = JSON.parse(current[0].jsonData);
      //   this.renderMatrix(data);
      // }
    //}
  }
  async getData() {
    let resp = await this._matrix.request({
      action: this._matrix.actions.getByParent,
      method: ApiMethods.get,
      query: this._matrix.encodeQueryData({
        tableName: this.matrixName,
        parentId: this.parentId,
      }),
    });
    if (resp.succeed && resp.data.length > 0) {
      let json: any[] = JSON.parse(resp.data);
      this.matrixData = [];
      for (const item of json) {
        var money = this.matrixMeta.hFactor.filter(
          (el) => el.Id == item.HFactor
        );
        this.matrixData.push({
          hFactorId: item.HFactor,
          vFactorId: item.VFactor,
          Value:
            money[0].format == 'Money'
              ? Number(item.Value).toLocaleString()
              : item.Value,
        });
         ;
        if (item.Value) {
          this.checkRequaierd(null, item.VFactor, item.HFactor);
        }
      }
      setTimeout(() => {
        this.emitFormula();
      }, 1500);
    }
  }

  mergeFactorData(fieldsData, factorsData) {
    // Process hFactor - merge with fields where h_V = "H"
    //
    const mergedHFactor = factorsData.hFactor.map((hFactorItem) => {
      const matchingField = fieldsData.find(
        (field) => field.h_V === 'H' && field.factorId === hFactorItem.Id
      );

      let dataType = matchingField?.dataType;
      let format = matchingField?.format;
      let matrixId = matchingField?.id;
      let isRequired = matchingField?.isRequired;
      let maxValue = matchingField?.maxValue;
      let minValue = matchingField?.minValue;
      let formula = matchingField?.formula;
      let dependentV = matchingField?.dependentV;

      // Convert data types
      if (dataType) {
        if (dataType.startsWith('nvarchar')) {
          // Extract length if specified (e.g., nvarchar(500))
          const lengthMatch = dataType.match(/nvarchar\((\d+)\)/);
          const length = lengthMatch ? parseInt(lengthMatch[1]) : null;

          if (length && length >= 500) {
            dataType = 'textarea';
          } else {
            dataType = 'string';
          }
        }
        // Add more type conversions if needed
      }

      return {
        ...hFactorItem,
        dataType: dataType || undefined,
        format: format,
        isRequired: isRequired,
        maxValue: maxValue,
        minValue: minValue,
        matrixId: matrixId,
        formula: formula,
        dependentV: dependentV,
      };
    });

    // Process vFactor - just copy as is (no merging needed)
    const mergedVFactor = factorsData.vFactor.map((item) => ({ ...item }));
    return {
      hFactor: mergedHFactor,
      vFactor: mergedVFactor,
    };
  }
  validateInput(value, max, min, isMoney?): void {
    let dataValue = value.Value;
    if (typeof value.Value === 'string' && isMoney) {
      dataValue = value.Value.replace(/[^0-9.]/g, '');
      dataValue = parseFloat(dataValue) || 0;
    }
    if (max && dataValue > max) {
      value.Value = isMoney
        ? max.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
        : max;
    }
    if (min && dataValue < min) {
      value.Value = isMoney
        ? min.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
        : min;
    }
  }
  emitFormula() {
    this.matrixFormula.emit(Math.random());
  }
  async getMetaData() {
    let resp = await this._matrix.request({
      action: this._matrix.actions.getMatrixMetadata,
      method: ApiMethods.get,
      query: this._matrix.encodeQueryData({ tableName: this.matrixName }),
    });

    if (resp.succeed && resp.data.length > 0) {
      this.matrixMeta = this.mergeFactorData(resp.data, this.matrixMeta);

      for (const h of this.matrixMeta.hFactor) {
        for (const v of this.matrixMeta.vFactor) {
          if (h.dependentV == 'hFactorId') {
            this.getDataVSelect(v.Id, h.Id);
          }
        }
      }
      for (const element of resp.data) {
        if (element.dependentTo) {
          this.getDependentsBatch();
          break;
        }
      }
    }
  }
  async getDependentsBatch(DependentV?, vFactorId?) {
    let resp = await this._matrix.request({
      action: this._matrix.actions.getDependentsBatchMatrix,
      method: ApiMethods.post,
      query: this._matrix.encodeQueryData({}),
      body: {
        tableName: this.matrixName,
        filterValue: DependentV ? `${DependentV}` : null,
      },
    });
    if (resp.succeed && resp.data.length > 0) {
      var data = JSON.parse(resp.data);
      let matrixMeta = await this.joinAllJsonData(
        this.matrixMeta,
        data,
        DependentV,
        vFactorId
      );
      this.matrixMeta = matrixMeta;
    }
  }
  async joinAllJsonData(mainData, optionsData, isDependentV?, vFactorId?) {
    // Create a deep copy of mainData to avoid mutating the original data.
    const result = JSON.parse(JSON.stringify(mainData));
    // Initialize an object to group options by their MatrixId.
    const optionsByMatrixId = {};
    var matrixIdOption;
    // Iterate through each item in optionsData.
    optionsData.forEach((item) => {
      let parsedOptions = [];
      try {
        // Parse the JSON text into an array.
        if (item.jsonText) {
          parsedOptions = JSON.parse(item.jsonText);
        } else {
          return;
        }
      } catch (error) {
        console.error(`Error parsing jsonText for id ${item.id}:`, error);
      }

      // For each parsed option, group it by MatrixId.
      parsedOptions.forEach((option) => {
        const matrixId = option.MatrixId;
        matrixIdOption = option.MatrixId;
        if (!optionsByMatrixId[matrixId]) {
          optionsByMatrixId[matrixId] = [];
        }
        // Here, only the Value and Title are kept.
        optionsByMatrixId[matrixId].push({
          Value: option.Value.toString(),
          Title: option.Title,
        });
      });
    });
    // Attach the grouped options to each field in result.hFactor if a matching matrixId exists.
    if (isDependentV) {
      const index = result.vFactor.findIndex((item) => item.Id === vFactorId);
      result.vFactor[index].options = optionsByMatrixId[matrixIdOption];
    } else {
      result.hFactor.forEach((field) => {
        if (optionsByMatrixId[field.matrixId]) {
          field.options = optionsByMatrixId[field.matrixId];
        }
      });
    }
    return result;
  }
}
