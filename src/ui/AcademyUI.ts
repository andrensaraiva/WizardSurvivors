import type Phaser from 'phaser';
import { BALANCE, UPGRADES, type UpgradeId } from '../data/balance';
import { FAMILIARS } from '../data/familiars';
import { ORDERS } from '../data/orders';
import { SPELLS, SPELL_BY_ID } from '../data/spells';
import { ENEMIES } from '../data/enemies';
import { BOSSES } from '../data/bosses';
import { ARTIFACTS } from '../data/artifacts';
import { Run } from '../game/systems/Run';
import type { ArenaScene } from '../game/scenes/ArenaScene';
import { xpForLevel } from '../game/combat/rules';
import { SaveStore } from '../save/SaveStore';
import { AudioService } from '../services/audio';
import { onlineStatus } from '../services/online';
import { formatTime } from '../utils/math';
import { icon } from './icons';

const asset = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`;
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
type Page = 'academy' | 'familiars' | 'orders' | 'grimoire' | 'bestiary' | 'upgrades' | 'missions' | 'history' | 'ranking' | 'settings';
const pages: { id: Page; name: string; icon: string; group: number }[] = [
  { id: 'academy', name: 'A academia', icon: 'academy', group: 0 },
  { id: 'familiars', name: 'Familiares', icon: 'familiar', group: 0 },
  { id: 'grimoire', name: 'Grimório', icon: 'book', group: 0 },
  { id: 'bestiary', name: 'Bestiário', icon: 'leaf', group: 0 },
  { id: 'orders', name: 'Minha ordem', icon: 'orders', group: 0 },
  { id: 'upgrades', name: 'Aprimoramentos', icon: 'upgrade', group: 1 },
  { id: 'missions', name: 'Desafios', icon: 'spark', group: 1 },
  { id: 'ranking', name: 'Ranking', icon: 'trophy', group: 1 },
  { id: 'history', name: 'Histórico', icon: 'history', group: 1 },
  { id: 'settings', name: 'Configurações', icon: 'settings', group: 2 },
];
export class AcademyUI {
  game?: Phaser.Game;
  readonly audio = new AudioService();
  private page: Page = 'academy';
  private modalState = '';
  private mode: 'demo' | 'standard' = 'demo';
  private resultHandled = '';
  private selectedOrder = '';
  private focusBeforeModal: HTMLElement | null = null;
  constructor(private root: HTMLDivElement, readonly save: SaveStore, readonly scene: ArenaScene) {
    this.root.innerHTML = `
      <aside class="sidebar" id="sidebar">
        <a class="brand" href="#" data-page="academy" aria-label="Spellbound Academy, início"><span class="brand-mark">${icon('spark', 34)}</span><span>SPELLBOUND<small>ACADEMY <b>·</b> SURVIVORS</small></span></a>
        <div class="sidebar-rule"><span>SEU REFÚGIO ARCANO</span></div>
        <nav aria-label="Navegação principal">${pages.map((p, i) => `${i === 5 ? '<div class="nav-heading">SUA JORNADA</div>' : i === 9 ? '<div class="nav-divider"></div>' : ''}<button class="nav-item ${p.id === 'academy' ? 'active' : ''}" data-page="${p.id}">${icon(p.icon)}<span>${p.name}</span>${p.id === 'familiars' ? '<small id="familiar-count">1</small>' : ''}</button>`).join('')}</nav>
        <div class="sidebar-bottom"><div class="semester"><span class="status-dot"></span> PRIMEIRO SEMESTRE</div><p>Um novo mundo espera<br>pela sua magia.</p><small>VERSÃO 0.1 <span>✧</span> VERTICAL SLICE</small></div>
      </aside>
      <div class="workspace">
        <header class="topbar"><div class="breadcrumb"><button class="icon-button mobile-menu" data-action="menu" aria-label="Abrir menu">${icon('menu')}</button><span>Academia</span><span class="slash">/</span><strong id="page-name">Visão geral</strong></div><div class="topbar-right"><span class="local-status"><span class="status-dot"></span> Progresso local</span><span class="currency">${icon('coin', 17)}<b id="coins">0</b></span><span class="currency fragments">${icon('fragment', 16)}<b id="fragments">0</b></span><button class="profile" data-page="settings"><span class="avatar"><img src="${asset('characters/lia/south.png')}" alt="Lia Vesper"></span><span>Visitante<small>Aprendiz · Nível <b id="account-level">1</b></small></span>${icon('chevron', 14)}</button></div></header>
        <main id="main-content"></main>
        <footer class="footer"><span>FEITO DE MAGIA. MOVIDO PELA SUA HISTÓRIA.</span><span>Spellbound Academy <span class="gold">✧</span> Um universo original</span></footer>
      </div>
      <section class="play-screen" id="play-screen" hidden aria-label="Partida em andamento"><div class="play-top"><button class="subtle-button" data-action="pause">${icon('pause', 16)} Pausar <kbd>Esc</kbd></button><span>PÁTIO DAS LANTERNAS</span><span class="run-mode" id="run-mode">DEMONSTRAÇÃO</span></div><div class="arena-wrap"><div id="game-canvas"></div><div class="game-hud"><div class="hud-health"><div><b>LIA VESPER</b><span id="hud-health-label">100 / 100</span></div><div class="health-track"><i id="health-fill"></i></div><small id="hud-level">NÍVEL 1</small><div class="xp-track"><i id="xp-fill"></i></div></div><div class="hud-timer"><b id="hud-time">00:00</b><small id="hud-wave">A noite desperta</small></div><div class="hud-counter"><span id="hud-kills">0 criaturas</span><span id="hud-coins">0 moedas</span></div></div><div class="boss-hud" id="boss-hud" hidden><span>O CURADOR SEM ROSTO</span><div><i id="boss-fill"></i></div><small id="boss-phase"></small></div><div class="hud-spells" id="hud-spells"></div><div class="joystick" id="joystick" aria-label="Arraste para mover"><span></span></div><button class="dash-button" id="dash-button" data-action="dash" aria-label="Usar esquiva">${icon('spark', 23)}<span>ESQUIVA</span></button><div class="control-hint">W A S D <span>MOVER</span> <kbd>ESPAÇO</kbd> <span>ESQUIVAR</span></div></div><div class="play-bottom"><span>${icon('familiar', 16)} <span id="run-familiar">Coruja Nebulosa</span></span><span id="run-tip">Os feitiços atacam sozinhos. Encontre seu caminho.</span><span id="dev-controls"></span></div></section>
      <dialog id="modal" class="modal"><div id="modal-content"></div></dialog>
      <div class="toast" role="status" id="toast" hidden></div>`;
    this.root.addEventListener('click', e => this.handleClick(e));
    this.root.addEventListener('change', e => this.handleChange(e));
    this.scene.onTick = run => this.tick(run);
    this.scene.onPause = () => this.pause();
    this.audio.enabled = save.data.settings.sound;
    this.scene.reducedMotion = save.data.settings.reducedMotion;
    this.setupTouch();
    new ResizeObserver(() => { if (this.scene.run) this.fitGame(); }).observe(this.el('game-canvas'));
    const modal = this.el<HTMLDialogElement>('modal');
    modal.addEventListener('cancel', e => { e.preventDefault(); if (this.modalState === 'pause') this.resume(); else if (['help', 'save', 'import'].includes(this.modalState)) this.closeModal(); });
    this.renderPage();
    if (save.warning) setTimeout(() => this.toast(save.warning), 100);
  }
  private el<T extends HTMLElement = HTMLElement>(id: string) { return document.getElementById(id) as T; }
  private handleClick(event: MouseEvent) {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-page], [data-action]');
    if (!target) return;
    event.preventDefault();
    this.audio.unlock();
    if (target.dataset.page) { this.page = target.dataset.page as Page; this.el('sidebar').classList.remove('open'); this.renderPage(); return; }
    const action = target.dataset.action;
    if (action === 'start') this.start();
    else if (action === 'pause') this.pause();
    else if (action === 'resume') this.resume();
    else if (action === 'home') this.goHome();
    else if (action === 'abandon') { this.closeModal(); this.scene.run?.finish('abandon'); }
    else if (action === 'dash') this.scene.run?.dash();
    else if (action === 'choose') { if (this.scene.run?.choose(Number(target.dataset.index))) { this.closeModal(); this.audio.play('select'); } }
    else if (action === 'order') { this.selectedOrder = target.dataset.id!; this.renderAdmission(); }
    else if (action === 'admit') { this.save.data.order = this.selectedOrder; this.save.data.admitted = true; this.save.persist(); this.closeModal(); this.launchRun(); }
    else if (action === 'change-order') { this.save.data.order = target.dataset.id!; this.save.data.admitted = true; this.save.persist(); this.renderPage(); this.toast('Seu vínculo com a ordem foi atualizado.'); }
    else if (action === 'equip') { const f = FAMILIARS.find(f => f.id === target.dataset.id); if (f && this.save.data.games >= f.unlock) { this.save.data.familiar = f.id; this.save.persist(); this.renderPage(); this.toast(`${f.name} vai acompanhar você.`); } }
    else if (action === 'upgrade') { if (this.save.buyUpgrade(target.dataset.id as UpgradeId)) { this.audio.play('select'); this.renderPage(); } }
    else if (action === 'menu') this.el('sidebar').classList.toggle('open');
    else if (action === 'help') this.showHelp();
    else if (action === 'close') this.closeModal();
    else if (action === 'export') this.showExport();
    else if (action === 'download') this.downloadSave();
    else if (action === 'import') this.showImport();
    else if (action === 'confirm-import') {
      const text = this.el<HTMLTextAreaElement>('save-text').value;
      if (this.save.import(text)) { this.closeModal(); this.audio.enabled = this.save.data.settings.sound; this.scene.reducedMotion = this.save.data.settings.reducedMotion; this.renderPage(); this.toast('Progresso importado. O save anterior foi preservado no backup.'); }
      else this.el('import-error').textContent = 'Arquivo inválido ou de versão incompatível. Seu progresso foi preservado.';
    }
  }
  private handleChange(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.id === 'run-mode-select') this.mode = target.value as 'demo' | 'standard';
    if (target.id === 'sound-setting') { this.save.data.settings.sound = target.checked; this.audio.enabled = target.checked; this.save.persist(); }
    if (target.id === 'motion-setting') { this.save.data.settings.reducedMotion = target.checked; this.scene.reducedMotion = target.checked; this.save.persist(); }
    if (target.id === 'dev-speed') this.scene.speed = Number(target.value);
  }
  renderPage() {
    const data = this.save.data;
    this.el('coins').textContent = data.coins.toLocaleString('pt-BR');
    this.el('fragments').textContent = String(data.fragments);
    this.el('account-level').textContent = String(1 + Math.floor(Math.sqrt(data.accountXp / 100)));
    this.el('familiar-count').textContent = String(FAMILIARS.filter(f => f.unlock < 99 && f.unlock <= data.games).length);
    this.el('page-name').textContent = this.page === 'academy' ? 'Visão geral' : pages.find(p => p.id === this.page)!.name;
    this.root.querySelectorAll<HTMLElement>('.nav-item').forEach(n => { const active = n.dataset.page === this.page; n.classList.toggle('active', active); if (active) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current'); });
    const content = this.page === 'academy' ? this.academy() : this.page === 'familiars' ? this.familiars() : this.page === 'orders' ? this.orders() : this.page === 'grimoire' ? this.grimoire() : this.page === 'bestiary' ? this.bestiary() : this.page === 'upgrades' ? this.upgrades() : this.page === 'missions' ? this.missions() : this.page === 'history' ? this.history() : this.page === 'settings' ? this.settings() : this.ranking();
    this.el('main-content').innerHTML = content;
    document.title = `${this.page === 'academy' ? 'Sua academia' : pages.find(p => p.id === this.page)!.name} · Spellbound Academy`;
  }
  private heading(eyebrow: string, title: string, description: string) { return `<div class="page-heading"><div><span class="eyebrow">${eyebrow}</span><h1>${title}</h1><p>${description}</p></div><button class="subtle-button help-button" data-action="help">${icon('book', 16)} Como jogar</button></div>`; }
  private academy() {
    const d = this.save.data, familiar = FAMILIARS.find(f => f.id === d.familiar)!, order = ORDERS.find(o => o.id === d.order)!;
    return `${this.heading('BEM-VINDO A SPELLBOUND', 'Sua próxima aventura começa aqui.', 'Prepare seus feitiços. Encontre seu familiar. Deixe sua marca na academia.')}
      <div class="dashboard-grid"><div class="dashboard-main"><section class="adventure-card"><img class="academy-art" src="${asset('backgrounds/academy.png')}" alt="Castelo original de Spellbound Academy, iluminado por lanternas ao anoitecer"><div class="hero-shade"></div><div class="adventure-content"><span class="chapter-tag"><span class="status-dot"></span> CAPÍTULO I · O DESPERTAR</span><h2>Há magia<br>além dos muros.</h2><p>As lanternas se acenderam.<br>E algo despertou no pátio.<br>O seu primeiro desafio espera por você.</p><button class="primary-button start-button" data-action="start">Iniciar expedição ${icon('arrow', 18)}</button><label class="mode-select">${icon('clock', 13)}<select id="run-mode-select" aria-label="Duração da partida"><option value="demo" ${this.mode === 'demo' ? 'selected' : ''}>Demonstração · 3 minutos</option><option value="standard" ${this.mode === 'standard' ? 'selected' : ''}>Expedição · 15 minutos</option></select></label></div><div class="adventure-footer"><span>${icon('leaf', 15)} Pátio das Lanternas</span><span class="difficulty"><i></i><i></i><i></i> INICIANTE</span><span>UM MUNDO PARA DESCOBRIR ${icon('spark', 14)}</span></div></section>
      <div class="stats-row"><article class="stat-card"><span class="stat-icon">${icon('orders', 23)}</span><div><small>SUA ORDEM</small><b style="color:${order.color}">${d.admitted ? order.name : 'Seu destino espera'}</b><span>${d.admitted ? order.bonus : 'Escolha na sua primeira expedição'}</span></div></article><article class="stat-card"><span class="stat-icon">${icon('trophy', 23)}</span><div><small>EXPEDIÇÕES CONCLUÍDAS</small><b>${d.games.toString().padStart(2, '0')} <em>aventuras</em></b><span>${d.victories} vitórias · ${d.kills} criaturas derrotadas</span></div></article><article class="stat-card"><span class="stat-icon">${icon('book', 23)}</span><div><small>CONHECIMENTO ARCANO</small><b>08 <em>feitiços para dominar</em></b><span>Descubra combinações e evoluções</span></div></article></div>
      <div class="section-heading"><div><span class="eyebrow">ESCOLHA SEU CAMINHO</span><h2>Os territórios da academia</h2></div><span class="muted-caption">1 de 8 territórios disponível</span></div><div class="territory-grid"><button class="territory-card available" data-action="start"><div class="territory-image courtyard-picture"><span class="map-badge">DISPONÍVEL</span><div class="tiny-lantern l1"></div><div class="tiny-lantern l2"></div><div class="map-path"></div><div class="pixel-tree t1"></div><div class="pixel-tree t2"></div><div class="pixel-tree t3"></div><span class="map-number">01</span></div><div class="territory-info"><div><h3>Pátio das Lanternas</h3><p>Todo grande mago começa aqui.</p></div><span class="map-arrow">${icon('arrow', 17)}</span></div></button><article class="territory-card locked"><div class="territory-image library-picture"><span class="lock-badge">${icon('lock', 16)} EM BREVE</span><span class="map-number">02</span></div><div class="territory-info"><div><h3>Biblioteca Encantada</h3><p>Há segredos entre as páginas.</p></div>${icon('lock', 15)}</div></article><article class="territory-card locked"><div class="territory-image forest-picture"><span class="lock-badge">${icon('lock', 16)} EM BREVE</span><span class="map-number">03</span></div><div class="territory-info"><div><h3>Bosque Proibido</h3><p>Nem toda sombra está vazia.</p></div>${icon('lock', 15)}</div></article></div></div>
      <aside class="dashboard-aside"><section class="panel familiar-panel"><div class="panel-heading"><span class="eyebrow">SEU COMPANHEIRO</span>${icon('familiar', 17)}</div><div class="familiar-display"><span class="orbit o1"></span><span class="orbit o2"></span><span class="familiar-star s1">✦</span><span class="familiar-star s2">✧</span><span class="familiar-star s3">·</span><img src="${asset(`familiars/${familiar.id}.png`)}" alt="${familiar.name}"></div><span class="rarity">${familiar.rarity.toUpperCase()}</span><h3>${familiar.name}</h3><p>${familiar.passive}</p><div class="bond"><span>Vínculo <b>${Math.min(10, 1 + Math.floor((d.bonds[familiar.id] ?? 0) / 5))}</b></span><span>${(d.bonds[familiar.id] ?? 0) % 5} / 5</span></div><div class="thin-track"><i style="width:${(d.bonds[familiar.id] ?? 0) % 5 * 20}%"></i></div><button class="secondary-button" data-page="familiars">Meus familiares ${icon('arrow', 15)}</button></section>
      <section class="panel challenge-panel"><span class="eyebrow">PEQUENOS PASSOS, GRANDES FEITOS</span><div class="challenge-icon">${icon('spark', 25)}</div><h3>O primeiro de muitos</h3><p>Derrote 50 criaturas e comece a escrever sua história.</p><div class="challenge-progress"><span>Criaturas derrotadas</span><b>${Math.min(50, d.kills)}<span> / 50</span></b></div><div class="thin-track"><i style="width:${Math.min(100, d.kills * 2)}%"></i></div><button class="text-button" data-page="missions">Ver meus desafios ${icon('arrow', 14)}</button></section><div class="academy-note">${icon('leaf', 20)}<p>“Até a menor centelha<br>pode iluminar um novo caminho.”<span>— Arquivos da Academia</span></p></div></aside></div>`;
  }
  private familiars() {
    const d = this.save.data;
    return `${this.heading('VÍNCULOS QUE TRANSFORMAM', 'Ninguém faz magia sozinho.', 'Seus companheiros acompanham, atacam e desenvolvem um vínculo com você.')}<div class="collection-grid">${FAMILIARS.map(f => { const planned = f.unlock >= 99, locked = planned || d.games < f.unlock, equipped = d.familiar === f.id; return `<article class="collection-card ${equipped ? 'equipped' : ''}"><span class="card-label">${f.rarity} ${equipped ? '· EQUIPADO' : ''}</span><div class="collection-sprite">${planned ? `<span style="color:#${f.color.toString(16)}">${f.icon}</span>` : `<img src="${asset(`familiars/${f.id}.png`)}" alt="${f.name}">`}</div><h2>${f.name}</h2><p>${f.description}</p><div class="bonus-line">${f.passive}</div><small>Vínculo ${1 + Math.floor((d.bonds[f.id] ?? 0) / 5)} · Ataque ${f.power}</small><button class="${equipped ? 'secondary' : 'primary'}-button" data-action="equip" data-id="${f.id}" ${locked || equipped ? 'disabled' : ''}>${planned ? 'Em produção' : locked ? `Conclua ${f.unlock} expedições` : equipped ? 'Acompanhando você' : 'Escolher companheiro'}</button></article>`; }).join('')}</div>`;
  }
  private orders() {
    return `${this.heading('QUATRO CAMINHOS, UMA ACADEMIA', 'A magia também é uma escolha.', 'Cada ordem transforma sua forma de jogar. Você pode mudar seu vínculo entre expedições.')}<div class="collection-grid orders-grid">${ORDERS.map(o => `<article class="collection-card order-card" style="--order:${o.color}"><span class="order-emblem">${o.icon}</span><h2>${o.name}</h2><p>${o.philosophy}</p><div class="bonus-line">${o.bonus}</div><button class="secondary-button" data-action="change-order" data-id="${o.id}" ${this.save.data.order === o.id && this.save.data.admitted ? 'disabled' : ''}>${this.save.data.order === o.id && this.save.data.admitted ? 'Sua ordem atual' : 'Criar vínculo'}</button></article>`).join('')}</div>`;
  }
  private grimoire() {
    return `${this.heading('O CONHECIMENTO É SUA MELHOR ARMA', 'Seu grimório arcano.', 'Aprenda feitiços durante as expedições. Nível V + relíquia compatível libera uma evolução.')}<div class="collection-grid spell-grid">${SPELLS.map(s => `<article class="collection-card"><span class="spell-symbol" style="color:#${s.color.toString(16)}">${s.icon}</span><h2>${s.name}</h2><p>${s.description}</p><div class="spell-stats"><span>Dano <b>${s.damage}</b></span><span>Recarga <b>${s.cooldown}s</b></span></div><div class="evolution-recipe"><small>EVOLUÇÃO · ${ARTIFACTS.find(a => a.id === s.artifact)!.name}</small><b>${s.evolution}</b><span>${s.evolutionDescription}</span></div></article>`).join('')}</div><div class="info-strip">${icon('spark')}<p>Sinergias: gelo + eletricidade causa +40% de dano no arco. Raízes + fogo causa +30% no impacto da brasa.</p></div>`;
  }
  private bestiary() {
    return `${this.heading('CONHEÇA O QUE SE ESCONDE NA NOITE', 'Os habitantes do impossível.', 'Encontros registrados nas suas expedições. As criaturas mudam conforme a noite avança.')}<div class="collection-grid">${ENEMIES.map(e => `<article class="collection-card"><span class="card-label">${this.save.data.discovered.includes(e.id) ? 'DESCOBERTO' : 'AINDA NÃO DERROTADO'}</span><div class="collection-sprite"><img src="${asset(`enemies/${e.id}.png`)}" alt="${e.name}"></div><h2>${e.name}</h2><p>${e.description}</p><div class="spell-stats"><span>Vida base <b>${e.health}</b></span><span>Experiência <b>${e.xp}</b></span></div></article>`).join('')}<article class="collection-card boss-card"><span class="card-label">CHEFE DO PÁTIO</span><div class="collection-sprite"><img src="${asset('bosses/curator.png')}" alt="O Curador Sem Rosto"></div><h2>${BOSSES[0].name}</h2><p>${BOSSES[0].description}</p><small>Círculos telegrafados · Rajadas de páginas · Duas fases</small></article></div>`;
  }
  private upgrades() {
    return `${this.heading('A MAGIA FICA COM VOCÊ', 'Cresça a cada expedição.', 'Use as moedas conquistadas em jogo. Os aprimoramentos valem para suas próximas partidas.')}<div class="collection-grid orders-grid">${UPGRADES.map(u => { const level = this.save.data.upgrades[u.id], cost = this.save.upgradeCost(u.id); return `<article class="collection-card"><span class="spell-symbol gold">${u.icon}</span><h2>${u.name}</h2><p>${u.description}</p><div class="upgrade-levels">${Array.from({ length: 5 }, (_, i) => `<i class="${i < level ? 'filled' : ''}"></i>`).join('')}</div><small>Nível ${level} de 5</small><button class="primary-button" data-action="upgrade" data-id="${u.id}" ${level >= 5 || this.save.data.coins < cost ? 'disabled' : ''}>${level >= 5 ? 'Nível máximo' : `${icon('coin', 17)} ${cost} moedas`}</button></article>`; }).join('')}</div>`;
  }
  private missions() {
    const d = this.save.data;
    const goals = [{ title: 'O primeiro de muitos', text: 'Derrote 50 criaturas ao longo das suas expedições.', value: d.kills, goal: 50 }, { title: 'A prática faz a magia', text: 'Conclua três expedições para conhecer a Ave Solar.', value: d.games, goal: 3 }, { title: 'O arquivo está a salvo', text: 'Derrote o Curador Sem Rosto em uma expedição.', value: d.victories, goal: 1 }];
    return `${this.heading('UMA HISTÓRIA ESCRITA EM PEQUENAS CONQUISTAS', 'Seu próximo passo.', 'Desafios locais permanentes. Missões diárias e semanais fazem parte da etapa online.')}<div class="goals">${goals.map(g => `<article class="panel goal"><span class="goal-icon">${icon(g.value >= g.goal ? 'trophy' : 'spark', 30)}</span><div><h2>${g.title}</h2><p>${g.text}</p><div class="thin-track"><i style="width:${Math.min(100, g.value / g.goal * 100)}%"></i></div></div><b>${Math.min(g.value, g.goal)} / ${g.goal}<small>${g.value >= g.goal ? 'CONCLUÍDO' : 'EM ANDAMENTO'}</small></b></article>`).join('')}</div>`;
  }
  private history() {
    const h = this.save.data.history;
    return `${this.heading('CADA EXPEDIÇÃO DEIXA UMA MARCA', 'Suas páginas da história.', 'As 20 expedições mais recentes deste navegador, com recompensas realmente conquistadas.')}${!h.length ? `<div class="empty-state">${icon('history', 45)}<h2>Uma história ainda por escrever.</h2><p>Inicie uma expedição para registrar sua primeira aventura.</p><button class="primary-button" data-action="start">Minha primeira expedição ${icon('arrow', 17)}</button></div>` : `<div class="table-wrap"><table><thead><tr><th>Expedição</th><th>Tempo</th><th>Criaturas</th><th>Nível</th><th>Recompensa</th></tr></thead><tbody>${h.map(r => `<tr><td><b class="${r.won ? 'gold' : ''}">${r.won ? 'Vitória' : r.reason === 'abandon' ? 'Retorno à academia' : 'Fim da expedição'}</b><small>${new Date(r.date).toLocaleString('pt-BR')} · ${r.mode === 'demo' ? 'Demo' : 'Padrão'}</small></td><td>${formatTime(r.seconds)}</td><td>${r.kills}</td><td>${r.level}</td><td>${r.coins} moedas · ${r.fragments} fragmentos</td></tr>`).join('')}</tbody></table></div>`}`;
  }
  private ranking() { return `${this.heading('O FUTURO DA ACADEMIA', 'Uma comunidade de magos.', 'Disputas entre ordens e rankings fazem parte da próxima etapa.')}<div class="empty-state">${icon('trophy', 48)}<span class="chapter-tag">FASE 4 · ONLINE</span><h2>Grandes encontros estão por vir.</h2><p>${onlineStatus().message}</p><button class="secondary-button" data-page="history">Ver meu histórico local ${icon('arrow', 16)}</button></div>`; }
  private settings() {
    const s = this.save.data.settings;
    return `${this.heading('SUA MAGIA, DO SEU JEITO', 'Cuide da sua jornada.', 'Configurações e ferramentas para preservar seu progresso entre navegadores.')}<div class="settings-grid"><section class="panel settings-panel"><h2>Experiência</h2><label class="setting"><span><b>Sons da interface</b><small>Notas suaves ao iniciar, evoluir e escolher.</small></span><input type="checkbox" id="sound-setting" ${s.sound ? 'checked' : ''}></label><label class="setting"><span><b>Reduzir efeitos</b><small>Oculta números flutuantes de dano.</small></span><input type="checkbox" id="motion-setting" ${s.reducedMotion ? 'checked' : ''}></label><button class="secondary-button" data-action="help">${icon('book', 17)} Controles e como jogar</button></section><section class="panel settings-panel"><h2>Seu progresso</h2><p>Salvo neste navegador. Exporte um backup para jogar em outro computador ou proteger sua coleção.</p>${this.save.warning ? `<p class="save-warning">${escape(this.save.warning)}</p>` : '<span class="saved-message"><span class="status-dot"></span> Salvamento local disponível</span>'}<div class="button-row"><button class="primary-button" data-action="export">Exportar save</button><button class="secondary-button" data-action="import">Importar save</button></div><small>A importação substitui o progresso atual após validar o arquivo. Uma cópia anterior fica no backup local.</small></section></div><div class="info-strip">${icon('orders')}<p>Sem cadastro nesta versão. Autenticação, sincronização e rankings aguardam a configuração real do Supabase.</p></div>`;
  }
  start() {
    if (!this.scene.sys.isActive()) { this.toast('Preparando a magia. Tente novamente em um instante.'); return; }
    if (!this.save.data.admitted) { this.selectedOrder = this.save.data.order; this.renderAdmission(); }
    else this.launchRun();
  }
  private renderAdmission() {
    this.showModal('admission', `<span class="eyebrow">A CERIMÔNIA DO PRIMEIRO VÍNCULO</span><h2>O que move a sua magia?</h2><p>O cristal responde à sua escolha. Cada ordem oferece uma forma de enfrentar o desconhecido.</p><div class="admission-orders">${ORDERS.map(o => `<button class="admission-choice ${this.selectedOrder === o.id ? 'selected' : ''}" data-action="order" data-id="${o.id}" style="--order:${o.color}" aria-pressed="${this.selectedOrder === o.id}"><span>${o.icon}</span><div><b>${o.name}</b><small>${o.philosophy}</small><em>${o.bonus}</em></div></button>`).join('')}</div><button class="primary-button full-width" data-action="admit">Selar meu vínculo e jogar ${icon('arrow', 18)}</button>`);
  }
  private launchRun() {
    const d = this.save.data;
    const run = new Run({ mode: this.mode, order: d.order, familiar: d.familiar, upgrades: { ...d.upgrades }, bond: Math.floor((d.bonds[d.familiar] ?? 0) / 5) });
    this.scene.setRun(run);
    this.el('play-screen').hidden = false;
    this.root.classList.add('playing');
    this.el('run-mode').textContent = this.mode === 'demo' ? 'DEMONSTRAÇÃO · 3 MIN' : 'EXPEDIÇÃO · 15 MIN';
    this.el('run-familiar').textContent = run.familiarDef.name;
    if (import.meta.env.DEV && new URLSearchParams(location.search).get('dev') === '1') this.el('dev-controls').innerHTML = '<label>TESTE <select id="dev-speed"><option value="1">1×</option><option value="4">4×</option><option value="12">12×</option></select></label>';
    this.fitGame();
    this.audio.play('start'); this.tick(run);
  }
  private fitGame() {
    if (!this.game) return;
    const rect = this.el('game-canvas').getBoundingClientRect();
    const portrait = rect.width / rect.height < 0.85;
    this.game.scale.setGameSize(portrait ? BALANCE.height : BALANCE.width, portrait ? BALANCE.width : BALANCE.height);
    this.game.scale.refresh();
  }
  pause() {
    const run = this.scene.run;
    if (!run || run.result || run.paused === 'level') return;
    if (run.paused === 'manual') { this.resume(); return; }
    run.togglePause();
    this.showModal('pause', `<span class="eyebrow">UM MOMENTO PARA RESPIRAR</span><h2>A magia pode esperar.</h2><p>Sua expedição está pausada. Volte quando estiver pronto.</p><div class="pause-buttons"><button class="primary-button" data-action="resume">Continuar expedição ${icon('play', 17)}</button><button class="secondary-button" data-action="abandon">Encerrar e receber recompensas</button></div><small>Ao encerrar, a expedição termina e as recompensas conquistadas são salvas.</small>`);
  }
  private resume() { if (this.scene.run?.paused === 'manual') this.scene.run.togglePause(); this.closeModal(); }
  tick(run: Run) {
    const p = run.player;
    this.el('hud-health-label').textContent = `${Math.ceil(p.health)} / ${p.maxHealth}`;
    this.el('health-fill').style.width = `${p.health / p.maxHealth * 100}%`;
    this.el('xp-fill').style.width = `${p.xp / xpForLevel(p.level) * 100}%`;
    this.el('hud-level').textContent = `NÍVEL ${p.level}`;
    this.el('hud-time').textContent = formatTime(run.elapsed);
    this.el('hud-wave').textContent = run.progress < 0.2 ? 'A noite desperta' : run.progress < 0.6 ? 'Ecos entre lanternas' : run.progress < run.bossThreshold ? 'O arquivo se aproxima' : 'O guardião despertou';
    this.el('hud-kills').textContent = `${run.kills} criaturas`;
    this.el('hud-coins').textContent = `${Math.floor(run.collectedCoins)} moedas`;
    this.el<HTMLButtonElement>('dash-button').disabled = p.dashCooldown > 0;
    this.el('dash-button').querySelector('span')!.textContent = p.dashCooldown > 0 ? `${p.dashCooldown.toFixed(1)}s` : 'ESQUIVA';
    this.el('hud-spells').innerHTML = p.slots.map(s => `<span class="hud-spell" title="${SPELL_BY_ID[s.id].name}" style="color:#${SPELL_BY_ID[s.id].color.toString(16)}">${SPELL_BY_ID[s.id].icon}<small>${s.evolved ? '✧' : s.level}</small></span>`).join('');
    const boss = run.boss;
    this.el('boss-hud').hidden = !boss;
    if (boss) { this.el('boss-fill').style.width = `${Math.max(0, boss.health / boss.maxHealth * 100)}%`; this.el('boss-phase').textContent = boss.phase ? 'FASE II · PÁGINAS DO ESQUECIMENTO' : 'FASE I · O ARQUIVO DESPERTA'; }
    if (run.result && this.resultHandled !== run.id) {
      this.resultHandled = run.id;
      this.save.record(run.result, [...run.discovered]);
      const r = run.result;
      this.audio.play('result');
      this.showModal('result', `<span class="result-mark">${icon(r.won ? 'trophy' : 'spark', 42)}</span><span class="eyebrow">${r.won ? 'O PÁTIO ESTÁ A SALVO' : 'CADA JORNADA ENSINA ALGO'}</span><h2>${r.won ? 'Uma nova lenda começa.' : 'Sua magia ficou mais forte.'}</h2><p>${r.won ? 'O Curador foi derrotado. A academia vai se lembrar desta noite.' : r.reason === 'timeout' ? 'O amanhecer chegou. Prepare sua próxima build para derrotar o Curador antes do fim.' : 'Descanse, aprimore seus feitiços e volte a explorar.'}</p><div class="result-stats"><div><b>${formatTime(r.seconds)}</b><small>SOBREVIVÊNCIA</small></div><div><b>${r.kills}</b><small>CRIATURAS</small></div><div><b>${r.level}</b><small>NÍVEL</small></div></div><div class="rewards"><span>${icon('coin', 20)} +${r.coins} moedas</span><span>${icon('fragment', 18)} +${r.fragments} fragmentos</span></div><p class="saved-message">${this.save.warning ? escape(this.save.warning) : 'Recompensas salvas neste navegador.'}</p><button class="primary-button full-width" data-action="home">Voltar à academia ${icon('arrow', 18)}</button>`);
    } else if (!run.result && run.paused === 'level' && this.modalState !== `level-${p.level}-${run.pendingLevels}`) {
      this.audio.play('level');
      this.showModal(`level-${p.level}-${run.pendingLevels}`, `<span class="eyebrow">NÍVEL ${p.level} · SEU PODER DESPERTOU</span><h2>Um novo capítulo de magia.</h2><p>Escolha uma melhoria. O mundo espera pela sua decisão.</p><div class="level-choices">${run.choices.map((c, i) => `<button class="level-choice" data-action="choose" data-index="${i}" style="--spell:#${c.color.toString(16)}"><span class="spell-symbol">${c.icon}</span><small>${c.kind === 'evolution' ? 'EVOLUÇÃO' : c.kind === 'artifact' ? 'RELÍQUIA' : c.kind === 'passive' ? 'APRIMORAMENTO' : c.level === 1 ? 'NOVO FEITIÇO' : `NÍVEL ${c.level}`}</small><h3>${c.name}</h3><p>${c.description}</p><span class="choice-cta">Escolher ${icon('arrow', 15)}</span></button>`).join('')}</div>`);
    }
  }
  private goHome() { this.closeModal(); this.scene.setRun(null); this.el('play-screen').hidden = true; this.root.classList.remove('playing'); this.page = 'academy'; this.renderPage(); }
  private showModal(state: string, html: string) {
    const modal = this.el<HTMLDialogElement>('modal');
    if (!modal.open) this.focusBeforeModal = document.activeElement as HTMLElement;
    this.modalState = state; this.el('modal-content').innerHTML = html;
    if (!modal.open) modal.showModal();
    modal.setAttribute('aria-label', state.startsWith('level') ? 'Escolha uma melhoria' : state === 'admission' ? 'Escolha sua ordem' : state === 'result' ? 'Resultado da expedição' : 'Spellbound Academy');
  }
  private closeModal() { this.el<HTMLDialogElement>('modal').close(); this.modalState = ''; this.focusBeforeModal?.focus(); }
  private showHelp() { this.showModal('help', `<span class="eyebrow">SEU PRIMEIRO GUIA ARCANO</span><h2>Sobreviva à noite.</h2><div class="help-content"><p><b>Movimente-se:</b> WASD ou setas. No celular, arraste o círculo no canto esquerdo. Controle: direcional analógico.</p><p><b>Esquive:</b> espaço, botão de esquiva ou botão A do controle. Recarga de 3 segundos; atravessa perigos, respeitando os obstáculos.</p><p><b>Ataque:</b> seus feitiços e familiar atacam automaticamente. Recolha cristais azuis para ganhar experiência.</p><p><b>Evolua:</b> a cada nível, escolha uma das três melhorias. Feitiço nível V + relíquia correspondente libera uma evolução.</p><p><b>Vença:</b> o Curador aparece perto do fim da expedição. Saia dos círculos marcados e desvie das rajadas.</p><p><b>Pause:</b> Esc, P ou o botão no topo. Ao trocar de aba, a partida pausa automaticamente.</p></div><button class="primary-button full-width" data-action="close">Entendi. Que comece a magia.</button>`); }
  private showExport() { this.showModal('save', `<span class="eyebrow">LEVE SUA HISTÓRIA COM VOCÊ</span><h2>Backup do progresso.</h2><p>Baixe o arquivo ou copie o conteúdo. Este save contém sua coleção e suas recompensas locais.</p><textarea id="save-text" aria-label="Save para exportação" readonly>${escape(this.save.export())}</textarea><div class="button-row"><button class="primary-button" data-action="download">Baixar arquivo</button><button class="secondary-button" data-action="close">Fechar</button></div>`); }
  private showImport() { this.showModal('import', `<span class="eyebrow">RETOME SUA JORNADA</span><h2>Importar progresso.</h2><p>Cole um backup exportado pelo jogo. Confirmar substitui o progresso atual; o anterior fica no backup local.</p><textarea id="save-text" aria-label="Cole seu save" placeholder="Cole o conteúdo JSON do save aqui."></textarea><p id="import-error" class="save-warning" role="alert"></p><div class="button-row"><button class="primary-button" data-action="confirm-import">Validar e importar</button><button class="secondary-button" data-action="close">Cancelar</button></div>`); }
  private downloadSave() { const a = document.createElement('a'); const url = URL.createObjectURL(new Blob([this.save.export()], { type: 'application/json' })); a.href = url; a.download = `spellbound-save-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
  private setupTouch() {
    const stick = this.el('joystick'); const knob = stick.querySelector<HTMLElement>('span')!;
    let pointer: number | null = null;
    const move = (e: PointerEvent) => { if (e.pointerId !== pointer) return; const r = stick.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width * 0.35), y = (e.clientY - r.top - r.height / 2) / (r.height * 0.35); const d = Math.max(1, Math.hypot(x, y)); x /= d; y /= d; this.scene.touch = { x, y }; knob.style.transform = `translate(${x * 24}px,${y * 24}px)`; };
    stick.addEventListener('pointerdown', e => { pointer = e.pointerId; stick.setPointerCapture(pointer); move(e); });
    stick.addEventListener('pointermove', move);
    const reset = () => { pointer = null; this.scene.touch = { x: 0, y: 0 }; knob.style.transform = ''; };
    stick.addEventListener('pointerup', reset); stick.addEventListener('pointercancel', reset); stick.addEventListener('lostpointercapture', reset);
  }
  private toastTimer?: ReturnType<typeof setTimeout>;
  private toast(message: string) { const t = this.el('toast'); t.textContent = message; t.hidden = false; clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => t.hidden = true, 6500); }
}
