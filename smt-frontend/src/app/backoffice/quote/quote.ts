import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Supabase } from '../../services/supabase';
import { Main } from '../../services/main';
import { firstValueFrom } from 'rxjs';
import { loadingAlert, messageAlert, QUOTE_MOVEMENTS, QUOTES, TYPES } from '../../constants';
import { RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NewQuote } from '../../modals/new-quote/new-quote';

@Component({
  selector: 'app-quote',
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    TabsModule
  ],
  templateUrl: './quote.html',
  styleUrl: './quote.css',
})
export class Quote implements OnInit {

  constructor(
    private Supabase: Supabase,
    private modalService: BsModalService,
    private Main: Main,
    private ChangeDetector: ChangeDetectorRef
  ) {

  }
  
  modalRef?: BsModalRef;
  user_loged: any;
  material_transporteds: any[] = [];
  quotes: any[] = [];
  quote_movements: any[] = [];
  totals: any = {};
  async ngOnInit() {
    loadingAlert("Cargando información de Cotización de la Empresa");
    this.user_loged = await this.Main.getSession();
    let result_material_transporteds: any = await firstValueFrom(this.Supabase.select(TYPES, {filters: {category: "MATERIAL_TRANSPORTED"}}));
    this.material_transporteds = result_material_transporteds;

    let result_quotes: any = await firstValueFrom(this.Supabase.select(QUOTES, {filters: {company_id: this.user_loged.currentCompany.id}}));
    this.quotes = result_quotes;

    let result_quote_movements: any = await firstValueFrom(this.Supabase.select(QUOTE_MOVEMENTS, {filters: {company_id: this.user_loged.currentCompany.id}}));
    this.quote_movements = result_quote_movements;
    this.totals.total_quote_movements = this.quote_movements.length;
    this.totals.total_material_transporteds = this.material_transporteds.length;
    this.totals.total_contribution_collected = this.quote_movements.reduce((m: number, i: any) => {return m + i.total}, 0);
    this.totals.total_quotes = this.quotes.length;
    if (!this.quotes.length) {
      Swal.close();
      messageAlert("Aviso", "No tienes ninguna configuración de Cotización", "warning");
    } else {
      Swal.close();
    }
    this.ChangeDetector.detectChanges();
  }

  toggleQuote() {
    this.modalRef = this.modalService.show(NewQuote, { 
      class: 'modal-lg'
    });

    this.modalRef.onHidden?.subscribe(() => {
      console.log('El modal se cerró correctamente');

      // Ejecuta aquí lo que necesites
      this.ngOnInit();
    });
  }
}
