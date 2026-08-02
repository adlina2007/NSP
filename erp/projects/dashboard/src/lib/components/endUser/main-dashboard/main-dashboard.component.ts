import { Component, EventEmitter, Output, SimpleChanges, ViewChild, ViewContainerRef } from '@angular/core';
import { ApiMethods, ArraysService, AsyncService, globalization, IDBCoreTablesService, indexedDbDataStatus, LanguageService } from 'common-services';
import { NzTreeNode } from 'ng-zorro-antd/tree';
import { ICategories } from '../../../models/categories.model';
import { IReportsModel } from '../../../models/reports.model';
import { firstValueFrom, ReplaySubject } from 'rxjs';
import { IWidgetsModel, widgetSize } from '../../../models/data.model';
import { Watch } from '../../../decorators/property-watch.decorator';
import { IGroupedFields } from '../../../models/resource.model';
import { CategoriesService, LoginRegisterService } from 'shareAdminAuthDashboard';
import { NzModalService } from 'ng-zorro-antd/modal';
import { ReportsService } from '../../../services/reports.service';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { FlowsService } from 'forms';

import * as am5 from '@amcharts/amcharts5';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import * as am5percent from '@amcharts/amcharts5/percent';
import { WidgetHttpService } from 'shareFormsArchive';
interface eventInterface {
  img: string,
  text: string,
  time: string,
}
@Component({
  selector: 'mainDashboard',
  templateUrl: './main-dashboard.component.html',
  styleUrl: './main-dashboard.component.scss',
  standalone: false
})
export class MainDashboardComponent {
  config: IWidgetsModel = null;
  data: any;
  title: any;
  private root!: am5.Root;
  configLevelBackGroundColor: any = '#fff';
  @Output() dataItemClick = new EventEmitter<any>();

  selectedNode?: NzTreeNode = null;
  //************* */
  events: eventInterface[] = [];

  g = globalization;
  @Output() tabTitleW: EventEmitter<string>;

  categories: ICategories[] = [];
  privateFilterWidget: Array<any> = [];
  loading: boolean = false;
  nodes: NzTreeNode[] = [];
  renderingNodes: NzTreeNode[] = [];
  openDownLevel: number = 100;
  openDownLevelLine: boolean = false;
  isDashboard: boolean = false;
  filterClick: number = 0;
  filterRemove: any;
  @Watch() breadcrumb: NzTreeNode[] = [];
  breadcrumbShow: boolean = false;
  FilterDisplayShow: boolean = true;
  userInfo: any;
  widgets: IWidgetsModel[] = [];
  reportWidgets: IWidgetsModel[] = [];
  widgetSizeClasses: any = widgetSize;
  filters = [];
  BGcolor: string[] = ['#fffcecff', '#fdf4ffff', '#eefdfcff', '#effdeeff', '#fff6f0ff', '#f0f8ffff', '#f9f1fdff'
    , '#fffcecff', '#fdf4ffff', '#eefdfcff', '#effdeeff', '#fff6f0ff', '#f0f8ffff', '#f9f1fdff'
    , '#fffcecff', '#fdf4ffff', '#eefdfcff', '#effdeeff', '#fff6f0ff', '#f0f8ffff', '#f9f1fdff'
    , '#fffcecff', '#fdf4ffff', '#eefdfcff', '#effdeeff', '#fff6f0ff', '#f0f8ffff', '#f9f1fdff'
    , '#fffcecff', '#fdf4ffff', '#eefdfcff', '#effdeeff', '#fff6f0ff', '#f0f8ffff', '#f9f1fdff'
    , '#fffcecff', '#fdf4ffff', '#eefdfcff', '#effdeeff', '#fff6f0ff', '#f0f8ffff', '#f9f1fdff'
    , '#fffcecff', '#fdf4ffff', '#eefdfcff', '#effdeeff', '#fff6f0ff', '#f0f8ffff', '#f9f1fdff'
    , '#fffcecff', '#fdf4ffff', '#eefdfcff', '#effdeeff', '#fff6f0ff', '#f0f8ffff', '#f9f1fdff'
  ];

  filterList = [];
  filterData = [];
  reportFilters: { reportItem: IReportsModel; expression: IGroupedFields[] }[] = [];
  isVisible = false;
  isFromLogin = false;
  allNode: any;
  chartClickData: any;
  countInbox: number;
  handleNumber(event: number) {
    this.countInbox = event; // Assign the received number to a variable
  }
  countOutbox: number;
  handleNumber2(event: number) {
    this.countOutbox = event; // Assign the received number to a variable
  }
  iconLoaded: { [key: string]: boolean } = {};
  iconCache: { [key: string]: string } = {}; // stores the HTML or data for the icon, if you fetch HTML

  hasInbox: boolean = false;
  hasOutbox: boolean = false;
  inboxActive: boolean = true;
  outboxActive: boolean = true;
  //for show outbox archive
  IsOtherActive: boolean = false;
  language: string = 'fa';
  @ViewChild('inboxContainer', { read: ViewContainerRef })
  inboxContainer: ViewContainerRef;
  @ViewChild('outboxContainer', { read: ViewContainerRef })
  outboxContainer: ViewContainerRef;
  @ViewChild('archiveContainer', { read: ViewContainerRef })
  archiveContainer: ViewContainerRef;

  constructor(
    public _flows: FlowsService,
    // public asyncService: AsyncService,
    public identityService: LoginRegisterService,
    public _modal: NzModalService,
    public _categories: CategoriesService,
    public _widgets: WidgetHttpService,
    public _reports: ReportsService,
    public _idb: IDBCoreTablesService,
    public _Sanetizer: DomSanitizer,
    public route: ActivatedRoute,
    public _arraysService: ArraysService,
    public _language: LanguageService,
    private _async: AsyncService
  ) {
    this.tabTitleW = new EventEmitter<string>();

    this.events.push(
      {
        img: '../../../assets/image/diagram2.PNG',
        text: 'نمودار ستونی چند سطحی اضافه شده به سامانه برای نمایش دقیق و جامع اطلاعات برای گزارشات مدیریتی',
        time: '2 ساعت پیش'
      },
      {
        img: '../../../assets/image/diagram3.PNG',
        text: 'سامانه انتقال پیام و فایل درون سازمانی با دسترسی مشخص برای هر گروه کاربری و با امنیت اطلاعات تبادل شده آماده برای استفاده تمامی کاربران در هر سطح ',
        time: '5 روز پیش'
      },
      {
        img: '../../../assets/image/diagram4.PNG',
        text: 'نمودار Pie چند سطحی برای نمایش جامع اطلاعات مدیریتی اضافه شده به سامانه برای استفاده و تصمیم گیری سریع، آسان و مطمئن',
        time: '1 هفته پیش'
      }
    );
  }
  //***************** render donat chart
  private hexToHsl(hex: string): { h: number; s: number; l: number } {
    hex = hex.replace(/^#/, '');
    let r = parseInt(hex.substring(0, 2), 16) / 255;
    let g = parseInt(hex.substring(2, 4), 16) / 255;
    let b = parseInt(hex.substring(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return { h: h * 360, s: s * 100, l: l * 100 };
  }

  private hslToHex(h: number, s: number, l: number): string {
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const hp = h / 60;
    const x = c * (1 - Math.abs((hp % 2) - 1));
    let r1 = 0, g1 = 0, b1 = 0;
    if (hp >= 0 && hp < 1) { r1 = c; g1 = x; b1 = 0; }
    else if (hp >= 1 && hp < 2) { r1 = x; g1 = c; b1 = 0; }
    else if (hp >= 2 && hp < 3) { r1 = 0; g1 = c; b1 = x; }
    else if (hp >= 3 && hp < 4) { r1 = 0; g1 = x; b1 = c; }
    else if (hp >= 4 && hp < 5) { r1 = x; g1 = 0; b1 = c; }
    else if (hp >= 5 && hp < 6) { r1 = c; g1 = 0; b1 = x; }
    const m = l - c / 2;
    const r = Math.round((r1 + m) * 255);
    const g = Math.round((g1 + m) * 255);
    const b = Math.round((b1 + m) * 255);
    const toHex = (v: number) => v.toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  private generateSpectrum(baseHex: string, count: number): string[] {
    const baseHsl = this.hexToHsl(baseHex);
    const spectrum: string[] = [];
    for (let i = 0; i < count; i++) {
      const lightness = 30 + (i / Math.max(1, count - 1)) * 40;
      spectrum.push(this.hslToHex(baseHsl.h, baseHsl.s, lightness));
    }
    return spectrum;
  }

  renderChart() {
    let level = this.config.chartConfig.find(c => c.id == this.config.chartConfigId).configLevel;
    this.title = this.config.chartConfig[level].title;
    let config = JSON.parse(this.config.chartConfig.find(c => c.id == this.config.chartConfigId).configJson);
    //this.configLevelBackGroundColor = this.config.chartConfig[level].backGroundColor ? this.config.chartConfig[level].backGroundColor : '#FFF';

    try {
      this.root = am5.Root.new(`chartdiv-${this.config.id}`);
    } catch (error) {
      document.getElementById(`chartdiv-${this.config.id}`).innerHTML = '';
      this.root.dispose();
      this.renderChart();
      return;
    }
    this.root._logo.dispose();
    this.root.setThemes([am5themes_Animated.new(this.root)]);

    let chart = this.root.container.children.push(
      am5percent.PieChart.new(this.root, {
        layout: this.root.verticalLayout,
        innerRadius: am5.percent(50),
      })
    );

    let series = chart.series.push(
      am5percent.PieSeries.new(this.root, {
        valueField: config.valueField,
        categoryField: config.categoryField,
        alignLabels: config.alignLabels,
      })
    );

    series.slices.template.events.on('click', e => {
      let selectedData = e.target.dataItem.dataContext;
      this.dataItemClick.emit({
        widget: this.config,
        selectedData: selectedData,
        config: config
      });
    });

    series.labels.template.setAll({
      fill: am5.color('#C5C5C5'),
      forceHidden: true,
      textType: 'circular',
      centerX: 0,
      centerY: 0,
      fontFamily: 'IRANSansFaNum'
    });
    series.ticks.template.setAll({
      forceHidden: true
    });

    series.data.setAll(this.data);

    let colorArray: string[] = [];

    if (typeof config.color === 'string') {
      colorArray = this.generateSpectrum(config.color, this.data.length);
    } else if (Array.isArray(config.color)) {
      colorArray = config.color;
    }

    if (colorArray.length) {
      series.dataItems.forEach((di, i) => {
        const slice = di.get('slice');
        const col = am5.color(colorArray[i % colorArray.length]);
        slice.setAll({ fill: col, stroke: col, fillOpacity: 1, strokeOpacity: 1 });
      });
    }

    if (config.showDetail) {
      let legend = chart.children.push(
        am5.Legend.new(this.root, {
          centerX: am5.percent(50),
          x: am5.percent(50),
          centerY: am5.percent(100),
          y: am5.percent(100),
          width: am5.percent(100),
          scale: 0.7
        })
      );
      legend.labels.template.setAll({
        fontSize: 16,
        fill: am5.color('#000000'),
        fontFamily: 'IRANSansFaNum'
      });
      legend.valueLabels.template.setAll({
        fontFamily: 'IRANSansFaNum',
        fontSize: 16,
        fill: am5.color('#000000'),
      });
      legend.data.setAll(series.dataItems);
    }

    series.appear(1000, 100);
  }
  //  render donat chart */
  onTabTitleReceived(title: string): void {
    this.tabTitleW.emit(title);
  }
  onTabTitleWReceived(title: string): void {
    this.tabTitleW.emit(title);
  }
  async ngOnInit() {
    this.applySettings();
    this.getWidgets();
    this.filters = [];

    window.localStorage.setItem('breadcrumb', '[]');
    if (this.hasInbox) {
      this.loadInbox();
    }
    if (this.hasOutbox) {
      this.loadOutbox();
    }
    if (this.outboxActive) {
      //this.loadArchive();
    }
  }
  trackByRenderingNodes(
    index: number,
    item: { key: string; title: string }
  ): string {
    return item.key;
  }
  loadIconsAfterNames(): void {
    // Ensure we only start after renderingNodes exists

    Promise.resolve().then(() => {
      for (const n of this.renderingNodes) {
        // If you already have the icon cached, just mark as loaded
        if (this.iconCache[n.key]) {
          console.log('icon loaded from cache...', new Date());
          this.iconLoaded[n.key] = true;
          continue;
        }
        // Start async icon loading for this key
        this.loadIconForKey(n.key);
      }
    });
  }
  async loadIconForKey(key: string): Promise<void> {
    this.iconLoaded[key] = false;
    // Example: asynchronous fetch (replace with your real service)
    let resp = await this._categories.request({
      action: this._categories.actions.getIcon,
      method: ApiMethods.get,
      query: this._categories.encodeQueryData({ Id: key }),
    });
    if (resp.succeed) {
      this.iconCache[key] = resp.data[0].icon; //iconHtml;  // store the HTML if you’re using innerHTML      
      this.iconLoaded[key] = true;
    } else {
      // Fallback: still mark as loaded so a default icon can show
      console.log('icon loaded from default...', new Date());
      this.iconLoaded[key] = true;
      // Optionally set a default icon in iconCache
    }
  }
  ngOnChanges(changes: SimpleChanges) {
    if (!changes['breadcrumb'].firstChange && changes['breadcrumb']) {
      let deletingIndexes = [];
      for (let i = 0; i < this.breadcrumb.length - 1; i++) {
        const item = this.breadcrumb[i];
        if (item.level == this.breadcrumb[this.breadcrumb.length - 1].level) {
          //this.breadcrumb.splice(i, 1);
          deletingIndexes.push(i);
        }
      }
      for (const index of deletingIndexes) {
        this.breadcrumb.splice(index, 1);
      }

      window.localStorage.setItem(
        'breadcrumb',
        JSON.stringify(this.breadcrumb)
      );
    }
  }
  async getInboxOutboxCount() {
    let resp = await this._flows.request({
      action: this._flows.actions.InboxCount,
      method: ApiMethods.get
    });
    if (resp.succeed) {
      this.countInbox = resp.data;
    }

    resp = await this._flows.request({
      action: this._flows.actions.OutboxCount,
      method: ApiMethods.get
    });
    if (resp.succeed) {
      this.countOutbox = resp.data;
    }
    //then we need a graph with this info
  }
  changeFilterDisplay() {
    if (this.FilterDisplayShow) {
      let el = document.getElementById('FilterContent');
      let el2 = document.getElementById('FilterBTN');
      if (el) {
        el.classList.remove('Dshow');
        el.classList.add('Dhidden');
      }
      if (el2) {
        el2.classList.remove('Dshow');
        el2.classList.add('Dhidden');
      }
      this.FilterDisplayShow = false;
    } else {
      let el = document.getElementById('FilterContent');
      let el2 = document.getElementById('FilterBTN');
      if (el) {
        el.classList.remove('Dhidden');
        el.classList.add('Dshow');
      }
      if (el2) {
        el2.classList.remove('Dhidden');
        el2.classList.add('Dshow');
      }
      this.FilterDisplayShow = true;
    }
  }
  applySettings() {
    let appSettings = window.localStorage.getItem('settings');
    if (appSettings) {
      let appSettingsObject = JSON.parse(appSettings);

      if (appSettingsObject.hasInbox) {
        this.hasInbox = appSettingsObject.hasInbox;
      }
      if (appSettingsObject.hasOutbox) {
        this.hasOutbox = appSettingsObject.hasOutbox;
      }
      if (appSettingsObject.openDownLevel) {
        this.openDownLevel = appSettingsObject.openDownLevel;
      }
      if (appSettingsObject.breadcrumb) {
        this.breadcrumbShow = appSettingsObject.breadcrumb;
      }
    }

    this.language = window.localStorage.getItem('language');
  }
  updateWidget(e) {
    if (e) {
      this.filters = [];
      this.filterList = [];
      this.filterData = [];
      this.getWidgets();
    }
  }
  deleteWidget(e) {
    if (e) {
      this.widgets = this.widgets.filter((widget) => widget.id != e);
    }
  }
  updatePrivateFilter(e) {

    if (e && e.length > 0) {
      // this.privateFilterWidget = [];

      this.filterData = [];
      this.filters = [];
      this.filterList = [];
      var privateArray = [];
      e.forEach((element) => {
        if (element.value == '') {
          element.value = ' ';
        }
        privateArray = [...privateArray, element];
      });
      this.privateFilterWidget = privateArray;
      //    setTimeout(() => {
      //         this.filterClick++;
      //    }, 1000);
    }
  }
  chartClick(e) {
    this.chartClickData = e;
  }
  hasChartType(): boolean {
    return this.widgets.some((widget) => widget.cartType === 'Chart');
  }
  GetWidgetsGrid(): IWidgetsModel[] {
    return this.widgets.filter((widget) => widget.cartType === 'Grid' || widget.cartType === 'Map');
  }
  GetWidgetsForm(): IWidgetsModel[] {
    return this.widgets.filter((widget) => widget.cartType === 'Form');
  }
  GetWidgetsNumber(): IWidgetsModel[] {
    return this.widgets.filter((widget) => widget.cartType === 'Number');
  }
  GetWidgetsFilter(): IWidgetsModel[] {
    return this.widgets.filter((widget) => widget.cartType === 'Filter');
  }
  GetWidgetsFilterAll(): IWidgetsModel[] {
    return this.widgets.filter(
      (widget) =>
        widget.cartType === 'Filter' &&
        widget.filterConfig[0].configIdFilter == null
    );
  }

  async loadCategory() {
    this.loading = true;
    let subject = new ReplaySubject<any>();
    let response = await this.identityService.request({
      action: this.identityService.actions.myProfile,
      method: ApiMethods.get,
    });
    this.userInfo = response.data;
    let resp = await this._categories.request({
      action: this._categories.actions.GetAllWithoutIcon,
      method: ApiMethods.post,
    });
    this.loading = false;
    this.categories = resp.data;
    if (resp.succeed) {
      this.nodes = this.provideTreeData(resp.data, null, 0);
      this.renderingNodes = [...[], ...this.nodes];
      this.allNode = this.renderingNodes;

      subject.next(true);
      this.loadIconsAfterNames();
    } else {
      subject.next(false);
    }
    return firstValueFrom(subject);
  }

  openFields(item: IReportsModel) {
    //
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      //nzContent: ResourceFiltersContainerComponent,
      nzData: {
        fromModal: true,
        resourceIds: item.resourceIds,
        expressions: this.reportFilters.find((f) => f.reportItem.id == item.id)
          ?.expression,
      },
      nzTitle: this.g[this._language.lang].filters,
      nzWrapClassName: 'resource-filter-modal',
      nzFooter: '    ',
    });
    modal.afterClose.subscribe((e) => {
      if (!e) {
        return;
      } else {
        if (e?.length > 0) {
          if (this.reportFilters.find((f) => f.reportItem == item)) {
            this.reportFilters.find((f) => f.reportItem == item).expression = e;
          } else {
            this.reportFilters.push({ reportItem: item, expression: e });
          }
          item.hasFilter = true;

          this.saveFilter(item, e);
        }
      }
    });
  }
  async saveFilter(report: IReportsModel, filters: IGroupedFields[]) {
    let existing = JSON.parse(
      await this._idb.readData('Filters', report.templateCode)
    );
    if (existing && existing.length > 0) {
      //................
      await this._idb.remove('Filters', report.templateCode);
    }
    this._idb.addData('Filters', {
      jsonData: JSON.stringify(filters),
      status: indexedDbDataStatus.stable,
      request: report.templateCode,
    });
  }
  getCategoryIcon(id: string) {
    return this.categories.find((c) => c.id.toString() == id).icon;
  }
  toggleInbox() {
    this.inboxActive = !this.inboxActive;
  }
  toggleOutbox() {
    this.outboxActive = !this.outboxActive;
  }
  findNodeByKey(tree: any[], key: any): any | null {
    const searchNode = (nodes: any[]): any | null => {
      for (const node of nodes) {
        if (node.key === key) {
          return node; // Found the node
        }
        if (node.children && node.children.length > 0) {
          const result = searchNode(node.children); // Recursively search in children
          if (result) {
            return result; // Return the found node
          }
        }
      }
      return null; // Return null if not found
    };

    return searchNode(tree); // Start the search
  }
  provideTreeData(
    flatData: ICategories[],
    parent?: ICategories,
    level?: number
  ): NzTreeNode[] {
    let nodeData = flatData.filter((d) => d.parentId == parent?.id);

    let result: NzTreeNode[] = [];
    for (const data of nodeData) {
      let node = new NzTreeNode({
        key: data.id.toString(),
        title: data.name,
        children: this.provideTreeData(flatData, data, level + 1),
      });
      node.level = level;
      node.parentNode = new NzTreeNode({
        key: parent?.id.toString(),
        title: parent?.name,
      });
      result.push(node);
    }

    return result;
  }
  async getWidgets() {
    this.widgets = [];
    let resp = await this._widgets.request({
      action: this._widgets.actions.get,
      method: ApiMethods.get,
      query: this._widgets.encodeQueryData({
        categoryId: 0
        //,cartType:'chart',
      }),
    });
    if (resp.succeed) {
      this.widgets = resp.data;
      this.reportWidgets = resp.data.filter(w => w.cartType == 'Report');
    } else {
      console.error('widget resp error --> ', resp);
    }
  }
  filter(e) {
    if ((e.value && e.value.length != 0) || e.valueFrom || e.valueTo) {
      this.filters.push({
        name: e.Title,
        id: e.Id,
        val: e.value ? e.value : e,
        lable: e.label ? e.label : null,
        isPrivate: e.isPrivate,
      });
      this.filterList.push(e);
      this.filters = this._arraysService.getDistinctByField(this.filters.reverse(), 'id');
      this.filterData = this.filterList;
    }
  }
  filterChart() {
    this.filterData = [];
    this.filters = [];
    this.filterList = [];
    this.filterClick++;
  }
  async removeFilter(index, id) {
    this.filters.splice(index, 1);
    this.filterRemove = -1;
    await this._async.wait(1000);
    this.filterRemove = id;
    this.filterChart();
  }

  loadInbox() {
    //import('./inbox.component').then(component => {this.inboxContainer.createComponent(component.InboxComponent);});
  }
  loadOutbox() {
    //import('./outbox.component').then(component => {this.outboxContainer.createComponent(component.OutboxComponent);});
  }
}
