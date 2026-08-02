import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { ArchiveService } from '../../services/archive.service';
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'preview',
  templateUrl: './preview.component.html',
  styleUrl: './preview.component.css',
  standalone:false
})
export class PreviewComponent {
  readonly modalRef = inject(NzModalRef);
  readonly nzModalData = inject(NZ_MODAL_DATA);
  fileType: string = '';
  fileUrl: SafeResourceUrl = null;
  loading: boolean = false;

  @ViewChild('autoLink', { static: false, read: ElementRef }) link: ElementRef;
  g = globalization;
  constructor(private archive: ArchiveService, public _language: LanguageService) { }

  ngOnInit() {
    let nameParts = this.nzModalData.title.split('.');
     
    this.fileType = nameParts[nameParts.length - 1];

    if (['jpg', 'png', 'tiff', 'gif', 'jpeg'].indexOf(this.fileType.toLowerCase()) > -1) {
      this.download(false);
    }
  }
  destroyModal() {
    this.modalRef.destroy(null);
  }
  async download(autoLink: boolean) {
    if (this.nzModalData.id > 0) {
      this.loading = true;
      let resp = await this.archive.request<Blob>({
        action: this.archive.actions.getItem,
        method: ApiMethods.get,
        query: this.archive.encodeQueryData({ id: this.nzModalData.id }),
        respType: 'blob'
      });
      if (resp.size>=0){//.succeed && resp.data) {          
        let reader = new FileReader();
        reader.onload = () => {
          this.fileUrl = reader.result;
          window.setTimeout(() => {
            if (autoLink) {
              this.link.nativeElement.click();
              this.loading = false;
            }
          }, 1000);
        };
        reader.readAsDataURL(resp); 
        this.loading = false;     
      } else {
        this.loading = false;
      };
    }
    else {this.loading = false;
      this.fileUrl = window.URL.createObjectURL(this.nzModalData.file);

      if (autoLink) {
        this.link.nativeElement.click();
      }
    }
  }
}
