import * as am5 from '@amcharts/amcharts5';
import * as am5hierarchy from '@amcharts/amcharts5/hierarchy';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { NZ_MODAL_DATA } from 'ng-zorro-antd/modal';
@Component({
  template: `
    <div class="organizational-chart-modal">
      <div id="chartdiv" class="w-100 h-100"></div>
    </div>
  `,
  styles: [
    `
      .organizational-chart-modal {
        // width: 100% !important;
        height: 100vh !important;
        direction: ltr !important;
      }
      #chartdiv {
        width: 100% !important;
        height: 100vh !important;
      }
    `,
  ],
})
export class OrganizationalChartModalComponent implements OnInit, OnDestroy {
  private root: am5.Root;

  constructor(@Inject(NZ_MODAL_DATA) public data: any) {}

  ngOnInit() {
          setTimeout(() => {
         var count = this.getLevelWithMostChildren(this.data.treeData);
        const modal = document.getElementsByClassName(
          'organizational-chart-modal'
        ) as any;

        if (count < 8) {
         modal[0].style.width = '100%';
          
        }
            else if (count <= 10) {
         modal[0].style.width = '1500px';
        }
          else if (count <= 15) {
         modal[0].style.width = '2500px';
        }
            else if (count <= 20) {
         modal[0].style.width = '4000px';
        }
        else{
          modal[0].style.width = '5000px';
        }
      }, 100);
    setTimeout(() => {
      this.createChart();      
    }, 500);
  }

  createChart() {
    if (!this.root) {
      this.root = am5.Root.new('chartdiv');
    }
    this.root.setThemes([am5themes_Animated.new(this.root)]);
    const container = this.root.container.children.push(
      am5.Container.new(this.root, {
        width: am5.percent(100),
        height: am5.percent(100),
        layout: this.root.verticalLayout,
      })
    );

    const series = container.children.push(
      am5hierarchy.Tree.new(this.root, {
        singleBranchOnly: false,
        downDepth: 1,
        initialDepth: 20,
        topDepth: 0,
        valueField: 'value',
        categoryField: 'name',
        childDataField: 'children',
      })
    );

    // آرایه رنگ‌های مختلف برای هر سطح
    const levelColors = [
      '#1890ff', // سطح 0 - آبی
      '#52c41a', // سطح 1 - سبز
      '#faad14', // سطح 2 - نارنجی
      '#f5222d', // سطح 3 - قرمز
      '#722ed1', // سطح 4 - بنفش
      '#13c2c2', // سطح 5 - فیروزه‌ای
      '#eb2f96', // سطح 6 - صورتی
      '#fa541c', // سطح 7 - نارنجی تیره
      '#a0d911', // سطح 8 - سبز روشن
      '#2f54eb', // سطح 9 - آبی تیره
    ];
    // متغیر برای ذخیره سطح‌ها
    const nodeLevels = new Map();
    // تابع برای محاسبه سطح هر نود
    const calculateLevels = (nodes: any[], level = 0) => {
      nodes.forEach((node) => {
        nodeLevels.set(node.name, level);
        if (node.children) {
          calculateLevels(node.children, level + 1);
        }
      });
    };

    // محاسبه سطح‌ها قبل از ایجاد نمودار
    calculateLevels(this.data.treeData[0].children);

    // استایل دایره‌ها با رنگ‌بندی بر اساس سطح
    series.circles.template.adapters.add('fill', (fill, target) => {
      const dataContext = target.dataItem?.dataContext as any;
      if (dataContext && dataContext.name) {
        const level = nodeLevels.get(dataContext.name) || 0;
        const colorIndex = level % levelColors.length;
        return am5.color(levelColors[colorIndex]);
      }
      return am5.color(levelColors[0]);
    });

    // تنظیمات دایره‌ها با سایز بزرگتر
    series.circles.template.setAll({
      radius: 55, // سایز بزرگتر
      stroke: am5.color('#ffffff'),
      strokeWidth: 3,
      strokeOpacity: 0.9,
    });

    series.outerCircles.template.setAll({
      radius: 5, // سایز بزرگتر برای outer circles هم
      stroke: am5.color('#5f5f5fff'),
      strokeWidth: 1,
    });

    // استایل متن با سایز بزرگتر
    series.labels.template.adapters.add('fill', (fill, target) => {
      return am5.color('#ffffff');
    });

    series.labels.template.setAll({
      fontSize: 12, // سایز فونت بزرگتر
      fontWeight: 'bold',
      text: '{name}',
      textAlign: 'center',
      maxWidth: 100, // عرض بیشتر برای متن
      oversizedBehavior: 'wrap',
      paddingTop: 8,
      paddingBottom: 8,
      paddingLeft: 8,
      paddingRight: 8,
      fontFamily: 'IRANSansFaNum' 
      
    });

    // اضافه کردن effects به دایره‌ها
    series.circles.template.setAll({
      cursorOverStyle: 'pointer',
      tooltipText: '{name}',
      fillOpacity: 0.9,
    });

    series.circles.template.states.create('hover', {
      fillOpacity: 1,
      scale: 1.15, // افکت hover بزرگتر
    });

    // قرار دادن داده‌ها
    series.data.setAll(this.data.treeData);

    // انتخاب اولین آیتم
    if (series.dataItems.length > 0) {
      series.set('selectedDataItem', series.dataItems[0]);
    }

    series.appear(1000, 100);
  }
  getLevelWithMostChildren(arr) {
    const levelCounts = {};

    function traverse(nodes, depth) {
      // Initialize level count if it doesn't exist
      if (!levelCounts[depth]) {
        levelCounts[depth] = 0;
      }

      // Count all nodes at current level
      levelCounts[depth] += nodes.length;

      // Recursively traverse all children
      nodes.forEach((node) => {
        if (node.children && node.children.length > 0) {
          traverse(node.children, depth + 1);
        }
      });
    }

    // Start traversal from root level (depth 0)
    traverse(arr, 0);

    // Find level with maximum children
    let maxLevel = 0;
    let maxCount = 0;

    for (const [level, count] of Object.entries(levelCounts)) {
      // Explicitly convert count to number
      const countNum = Number(count);
      if (countNum > maxCount) {
        maxCount = countNum;
        maxLevel = parseInt(level);
      }
    }

    return maxCount;
  }
  ngOnDestroy() {
    if (this.root) {
      this.root.dispose();
    }
  }
}
