import { Routes } from '@angular/router';
import { GridSelectComponent } from 'common-modules';

export const routes: Routes = [
    {
        path: '',
        loadChildren: () => import('auth').then(x => x.AuthModule)
    },
    {
        path: 'panel',
        loadChildren: () => import('layout').then(x => x.LayoutModule)
    },
      {
        path: 'test',
        component: GridSelectComponent
    }
];
