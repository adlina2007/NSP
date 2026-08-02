import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
} from '@angular/router';
import { NgxPermissionsService } from 'ngx-permissions';
import { GuardService } from './guard.service';
import { indexedDbDataStatus, storageTypes } from '../models/storage.models';
import { environment } from '../environment/environment';
import { ApiMethods } from '../models/api.models';
import { IDBCoreTablesService } from './idbCoreTables-service';

export const AppGuard: CanActivateFn = async (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  let _GuardService = inject(GuardService);
  let _Permission = inject(NgxPermissionsService);
  let _storage = inject(IDBCoreTablesService);
  let router = inject(Router);

  //let testObservable = await _test.serverHeartbit(environment.loginPath);
  try {
    let claimsObservable = await _GuardService.request({
      url: environment.loginPath,
      action: _GuardService.actions.getMyClaims,
      method: ApiMethods.get,
    });
    let rolesObservable = await _GuardService.request({
      url: environment.loginPath,
      action: _GuardService.actions.getMyRoles,
      method: ApiMethods.get,
    });
    let permisions = await _storage.readData('Permissions');
    let currentPermissions = JSON.parse(permisions);
    let heartbit: any = false;
    try {
      //heartbit = testObservable;

      let claims = claimsObservable;

      let roles = rolesObservable;

      //
      if (claims.succeed && roles.succeed) {
        let claimNames = claims.data.map(
          (c) => `${c.claimType}.${c.claimValue}`
        );
        //
        _Permission.loadPermissions(
          claimNames.concat(roles.data.map((r: { roleName: any; }) => r.roleName))
        );

        if (currentPermissions && currentPermissions.length > 0) {
          _storage.remove('Permissions');
        }
        //
        _storage.addData('Permissions',
          {
            jsonData: JSON.stringify(
              claimNames.concat(roles.data.map((r) => r.roleName))
            ),
            status: indexedDbDataStatus.stable,
          }          
        );

        return true;
      } else {
        router.navigate(['/']);
        return false;
      }
    } catch (error) {
      heartbit = false;
      
      let profile = JSON.parse(window.localStorage.getItem('profile'));
      let expired = new Date(profile?.expireDate) < new Date();
      if (!profile || !profile.accessToken || expired) {
        router.navigate(['/']);
        return false;
      }

      if (currentPermissions && currentPermissions.length > 0) {
        _Permission.loadPermissions(JSON.parse(currentPermissions[0].jsonData));
        return true;
      }

      return false;
    }
  } catch (error) {
    console.error('get claims error --> ', error);
    return false;
  }
};
