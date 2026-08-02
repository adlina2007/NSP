import { Injectable } from '@angular/core';

@Injectable()
export class SettingsService {
    constructor() { }
    
    async getSettings() {       
           
        let settings = window.localStorage.getItem('settings');
         
        let serverSettings = await (await fetch('/assets/settings.json')).json();
        if (!(!settings) && JSON.parse(settings).appVersion == serverSettings.appVersion) {
            return JSON.parse(settings);
        }
        else {
            //settings = await (await fetch('/assets/settings.json')).json();
            window.localStorage.setItem('settings', JSON.stringify(serverSettings));

            return serverSettings;
        }
    }
}