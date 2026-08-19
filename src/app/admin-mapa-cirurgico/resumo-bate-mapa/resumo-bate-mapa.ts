import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RotuloEnumPipe } from '../../shared/pipes/rotulo-enum.pipe';
import { DiferencaBateMapa, ResumoBateMapa } from '../mapa-cirurgico.models';

@Component({
  selector: 'app-resumo-bate-mapa',
  standalone: true,
  imports: [CommonModule, FormsModule, RotuloEnumPipe],
  templateUrl: './resumo-bate-mapa.html',
})
export class ResumoBateMapaPanel {
  @Input({ required: true }) resumo!: ResumoBateMapa;
  @Output() fechar = new EventEmitter<void>();
  filtroTipo = '';

  get diferencasFiltradas(): DiferencaBateMapa[] {
    return this.filtroTipo ? this.resumo.diferencas.filter(item => item.tipo === this.filtroTipo) : this.resumo.diferencas;
  }

  get tipos(): string[] {
    return Object.keys(this.resumo.totais_diferencas).sort();
  }
}
