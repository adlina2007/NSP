
import { Injectable } from '@angular/core';
import { SettingsService } from './settings.service';

@Injectable()
export class LanguageService {
    lang: 'fa' | 'en' | 'ar';
    constructor(private _settingsService: SettingsService) {
        let appLang = window.localStorage.getItem('language');
        if (!appLang) {
            let settings = window.localStorage.getItem('settings');
            if (!settings) {
                this._settingsService.getSettings().then(s => {
                    let settingLang = s.defaultLang;
                    this.save(settingLang);
                });
            }
            else {
                let settingLang = JSON.parse(settings).defaultLang;                
                this.save(settingLang);
            }
        }
        switch (appLang) {
            case 'fa':
                this.lang = 'fa';
                break;
            case 'en':
                this.lang = 'en';
                break;
            case 'ar':
                this.lang = 'ar';
                break;
            default:
                this.lang = 'fa';
                break;
        }
        this.changeDirection(this.lang);
    }
    save(lang: 'fa' | 'en' | 'ar') {
        window.localStorage.setItem('language', lang);
        this.lang = lang;
        //change body dir attribute
        this.changeDirection(lang);
    }
    changeDirection(lang: 'fa' | 'en' | 'ar') {
        if (lang == 'fa' || lang == 'ar') {
            //change attr
            document.body.attributes['dir'].nodeValue = 'rtl';
        }
        else {//change attr
            document.body.attributes['dir'].nodeValue = 'ltr';
        }
        
        // let dirRtl: boolean = true;
        // if (!(lang == 'fa' || lang == 'ar')) {
        //   dirRtl = false;
        // } else { dirRtl = true; }
        // let el = document.getElementsByTagName("nz-layout");
        // let menu = document.querySelectorAll('[nz-menu],[nz-submenu],[nz-submenu-inline-child]');
        // //let nzcollapse = document.getElementsByTagName("nz-collapse");
        // //  
        // if (!dirRtl) {
        //   for (let i = 0; i < el.length; i++) {
        //     el[i].classList.remove("ant-layout-rtl");
        //     el[i].classList.add("direction-ltr");
        //   }
        //   for (let i = 0; i < menu.length; i++) {
        //     menu[i].classList.remove('ant-menu-rtl');
        //     menu[i].classList.remove('ant-menu-submenu-rtl');
        //   }
        //   this.isLtr = true;
        //   this.languageIcon == '../../../assets/icons/usa.png'
        //   //change attr
        //   document.body.attributes['dir'].nodeValue = 'ltr';
        // }
        // else {

        //   for (let i = 0; i < el.length; i++) {
        //     el[i].classList.remove("direction-ltr");
        //     el[i].classList.add("ant-layout-rtl");
        //   }
        //   for (let i = 0; i < menu.length; i++) {
        //     menu[i].classList.add('ant-menu-rtl');
        //     menu[i].classList.add('ant-menu-submenu-rtl');
        //   }
        //   this.isLtr = false;
        //   this.languageIcon = '../../../assets/icons/iran.png'
        //   //change attr
        //   document.body.attributes['dir'].nodeValue = 'rtl';
        // }
    }
}