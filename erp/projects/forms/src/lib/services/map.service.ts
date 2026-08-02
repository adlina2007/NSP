
import { Injectable } from '@angular/core';
import { BehaviorSubject, ReplaySubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MapService {
  //private locationSource = new BehaviorSubject<object>(null);
  
  
  private locationSource = new ReplaySubject<any>();
  private polyganSource = new ReplaySubject<any>();
  currentLocation = this.locationSource.asObservable();
  currentpolygan = this.polyganSource.asObservable();

  constructor() {
  }

  changeLocation(loc: object) {
       
    this.locationSource.next(loc);
  }
  polygan(str:string){
    this.polyganSource.next(str);

  }
}
