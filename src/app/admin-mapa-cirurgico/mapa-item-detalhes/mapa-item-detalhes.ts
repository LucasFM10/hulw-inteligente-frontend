import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RotuloEnumPipe } from '../../shared/pipes/rotulo-enum.pipe';
import { ExplicacaoAlocacao, MapaCirurgicoItem } from '../mapa-cirurgico.models';

@Component({
  selector: 'app-mapa-item-detalhes',
  standalone: true,
  imports: [CommonModule, RotuloEnumPipe],
  templateUrl: './mapa-item-detalhes.html',
})
export class MapaItemDetalhes {
  @Input({ required: true }) item!: MapaCirurgicoItem;
  @Input() explicacao: ExplicacaoAlocacao | null = null;
  @Input() carregando = false;
  @Input() erro = '';
  @Output() fechar = new EventEmitter<void>();
}
