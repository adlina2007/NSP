import {
  AfterContentInit,
  OnDestroy,
  Component,
  ElementRef,
  Input,
  Output,
  ViewChild,
  EventEmitter,
  inject,
  AfterViewInit,
} from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { map, switchMap } from 'rxjs/operators';
import type Canvas from 'diagram-js/lib/core/Canvas';
import type { ImportDoneEvent, ImportXMLResult } from 'bpmn-js';
import BpmnModeler from 'bpmn-js/lib/Modeler';
import {
  BpmnPropertiesPanelModule,
  BpmnPropertiesProviderModule,
  CamundaPlatformPropertiesProviderModule,
} from 'bpmn-js-properties-panel';
import camundaPlatformBehaviorsModule from 'camunda-bpmn-js-behaviors/lib/camunda-platform';
import BpmnJS from 'bpmn-js/lib/Modeler';
import camundaModdle from 'camunda-bpmn-moddle/resources/camunda.json';
import { from, Observable, Subscription } from 'rxjs';
import BpmnColorPickerModule from 'bpmn-js-color-picker/colors/index';
import { CreateAppendAnythingModule } from 'bpmn-js-create-append-anything';

import { NzMessageService } from 'ng-zorro-antd/message';
import { globalization, ApiMethods, LanguageService } from 'common-services';
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { FlowsService } from '../../services/flows.http.service';
import {
  openProcessDocumentation,
  openNodeDocumentation,
} from './flow-designer-camundafunctions';
import CustomPropertiesProvider from '../Properties/CustomPropertiesProvider';
import { getBBox } from 'diagram-js/lib/util/Elements';
import KeyboardModule from 'diagram-js/lib/features/keyboard';

@Component({
  selector: 'flow-designer-camunda',
  templateUrl: 'flow-designer-camunda.component.html',
  styleUrls: ['flow-designer-camunda.component.scss', 'diagram-js.scss'],
  standalone: false,
})
export class FlowDesignerCamundaComponent implements AfterViewInit, OnDestroy {
  @ViewChild('ref', { static: true }) private el: ElementRef;
  @Input() public url?: string;
  @Input() public xml?: string;
  @Input() public isEditModal?: boolean = false;
  @Input() public processId?: string;
  @Input() processKey?: string;
  @Input() isCamundaTask: boolean;
  @Input() componentName: string;
  @Output() private importDone: EventEmitter<ImportDoneEvent> =
    new EventEmitter();

  private bpmnJS: BpmnJS;
  private keydownHandler: any;

  loading: boolean = false;
  g = globalization;
  readonly _modalRef: any = null;
  readonly modalData: {
    processId?: number;
    referenceCode: string;
    isOpenWorkflow: boolean;
    isCamundaTask: boolean;
    componentName: string;
    processKey: string;
  } = null;
  isModal: boolean = false;
  public referenceCode?: string;
  index = 0;

  constructor(
    private http: HttpClient,
    private _flowService: FlowsService,
    private _messageBox: NzMessageService,
    public _modal: NzModalService,
    public _language: LanguageService,
  ) {
    try {
      this.modalData = inject(NZ_MODAL_DATA);
      this._modalRef = inject(NzModalRef);
      this.isModal = true;
      this.processId = this.modalData.processId.toString();
      this.processKey = this.modalData.processKey.toString();
      this.referenceCode = this.modalData.referenceCode;
      this.isCamundaTask = this.modalData.isCamundaTask;
    } catch (error) {}
  }
  private duplicateSelected(): void {
    if (!this.bpmnJS) return;

    const selection = this.bpmnJS.get('selection') as any;
    const copyPaste = this.bpmnJS.get('copyPaste') as any;
    const canvas = this.bpmnJS.get('canvas') as any;

    const elements = selection.get();
    if (!elements || !elements.length) return;

    const bbox = getBBox(elements);

    copyPaste.copy(elements);

    copyPaste.paste({
      element: canvas.getRootElement(),
      point: {
        x: bbox.x + 30,
        y: bbox.y + 30,
      },
    });
  }
  private mouseMoveHandler: any;
  private lastMousePosition: { x: number; y: number } = { x: 0, y: 0 };

  private copyPasteSelected(isCopy: boolean): void {
    if (!this.bpmnJS) return;
    return;

    // const selection = this.bpmnJS.get('selection') as any;
    // const copyPaste = this.bpmnJS.get('copyPaste') as any;
    // const canvas = this.bpmnJS.get('canvas') as any;
    // const container = this.el.nativeElement as HTMLElement;

    // if (isCopy) {
    //   const elements = selection.get();
    //   if (!elements || !elements.length) return;

    //   copyPaste.copy(elements);
    //   return;
    // }

    // const point =
    //   this.lastMousePosition.x !== 0 || this.lastMousePosition.y !== 0
    //     ? this.lastMousePosition
    //     : {
    //         x: container.clientWidth / 2,
    //         y: container.clientHeight / 2,
    //       };

    // copyPaste.paste({
    //   element: canvas.getRootElement(),
    //   point,
    // });
  }

  //..................................................................................................
  ngAfterViewInit(): void {
    if (this.isEditModal) {
      this.isModal = false;
    }
    console.log(this.modalData?.componentName);
    window.setTimeout(() => {
      // ========== تنظیمات مدلر برای Camunda 7 ==========
      this.bpmnJS = new BpmnModeler({
        container: `#canvas_${this.componentName || this.modalData.componentName}`,
        propertiesPanel: this.isModal
          ? {}
          : {
              parent: `#properties_${this.componentName || this.modalData.componentName}`,
            },
        additionalModules: this.isModal
          ? []
          : [
              KeyboardModule, // <--- این ردیف حتما باشد
              CreateAppendAnythingModule,
              BpmnColorPickerModule,
              BpmnPropertiesPanelModule,
              BpmnPropertiesProviderModule,
              {
                __init__: ['customPropsProvider'],
                customPropsProvider: ['type', CustomPropertiesProvider],
              },
              // ماژول ارائه‌دهنده خصوصیات Camunda 7
              CamundaPlatformPropertiesProviderModule,
              // ماژول رفتاری Camunda 7
              camundaPlatformBehaviorsModule,
            ],
        moddleExtensions: this.isModal
          ? {}
          : {
              // پسوند مدل Camunda 7
              camunda: camundaModdle,
            },
      });
      this.mouseMoveHandler = (e: MouseEvent) => {
        const container = this.el.nativeElement as HTMLElement;
        const rect = container.getBoundingClientRect();

        this.lastMousePosition = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        };
      };

      this.el.nativeElement.addEventListener(
        'mousemove',
        this.mouseMoveHandler,
      );

      this.bpmnJS.on<ImportDoneEvent>('import.done', ({ error }) => {
        if (!error) {
          this.bpmnJS.get<Canvas>('canvas').zoom('fit-viewport');
         
        }
      });

      this.bpmnJS.attachTo(this.el.nativeElement);
      // duplicate with Ctrl + D

      this.keydownHandler = (e: KeyboardEvent) => {
        if (!this.bpmnJS) {
          return false;
        }

        if ((e.ctrlKey || e.metaKey) && e.code === 'KeyB') {
          e.preventDefault();
          e.stopPropagation();

          this.duplicateSelected();
          return true;
        }

        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
          e.preventDefault();
          e.stopPropagation();

          this.copyPasteSelected(true);
          return true;
        }

        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
          e.preventDefault();
          e.stopPropagation();

          this.copyPasteSelected(false);
          return true;
        }

        return false;
      };

      document.addEventListener('keydown', this.keydownHandler, true);

      if (this.xml) {
        this.importDiagram(this.xml);
        setTimeout(() => {
          var processId = document.getElementById(
            'bio-properties-panel-id',
          ) as any;
          if (processId) {
            processId.readOnly = true;
          }
        }, 1000);
      }

      if (this.isModal && !this.isEditModal) {
        this.getProcessById();
      }

      let eventBus = this.bpmnJS.get<any>('eventBus');
      eventBus.on('customButton.click', (e) => {
        console.log('flow designer --> ', this);
        openProcessDocumentation(this);
        console.log('event captured on flow-designer component.');
      });

      eventBus.on('CustomButtonNode.click', (e) => {
        console.log('flow designer --> ', this);
        openNodeDocumentation(this);
        console.log('event captured on flow-designer component.');
      });
    }, 2000);

    if (this.modalData?.isOpenWorkflow) {
      window.setTimeout(() => {
        this.index = 1;
      }, 2000);
    }
  }

  loadUrl(url: string): Subscription {
    return this.http
      .get(url, { responseType: 'text' })
      .pipe(
        switchMap((xml: string) => this.importDiagram(xml)),
        map((result) => result.warnings),
      )
      .subscribe(
        (warnings) => {
          this.importDone.emit({
            type: 'success',
            warnings,
          });
        },
        (err) => {
          this.importDone.emit({
            type: 'error',
            error: err,
          });
        },
      );
  }

  //..................................................................................................
  private importDiagram(xml: string): Observable<ImportXMLResult> {
    return from(this.bpmnJS.importXML(xml));
  }

  //..................................................................................................
  saveAsPNG() {
    this.bpmnJS
      .saveSVG()
      .then((resp: any) => {
        const svgWithRTL = this.addLTRToSVG(resp.svg);

        document.fonts.ready.then(() => {
          this.convertSVGToImage(svgWithRTL, 'jpeg');
        });
      })
      .catch((err) => {
        console.error('Error saving SVG:', err);
      });
  }

  saveAsJPEG() {
    this.bpmnJS
      .saveSVG()
      .then((resp: any) => {
        const svgWithRTL = this.addLTRToSVG(resp.svg);
        document.fonts.ready.then(() => {
          this.convertSVGToImage(svgWithRTL, 'jpeg');
        });
      })
      .catch((err) => {
        console.error('Error saving SVG:', err);
      });
  }

  addLTRToSVG(svgString: string): string {
    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(svgString, 'image/svg+xml');
    const svgElement = svgDoc.documentElement;

    // Add RTL direction attribute to SVG
    svgElement.setAttribute('dir', 'ltr');

    // Add RTL styling to all text elements
    const texts = svgElement.querySelectorAll('text');
    texts.forEach((text) => {
      text.setAttribute('direction', 'ltr');
      text.setAttribute('unicode-bidi', 'embed');
      text.setAttribute('text-anchor', 'end'); // Align text to the right

      // For波斯语/阿拉伯语 text, ensure proper shaping
      const existingStyle = text.getAttribute('style') || '';
      const ltrStyle = `direction: ltr; unicode-bidi: embed; text-anchor: end; ${existingStyle}`;
      text.setAttribute('style', ltrStyle);
    });

    // Also handle tspan elements (multi-line text)
    const tspans = svgElement.querySelectorAll('tspan');
    tspans.forEach((tspan) => {
      tspan.setAttribute('direction', 'ltr');
      tspan.setAttribute('unicode-bidi', 'embed');
    });

    // Add global RTL CSS
    const style = svgDoc.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = `
    text {
      direction: ltr;
      unicode-bidi: embed;
      text-anchor: end;
      dominant-baseline: central;
    }
    .djs-label {
      direction: ltr !important;
      unicode-bidi: embed !important;
      text-anchor: end !important;
    }
  `;

    svgElement.insertBefore(style, svgElement.firstChild);

    return new XMLSerializer().serializeToString(svgDoc);
  }

  convertSVGToImage(svgString: string, format: string = 'jpeg') {
    return new Promise((resolve, reject) => {
      const blob = new Blob([svgString], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);

      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Get SVG dimensions
        const svgElement = new DOMParser().parseFromString(
          svgString,
          'image/svg+xml',
        ).documentElement;
        let width = parseInt(svgElement.getAttribute('width') || '800');
        let height = parseInt(svgElement.getAttribute('height') || '600');

        canvas.width = width;
        canvas.height = height;

        if (ctx) {
          ctx.fillStyle = 'white';
          ctx.fillRect(0, 0, width, height);
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(img, 0, 0, width, height);

          const dataUrl = canvas.toDataURL(`image/${format}`, 1.0);
          const link = document.createElement('a');
          link.download = `bpmn-diagram.${format}`;
          link.href = dataUrl;
          link.click();

          URL.revokeObjectURL(url);
          resolve(dataUrl);
        } else {
          reject(new Error('Could not get canvas context'));
        }
      };

      img.onerror = (error) => {
        URL.revokeObjectURL(url);
        reject(error);
      };

      img.src = url;
    });
  }

  saveSvg() {
    this.bpmnJS
      .saveSVG()
      .then((resp: any) => {
        const blob = new Blob([resp.svg], {
          type: 'image/svg+xml;charset=utf-8',
        });
        var tag = document.createElement('a') as any;
        document.body.appendChild(tag);
        tag.style = 'display: none';
        let url = window.URL.createObjectURL(blob);
        tag.href = url;
        tag.download = 'diagramSvgFile';
        tag.click();
        window.URL.revokeObjectURL(url);
      })
      .catch((err) => {
        console.log(err);
      });
  }

  private downloadBlob(blob: Blob, fileName: string) {
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  saveXML() {
    this.bpmnJS
      .saveXML()
      .then((resp: any) => {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(resp.xml, 'text/xml');

        // یافتن المنت process و تنظیم isExecutable="true"
        const processElement = xmlDoc.querySelector(
          'bpmn\\:process, process',
        ) as any;
        if (processElement && processElement.attributes) {
          // برای Camunda 7، این attribute اختیاری است
          if (!processElement.attributes.isExecutable) {
            processElement.setAttribute('isExecutable', 'true');
          } else {
            processElement.attributes.isExecutable.value = 'true';
            processElement.attributes.isExecutable.textContent = 'true';
            processElement.attributes.isExecutable.nodeValue = 'true';
          }
        }

        const serializer = new XMLSerializer();
        const modifiedXml = serializer.serializeToString(xmlDoc);
        const blob = new Blob([modifiedXml], {
          type: 'text/xml;charset=utf-8',
        });
        var tag = document.createElement('a') as any;
        document.body.appendChild(tag);
        tag.style = 'display: none';
        let url = window.URL.createObjectURL(blob);
        tag.href = url;
        tag.download = 'diagramXMLFile';
        tag.click();
        window.URL.revokeObjectURL(url);
      })
      .catch((err) => {
        console.log(err);
      });
  }

  clear() {
    this.bpmnJS.createDiagram().then((x) => {
      // ..............
    });
  }

  zoomIn() {
    let zoomIn = this.bpmnJS.get('zoomScroll') as any;
    zoomIn.stepZoom(1);
  }

  zoomOut() {
    let zoomOut = this.bpmnJS.get('zoomScroll') as any;
    zoomOut.stepZoom(-1);
  }

  fit() {
    this.bpmnJS.get<Canvas>('canvas').zoom('fit-viewport');
  }

  importXMl(xml: string): Observable<ImportXMLResult> {
    return from(
      this.bpmnJS.importXML(xml, (err) => {
        if (err) {
          console.error('could not import BPMN 2.0 diagram', err);
        }
      }),
    );
  }

  UploadeXML() {
    var input = document.getElementById('myFile') as any;
    var file = input.files[0];
    var reader = new FileReader();
    reader.addEventListener('load', (event) => {
      this.readFile(event);
    });
    reader.readAsText(file);
  }

  readFile(event) {
    let xml = `${event.target.result}`;
    this.importDiagram(xml);
  }

  // ..................................................................................................
  saveServer() {
    let $this = this;
    this.bpmnJS
      .saveXML()
      .then(async (resp: any) => {
        const blob = new Blob([resp.xml], { type: 'text/xml;charset=utf-8' });

        let bpmn = $this.bpmnJS;
        let firstProcessElement = bpmn
          .get<any>('elementRegistry')
          .getAll()
          .filter((x) => x.type == 'bpmn:Process')[0];

        let processName =
          firstProcessElement?.businessObject?.name ||
          firstProcessElement?.businessObject?.id ||
          'unnamed_process';

        let bpmnFile = new File(
          [blob],
          `flow_${firstProcessElement?.businessObject?.id || 'process'}.xml`,
        );

        let firstTaskElement = bpmn
          .get<any>('elementRegistry')
          .getAll()
          .filter((x) => x.type == 'bpmn:Task' || x.type == 'bpmn:UserTask')[0];

        let starterFormName = '';
        if (firstTaskElement?.businessObject?.extensionElements?.values) {
          let taskProperties =
            firstTaskElement.businessObject.extensionElements.values[0]
              ?.properties;
          if (
            !taskProperties &&
            firstTaskElement.businessObject.extensionElements.values[1]
          ) {
            taskProperties =
              firstTaskElement.businessObject.extensionElements.values[1]
                .properties;
          }
          let formProperty = taskProperties?.find((p) => p.name == 'Form');
          starterFormName = formProperty?.value || '';
        }

        let savingFormData = new FormData();
        savingFormData.append('File', bpmnFile);

        let resp2 = await this._flowService.request({
          action: this._flowService.actions.Upload,
          method: ApiMethods.post,
          contentType: 'multipart/form-data',
          body: savingFormData,
          query: this._flowService.encodeQueryData({
            Name: processName,
            WorkflowType: 'Other',
            StarterFormKey: starterFormName,
          }),
        });

        this.loading = false;
        if (resp2.succeed) {
          if (this.g[this._language.lang][resp2.message]) {
            this._messageBox.success(
              this.g[this._language.lang][resp2.message],
            );
          } else {
            this._messageBox.success(resp2.message);
          }
        } else {
          if (this.g[this._language.lang][resp2.message]) {
            this._messageBox.error(this.g[this._language.lang][resp2.message]);
          } else {
            this._messageBox.error(resp2.message);
          }
        }
      })
      .catch((err) => {
        this._messageBox.error(this.g[this._language.lang].msg70);
        console.log(err);
      });
  }

  // ========== متد ذخیره برای Camunda 7 ==========
  saveServerCammunda() {
    let $this = this;
    this.bpmnJS
      .saveXML()
      .then(async (resp: any) => {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(resp.xml, 'text/xml');

        const processElement = xmlDoc.querySelector(
          'bpmn\\:process, process',
        ) as any;
        if (processElement && processElement.attributes) {
          if (!processElement.attributes.isExecutable) {
            processElement.setAttribute('isExecutable', 'true');
          } else {
            processElement.attributes.isExecutable.value = 'true';
          }
        }

        const serializer = new XMLSerializer();
        const modifiedXml = serializer.serializeToString(xmlDoc);
        const blob = new Blob([modifiedXml], {
          type: 'text/xml;charset=utf-8',
        });

        let bpmn = $this.bpmnJS;
        let firstProcessElement = bpmn
          .get<any>('elementRegistry')
          .getAll()
          .filter((x) => x.type == 'bpmn:Process')[0];

        let processName = '';
        let processId = '';

        if (!!firstProcessElement) {
          processName = firstProcessElement.businessObject?.name || '';
          processId = firstProcessElement.businessObject?.id || '';
        } else {
          processName = bpmn
            .getDefinitions()
            .get('rootElements')[1]
            .get('name');
          processId = bpmn.getDefinitions().get('rootElements')[1].get('id');
        }

        let bpmnFile = new File([blob], `flow_${processId || 'process'}.bpmn`);
        let savingFormData = new FormData();
        savingFormData.append('File', bpmnFile);

        let resp2 = await this._flowService.request({
          action: this._flowService.actions.UploadCammunda,
          method: ApiMethods.post,
          contentType: 'multipart/form-data',
          body: savingFormData,
          query: this._flowService.encodeQueryData({
            name: processName,
            processKey: processId,
          }),
        });

        this.loading = false;
        if (resp2.succeed) {
          if (this.g[this._language.lang][resp2.message]) {
            this._messageBox.success(
              this.g[this._language.lang][resp2.message],
            );
          } else {
            this._messageBox.success(resp2.message);
          }
        } else {
          const errorMsg = resp2.errors?.[0] || resp2.message;
          if (this.g[this._language.lang][errorMsg]) {
            this._messageBox.error(this.g[this._language.lang][errorMsg]);
          } else {
            this._messageBox.error(errorMsg);
          }
        }
      })
      .catch((err) => {
        this._messageBox.error(this.g[this._language.lang].msg70);
        console.log(err);
      });
  }
  // =============================================

  async getProcessById() {
    let resp = await this._flowService.request({
      action: this._flowService.actions.GetProcessById,
      method: ApiMethods.get,
      query: this._flowService.encodeQueryData({
        processId: this.modalData.processId,
      }),
    });
    if (resp.succeed) {
      await this.importDiagram(resp.data.content);
      this.getFlowModelState();
    } else {
      console.log('process item error --> ', resp.message);
    }
  }

  async getFlowModelState() {
    let model = {
      processId: this.processId,
      referenceNumber: this.referenceCode,
      isHistory: false,
      isCamundaTask: this.isCamundaTask,
    };
    let resp = await this._flowService.request({
      action: this._flowService.actions.GetFlowModelState,
      method: ApiMethods.post,
      body: model,
    });
    if (resp.succeed) {
      for (const item of resp.data) {
        let element: any = {};
        if (!item.isCamunda && this.modalData?.componentName == 'modal') {
          // رنگ‌آمیزی برای فرآیندهای غیر Camunda
          if (item.nextNode?.indexOf('Event') > -1) {
            element = document.querySelector(
              `g[data-element-id="${item.nextNode}"] .djs-visual > circle`,
            );
            if (element) {
              element.style.stroke = '#0b54bd';
              element.style.fill = '#6bd9ff';
            }
          } else if (item.nextNode?.indexOf('Activity') > -1) {
            element = document.querySelector(
              `g[data-element-id="${item.nextNode}"] .djs-visual > rect`,
            );
            if (element) {
              element.style.stroke = '#0b54bd';
              element.style.fill = '#6bd9ff';
            }
          } else if (item.nextNode?.indexOf('Gateway') > -1) {
            element = document.querySelector(
              `g[data-element-id="${item.nextNode}"] .djs-visual > polygon`,
            );
            if (element) {
              element.style.stroke = '#0b54bd';
              element.style.fill = '#6bd9ff';
            }
          }

          if (item.nodeKey?.indexOf('Event') > -1) {
            element = document.querySelector(
              `g[data-element-id="${item.nodeKey}"] .djs-visual > circle`,
            );
            if (element) {
              element.style.stroke = '#0cc93b';
              element.style.fill = '#9bffa0';
            }
          } else if (item.nodeKey?.indexOf('Activity') > -1) {
            element = document.querySelector(
              `g[data-element-id="${item.nodeKey}"] .djs-visual > rect`,
            );
            if (element) {
              element.style.stroke = '#0cc93b';
              element.style.fill = '#9bffa0';
            }

            // اضافه کردن متن به Activity
            let currentElement = document.querySelector(
              `g[data-element-id="${item.nodeKey}"] .djs-visual`,
            );
            if (currentElement && currentElement.querySelector(`text`)) {
              let currentTextElement = currentElement
                .querySelector(`text`)
                .cloneNode(true) as Element;
              currentElement.append(currentTextElement);
              let currentText = currentTextElement.querySelector('tspan');
              if (currentText) {
                currentText.textContent = item.creatorUserName;
                currentText.setAttribute(
                  'y',
                  (Number(currentText.getAttribute('y')) + 55).toString(),
                );
                currentText.setAttribute(
                  'x',
                  Number(currentText.getAttribute('x')).toString(),
                );
              }

              let currentDateElement = currentElement
                .querySelector(`text`)
                .cloneNode(true) as Element;
              currentElement.append(currentDateElement);
              let currentDate = currentDateElement.querySelector('tspan');
              if (currentDate) {
                currentDate.textContent = item.actionTime;
                currentDate.setAttribute(
                  'y',
                  (Number(currentDate.getAttribute('y')) + 75).toString(),
                );
                currentDate.setAttribute(
                  'x',
                  Number(currentDate.getAttribute('x')).toString(),
                );
              }
            }
          } else if (item.nodeKey?.indexOf('Gateway') > -1) {
            element = document.querySelector(
              `g[data-element-id="${item.nodeKey}"] .djs-visual > polygon`,
            );
            if (element) {
              element.style.stroke = '#0cc93b';
              element.style.fill = '#9bffa0';
            }
          }

          if (item.prevNode?.indexOf('Event') > -1) {
            element = document.querySelector(
              `g[data-element-id="${item.prevNode}"] .djs-visual > circle`,
            );
            if (element) {
              element.style.stroke = '#0cc93b';
              element.style.fill = '#9bffa0';
            }
          } else if (item.prevNode?.indexOf('Activity') > -1) {
            element = document.querySelector(
              `g[data-element-id="${item.prevNode}"] .djs-visual > rect`,
            );
            if (element) {
              element.style.stroke = '#0cc93b';
              element.style.fill = '#9bffa0';
            }
          } else if (item.prevNode?.indexOf('Gateway') > -1) {
            element = document.querySelector(
              `g[data-element-id="${item.prevNode}"] .djs-visual > polygon`,
            );
            if (element) {
              element.style.stroke = '#0cc93b';
              element.style.fill = '#9bffa0';
            }
          }
        } else if (this.modalData?.componentName == 'modal') {
          // رنگ‌آمیزی برای Camunda
          if (item.realNodeType?.indexOf('startEvent') > -1) {
            element = document.querySelector(
              `g[data-element-id="${item.nodeKey}"] .djs-visual > circle`,
            );
          } else if (
            item.realNodeType?.indexOf('userTask') > -1 ||
            item.realNodeType?.indexOf('serviceTask') > -1 ||
            item.realNodeType?.indexOf('callActivity') > -1
          ) {
            element = document.querySelector(
              `g[data-element-id="${item.nodeKey}"] .djs-visual > rect`,
            );
          } else if (item.realNodeType?.indexOf('exclusiveGateway') > -1) {
            element = document.querySelector(
              `g[data-element-id="${item.nodeKey}"] .djs-visual > polygon`,
            );
          } else if (item.realNodeType?.indexOf('terminateEndEvent') > -1) {
            element = document.querySelector(
              `g[data-element-id="${item.nodeKey}"] .djs-visual > circle`,
            );
          } else if (item.realNodeType?.indexOf('endEvent') > -1) {
            element = document.querySelector(
              `g[data-element-id="${item.nodeKey}"] .djs-visual > circle`,
            );
          }

          if (element) {
            element.style.stroke = '#0cc93b';
            element.style.fill = '#9bffa0';

            if (item.isCurrentNode) {
              if (item.realNodeType?.indexOf('terminateEndEvent') > -1) {
                element.style.stroke = '#0cc93b';
                element.style.fill = '#9bffa0';
              } else {
                element.style.stroke = '#0b54bd';
                element.style.fill = '#6bd9ff';
              }
            }
          }
        }
      }
    } else {
      console.log('flow history error --> ', resp.message);
    }
  }
  ngOnDestroy(): void {
    if (this.keydownHandler) {
      document.removeEventListener('keydown', this.keydownHandler);
    }

    if (this.mouseMoveHandler) {
      this.el.nativeElement.removeEventListener(
        'mousemove',
        this.mouseMoveHandler,
      );
    }
  }
}
