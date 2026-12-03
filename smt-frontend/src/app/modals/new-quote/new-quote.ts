import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Supabase } from '../../services/supabase';
import { Main } from '../../services/main';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { messageAlert, QUOTES, TYPES } from '../../constants';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-new-quote',
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './new-quote.html',
  styleUrl: './new-quote.css',
})
export class NewQuote implements OnInit {

  constructor(
    public modalRef: BsModalRef,
    private Supabase: Supabase,
    private Main: Main,
    private ChangeDetector: ChangeDetectorRef
  ) {

  }

  quotes: any[] = [];
  inserting: boolean = false;
  new_quote: any;
  user_loged: any;
  material_transporteds: any[] = [];
  errors: any[] = [];
  async ngOnInit() {
    this.user_loged = await this.Main.getSession();
    this.getInitialData();
  }

  async getInitialData() {
    let result_material_transporteds: any = await firstValueFrom(this.Supabase.select(TYPES, {filters: {category: "MATERIAL_TRANSPORTED"}}));
    this.material_transporteds = result_material_transporteds;

    let result_quotes: any = await firstValueFrom(this.Supabase.select(QUOTES, {filters: {company_id: this.user_loged.currentCompany.id}, order: {column: 'quote_date' , direction: 'desc'}}));
    this.quotes = result_quotes;
    this.ChangeDetector.detectChanges();
  }

  toggleQuote(quote?: any) {
    this.errors = [];
    if (quote) {
      this.new_quote = structuredClone(quote);
    } else {
      if (this.new_quote) {
        this.new_quote = undefined;
      } else {
        this.new_quote = {};
      }
    }
  }

  validateDate() {
    console.log(this.quotes);
    console.log(this.new_quote.quote_date);
    if (this.new_quote.quote_date && this.new_quote.material_type) {
      this.errors = this.errors.filter((e: any) => e.code !== 'FECHA_EXISTENTE');
      
      if (this.quotes.filter((q: any) => q.quote_date === this.new_quote.quote_date && q.material_type === this.new_quote.material_type).length && !this.new_quote.id) {
        this.errors.push({
          code: 'FECHA_EXISTENTE',
          message: `Ya se tiene registrado una cotización de ${this.new_quote.material_type} para la fecha: ${this.new_quote.quote_date}`
        });
        Swal.fire({
          text: `Ya se tiene registrado una cotización de ${this.new_quote.material_type} para la fecha: ${this.new_quote.quote_date}`,
          icon: 'warning'
        });
        return;
      }
    }
  }

  async saveQuote() {
    console.log(this.new_quote);
    let new_quote: any = structuredClone(this.new_quote);
    let result_quote: any;
    if (this.new_quote.id) {
      result_quote = await firstValueFrom(this.Supabase.update(QUOTES, new_quote.id, new_quote));
    } else {
      new_quote.company_id = this.user_loged.currentCompany.id;
      new_quote.created_by = this.user_loged.id;
      result_quote = await firstValueFrom(this.Supabase.insert(QUOTES, new_quote));
    }
    if (!result_quote) {
      messageAlert("Error", `Error al ${new_quote.id ? 'actualizar' : 'crear'} la cotización`, "error");
      return;
    }
    this.getInitialData();
    messageAlert("Éxito", `Se ${new_quote.id ? 'actualizó' : 'agregó' } la cotización correctamente`, "success");
    this.new_quote = undefined;
  }

  deleteQuote(quote:any) {
    console.log(quote);
    Swal.fire({
      text: `¿Estás seguro de eliminar la cotización de ${quote.material_type} para la fecha: ${quote.quote_date}?`,
      icon: 'question',
      showCancelButton: true,
      showConfirmButton: true,
      allowEscapeKey: false,
      allowOutsideClick: false,
    }).then(async (choice) => {
      if (choice.isConfirmed) {
        let result_quote: any = await firstValueFrom(this.Supabase.delete(QUOTES, quote.id));
        if (!result_quote) {
          messageAlert("Error", "Error al eliminar la Cotización", "error");
          return;
        }
        this.getInitialData();
        messageAlert("Éxito", "Se eliminó la cotización correctamente", "success");
      }
    })
  }
}
