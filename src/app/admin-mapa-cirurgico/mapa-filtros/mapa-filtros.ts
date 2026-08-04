import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FiltrosMapaCirurgico, MapaCirurgico } from '../mapa-cirurgico.models';

@Component({
  selector: 'app-mapa-filtros',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mapa-filtros.html',
})
export class MapaFiltros implements OnChanges {
  @Input({ required: true }) mapa!: MapaCirurgico;
  @Input({ required: true }) filtros!: FiltrosMapaCirurgico;
  @Output() aplicar = new EventEmitter<FiltrosMapaCirurgico>();
  @Output() limpar = new EventEmitter<void>();

  rascunho: FiltrosMapaCirurgico = filtrosVazios();

  ngOnChanges(): void {
    this.rascunho = { ...this.filtros };
  }

  confirmar(): void {
    this.aplicar.emit({ ...this.rascunho });
  }
}

export function filtrosVazios(): FiltrosMapaCirurgico {
  return {
    agenda_id: '', area: '', sala_id: '', especialidade_id: '', cirurgiao_id: '',
    turno: '', status: '', prontidao: '', somente_alertas: false,
  };
}
