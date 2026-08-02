import { Component, OnInit, OnDestroy, Input } from '@angular/core';

@Component({
    standalone:false,
  selector: 'app-analog-clockNew',
  template: `
    <div class="analog-clock" [style.width]="size + 'px'" [style.height]="size + 'px'">
      <div class="clock-face">
        <!-- Hands -->
        <div class="hand hour-hand" [style.transform]="'rotate(' + hourAngle + 'deg)'"></div>
        <div class="hand minute-hand" [style.transform]="'rotate(' + minuteAngle + 'deg)'"></div>
        <div class="hand second-hand" [style.transform]="'rotate(' + secondAngle + 'deg)'"></div>
        
        <!-- Center dot -->
        <div class="center-dot"></div>
      </div>
    </div>
  `,
  styles: [`
    .analog-clock {
      position: relative;
      border: 1px solid #666;
      border-radius: 50%;
      background: #fff;
      margin-left: 8px;
      box-shadow: 0 0 2px rgba(0,0,0,0.2);
    }
    
    .clock-face {
      position: relative;
      width: 100%;
      height: 100%;
    }
    
    .hand {
      position: absolute;
      transform-origin: bottom center;
      left: 50%;
      top: 50%;
      transform: translateX(-50%);
      border-radius: 2px;
    }
    
    .hour-hand {
      width: 2px;
      height: 35%;
      background: #333;
      margin-top: -35%;
      z-index: 3;
    }
    
    .minute-hand {
      width: 1.5px;
      height: 45%;
      background: #666;
      margin-top: -45%;
      z-index: 2;
    }
    
    .second-hand {
      width: 1px;
      height: 40%;
      background: #e74c3c;
      margin-top: -40%;
      z-index: 1;
    }
    
    .center-dot {
      position: absolute;
      width: 6px;
      height: 6px;
      background: #333;
      border-radius: 50%;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      z-index: 4;
    }
  `]
})
export class AnalogClockNewComponent implements OnInit, OnDestroy {
  @Input() size: number = 20; // Default size - very small
  
  hourAngle: number = 0;
  minuteAngle: number = 0;
  secondAngle: number = 0;
  private intervalId: any;

  ngOnInit() {
    this.updateClock();
    this.intervalId = setInterval(() => this.updateClock(), 1000);
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  private updateClock() {
    const now = new Date();
    const hours = now.getHours() % 12;
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    
    this.hourAngle = (hours * 30) + (minutes * 0.5); // 30 degrees per hour + 0.5 per minute
    this.minuteAngle = (minutes * 6) + (seconds * 0.1); // 6 degrees per minute + 0.1 per second
    this.secondAngle = seconds * 6; // 6 degrees per second
  }
}