import { Component, ElementRef, OnDestroy, effect, input, viewChild } from '@angular/core';
import { Chart, ChartConfiguration, ChartData, ChartOptions, ChartType, registerables } from 'chart.js';

Chart.register(...registerables);

/**
 * Тонкая обёртка над Chart.js: canvas переиспользуется, инстанс графика
 * пересоздаётся только при смене типа, а данные/опции обновляются точечным
 * update() внутри effect — без лишних перерисовок при каждом ререндере компонента.
 */
@Component({
  selector: 'app-chart',
  standalone: true,
  template: `<canvas #canvas></canvas>`,
})
export class ChartComponent implements OnDestroy {
  readonly type = input.required<ChartType>();
  readonly data = input.required<ChartData>();
  readonly options = input<ChartOptions>();

  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private chart: Chart | null = null;
  private chartType: ChartType | null = null;

  constructor() {
    effect(() => {
      const type = this.type();
      const data = this.data();
      const options = this.options() ?? {};
      const canvas = this.canvasRef().nativeElement;

      if (this.chart && this.chartType === type) {
        this.chart.data = data;
        this.chart.options = options;
        this.chart.update();
        return;
      }

      this.chart?.destroy();
      this.chartType = type;
      this.chart = new Chart(canvas, { type, data, options } as ChartConfiguration);
    });
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }
}
