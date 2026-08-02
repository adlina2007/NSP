

import { Injectable } from '@angular/core';

@Injectable()
export class FileHelperService {
    constructor() { }
    
    downloadBlob(blob: Blob, name: string) {
        let exportUrl = URL.createObjectURL(blob);
        let anchor = document.createElement('a');
        anchor.href = exportUrl;
        anchor.download = name;
        anchor.style.display = 'none';
        document.body.append(anchor);

        anchor.click();

        window.setTimeout(() => {
            anchor.remove();
        }, 500);
    }
}