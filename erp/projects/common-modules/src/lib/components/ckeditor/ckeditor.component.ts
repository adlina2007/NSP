import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, forwardRef, Output, Input, ViewEncapsulation } from '@angular/core';
import { ChangeEvent, CKEditorModule } from '@ckeditor/ckeditor5-angular';
import {
  type EditorConfig,
  ClassicEditor,
  AutoImage,
  AutoLink,
  Autosave,
  Base64UploadAdapter,
  Bold,
  CloudServices,
  Code,
  CodeBlock,
  Essentials,
  FindAndReplace,
  FontBackgroundColor,
  FontColor,
  FontFamily,
  FontSize,
  GeneralHtmlSupport,
  Heading,
  Highlight,
  HtmlComment,
  HtmlEmbed,
  ImageBlock,
  ImageCaption,
  ImageInline,
  ImageInsert,
  ImageInsertViaUrl,
  ImageResize,
  ImageTextAlternative,
  ImageToolbar,
  ImageUpload,
  Italic,
  Link,
  List,
  ListProperties,
  Paragraph,
  Alignment,
  // TextDirection,
  PasteFromOffice,
  ShowBlocks,
  SourceEditing,
  Strikethrough,
  Subscript,
  Superscript,
  Table,
  TableCaption,
  TableCellProperties,
  TableColumnResize,
  TableLayout,
  TableProperties,
  TableToolbar,
  TodoList,
  Underline,
  ButtonView
} from 'ckeditor5';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { globalization, LanguageService } from 'common-services';
import { indexOf } from '@amcharts/amcharts5/.internal/core/util/Array';

@Component({
  selector: 'ck-editor',
  standalone: true,
  imports: [//RouterOutlet, 
    CKEditorModule, CommonModule, FormsModule],
  templateUrl: './ckeditor.component.html',
  styleUrl: './ckeditor.component.scss',
  encapsulation: ViewEncapsulation.None,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => CkeditorComponent),
    multi: true
  }]
})
export class CkeditorComponent implements ControlValueAccessor, AfterViewInit {

  value: string;

  disabled: boolean = false;
  public editorData = '';
  public isDisabled = false;
  isLayoutReady: boolean = false;

  @Output() afterChange = new EventEmitter<any>();
  @Input() FormData: any;
  @Input() FormName: any;

  g = globalization;

  constructor(private changeDetector: ChangeDetectorRef
    , public _language: LanguageService
  ) {
    this._language;
  }
  ngAfterViewInit(): void {
    this.isLayoutReady = true;
    this.changeDetector.detectChanges();
  }
  //---------------------------------------------support form control [begin]------------------------------------
  writeValue(value: string): void {
    this.value = value;
    this.editorData = value;
  }
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
  //---------------------------------------------support form control [end]------------------------------------
  title = 'angular';
  public onChange({ editor }: ChangeEvent) {
    if (!editor) {
      return;
    }
    // const data = editor.getData();

    // //console.log('getData = >>>>>>>>' + data);
  }
  public onTouched(e) {
    //  
  }
  // ...
  //toggleDisabled() {
  // this.isDisabled = !this.isDisabled
  //}

  public Editor = ClassicEditor;

  public config: EditorConfig = {
    toolbar: {
      items: [
        'undo',
        'redo',
        '|',
        'sourceEditing',
        'alignment:left', 'alignment:center', 'alignment:right', 'alignment:justify', '|',
        'textDirection:ltr', 'textDirection:rtl', '|',
        'showBlocks',
        'findAndReplace',
        '|',
        'heading',
        '|',
        'fontSize',
        'fontFamily',
        'fontColor',
        'fontBackgroundColor',
        '|',
        'bold',
        'italic',
        'underline',
        'strikethrough',
        'subscript',
        'superscript',
        'code',
        '|',
        'link',
        'insertImage',
        'insertImageViaUrl',
        'insertTable',
        'insertTableLayout',
        'highlight',
        'codeBlock',
        'htmlEmbed',
        '|',
        'bulletedList',
        'numberedList',
        'todoList',
        //'printButton',   ← نام plugin را اینجا می‌دهید      
      ],

      shouldNotGroupWhenFull: false
    },
    //extraPlugins: [this.PrintPlugin],
    plugins: [
      AutoImage,
      AutoLink,
      Autosave,
      Base64UploadAdapter,
      Bold,
      CloudServices,
      Code,
      CodeBlock,
      Essentials,
      FindAndReplace,
      FontBackgroundColor,
      FontColor,
      FontFamily,
      FontSize,
      GeneralHtmlSupport,
      Heading,
      Highlight,
      HtmlComment,
      HtmlEmbed,
      ImageBlock,
      ImageCaption,
      ImageInline,
      ImageInsert,
      ImageInsertViaUrl,
      ImageResize,
      ImageTextAlternative,
      ImageToolbar,
      ImageUpload,
      Italic,
      Link,
      List,
      ListProperties,
      Paragraph,
      Alignment,
      PasteFromOffice,
      ShowBlocks,
      SourceEditing,
      Strikethrough,
      Subscript,
      Superscript,
      Table,
      TableCaption,
      TableCellProperties,
      TableColumnResize,
      TableLayout,
      TableProperties,
      TableToolbar,
      TodoList,
      Underline
    ],
    fontFamily: {
      supportAllValues: true
    },
    fontSize: {
      options: [10, 12, 14, 'default', 18, 20, 22],
      supportAllValues: true
    },
    heading: {
      options: [
        {
          model: 'paragraph',
          title: 'Paragraph',
          class: 'ck-heading_paragraph'
        },
        {
          model: 'heading1',
          view: 'h1',
          title: 'Heading 1',
          class: 'ck-heading_heading1'
        },
        {
          model: 'heading2',
          view: 'h2',
          title: 'Heading 2',
          class: 'ck-heading_heading2'
        },
        {
          model: 'heading3',
          view: 'h3',
          title: 'Heading 3',
          class: 'ck-heading_heading3'
        },
        {
          model: 'heading4',
          view: 'h4',
          title: 'Heading 4',
          class: 'ck-heading_heading4'
        },
        {
          model: 'heading5',
          view: 'h5',
          title: 'Heading 5',
          class: 'ck-heading_heading5'
        },
        {
          model: 'heading6',
          view: 'h6',
          title: 'Heading 6',
          class: 'ck-heading_heading6'
        }
      ]
    },
    htmlSupport: {
      allow: [
        {
          name: /^.*$/,
          styles: true,
          attributes: true,
          classes: true
        }
      ]
    },
    image: {
      toolbar: ['toggleImageCaption', 'imageTextAlternative', '|', 'resizeImage']
    },
    initialData: '',
    link: {
      addTargetToExternalLinks: true,
      defaultProtocol: 'https://',
      decorators: {
        toggleDownloadable: {
          mode: 'manual',
          label: 'Downloadable',
          attributes: {
            download: 'file'
          }
        }
      }
    },
    list: {
      properties: {
        styles: true,
        startIndex: true,
        reversed: true
      }
    },
    menuBar: {
      isVisible: true
    },
    placeholder: this.g['fa'].ckEditorPlaceholder,//this.g[this._language.lang].ckEditorPlaceholder,
    table: {
      contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells', 'tableProperties', 'tableCellProperties']
    },
    language: {
      ui: window.localStorage.getItem('language'),
      content: window.localStorage.getItem('language') // or 'ar' for Arabic, etc.
    },
    licenseKey: 'GPL',
  }
  replaceVariables(html: string): string {

    // let j = '{"CompanyName": "CRM_Market_Id_MarketName","Manager": "CreatorLastName","TenderNumber": "IndicatorCode","Date": "CreateDate"}';
    // j = JSON.parse(j);

    // Object.keys(variables).forEach(key => {
    //   html = html.replaceAll(`{{${key}}}`, variables[key]);
    // });

    const variables = this.FormData;//.getRawValue();

    Object.keys(variables).forEach(key => {
      if (variables[key] != null) {

        let a = variables[key].toString().split('***');
        if (a.length > 1) {
          a = a[1];
          html = html.replaceAll(`{{${key}}}`, a);
        }
        else {
          html = html.replaceAll(`{{${key}}}`, variables[key]);
        }
      }
    });

    return html;


  }
  printEditor(): void {

    let print = this.replaceVariables(this.editorData);
    const printWindow = window.open();

    if (!printWindow) {
      return;
    }

    printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="fa" dir="rtl">
      <head>
        <meta charset="UTF-8">
        <title> ${this.FormName} </title>

        <style>
       @page {
        margin: 20mm;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      }
          body{
            direction: rtl;
            text-align: right;
            font-family: Tahoma, sans-serif;
            margin: 20mm;
            line-height: 1.8;
          }

          table{
            width:100%;
            border-collapse:collapse;
          }

          table,th,td{
            border:1px solid #000;
          }

          th,td{
            padding:6px;
          }

          img{
            max-width:100%;
          }
        </style>

      </head>

      <body>

        ${print}

      </body>
    </html>
  `);

    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    };
  }
  PrintPlugin(editor) {
    editor.ui.componentFactory.add('printButton', (locale) => {
      const view = new ButtonView(locale);

      view.set({
        label: 'Print',
        icon: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/></svg>',
        tooltip: true
      });

      view.on('execute', () => {
        const content = editor.getData();
        const printWindow = window.open('', '', 'width=800,height=600');
        printWindow.document.write(`
                <html>
                <head><title>Print</title>
                <style>
                    body { font-family: Arial; padding: 40px; }
                    img { max-width: 100%; }
                </style>
                </head>
                <body>${content}</body>
                </html>
            `);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
      });

      return view;
    });
  }
}



