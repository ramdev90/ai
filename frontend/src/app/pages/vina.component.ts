import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ErpApiService } from '../services/erp-api.service';
import { VinaResponse } from '../models';

interface ChatMsg { role: 'user' | 'ai'; text?: string; res?: VinaResponse; }

@Component({
  selector: 'app-vina',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="vina-shell">
      <div class="vina-top">
        <div style="display:flex;align-items:center;gap:10px">
          <span class="vina-mark">✻</span>
          <div>
            <strong>vina AI</strong>
            <div style="font-size:12px;color:#6f897f">Live .NET 8 + EF Core SQLite intelligence layer</div>
          </div>
        </div>
        <button type="button" class="btn-outline btn-xs" (click)="resetChat()">+ New chat</button>
      </div>

      <div class="vina-feed">
        @for (m of messages(); track $index) {
          @if (m.role === 'user') {
            <div class="vina-msg-user">{{ m.text }}</div>
          } @else {
            @if (m.res; as r) {
              <div class="vina-msg-ai">
                <span class="vina-mark" style="width:28px;height:28px;font-size:14px">✻</span>
                <div class="vina-ai-box">
                  <p style="margin:0 0 8px">{{ r.reply }}</p>
                  @if (r.rows?.length) {
                    <div class="vina-list">
                      @for (row of r.rows; track $index) {
                        <div class="vina-list-row">
                          <span>{{ row.label }}</span>
                          <code class="mono" style="color:#6f897f">{{ row.meta }}</code>
                          <strong [class.is-hi]="row.highlight">{{ row.value }}</strong>
                        </div>
                      }
                    </div>
                  }
                  @if (r.poItemIds?.length) {
                    <button type="button" class="btn-vina btn-xs" (click)="createPo(r.poItemIds!)">Create Draft Purchase Order</button>
                  }
                  <div class="vina-citation">{{ r.citation }}</div>
                </div>
              </div>
            }
          }
        }
      </div>

      <div class="vina-suggestions">
        @for (p of prompts; track p) {
          <button type="button" class="vina-chip" (click)="send(p)">{{ p }}</button>
        }
      </div>

      <form class="vina-composer" (ngSubmit)="send(draft)">
        <input [(ngModel)]="draft" name="q" placeholder="Ask vina about sales, stock, GST, or outlets (English / Hindi)…" />
        <button type="submit" class="btn-vina btn-sm">Ask →</button>
      </form>
    </div>
  `
})
export class VinaComponent {
  private api = inject(ErpApiService);
  private router = inject(Router);
  messages = signal<ChatMsg[]>([]);
  draft = '';

  prompts = [
    'What should I restock first?',
    'Which outlet is performing best?',
    'How much GST is payable?',
    'What are my unpaid receivables?',
    'Show total expenses',
    'Which products are slow-moving?',
    'How many employees do I have?'
  ];

  constructor() {
    this.send('Which outlet is performing best?', true);
    this.send('What should I restock first?', true);
  }

  send(query: string, silent = false) {
    const q = query.trim();
    if (!q) return;
    if (!silent) this.draft = '';
    this.messages.update((arr) => [...arr, { role: 'user', text: q }]);
    this.api.askVina(q).subscribe((res) => {
      this.messages.update((arr) => [...arr, { role: 'ai', res }]);
    });
  }

  resetChat() {
    this.messages.set([{
      role: 'ai',
      res: { reply: 'Fresh session ready. Ask me anything across your live SQLite ERP records.', citation: 'SOURCE · VINA READY', kind: 'text' }
    }]);
  }

  createPo(ids: string[]) {
    this.api.autoPo(ids).subscribe((po) => {
      this.api.toast(`Draft ${po.id} created via vina AI`);
      this.router.navigateByUrl('/purchase');
    });
  }
}
