import { Component, ElementRef, HostListener, OnInit, Renderer2, signal, ViewChild, ViewEncapsulation, WritableSignal } from '@angular/core';
import { CalendarOptions, DateSelectArg, EventApi, EventInput } from '@fullcalendar/core';
import interactionPlugin from '@fullcalendar/interaction';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import faLocale from '@fullcalendar/core/locales/fa';
import { NzModalService } from 'ng-zorro-antd/modal';
import { globalization, ApiMethods } from 'common-services';
import { FormControl, FormGroup } from '@angular/forms';
import { AddTaskComponent } from '../add-task/add-task.component';
import { ITaskListModel, IJobListModel, Task_View } from '../../models/system-admin-task-management.model';
import { TaskRegisterService } from 'common-services';
import { ListTaskComponent } from '../list-task/list-task.component';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
// Import the plugins
import timelinePlugin from '@fullcalendar/timeline';
import { NzMessageService } from 'ng-zorro-antd/message';
import { LanguageService } from 'common-services';
import { IUserListModel, LoginRegisterService } from 'shareAdminAuthDashboard';
import { Title } from 'ckeditor5';

interface Task_ViewItemColor {
    apiColor: string;
    apiTextColor: string;
}
interface Task_ViewItem {
    id: string;
    title: string;
    start: string;
    end: string;
    textColor: string;
    extendedProps: Task_ViewItemColor;
}
interface User {
    name: string;
    email: string;
    registerDate: Date;
}
@Component({
    selector: 'nsp-calendar',
    templateUrl: 'fullcalendar.component.html',
    styleUrl: 'fullcalendar.component.scss',
    encapsulation: ViewEncapsulation.None,
    standalone: false
})

export class FullCalendarComponent implements OnInit {
    listOfData: User[] = [
        { name: 'علی', email: 'ali@example.com', registerDate: new Date('2024-01-15') },
        { name: 'ناهید', email: 'nahid@example.com', registerDate: new Date('2024-02-20') },
    ];

    private startX = 0;
    private startWidth = 0;
    private currentCol: string | null = null;
    private mouseMoveListener?: () => void;
    private mouseUpListener?: () => void;
    //************************ */
    titleTask: string = '';
    allUsersTask: IUserListModel[] = [];
    allUsersTaskFilter: IUserListModel[] = [];
    //for responsive
    private resize$ = new Subject<void>();
    @HostListener('window:resize')//, ['$event'])
    onResize() {
        this.resize$.next();
    }
    private applyResizeLogic() {
        const w = window.innerWidth;
        if (w < 600) {
            this.updateCalendarOptions(o => ({ ...o, initialView: 'listWeek' }));
        } else {
            this.updateCalendarOptions(o => ({ ...o, initialView: 'dayGridMonth' }));
        }
    }
    private updateCalendarOptions(updater: (opts: CalendarOptions) => CalendarOptions) {
        // This pattern may vary depending on your exact API.
        // If your signal has an `update` method:
        // (this.calendarOptions as any).update((opts: CalendarOptions) => updater(opts));
        // If it only has `set`, you may do:
        // const next = updater((this.calendarOptions() as CalendarOptions) || {} as CalendarOptions);
        // (this.calendarOptions as any).set(next);
    }
    selectedDate: string | null = null;
    handleDateSelect(selInfo: DateSelectArg) {
        const startStr = selInfo.startStr;
        const endStr = selInfo.endStr;
        // alert(`Selected range: ${startStr} to ${endStr}`);
        console.log(`Selected range: ${startStr} to ${endStr}`);

        let data: ITaskListModel = null;
        let jobs: IJobListModel[] = null;
        data = {
            id: "0",
            taskId: null,
            title: startStr,
            lastStatus: 0,
            lastStatusTitle: '',
            lastStatusColor: '',
            description: endStr,
            formName: '',
            reminder: '',
            userId: '',
            PlanTime: '',
            RealTime: '',
            category: '',
            categoryId: 0,
            PriorityId: 0,
            PriorityTitle: '',
            DoningPercent: 0.0,
            RepeatType: '',
            DependencyType: 0,
            DependencyTask: 0,

            fromDate: '',
            toDate: '',
            months: '',
            daysWeek: '',
            daysMonth: '',
            fromYear: '',
            toYear: '',
            jobs: jobs,
            fileupload: '',
            realDoDate: '',
            fullname: '',
        };
        this.modal = this.nzModalService.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: AddTaskComponent,
            nzFooter: ' ',
            nzData: data,
            nzTitle: this.g[this._language.lang].addNewActivity,
            nzWrapClassName: 'task_crud_modal_page',
        });

        this.modal.afterClose.subscribe((data) => {
            if (!data) {
                this.getTasks();
                return;
            }
            else {
                this.getTasks();
            }
        });
    }
    lang: string = 'fa';
    // calendarVisible: WritableSignal<boolean> = signal(true);
    calendarVisible: true;
    // calendarOptions: WritableSignal<CalendarOptions> = signal({});
    // currentEvents = signal<EventApi[]>([]);
    calendarOptions: CalendarOptions;
    dataSource: ITaskListModel[] = [];
    dataFiter: ITaskListModel[] = [];
    modal: import('ng-zorro-antd/modal').NzModalRef<AddTaskComponent, any>;
    modalList: import('ng-zorro-antd/modal').NzModalRef<ListTaskComponent, any>;

    phrase: FormControl = new FormControl('', []);
    myForm: FormGroup = new FormGroup({
        phrase: this.phrase
    });
    g = globalization;
    tasks = [] as EventInput[];
    loading: boolean;
    @ViewChild('fullCalendar') calendarRef!: FullCalendarComponent;
    constructor(private nzModalService: NzModalService,
        private taskService: TaskRegisterService
        , private nzMessageService: NzMessageService
        , public _language: LanguageService
        , private _Auth: LoginRegisterService
        //*********** */
        , private renderer: Renderer2, private elRef: ElementRef
    ) {
        this.resize$.pipe(debounceTime(150)).subscribe(() => this.applyResizeLogic());
        this.applySettings();

        this.renderCalendar();
    }
    addTask(task: { id: any; title: any; start: any; end: any; textColor: any }) {
        this.tasks = [...this.tasks, task];
    }
    ngOnInit() {
        this.getUser();
        this.getTasks();
    }
    async getUser() {
        let resp = await this._Auth.request({
            action: this._Auth.actions.getAllUsersForAll,
            method: ApiMethods.get,
            query: this._Auth.encodeQueryData({})
        });

        this.allUsersTask = resp.data;
    }
    Filter() {
         
        this.tasks = [];
        let _tasks = []
        //let tt;: Task_ViewItem[] = [];
        if (this.titleTask != '') { this.dataFiter = this.dataSource.filter(t => t.title.includes(this.titleTask)); }
        if (this.allUsersTaskFilter.length > 0) { this.dataFiter = this.dataSource.filter(a => a.userId.includes(this.allUsersTaskFilter.join('*'))) }
        if (this.dataFiter) {
            for (let i = 0; i < this.dataFiter.length; i++) {
                let FilteTask: { id: any; title: any; start: any; end: any; textColor: any ; extendedProps:Task_ViewItemColor} =
                {
                    id: this.dataFiter[i].id.toString(),
                    title: this.dataFiter[i].title + " (" + this.removeWord(this.dataFiter[i].fullname, 'سامانه', true) + ") ",
                    start: this.dataFiter[i].fromDate.replace(/\//g, '-') + 'T08:00:00',
                    end: this.dataFiter[i].toDate.replace(/\//g, '-') + 'T08:00:00',
                    textColor: '#' + this.dataFiter[i].lastStatusColor,
                    extendedProps: { apiColor: '#fff', apiTextColor: '#' + this.dataFiter[i].lastStatusColor }
                };
                console.log(FilteTask.title + ' - ');
                _tasks = [..._tasks, FilteTask];
            }    
            
            //window.setTimeout(() => {
                this.tasks = _tasks;
            //}, 1000);
        }
    }
    ngAfterViewInit() {
        let el = document.getElementsByClassName("fc-license-message");
        el[0].classList.add("hidden");
    }
    removeWord(text: string, word: string, removeAll: boolean = true): string {
        if (!(!text))
            return removeAll
                ? text.replace(new RegExp(word, 'g'), '')
                : text.replace(word, '');
        else return text;
    }
    async getTasks() {
        this.tasks = [];
        let resp = await this.taskService.request({
            action: this.taskService.actions.GetAllTask,
            method: ApiMethods.get,
            query: this.taskService.encodeQueryData({})
        });
        if (resp.succeed) {
            for (let i = 0; i < this.dataSource.length; i++) { this.dataSource.pop(); }
            for (let i = 0; i < resp.data.length; i++) {
                //let fn = this.removeWord(resp.data[i].fullname, 'سامانه', true);
                this.dataSource = [...this.dataSource, {
                    id: resp.data[i].id,
                    taskId: resp.data[i].taskId,
                    title: resp.data[i].title,
                    lastStatus: resp.data[i].lastStatus,
                    description: resp.data[i].description,
                    formName: resp.data[i].formName,
                    reminder: resp.data[i].reminder,
                    userId: resp.data[i].userId,
                    lastStatusColor: resp.data[i].lastStatusColor,
                    lastStatusTitle: resp.data[i].lastStatusTitle,
                    PlanTime: resp.data[i].planTime,
                    RealTime: resp.data[i].realTime,
                    category: resp.data[i].category,
                    categoryId: resp.data[i].categoryId,
                    PriorityId: resp.data[i].priorityId,
                    PriorityTitle: resp.data[i].priorityTitle,
                    DoningPercent: resp.data[i].doningPercent,
                    RepeatType: resp.data[i].repeatType,
                    DependencyType: resp.data[i].dependencyType,
                    DependencyTask: resp.data[i].dependencyTask,

                    fromDate: resp.data[i].fromDate,
                    toDate: resp.data[i].toDate,

                    months: resp.data[i].months,
                    daysWeek: resp.data[i].daysWeek,
                    daysMonth: resp.data[i].daysMonth,
                    fromYear: resp.data[i].fromYear,
                    toYear: resp.data[i].toYear,

                    fileupload: resp.data[i].fileupload,
                    jobs: resp.data[i].jobs,
                    realDoDate: resp.data[i].realDoDate,
                    fullname: this.removeWord(resp.data[i].fullname, 'سامانه', true)// resp.data[i].fullname?.replaceAll('سامانه', ''),
                }];
            }

            let ttt = resp.data.map((t: { id: { toString: () => any; }; title: any; fullname: any; startDate: any; endDate: any; lastStatusColor: string; }) => {
                return {
                    id: t.id.toString(),
                    title: t.title + " (" + this.removeWord(t.fullname, 'سامانه', true) + ") ",
                    start: t.startDate,
                    end: t.endDate,
                    textColor: '#' + t.lastStatusColor,
                    extendedProps: {
                        apiColor: '#fff',
                        apiTextColor: '#' + t.lastStatusColor
                    }
                };
            });
             
            this.tasks = ttt;
            //console.log('tasks 0 color = '+this.tasks[0].color);
        } else if (resp.message.length > 0 && resp.message.substring(0, 3) == '') {
            this.nzMessageService.error(this.g[this._language.lang].ErrorMessage);
        }
        else {
            this.nzMessageService.error(this.g[this._language.lang][resp.message]);
        }
    }
    applySettings() {
        if (window.localStorage.getItem('language')) {
            this.lang = window.localStorage.getItem('language');
        }
    }
    // سفارشی‌سازی محتوا (اختیاری)
    renderEventContent(arg: any) {
        const title = arg.event.title;
        const bg = arg.event.backgroundColor || '#fff';
        const color = arg.event.textColor || '#000';
        return {
            html: `<div style="background:${bg}; color:${color}; padding:4px; border-radius:4px;">
               ${title}
             </div>`
        };
    }
    renderCalendar() {
        //this.calendarOptions = signal<CalendarOptions>({
        this.calendarOptions = {
            initialView: 'dayGridMonth',

            locale: this.lang == 'fa' ? faLocale : this.lang,
            direction: this.lang == 'fa' ? 'rtl' : 'ltr',
            firstDay: this.lang == 'fa' ? 6 : 0,
            plugins: [
                interactionPlugin,
                dayGridPlugin,
                timeGridPlugin,
                listPlugin,
                timelinePlugin
            ],
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek'
            },
            weekends: true,
            editable: true,
            selectable: true,
            selectMirror: true,
            //dayMaxEvents: true,
            dayMaxEvents: 2,
            moreLinkText: (num) => {
                return `+${num} more`;
            },
            views: {
                dayGridMonth: {
                    dayMaxEventRows: 2 // 2 rows per day in month view
                },
                dayGridWeek: {
                    dayMaxEventRows: 3 // 3 rows per day in week view
                }
            },
            moreLinkClick: 'popover',
            //{
            // This will show a popover by default
            // You can customize this behavior
            //console.log('More events clicked:', info);
            // Returning true keeps the default popover behavior
            //return true;
            //},
            lazyFetching: true,
            nowIndicator: true,
            slotMinTime: '00:00:00',
            slotMaxTime: '23:59:59',
            events: this.tasks,
            eventContent: this.renderEventContent.bind(this),
            eventClick: this.handleEventClick.bind(this),
            select: this.handleDateSelect.bind(this),
            height: 'auto',          // let calendar grow with content
            contentHeight: 'auto',   // alternative
            aspectRatio: 1.5,        // adjust for width
            dayMaxEventRows: true,   // collapses overflow
            //moreLinkClick: 'popover'

        };
        //}) as unknown as WritableSignal<CalendarOptions>;//as CalendarOptions

    }

    handleCalendarToggle() {
        //this.calendarVisible.update((bool) => !bool);
    }
    handleWeekendsToggle() {
        // this.calendarOptions.update((options) => ({
        //     ...options,
        //     weekends: !options.weekends,
        // }));
    }
    handleEventClick(arg) {//clickInfo: EventClickArg) {
        // if (confirm(`Are you sure you want to delete the event '${clickInfo.event.title}'`)) {
        //     clickInfo.event.remove();
        // }

        const event = arg.event; // the clicked event object
        const taskData = {
            title: event.title,
            start: event.start,
            end: event.end,
            id: event.id,
            // add other custom data if stored
        };

        // Show a modal/dialog to display/edit task info
        this.showTaskDetails(taskData);
    }
    showTaskDetails(task) {
        // For illustration, we'll just use alert
        // alert(`Task: ${task.title}\nStart: ${task.start}\nEnd: ${task.end}`);

        // For editing, you should open a form/modal here
        // 
        this.showModal('edit', task.id)
    }
    editTask(task) {
        // show modal with task data
        // on save:
        // update task in this.tasks
        // then call calendarOptions?.refetchEvents() or calendar.getEventById(id).setProp(...) to update in UI

        //*******refetchEvents()
        this.refreshCalendar();

        // method to refresh the calendar

    }
    refreshCalendar() {
        var a = this.calendarRef?.['calendarApi'];
        if (a) {
            a.refetchEvents()
        }
        // if (this.calendarRef?.getApi) {
        //   this.calendarRef.getApi().refetchEvents();
        // } else {
        //   console.error('getApi() is not available');
        // }
    }
    handleEvents(events: EventApi[]) {
        // this.currentEvents.set(events);
        // this.changeDetector.detectChanges(); // workaround for pressionChangedAfterItHasBeenCheckedError
    }
    showModal(type: 'add' | 'edit', id: string) {

        let data: ITaskListModel = null;
        let jobs: IJobListModel[] = null;
        if (id == '') {
            data = {
                id: null,
                taskId: null,
                title: '',
                lastStatus: 0,
                lastStatusTitle: '',
                lastStatusColor: '',
                description: '',
                formName: '',
                reminder: '',
                userId: '',
                PlanTime: '',
                RealTime: '',
                category: '',
                categoryId: 0,
                PriorityId: 0,
                PriorityTitle: '',
                DoningPercent: 0.0,
                RepeatType: '',
                DependencyType: 0,
                DependencyTask: 0,

                fromDate: '',
                toDate: '',
                months: '',
                daysWeek: '',
                daysMonth: '',
                fromYear: '',
                toYear: '',
                jobs: jobs,
                fileupload: '',
                realDoDate: '',
                fullname: '',
            };
        }
        else {

            data = this.dataSource.find(u => u.id == id);
        }

        this.modal = this.nzModalService.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: AddTaskComponent,
            nzFooter: ' ',
            nzData: data,
            nzTitle:
                type == 'add' ? this.g[this._language.lang].addNewActivity : this.g[this._language.lang].edit + ' ' + data?.title,
            nzWrapClassName: 'task_crud_modal_page',
        });

        this.modal.afterClose.subscribe((data) => {
            if (!data) {
                this.getTasks();
                return;
            }
            else {
                this.getTasks();
            }
        });
    }
    showlistModal() {
        this.modalList = this.nzModalService.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: ListTaskComponent,
            nzData: {
                // type,
                // task: data,
                // allTasks: this.dataSource
            },
            nzTitle: this.g[this._language.lang].Listactivity,
            nzWrapClassName: 'task_crud_modal_page',
            nzFooter: ' ',
            nzWidth: 1800
        });

        this.modalList.afterClose.subscribe((data) => {
            if (!data) {
                return;
            }
            else {
                this.getTasks();
            }
        });
    }
    refresh() {
        this.getTasks();
    }
    /****** Resize GV */
    initResize(event: MouseEvent, column: string) {
        // setTimeout(() => {
        event.preventDefault();
        this.currentCol = column;
        const th = (event.target as HTMLElement).closest('th');
        if (th) {
            let thWidth = 0;
            const thList = this.elRef.nativeElement.querySelectorAll('th.resizable');
            const index = this.getColumnIndex(this.currentCol);
            const th = thList[index] as HTMLElement;
            if (th) {
                thWidth = Number(th.style.width.substring(0, th.style.width.length - 2));
            }
            this.startWidth = thWidth;//th.getBoundingClientRect().width;
            console.log('startWidth =' + this.startWidth);
            this.startX = event.clientX;
            this.mouseMoveListener = this.renderer.listen('document', 'mousemove', (e) => this.onMouseMove(e));
            this.mouseUpListener = this.renderer.listen('document', 'mouseup', () => this.stopResize());
        }
        // }, 100);
    }
    onMouseMove(event: MouseEvent) {
        if (!this.currentCol) return;
        const dx = event.clientX - this.startX;
        const index = this.getColumnIndex(this.currentCol);
        if (index < 0) return;

        const newWidth = Math.max(60, this.startWidth + dx);
        const thList = this.elRef.nativeElement.querySelectorAll('th.resizable');
        const th = thList[index] as HTMLElement;
        if (th) {
            th.style.width = `${newWidth}px`;
        }
    }
    stopResize() {
        this.currentCol = null;
        if (this.mouseMoveListener) { this.mouseMoveListener(); }
        if (this.mouseUpListener) { this.mouseUpListener(); }
    }
    private getColumnIndex(column: string): number {
        let r = -1
        if (column === 'name') return 0
        if (column === 'email') return 1
        if (column === 'registerDate') return 2

        return r;
    }
    //********************* */

}