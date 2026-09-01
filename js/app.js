/**
 * Kairós Gestão - Aplicação Principal
 * Controlador de Interface, PDV, Motoboys, Estoque, WhatsApp, Autenticação, Nuvem & Segurança
 */

// Estado da Aplicação
const appState = {
    currentView: 'pdv',
    currentUser: null,
    selectedMotoboy: null,
    cart: [],
    useMotoboyPrice: true,
    paymentType: 'a_prazo', // 'a_vista' | 'a_prazo'
    paymentMethod: 'conta_motoboy', // 'pix' | 'dinheiro' | 'cartao_debito' | 'cartao_credito' | 'conta_motoboy'
    activeCategory: 'Todos',
    chartInstance: null
};

// Formatação Monetária
function formatCurrency(val) {
    const num = Number(val) || 0;
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Formatação de Data
function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Inicialização ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    applyBrandingFromSettings();
    initAuth();
    initNavigation();
    initPDV();
    initMotoboysModule();
    initStockModule();
    initFinancialModule();
    initSettingsModule();
    registerServiceWorker();
});

/* ==========================================================================
   Autenticação & Níveis de Acesso (OWASP A01 & A04)
   ========================================================================== */
function initAuth() {
    const formLogin = document.getElementById('form-login');
    if (formLogin) {
        formLogin.addEventListener('submit', (e) => {
            e.preventDefault();
            handleLogin();
        });
    }

    const pinInput = document.getElementById('login-pin');
    if (pinInput) {
        pinInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleLogin();
            }
        });
    }

    // Verificar se já existe uma sessão ativa
    const activeUser = window.db.getCurrentUser();
    if (activeUser) {
        setLoggedInUser(activeUser);
    } else {
        showLoginScreen();
    }
}

function selectLoginProfile(username) {
    document.getElementById('login-username').value = username;
    const btnAdmin = document.getElementById('login-btn-admin');
    const btnBalcao = document.getElementById('login-btn-balcao');

    if (username === 'admin') {
        btnAdmin.classList.add('selected');
        btnBalcao.classList.remove('selected');
    } else {
        btnBalcao.classList.add('selected');
        btnAdmin.classList.remove('selected');
    }

    window.security.resetLockout();
    const pinInput = document.getElementById('login-pin');
    pinInput.value = '';
    pinInput.focus();
    const errorMsg = document.getElementById('login-error-msg');
    if (errorMsg) errorMsg.style.display = 'none';
}

function handleLogin() {
    const errorMsg = document.getElementById('login-error-msg');

    // 1. Verificar proteção contra Força Bruta
    const check = window.security.canAttemptLogin();
    if (!check.allowed) {
        if (errorMsg) {
            errorMsg.innerText = check.message;
            errorMsg.style.display = 'block';
        }
        return;
    }

    const username = document.getElementById('login-username')?.value || 'admin';
    const pin = document.getElementById('login-pin')?.value || '';

    const user = window.db.login(username, pin);
    if (user) {
        if (errorMsg) errorMsg.style.display = 'none';
        const pinInput = document.getElementById('login-pin');
        if (pinInput) pinInput.value = '';
        window.security.recordSuccessLogin(user.username, user.role);
        setLoggedInUser(user);
    } else {
        const warning = window.security.recordFailedAttempt();
        if (errorMsg) {
            errorMsg.innerText = warning;
            errorMsg.style.display = 'block';
        }
    }
}

function setLoggedInUser(user) {
    appState.currentUser = user;
    document.getElementById('login-screen').style.display = 'none';

    // Atualizar UI do cabeçalho
    const nameEl = document.getElementById('user-display-name');
    const roleEl = document.getElementById('user-display-role');
    const sideRoleEl = document.getElementById('sidebar-role-indicator');

    if (nameEl) nameEl.innerText = user.username === 'admin' ? 'Administrador' : 'Balcão';
    if (roleEl) {
        roleEl.innerText = user.role === 'admin' ? 'Administrador' : 'Balconista';
        roleEl.className = `user-role-tag ${user.role}`;
    }
    if (sideRoleEl) {
        sideRoleEl.innerText = user.role === 'admin' ? 'Modo: Admin' : 'Modo: Balcão';
    }

    // Aplicar classes de permissão
    if (user.role === 'balconista') {
        document.body.classList.add('role-balconista');
        if (['financeiro', 'dashboard', 'config'].includes(appState.currentView)) {
            switchView('pdv');
        } else {
            switchView(appState.currentView || 'pdv');
        }
    } else {
        document.body.classList.remove('role-balconista');
        switchView(appState.currentView || 'pdv');
    }
}

function showLoginScreen() {
    appState.currentUser = null;
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('login-pin').value = '';
    document.getElementById('login-pin').focus();
}

function logoutUser() {
    if (appState.currentUser) {
        window.security.logAudit('LOGOUT_MANUAL', { user: appState.currentUser.username });
    }
    window.db.logout();
    showLoginScreen();
}

function updatePin(userId, inputId) {
    if (appState.currentUser?.role !== 'admin') {
        alert('Apenas o Administrador pode alterar senhas.');
        return;
    }

    const input = document.getElementById(inputId);
    const newPin = input.value.trim();
    if (!newPin || newPin.length < 4) {
        alert('A senha deve ter pelo menos 4 dígitos.');
        return;
    }

    if (window.db.updateUserPin(userId, newPin)) {
        window.security.logAudit('ALTERACAO_SENHA', { userId });
        alert('Senha atualizada com sucesso!');
        input.value = '';
    } else {
        alert('Erro ao atualizar senha.');
    }
}

/* ==========================================================================
   Configurações de Nuvem & Auditoria (Passo 3 & OWASP A09)
   ========================================================================== */
function saveCloudConfig() {
    if (appState.currentUser?.role !== 'admin') {
        alert('Apenas o Administrador pode configurar a Nuvem.');
        return;
    }

    const url = window.security.sanitizeHTML(document.getElementById('cfg-cloud-url').value.trim());
    const key = document.getElementById('cfg-cloud-key').value.trim();

    const config = {
        enabled: Boolean(url),
        provider: 'custom',
        apiUrl: url,
        apiKey: key,
        lastSync: new Date().toISOString()
    };

    window.db.setCloudConfig(config);
    window.security.logAudit('CONFIGURACAO_NUVEM_SALVA', { url });
    alert('Configurações de Nuvem salvas com sucesso!\nO sistema está pronto para sincronizar online.');
}

function renderAuditLogs() {
    const tbody = document.getElementById('security-audit-logs-tbody');
    if (!tbody) return;

    const logs = window.security.getAuditLogs();
    if (logs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 16px;">Nenhum registro de auditoria.</td></tr>`;
        return;
    }

    tbody.innerHTML = logs.slice(0, 15).map(l => `
        <tr>
            <td>${formatDate(l.timestamp)}</td>
            <td><strong style="color: var(--brand-primary);">${window.security.sanitizeHTML(l.action)}</strong></td>
            <td>${window.security.sanitizeHTML(l.user)}</td>
            <td><span class="user-role-tag ${l.role}">${window.security.sanitizeHTML(l.role)}</span></td>
            <td><code style="font-size: 10px; color: var(--text-muted);">${window.security.sanitizeHTML(JSON.stringify(l.details))}</code></td>
        </tr>
    `).join('');
}

/* ==========================================================================
   Navegação e Alternância de Telas
   ========================================================================== */
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const viewId = link.getAttribute('data-view');
            if (viewId) {
                if (appState.currentUser && appState.currentUser.role === 'balconista') {
                    if (['financeiro', 'dashboard', 'config'].includes(viewId)) {
                        alert('Acesso restrito ao perfil de Administrador.');
                        return;
                    }
                }
                switchView(viewId);
            }
        });
    });

    const mobileBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.getElementById('sidebar');
    if (mobileBtn && sidebar) {
        mobileBtn.addEventListener('click', () => {
            sidebar.classList.toggle('mobile-open');
        });
    }
}

function switchView(viewId) {
    appState.currentView = viewId;

    document.querySelectorAll('.nav-link').forEach(l => {
        if (l.getAttribute('data-view') === viewId) {
            l.classList.add('active');
        } else {
            l.classList.remove('active');
        }
    });

    document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
    const targetSection = document.getElementById(`view-${viewId}`);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('mobile-open');

    if (viewId === 'dashboard') {
        renderDashboard();
    } else if (viewId === 'pdv') {
        renderPDVCatalog();
        renderPDVCart();
        updateMotoboySelector();
    } else if (viewId === 'motoboys') {
        renderMotoboysTable();
    } else if (viewId === 'estoque') {
        renderStockTable();
    } else if (viewId === 'financeiro') {
        renderFinancialView();
    } else if (viewId === 'config') {
        renderSettingsView();
        renderAuditLogs();
    }
}

/* ==========================================================================
   Módulo Dashboard
   ========================================================================== */
function renderDashboard() {
    const sales = window.db.getSales();
    const motoboys = window.db.getMotoboys();
    const products = window.db.getProducts();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todaySales = sales.filter(s => new Date(s.data) >= today);
    const todayTotal = todaySales.reduce((acc, s) => acc + (Number(s.total) || 0), 0);
    const totalDebt = motoboys.reduce((acc, m) => acc + (Number(m.saldoDevedor) || 0), 0);
    const lowStockCount = products.filter(p => (Number(p.estoque) || 0) <= (Number(p.estoqueMinimo) || 5)).length;

    const elToday = document.getElementById('dash-today-sales');
    const elDebt = document.getElementById('dash-total-debt');
    const elMotoboys = document.getElementById('dash-total-motoboys');
    const elLowStock = document.getElementById('dash-low-stock');

    if (elToday) elToday.innerText = formatCurrency(todayTotal);
    if (elDebt) elDebt.innerText = formatCurrency(totalDebt);
    if (elMotoboys) elMotoboys.innerText = motoboys.length;
    if (elLowStock) elLowStock.innerText = lowStockCount;

    const tbody = document.getElementById('dash-recent-sales-tbody');
    if (tbody) {
        if (sales.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 24px; color: var(--text-muted);">Nenhuma venda registrada ainda.</td></tr>`;
        } else {
            tbody.innerHTML = sales.slice(0, 6).map(s => `
                <tr>
                    <td><strong>${window.security.sanitizeHTML(s.id)}</strong></td>
                    <td>${formatDate(s.data)}</td>
                    <td>
                        <span style="font-weight: 600;">${window.security.sanitizeHTML(s.motoboyNome || 'Cliente Balcão')}</span>
                        ${s.motoboyPlaca ? `<span class="plate-badge" style="margin-left: 6px;">${window.security.sanitizeHTML(s.motoboyPlaca)}</span>` : ''}
                    </td>
                    <td><strong>${formatCurrency(s.total)}</strong></td>
                    <td>
                        <span class="status-pill ${s.status === 'pago' ? 'pago' : 'pendente'}">
                            ${s.status === 'pago' ? 'Pago' : 'Na Conta'}
                        </span>
                    </td>
                    <td class="actions-cell">
                        <button class="btn-icon" style="width: auto; padding: 2px 6px; font-size: 11px; margin-right: 2px;" title="Ver Recibo" onclick="openReceiptModal('${s.id}')">
                            Recibo
                        </button>
                        <button class="btn-icon" style="width: auto; padding: 2px 6px; font-size: 11px; margin-right: 2px;" title="Editar Venda" onclick="openEditSaleModal('${s.id}')">
                            Editar
                        </button>
                        <button class="btn-icon" style="width: auto; padding: 2px 6px; font-size: 11px; color: var(--color-danger); margin-right: 2px;" title="Excluir Venda" onclick="deleteSaleFromStatement('${s.id}')">
                            Excluir
                        </button>
                        ${s.motoboyId ? `
                            <button class="btn-icon wa" style="width: auto; padding: 2px 6px; font-size: 11px;" title="Enviar no WhatsApp" onclick="sendSaleReceiptWhatsApp('${s.id}')">
                                WhatsApp
                            </button>
                        ` : ''}
                    </td>
                </tr>
            `).join('');
        }
    }

    renderDashboardChart();
}

let dashChartInstance = null;

function renderDashboardChart() {
    const canvas = document.getElementById('dash-sales-chart');
    if (!canvas || typeof Chart === 'undefined') return;

    const allSales = window.db.getSales();
    const now = new Date();
    const daysMap = {};

    for (let i = 6; i >= 0; i--) {
        const dayDate = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
        const label = dayDate.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
        const key = dayDate.toISOString().slice(0, 10);
        daysMap[key] = { label, total: 0 };
    }

    allSales.forEach(s => {
        if (!s.data) return;
        const key = s.data.slice(0, 10);
        if (daysMap[key]) {
            daysMap[key].total += Number(s.total) || 0;
        }
    });

    const sortedKeys = Object.keys(daysMap).sort();
    const labels = sortedKeys.map(k => daysMap[k].label);
    const dataValues = sortedKeys.map(k => daysMap[k].total);

    if (dashChartInstance) {
        dashChartInstance.destroy();
    }

    const ctx = canvas.getContext('2d');
    dashChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: 'Vendas (R$)',
                data: dataValues,
                borderColor: '#ca8a04',
                backgroundColor: 'rgba(202, 138, 4, 0.12)',
                borderWidth: 3,
                tension: 0.35,
                fill: true,
                pointBackgroundColor: '#ca8a04',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    titleColor: '#ffffff',
                    bodyColor: '#f8fafc',
                    titleFont: { weight: 'bold', size: 13 },
                    bodyFont: { size: 12 },
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(ctx) {
                            return ` Total: ${formatCurrency(ctx.parsed.y)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(226, 232, 240, 0.7)' },
                    ticks: { color: '#475569', font: { family: 'Inter, sans-serif', weight: '600' } }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(226, 232, 240, 0.9)' },
                    ticks: {
                        color: '#475569',
                        font: { family: 'Inter, sans-serif', weight: '700' },
                        callback: function(val) { return 'R$ ' + Number(val).toLocaleString('pt-BR'); }
                    }
                }
            }
        }
    });
}

/* ==========================================================================
   Módulo PDV (Ponto de Venda / Registro de Compras)
   ========================================================================== */
function initPDV() {
    const searchInput = document.getElementById('pdv-product-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            renderPDVCatalog(e.target.value);
        });
    }

    const priceToggle = document.getElementById('pdv-price-toggle');
    if (priceToggle) {
        priceToggle.addEventListener('change', (e) => {
            appState.useMotoboyPrice = e.target.checked;
            renderPDVCatalog(document.getElementById('pdv-product-search')?.value || '');
            renderPDVCart();
        });
    }

    initPDVMotoboySearch();

    const btnPrazo = document.getElementById('pdv-pay-prazo');
    const btnVista = document.getElementById('pdv-pay-vista');

    if (btnPrazo && btnVista) {
        btnPrazo.addEventListener('click', () => {
            appState.paymentType = 'a_prazo';
            appState.paymentMethod = 'conta_motoboy';
            btnPrazo.classList.add('active');
            btnVista.classList.remove('active');
            document.getElementById('pdv-vista-options')?.classList.add('hidden');
        });

        btnVista.addEventListener('click', () => {
            appState.paymentType = 'a_vista';
            appState.paymentMethod = 'pix';
            btnVista.classList.add('active');
            btnPrazo.classList.remove('active');
            document.getElementById('pdv-vista-options')?.classList.remove('hidden');
        });
    }

    const btnFinalize = document.getElementById('btn-finalize-sale');
    if (btnFinalize) {
        btnFinalize.addEventListener('click', finalizeSale);
    }
}

let highlightedMotoboyIndex = -1;

function initPDVMotoboySearch() {
    const searchInput = document.getElementById('pdv-motoboy-search-input');
    const dropdown = document.getElementById('pdv-motoboy-dropdown');
    const clearBtn = document.getElementById('btn-clear-pdv-motoboy');

    if (!searchInput || !dropdown) return;

    // Digitação / Busca em tempo real
    searchInput.addEventListener('input', (e) => {
        highlightedMotoboyIndex = -1;
        renderPDVMotoboyDropdown(e.target.value);
    });

    // Foco abre a lista
    searchInput.addEventListener('focus', () => {
        highlightedMotoboyIndex = -1;
        renderPDVMotoboyDropdown(searchInput.value);
    });

    // Navegação por Teclado (Setas para cima/baixo, Enter e ESC)
    searchInput.addEventListener('keydown', (e) => {
        const items = dropdown.querySelectorAll('.searchable-motoboy-item');
        if (dropdown.classList.contains('hidden') || items.length === 0) {
            if (e.key === 'ArrowDown' || e.key === 'Enter') {
                renderPDVMotoboyDropdown(searchInput.value);
            }
            return;
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            highlightedMotoboyIndex = (highlightedMotoboyIndex + 1) % items.length;
            updateMotoboyHighlight(items);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            highlightedMotoboyIndex = (highlightedMotoboyIndex - 1 + items.length) % items.length;
            updateMotoboyHighlight(items);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (highlightedMotoboyIndex >= 0 && items[highlightedMotoboyIndex]) {
                items[highlightedMotoboyIndex].click();
            } else if (items.length > 0) {
                items[0].click();
            }
        } else if (e.key === 'Escape') {
            dropdown.classList.add('hidden');
        }
    });

    // Fechar ao clicar fora
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.checkout-motoboy-select')) {
            dropdown.classList.add('hidden');
        }
    });

    // Botão Limpar / Voltar para Balcão
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            selectPDVMotoboy(null);
            searchInput.value = '';
            searchInput.focus();
        });
    }
}

function updateMotoboyHighlight(items) {
    items.forEach((el, idx) => {
        if (idx === highlightedMotoboyIndex) {
            el.classList.add('highlighted');
            el.scrollIntoView({ block: 'nearest' });
        } else {
            el.classList.remove('highlighted');
        }
    });
}

function renderPDVMotoboyDropdown(filterText = '') {
    const dropdown = document.getElementById('pdv-motoboy-dropdown');
    if (!dropdown) return;

    const motoboys = window.db.getMotoboys().filter(m => m.ativo !== false);
    const query = filterText.trim().toLowerCase();

    let filtered = motoboys;
    if (query) {
        filtered = motoboys.filter(m => {
            const nome = (m.nome || '').toLowerCase();
            const apelido = (m.apelido || '').toLowerCase();
            const cpf = (m.cpf || '').replace(/\D/g, '');
            const placa = (m.placa || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            const zap = (m.whatsapp || '').replace(/\D/g, '');
            const cleanQuery = query.replace(/\D/g, '');

            return nome.includes(query) ||
                   apelido.includes(query) ||
                   (m.placa && m.placa.toLowerCase().includes(query)) ||
                   (m.modeloMoto && m.modeloMoto.toLowerCase().includes(query)) ||
                   (cleanQuery && cpf.includes(cleanQuery)) ||
                   (cleanQuery && zap.includes(cleanQuery));
        });
    }

    dropdown.innerHTML = '';

    // Opção padrão: Venda Balcão (Sem Motoboy)
    const balcaoItem = document.createElement('div');
    balcaoItem.className = `searchable-motoboy-item ${!appState.selectedMotoboy ? 'selected' : ''}`;
    balcaoItem.innerHTML = `
        <div class="searchable-item-main">
            <div class="searchable-motoboy-name">Cliente Balcão (Sem Motoboy)</div>
            <div class="searchable-motoboy-info">Preço normal de tabela • Sem faturamento a prazo</div>
        </div>
    `;
    balcaoItem.addEventListener('click', () => {
        selectPDVMotoboy(null);
        dropdown.classList.add('hidden');
    });
    dropdown.appendChild(balcaoItem);

    if (filtered.length === 0) {
        const noResults = document.createElement('div');
        noResults.style.cssText = 'padding: 12px; font-size: 12px; color: var(--text-muted); text-align: center;';
        noResults.innerHTML = `Nenhum motoboy encontrado com "<strong>${window.security.sanitizeHTML(filterText)}</strong>"`;
        dropdown.appendChild(noResults);
    } else {
        filtered.forEach((m) => {
            const isSelected = appState.selectedMotoboy && appState.selectedMotoboy.id === m.id;
            const saldo = Number(m.saldoDevedor) || 0;
            const item = document.createElement('div');
            item.className = `searchable-motoboy-item ${isSelected ? 'selected' : ''}`;
            
            const docInfo = m.cpf ? `<span style="font-size:11px;color:var(--text-muted);">Doc: ${window.security.sanitizeHTML(m.cpf)}</span>` : '';
            const placaInfo = m.placa ? `<span class="plate-badge" style="font-size:10px;">${window.security.sanitizeHTML(m.placa)}</span>` : '';
            const zapInfo = m.whatsapp ? `<span style="font-size:11px;color:var(--text-muted);">Tel: ${window.security.sanitizeHTML(m.whatsapp)}</span>` : '';

            item.innerHTML = `
                <div class="searchable-item-main">
                    <div class="searchable-motoboy-name">
                        ${window.security.sanitizeHTML(m.nome)} ${m.apelido ? `(${window.security.sanitizeHTML(m.apelido)})` : ''}
                    </div>
                    <div class="searchable-motoboy-info" style="display:flex;gap:6px;align-items:center;margin-top:2px;">
                        ${placaInfo} ${docInfo} ${zapInfo}
                    </div>
                </div>
                <div class="searchable-motoboy-debt" style="text-align:right;">
                    <div style="font-size: 10px; color: var(--text-muted);">Saldo:</div>
                    <div style="font-weight: 700; color: ${saldo > 0 ? 'var(--color-danger)' : 'var(--color-success)'};">
                        ${formatCurrency(saldo)}
                    </div>
                </div>
            `;

            item.addEventListener('click', () => {
                selectPDVMotoboy(m.id);
                dropdown.classList.add('hidden');
            });

            dropdown.appendChild(item);
        });
    }

    dropdown.classList.remove('hidden');
}

function selectPDVMotoboy(motoboyId) {
    const searchInput = document.getElementById('pdv-motoboy-search-input');
    const select = document.getElementById('pdv-motoboy-select');
    const clearBtn = document.getElementById('btn-clear-pdv-motoboy');
    const priceToggle = document.getElementById('pdv-price-toggle');

    if (motoboyId) {
        appState.selectedMotoboy = window.db.getMotoboyById(motoboyId);
        appState.useMotoboyPrice = true;
        if (priceToggle) priceToggle.checked = true;

        if (searchInput && appState.selectedMotoboy) {
            searchInput.value = `${appState.selectedMotoboy.nome} ${appState.selectedMotoboy.placa ? `[${appState.selectedMotoboy.placa}]` : ''}`;
        }
        if (select) select.value = motoboyId;
        if (clearBtn) clearBtn.classList.remove('hidden');
    } else {
        appState.selectedMotoboy = null;
        if (searchInput) searchInput.value = '';
        if (select) select.value = '';
        if (clearBtn) clearBtn.classList.add('hidden');
    }

    renderPDVMotoboyCard();
    renderPDVCatalog(document.getElementById('pdv-product-search')?.value || '');
    renderPDVCart();
}

function updateMotoboySelector() {
    const select = document.getElementById('pdv-motoboy-select');
    const searchInput = document.getElementById('pdv-motoboy-search-input');
    const clearBtn = document.getElementById('btn-clear-pdv-motoboy');

    if (select) {
        const motoboys = window.db.getMotoboys().filter(m => m.ativo !== false);
        select.innerHTML = `
            <option value="">-- Selecione o Motoboy / Balcão --</option>
            ${motoboys.map(m => `
                <option value="${m.id}" ${appState.selectedMotoboy && appState.selectedMotoboy.id === m.id ? 'selected' : ''}>
                    ${window.security.sanitizeHTML(m.nome)} ${m.cpf ? `[Doc: ${window.security.sanitizeHTML(m.cpf)}]` : ''}
                </option>
            `).join('')}
        `;
    }

    if (appState.selectedMotoboy) {
        if (searchInput) {
            searchInput.value = `${appState.selectedMotoboy.nome} ${appState.selectedMotoboy.placa ? `[${appState.selectedMotoboy.placa}]` : ''}`;
        }
        if (clearBtn) clearBtn.classList.remove('hidden');
    } else {
        if (searchInput && !document.activeElement?.isSameNode(searchInput)) {
            searchInput.value = '';
        }
        if (clearBtn) clearBtn.classList.add('hidden');
    }

    renderPDVMotoboyCard();
}

function renderPDVMotoboyCard() {
    const container = document.getElementById('pdv-motoboy-badge-container');
    if (!container) return;

    if (!appState.selectedMotoboy) {
        container.innerHTML = `
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 6px;">
                Selecione um motoboy cadastrado para aplicar tabela especial e registrar a prazo.
            </div>
        `;
        return;
    }

    const m = appState.selectedMotoboy;
    const saldo = Number(m.saldoDevedor) || 0;
    const limite = Number(m.limiteCredito) || 0;
    const limiteRestante = Math.max(0, limite - saldo);

    container.innerHTML = `
        <div class="pdv-motoboy-card">
            <div class="pdv-motoboy-card-header">
                <div>
                    <div class="pdv-motoboy-card-name">${window.security.sanitizeHTML(m.nome)} ${m.apelido ? `(${window.security.sanitizeHTML(m.apelido)})` : ''}</div>
                    <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">
                        Placa: <span class="plate-badge">${window.security.sanitizeHTML(m.placa || '---')}</span> | Moto: ${window.security.sanitizeHTML(m.modeloMoto || 'Não informada')}
                    </div>
                </div>
                <div style="text-align: right;">
                    <div style="font-size: 10px; color: var(--text-muted); text-transform: uppercase;">Saldo Devedor:</div>
                    <div style="font-size: 14px; font-weight: 800; color: ${saldo > 0 ? 'var(--color-danger)' : 'var(--color-success)'};">
                        ${formatCurrency(saldo)}
                    </div>
                    <div style="font-size: 10px; color: var(--text-muted);">Limite Disp.: ${formatCurrency(limiteRestante)}</div>
                </div>
            </div>
        </div>
    `;
}

function renderPDVCategories() {
    const products = window.db.getProducts();
    const categories = ['Todos', ...new Set(products.map(p => p.categoria).filter(Boolean))];

    const container = document.getElementById('pdv-categories-container');
    if (!container) return;

    container.innerHTML = categories.map(cat => `
        <div class="category-chip ${appState.activeCategory === cat ? 'active' : ''}" onclick="selectPDVCategory('${window.security.sanitizeHTML(cat)}')">
            ${window.security.sanitizeHTML(cat)}
        </div>
    `).join('');
}

function selectPDVCategory(cat) {
    appState.activeCategory = cat;
    renderPDVCategories();
    renderPDVCatalog(document.getElementById('pdv-product-search')?.value || '');
}

function renderPDVCatalog(searchTerm = '') {
    renderPDVCategories();
    const container = document.getElementById('pdv-products-grid');
    if (!container) return;

    let products = window.db.getProducts();

    if (appState.activeCategory && appState.activeCategory !== 'Todos') {
        products = products.filter(p => p.categoria === appState.activeCategory);
    }

    if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        products = products.filter(p =>
            (p.nome && p.nome.toLowerCase().includes(query)) ||
            (p.codigo && p.codigo.toLowerCase().includes(query)) ||
            (p.categoria && p.categoria.toLowerCase().includes(query))
        );
    }

    if (products.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted);">
                🔍 Nenhuma peça encontrada com esse termo.
            </div>
        `;
        return;
    }

    container.innerHTML = products.map(p => {
        const estoque = Number(p.estoque) || 0;
        const estoqueMin = Number(p.estoqueMinimo) || 5;
        let stockBadgeClass = 'ok';
        let stockText = `${estoque} em estoque`;

        if (estoque === 0) {
            stockBadgeClass = 'out';
            stockText = 'Esgotado';
        } else if (estoque <= estoqueMin) {
            stockBadgeClass = 'low';
            stockText = `Apenas ${estoque} un`;
        }

        return `
            <div class="product-card" onclick="addToCart('${p.id}')">
                <div>
                    <div class="product-card-category">${window.security.sanitizeHTML(p.categoria || 'Geral')}</div>
                    <div class="product-card-title">${window.security.sanitizeHTML(p.nome)}</div>
                    <div class="product-card-stock">
                        <span class="stock-badge ${stockBadgeClass}">${stockText}</span>
                        <span style="color: var(--text-muted); font-size: 10px;">Cód: ${window.security.sanitizeHTML(p.codigo || 'S/N')}</span>
                    </div>
                </div>
                <div class="product-card-prices">
                    <div class="price-box">
                        ${appState.useMotoboyPrice ? `
                            <span class="label">Parceiro Motoboy:</span>
                            <span class="val-motoboy">${formatCurrency(p.precoMotoboy || p.precoVenda)}</span>
                            <span class="val-normal">Balcão: ${formatCurrency(p.precoVenda)}</span>
                        ` : `
                            <span class="label">Preço Balcão:</span>
                            <span class="val-motoboy">${formatCurrency(p.precoVenda)}</span>
                        `}
                    </div>
                    <button class="btn-add-item" title="Adicionar ao Carrinho" ${estoque === 0 ? 'disabled style="opacity:0.4;"' : ''}>
                        +
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function addToCart(productId) {
    const products = window.db.getProducts();
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const estoque = Number(product.estoque) || 0;
    const existingIndex = appState.cart.findIndex(item => item.produtoId === productId);

    const currentQtyInCart = existingIndex !== -1 ? appState.cart[existingIndex].qtd : 0;
    if (currentQtyInCart + 1 > estoque) {
        alert(`Atenção: Apenas ${estoque} unidade(s) disponíveis em estoque!`);
        return;
    }

    const unitPrice = appState.useMotoboyPrice ? (Number(product.precoMotoboy) || Number(product.precoVenda)) : Number(product.precoVenda);
    const precoCusto = Number(product.precoCusto) || 0;

    if (existingIndex !== -1) {
        appState.cart[existingIndex].qtd += 1;
        appState.cart[existingIndex].total = appState.cart[existingIndex].qtd * appState.cart[existingIndex].precoUnit;
    } else {
        appState.cart.push({
            produtoId: product.id,
            codigo: product.codigo || '',
            nome: product.nome,
            categoria: product.categoria || 'Geral',
            precoUnit: unitPrice,
            precoCusto: precoCusto,
            isCustomPrice: false,
            qtd: 1,
            total: unitPrice
        });
    }

    renderPDVCart();
}

function updateCartItemPrice(index, newPrice) {
    if (!appState.cart[index]) return;
    const val = parseFloat(newPrice);
    if (isNaN(val) || val < 0) {
        alert('Por favor, informe um valor válido para o item.');
        renderPDVCart();
        return;
    }
    appState.cart[index].precoUnit = val;
    appState.cart[index].isCustomPrice = true;
    appState.cart[index].total = appState.cart[index].qtd * val;
    renderPDVCart();
}

function resetCartItemPrice(index) {
    if (!appState.cart[index]) return;
    const prod = window.db.getProducts().find(p => p.id === appState.cart[index].produtoId);
    if (prod) {
        const standardPrice = appState.useMotoboyPrice ? (Number(prod.precoMotoboy) || Number(prod.precoVenda)) : Number(prod.precoVenda);
        appState.cart[index].precoUnit = standardPrice;
        appState.cart[index].isCustomPrice = false;
        appState.cart[index].total = appState.cart[index].qtd * standardPrice;
        renderPDVCart();
    }
}

function changeCartQty(index, delta) {
    if (!appState.cart[index]) return;
    const item = appState.cart[index];
    const products = window.db.getProducts();
    const product = products.find(p => p.id === item.produtoId);
    const estoque = product ? Number(product.estoque) : 999;

    const newQty = item.qtd + delta;
    if (newQty <= 0) {
        removeFromCart(index);
        return;
    }

    if (newQty > estoque) {
        alert(`Estoque máximo atingido (${estoque} unidades).`);
        return;
    }

    item.qtd = newQty;
    item.total = item.qtd * item.precoUnit;
    renderPDVCart();
}

function removeFromCart(index) {
    appState.cart.splice(index, 1);
    renderPDVCart();
}

function renderPDVCart() {
    const container = document.getElementById('pdv-cart-items');
    const totalEl = document.getElementById('pdv-cart-total');
    const subtotalEl = document.getElementById('pdv-cart-subtotal');
    const finalizeBtn = document.getElementById('btn-finalize-sale');
    if (!container) return;

    const products = window.db.getProducts();
    // Atualizar apenas itens com preço de tabela padrão caso o tipo de cliente mude
    appState.cart.forEach(item => {
        const prod = products.find(p => p.id === item.produtoId);
        if (prod) {
            if (!item.precoCusto) item.precoCusto = Number(prod.precoCusto) || 0;
            if (!item.isCustomPrice) {
                item.precoUnit = appState.useMotoboyPrice ? (Number(prod.precoMotoboy) || Number(prod.precoVenda)) : Number(prod.precoVenda);
                item.total = item.qtd * item.precoUnit;
            }
        }
    });

    if (appState.cart.length === 0) {
        container.innerHTML = `
            <div class="cart-empty">
                <div style="font-size: 14px; font-weight: 700; color: var(--text-muted); margin-bottom: 4px;">Carrinho vazio</div>
                <div style="font-size: 11px;">Selecione os produtos ao lado para registrar a venda.</div>
            </div>
        `;
        if (totalEl) totalEl.innerText = formatCurrency(0);
        if (subtotalEl) subtotalEl.innerText = formatCurrency(0);
        if (finalizeBtn) finalizeBtn.disabled = true;
        return;
    }

    const total = appState.cart.reduce((acc, item) => acc + item.total, 0);

    container.innerHTML = appState.cart.map((item, index) => `
        <div class="cart-item-row">
            <div class="cart-item-info">
                <div class="cart-item-name">${window.security.sanitizeHTML(item.nome)}</div>
                <div style="display: flex; align-items: center; gap: 4px; flex-wrap: wrap;">
                    <div class="cart-unit-price-box" title="Clique para alterar o valor unitário deste produto">
                        <span style="font-size: 10px; color: var(--text-muted);">Unit: R$</span>
                        <input type="number" step="0.01" class="cart-unit-price-input" value="${Number(item.precoUnit).toFixed(2)}" onchange="updateCartItemPrice(${index}, this.value)" title="Valor Unitário">
                    </div>
                    ${item.isCustomPrice ? `
                        <span class="cart-custom-price-badge" title="Preço editado manualmente">Especial</span>
                        <button type="button" class="btn-text-sm" style="font-size: 10px; color: var(--text-muted); cursor: pointer; background:none; border:none;" onclick="resetCartItemPrice(${index})" title="Restaurar preço padrão">Padrão</button>
                    ` : ''}
                </div>
            </div>
            <div class="cart-qty-control">
                <button class="btn-qty" onclick="changeCartQty(${index}, -1)" title="Diminuir">-</button>
                <span class="cart-qty-val">${item.qtd}</span>
                <button class="btn-qty" onclick="changeCartQty(${index}, 1)" title="Aumentar">+</button>
            </div>
            <div class="cart-item-price">${formatCurrency(item.total)}</div>
            <button class="btn-remove-item" onclick="removeFromCart(${index})" title="Remover item">Remover</button>
        </div>
    `).join('');

    if (totalEl) totalEl.innerText = formatCurrency(total);
    if (subtotalEl) subtotalEl.innerText = formatCurrency(total);
    if (finalizeBtn) finalizeBtn.disabled = false;
}

function finalizeSale() {
    if (appState.cart.length === 0) {
        alert('Adicione pelo menos um item ao carrinho.');
        return;
    }

    const isPrazo = appState.paymentType === 'a_prazo';
    if (isPrazo && !appState.selectedMotoboy) {
        alert('Para registrar a venda a prazo, você DEVE selecionar um motoboy cadastrado!');
        return;
    }

    const total = appState.cart.reduce((acc, item) => acc + item.total, 0);
    const rawObs = document.getElementById('pdv-sale-obs')?.value || '';
    const obs = window.security.sanitizeHTML(rawObs);
    const formaPagamento = isPrazo ? 'conta_motoboy' : (document.getElementById('pdv-select-forma-vista')?.value || 'pix');

    const sale = {
        motoboyId: appState.selectedMotoboy ? appState.selectedMotoboy.id : null,
        motoboyNome: appState.selectedMotoboy ? appState.selectedMotoboy.nome : 'Cliente Balcão',
        motoboyApelido: appState.selectedMotoboy ? appState.selectedMotoboy.apelido : '',
        motoboyPlaca: appState.selectedMotoboy ? appState.selectedMotoboy.placa : '',
        motoboyWhatsapp: appState.selectedMotoboy ? appState.selectedMotoboy.whatsapp : '',
        tipoPreco: appState.useMotoboyPrice ? 'motoboy' : 'normal',
        tipoPagamento: appState.paymentType,
        formaPagamento: formaPagamento,
        itens: appState.cart.map(item => ({
            produtoId: item.produtoId,
            codigo: item.codigo,
            nome: item.nome,
            categoria: item.categoria || 'Geral',
            precoUnit: item.precoUnit,
            precoCusto: Number(item.precoCusto) || 0,
            isCustomPrice: Boolean(item.isCustomPrice),
            qtd: item.qtd,
            total: item.total
        })),
        subtotal: total,
        desconto: 0,
        total: total,
        observacoes: obs
    };

    const savedSale = window.db.saveSale(sale);
    window.security.logAudit('REGISTRO_VENDA_PDV', {
        saleId: savedSale.id,
        total: savedSale.total,
        cliente: savedSale.motoboyNome
    });

    // Limpar Carrinho e Estado
    appState.cart = [];
    document.getElementById('pdv-sale-obs').value = '';
    renderPDVCart();
    renderPDVCatalog();

    if (appState.selectedMotoboy) {
        appState.selectedMotoboy = window.db.getMotoboyById(appState.selectedMotoboy.id);
        renderPDVMotoboyCard();
    }

    openReceiptModal(savedSale.id);
}

/* ==========================================================================
   Comprovante de Compra & WhatsApp
   ========================================================================== */
function openReceiptModal(saleId) {
    const sales = window.db.getSales();
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return;

    const settings = window.db.getSettings();
    const motoboy = sale.motoboyId ? window.db.getMotoboyById(sale.motoboyId) : null;

    const receiptBox = document.getElementById('receipt-preview-content');
    if (!receiptBox) return;

    receiptBox.innerHTML = `
        <div class="receipt-header">
            <img src="assets/logo.png" alt="Logo Kairós" style="max-height: 44px; object-fit: contain; margin-bottom: 6px;">
            <h4>${window.security.sanitizeHTML(settings.nomeEmpresa)}</h4>
            <div>${window.security.sanitizeHTML(settings.slogan || 'Moto Peças & Acessórios')}</div>
            <div>${window.security.sanitizeHTML(settings.endereco)} - ${window.security.sanitizeHTML(settings.cidade)}</div>
            <div>Tel: ${window.security.sanitizeHTML(settings.telefone)} | CNPJ: ${window.security.sanitizeHTML(settings.cnpj)}</div>
            <div class="receipt-divider"></div>
            <strong>COMPROVANTE DE VENDA</strong><br>
            <span>Nº Pedido: ${window.security.sanitizeHTML(sale.id)}</span><br>
            <span>Data: ${formatDate(sale.data)}</span>
        </div>

        <div style="margin-bottom: 8px;">
            <strong>CLIENTE / MOTOBOY:</strong><br>
            ${window.security.sanitizeHTML(sale.motoboyNome)} ${sale.motoboyApelido ? `(${window.security.sanitizeHTML(sale.motoboyApelido)})` : ''}<br>
            ${sale.motoboyPlaca ? `Placa: <strong>${window.security.sanitizeHTML(sale.motoboyPlaca)}</strong><br>` : ''}
            ${sale.motoboyWhatsapp ? `WhatsApp: ${window.security.sanitizeHTML(sale.motoboyWhatsapp)}<br>` : ''}
        </div>

        <div class="receipt-divider"></div>
        <table class="receipt-items-table">
            <thead>
                <tr style="border-bottom: 1px solid #000; text-align: left; font-size: 11px;">
                    <th>QTD</th>
                    <th>ITEM</th>
                    <th style="text-align: right;">VALOR</th>
                </tr>
            </thead>
            <tbody>
                ${sale.itens.map(it => `
                    <tr>
                        <td>${it.qtd}x</td>
                        <td>${window.security.sanitizeHTML(it.nome)}</td>
                        <td style="text-align: right;">${formatCurrency(it.total)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div class="receipt-totals">
            <div style="display: flex; justify-content: space-between;">
                <span>Subtotal:</span>
                <span>${formatCurrency(sale.subtotal)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: bold; margin-top: 4px;">
                <span>TOTAL:</span>
                <span>${formatCurrency(sale.total)}</span>
            </div>
            <div style="margin-top: 6px; font-size: 11px;">
                Forma de Pagto: <strong>${sale.tipoPagamento === 'a_prazo' ? 'A PRAZO (Conta do Motoboy)' : window.security.sanitizeHTML(sale.formaPagamento.toUpperCase())}</strong><br>
                Status: <strong>${sale.status === 'pago' ? 'PAGO' : 'PENDENTE NA CONTA'}</strong>
            </div>
            ${motoboy && sale.tipoPagamento === 'a_prazo' ? `
                <div style="margin-top: 6px; padding: 6px; background: #eee; border-radius: 4px; font-size: 11px;">
                    Saldo Devedor Atual: <strong>${formatCurrency(motoboy.saldoDevedor)}</strong>
                </div>
            ` : ''}
        </div>

        <div class="receipt-footer">
            <div>Chave PIX: ${window.security.sanitizeHTML(settings.chavePix)} (${window.security.sanitizeHTML(settings.tipoPix)})</div>
            <div style="margin-top: 4px;">Agradecemos a preferência!</div>
        </div>
    `;

    const btnWa = document.getElementById('btn-receipt-whatsapp');
    if (btnWa) {
        btnWa.onclick = () => sendSaleReceiptWhatsApp(sale.id);
    }

    const btnPrint = document.getElementById('btn-receipt-print');
    if (btnPrint) {
        btnPrint.onclick = () => window.print();
    }

    const modal = document.getElementById('modal-receipt');
    if (modal) modal.classList.add('active');
}

function sendSaleReceiptWhatsApp(saleId) {
    const sales = window.db.getSales();
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return;

    const settings = window.db.getSettings();
    const motoboy = sale.motoboyId ? window.db.getMotoboyById(sale.motoboyId) : null;

    let phone = sale.motoboyWhatsapp || (motoboy ? motoboy.whatsapp : '');
    phone = phone.replace(/\D/g, '');
    if (phone.length === 10 || phone.length === 11) {
        phone = '55' + phone;
    }

    let msg = `*${settings.nomeEmpresa.toUpperCase()}*\n`;
    msg += `*Comprovante de Venda - Nº ${sale.id}*\n`;
    msg += `*Data:* ${formatDate(sale.data)}\n`;
    msg += `*Cliente:* ${sale.motoboyNome} ${sale.motoboyPlaca ? `(Placa: ${sale.motoboyPlaca})` : ''}\n\n`;
    
    msg += `*ITENS ADQUIRIDOS:*\n`;
    sale.itens.forEach(it => {
        msg += `• ${it.qtd}x ${it.nome} - ${formatCurrency(it.total)}\n`;
    });

    msg += `\n*TOTAL DA COMPRA:* ${formatCurrency(sale.total)}\n`;
    msg += `*Forma:* ${sale.tipoPagamento === 'a_prazo' ? 'Registrado na Conta a Prazo' : 'Pago à Vista'}\n`;
    
    if (motoboy && sale.tipoPagamento === 'a_prazo') {
        msg += `*Saldo Devedor Atual:* ${formatCurrency(motoboy.saldoDevedor)}\n`;
    }

    msg += `\n*Chave PIX:* ${settings.chavePix} (${settings.tipoPix})\n`;
    msg += `\n_Agradecemos a sua preferência!_`;

    const encodedMsg = encodeURIComponent(msg);
    const waUrl = phone ? `https://api.whatsapp.com/send?phone=${phone}&text=${encodedMsg}` : `https://api.whatsapp.com/send?text=${encodedMsg}`;
    window.open(waUrl, '_blank');
}

/* ==========================================================================
   Módulo Gestão de Motoboys
   ========================================================================== */
function initMotoboysModule() {
    const searchInput = document.getElementById('search-motoboys-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            renderMotoboysTable(e.target.value);
        });
    }

    const form = document.getElementById('form-motoboy');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            saveMotoboyFromForm();
        });
    }

    const formPayment = document.getElementById('form-payment');
    if (formPayment) {
        formPayment.addEventListener('submit', (e) => {
            e.preventDefault();
            savePaymentFromForm();
        });
    }
}

function renderMotoboysTable(searchTerm = '') {
    const tbody = document.getElementById('motoboys-table-tbody');
    if (!tbody) return;

    let motoboys = window.db.getMotoboys();

    if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        motoboys = motoboys.filter(m =>
            (m.nome && m.nome.toLowerCase().includes(q)) ||
            (m.apelido && m.apelido.toLowerCase().includes(q)) ||
            (m.placa && m.placa.toLowerCase().includes(q)) ||
            (m.whatsapp && m.whatsapp.includes(q)) ||
            (m.cpf && m.cpf.includes(q)) ||
            (m.email && m.email.toLowerCase().includes(q)) ||
            (m.endereco && m.endereco.toLowerCase().includes(q))
        );
    }

    if (motoboys.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 30px; color: var(--text-muted);">Nenhum motoboy encontrado.</td></tr>`;
        return;
    }

    const isAdmin = appState.currentUser?.role === 'admin';

    tbody.innerHTML = motoboys.map(m => {
        const saldo = Number(m.saldoDevedor) || 0;
        const limite = Number(m.limiteCredito) || 0;
        const hasDebt = saldo > 0;

        return `
            <tr>
                <td>
                    <div style="font-weight: 700; color: #fff;">${window.security.sanitizeHTML(m.nome)}</div>
                    <div style="font-size: 11px; color: var(--brand-primary);">${m.apelido ? `Apelido: ${window.security.sanitizeHTML(m.apelido)}` : 'Sem apelido'}</div>
                </td>
                <td>
                    <span class="plate-badge">${window.security.sanitizeHTML(m.placa || '---')}</span>
                    <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${window.security.sanitizeHTML(m.modeloMoto || 'Não informado')}</div>
                </td>
                <td>
                    <div>${window.security.sanitizeHTML(m.whatsapp || '---')}</div>
                    <div style="font-size: 10px; color: var(--text-muted);">CPF: ${window.security.sanitizeHTML(m.cpf || '---')}</div>
                </td>
                <td>
                    <div style="font-weight: 800; font-size: 14px; color: ${hasDebt ? 'var(--color-danger)' : 'var(--color-success)'};">
                        ${formatCurrency(saldo)}
                    </div>
                </td>
                <td>${formatCurrency(limite)}</td>
                <td>
                    <span class="status-pill ${hasDebt ? 'pendente' : 'pago'}">
                        ${hasDebt ? '⏳ Em Débito' : '✓ Em Dia'}
                    </span>
                </td>
                <td class="actions-cell">
                    <button class="btn-icon" title="Extrato & Histórico" onclick="openMotoboyStatement('${m.id}')">
                        Extrato
                    </button>
                    ${hasDebt ? `
                        <button class="btn-icon" style="color: var(--color-success); font-weight: bold;" title="Receber Pagamento / Quitar" onclick="openPaymentModal('${m.id}')">
                            Quitar
                        </button>
                        <button class="btn-icon wa" title="Enviar Cobrança WhatsApp" onclick="sendMotoboyDebtWhatsApp('${m.id}')">
                            Cobrar
                        </button>
                    ` : ''}
                    <button class="btn-icon" title="Editar" onclick="openEditMotoboyModal('${m.id}')">
                        Editar
                    </button>
                    ${isAdmin ? `
                        <button class="btn-icon" style="color: var(--color-danger);" title="Excluir" onclick="deleteMotoboy('${m.id}')">
                            Excluir
                        </button>
                    ` : ''}
                </td>
            </tr>
        `;
    }).join('');
}

function openNewMotoboyModal() {
    const form = document.getElementById('form-motoboy');
    if (form) form.reset();
    document.getElementById('motoboy-id').value = '';
    document.getElementById('modal-motoboy-title').innerText = 'Cadastrar Novo Motoboy';
    document.getElementById('modal-motoboy').classList.add('active');
}

function openEditMotoboyModal(id) {
    const m = window.db.getMotoboyById(id);
    if (!m) return;

    document.getElementById('motoboy-id').value = m.id;
    document.getElementById('motoboy-nome').value = m.nome || '';
    document.getElementById('motoboy-apelido').value = m.apelido || '';
    document.getElementById('motoboy-whatsapp').value = m.whatsapp || '';
    document.getElementById('motoboy-placa').value = m.placa || '';
    document.getElementById('motoboy-modelo').value = m.modeloMoto || '';
    document.getElementById('motoboy-cpf').value = m.cpf || '';
    document.getElementById('motoboy-limite').value = m.limiteCredito || 350;
    document.getElementById('motoboy-obs').value = m.observacao || '';

    document.getElementById('modal-motoboy-title').innerText = 'Editar Cadastro de Motoboy';
    document.getElementById('modal-motoboy').classList.add('active');
}

function saveMotoboyFromForm() {
    const id = document.getElementById('motoboy-id').value;
    const rawNome = document.getElementById('motoboy-nome').value.trim();
    if (!rawNome) {
        alert('Por favor, informe o nome do motoboy.');
        return;
    }

    const motoboyData = {
        id: id || undefined,
        nome: window.security.sanitizeHTML(rawNome),
        apelido: window.security.sanitizeHTML(document.getElementById('motoboy-apelido').value.trim()),
        whatsapp: window.security.sanitizeHTML(document.getElementById('motoboy-whatsapp').value.trim()),
        placa: window.security.sanitizeHTML(document.getElementById('motoboy-placa').value.trim().toUpperCase()),
        modeloMoto: window.security.sanitizeHTML(document.getElementById('motoboy-modelo').value.trim()),
        cpf: window.security.sanitizeHTML(document.getElementById('motoboy-cpf').value.trim()),
        limiteCredito: Number(document.getElementById('motoboy-limite').value) || 350,
        observacao: window.security.sanitizeHTML(document.getElementById('motoboy-obs').value.trim())
    };

    window.db.saveMotoboy(motoboyData);
    window.security.logAudit(id ? 'EDITAR_MOTOBOY' : 'CRIAR_MOTOBOY', { nome: motoboyData.nome, placa: motoboyData.placa });

    closeModal('modal-motoboy');
    renderMotoboysTable();
    updateMotoboySelector();
}

function deleteMotoboy(id) {
    if (appState.currentUser?.role !== 'admin') {
        alert('Apenas o Administrador pode excluir cadastros.');
        return;
    }

    const m = window.db.getMotoboyById(id);
    if (!m) return;

    if (m.saldoDevedor > 0) {
        if (!confirm(`Atenção: O motoboy ${m.nome} possui saldo devedor de ${formatCurrency(m.saldoDevedor)}. Deseja realmente excluí-lo?`)) {
            return;
        }
    } else {
        if (!confirm(`Deseja realmente remover o cadastro de ${m.nome}?`)) {
            return;
        }
    }

    window.db.deleteMotoboy(id);
    window.security.logAudit('EXCLUIR_MOTOBOY', { id, nome: m.nome });
    renderMotoboysTable();
    updateMotoboySelector();
}

/* Extrato e Quitação de Motoboy */
function openMotoboyStatement(motoboyId) {
    const m = window.db.getMotoboyById(motoboyId);
    if (!m) return;

    const sales = window.db.getSales().filter(s => s.motoboyId === motoboyId);
    const payments = window.db.getPayments().filter(p => p.motoboyId === motoboyId);

    document.getElementById('stmt-motoboy-nome').innerText = `${m.nome} ${m.apelido ? `(${m.apelido})` : ''}`;
    document.getElementById('stmt-motoboy-placa').innerText = m.placa || 'Sem placa';
    document.getElementById('stmt-motoboy-saldo').innerText = formatCurrency(m.saldoDevedor);

    const tbodySales = document.getElementById('stmt-sales-tbody');
    if (tbodySales) {
        if (sales.length === 0) {
            tbodySales.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 16px;">Nenhuma compra registrada.</td></tr>`;
        } else {
            tbodySales.innerHTML = sales.map(s => `
                <tr>
                    <td><strong>${window.security.sanitizeHTML(s.id)}</strong></td>
                    <td>${formatDate(s.data)}</td>
                    <td>${(s.itens || []).map(i => `${i.qtd}x ${window.security.sanitizeHTML(i.nome)} (${formatCurrency(i.precoUnitario || 0)})`).join('<br>')}</td>
                    <td><strong>${formatCurrency(s.total)}</strong></td>
                    <td>
                        <span class="status-pill ${s.status === 'pago' ? 'pago' : 'pendente'}">
                            ${s.status === 'pago' ? 'Pago' : 'Na Conta'}
                        </span>
                    </td>
                    <td class="actions-cell">
                        <button class="btn-icon" style="width: auto; padding: 3px 8px; font-size: 11px; margin-right: 4px;" title="Alterar itens, quantidade ou valor desta venda" onclick="openEditSaleModal('${s.id}')">
                            Editar
                        </button>
                        <button class="btn-icon" style="width: auto; padding: 3px 8px; font-size: 11px; color: var(--color-danger);" title="Excluir venda e retornar estoque" onclick="deleteSaleFromStatement('${s.id}', '${m.id}')">
                            Excluir
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    }

    const tbodyPay = document.getElementById('stmt-payments-tbody');
    if (tbodyPay) {
        if (payments.length === 0) {
            tbodyPay.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 16px;">Nenhum pagamento registrado.</td></tr>`;
        } else {
            tbodyPay.innerHTML = payments.map(p => `
                <tr>
                    <td>${formatDate(p.data)}</td>
                    <td style="color: var(--color-success); font-weight: 700;">+ ${formatCurrency(p.valor)}</td>
                    <td>${window.security.sanitizeHTML(p.formaPagamento.toUpperCase())}</td>
                    <td>${window.security.sanitizeHTML(p.observacao || '---')}</td>
                    <td class="actions-cell">
                        <button class="btn-icon" style="width: auto; padding: 3px 8px; font-size: 11px; color: var(--color-danger);" title="Excluir este pagamento e reverter o saldo" onclick="deletePaymentFromStatement('${p.id}', '${m.id}')">
                            Excluir
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    }

    const btnPay = document.getElementById('stmt-btn-quitar');
    if (btnPay) {
        btnPay.onclick = () => {
            closeModal('modal-statement');
            openPaymentModal(m.id);
        };
    }

    const btnWa = document.getElementById('stmt-btn-whatsapp');
    if (btnWa) {
        btnWa.onclick = () => sendMotoboyDebtWhatsApp(m.id);
    }

    document.getElementById('modal-statement').classList.add('active');
}

/* ==========================================================================
   Módulo de Edição e Cancelamento de Vendas Registradas
   ========================================================================== */
let currentEditingSale = null;

function openEditSaleModal(saleId) {
    const sale = window.db.getSaleById(saleId);
    if (!sale) {
        alert('Venda não encontrada.');
        return;
    }
    currentEditingSale = JSON.parse(JSON.stringify(sale)); // clone profundo

    document.getElementById('edit-sale-id').value = sale.id;
    document.getElementById('edit-sale-title').innerText = `Editar Venda: ${sale.id}`;
    document.getElementById('edit-sale-motoboy-nome').innerText = sale.motoboyNome || (sale.motoboyId ? 'Motoboy' : 'Cliente Balcão');
    document.getElementById('edit-sale-data-badge').innerText = `Data: ${formatDate(sale.data)}`;
    
    const tipoBadge = document.getElementById('edit-sale-tipo-badge');
    if (tipoBadge) {
        tipoBadge.innerText = sale.tipoPagamento === 'a_prazo' ? 'Conta Fiado (Motoboy)' : (sale.tipoPagamento || 'À Vista').toUpperCase();
        tipoBadge.className = `status-pill ${sale.status === 'pago' ? 'pago' : 'pendente'}`;
    }

    document.getElementById('edit-sale-desconto').value = Number(sale.desconto) || 0;

    renderEditSaleItems();
    recalculateEditSaleTotal();

    document.getElementById('modal-edit-sale').classList.add('active');
}

function renderEditSaleItems() {
    const tbody = document.getElementById('edit-sale-items-tbody');
    if (!tbody || !currentEditingSale) return;

    const allProducts = window.db.getProducts();

    if (!currentEditingSale.itens || currentEditingSale.itens.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 16px;">Nenhum item nesta venda. Clique no botão acima para adicionar peças.</td></tr>`;
        return;
    }

    tbody.innerHTML = currentEditingSale.itens.map((item, index) => {
        const itemTotal = (Number(item.qtd) || 1) * (Number(item.precoUnitario) || 0);

        const optionsHtml = allProducts.map(p => {
            const isSelected = p.id === item.produtoId ? 'selected' : '';
            return `<option value="${p.id}" ${isSelected}>${window.security.sanitizeHTML(p.nome)} (Estoque: ${p.estoque})</option>`;
        }).join('');

        return `
            <tr data-item-index="${index}">
                <td>
                    <select class="select-control" style="font-size: 13px; font-weight: 600;" onchange="onEditSaleProductChange(${index}, this.value)">
                        <option value="">${item.nome ? window.security.sanitizeHTML(item.nome) : '-- Selecione a Peça --'}</option>
                        ${optionsHtml}
                    </select>
                </td>
                <td style="text-align: center;">
                    <input type="number" min="1" step="1" class="input-control" style="text-align: center; font-weight: 700; width: 75px; padding: 4px 6px;" value="${item.qtd}" oninput="onEditSaleQuantityChange(${index}, this.value)">
                </td>
                <td style="text-align: right;">
                    <input type="number" min="0" step="0.01" class="input-control" style="text-align: right; font-weight: 700; width: 110px; padding: 4px 6px; color: #b45309;" value="${Number(item.precoUnitario || 0).toFixed(2)}" oninput="onEditSalePriceChange(${index}, this.value)">
                </td>
                <td style="text-align: right; font-weight: 800; color: var(--text-primary); font-size: 14px;">
                    ${formatCurrency(itemTotal)}
                </td>
                <td style="text-align: center;">
                    <button type="button" class="btn-icon" style="color: var(--color-danger); font-size: 14px;" title="Remover esta peça" onclick="removeEditSaleItem(${index})">
                        ✕
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function onEditSaleProductChange(index, productId) {
    if (!currentEditingSale || !currentEditingSale.itens[index]) return;
    const p = window.db.getProducts().find(prod => prod.id === productId);
    if (p) {
        currentEditingSale.itens[index].produtoId = p.id;
        currentEditingSale.itens[index].nome = p.nome;
        currentEditingSale.itens[index].codigo = p.codigo || '';
        currentEditingSale.itens[index].categoria = p.categoria || 'Geral';
        currentEditingSale.itens[index].precoCusto = Number(p.precoCusto) || 0;
        if (!currentEditingSale.itens[index].precoModificado) {
            currentEditingSale.itens[index].precoUnitario = (currentEditingSale.motoboyId ? Number(p.precoMotoboy || p.precoVenda) : Number(p.precoVenda)) || 0;
        }
    }
    renderEditSaleItems();
    recalculateEditSaleTotal();
}

function onEditSaleQuantityChange(index, qtyVal) {
    if (!currentEditingSale || !currentEditingSale.itens[index]) return;
    const qty = Math.max(1, parseInt(qtyVal, 10) || 1);
    currentEditingSale.itens[index].qtd = qty;
    renderEditSaleItems();
    recalculateEditSaleTotal();
}

function onEditSalePriceChange(index, priceVal) {
    if (!currentEditingSale || !currentEditingSale.itens[index]) return;
    const price = Math.max(0, parseFloat(priceVal) || 0);
    currentEditingSale.itens[index].precoUnitario = price;
    currentEditingSale.itens[index].precoModificado = true;
    renderEditSaleItems();
    recalculateEditSaleTotal();
}

function removeEditSaleItem(index) {
    if (!currentEditingSale || !currentEditingSale.itens) return;
    currentEditingSale.itens.splice(index, 1);
    renderEditSaleItems();
    recalculateEditSaleTotal();
}

function addEmptyItemToEditSale() {
    if (!currentEditingSale) return;
    if (!currentEditingSale.itens) currentEditingSale.itens = [];
    const products = window.db.getProducts();
    const firstProduct = products[0] || { id: '', nome: 'Nova Peça', precoVenda: 0, precoMotoboy: 0, precoCusto: 0 };
    currentEditingSale.itens.push({
        produtoId: firstProduct.id,
        nome: firstProduct.nome,
        codigo: firstProduct.codigo || '',
        categoria: firstProduct.categoria || 'Geral',
        qtd: 1,
        precoUnitario: (currentEditingSale.motoboyId ? Number(firstProduct.precoMotoboy || firstProduct.precoVenda) : Number(firstProduct.precoVenda)) || 0,
        precoCusto: Number(firstProduct.precoCusto) || 0
    });
    renderEditSaleItems();
    recalculateEditSaleTotal();
}

function recalculateEditSaleTotal() {
    if (!currentEditingSale) return;
    const subtotal = (currentEditingSale.itens || []).reduce((acc, i) => acc + ((Number(i.qtd) || 0) * (Number(i.precoUnitario) || 0)), 0);
    const desconto = Math.max(0, parseFloat(document.getElementById('edit-sale-desconto')?.value) || 0);
    const total = Math.max(0, subtotal - desconto);

    currentEditingSale.subtotal = subtotal;
    currentEditingSale.desconto = desconto;
    currentEditingSale.total = total;

    const display = document.getElementById('edit-sale-total-display');
    if (display) display.innerText = formatCurrency(total);
}

function saveEditedSale() {
    if (!currentEditingSale) return;
    if (!currentEditingSale.itens || currentEditingSale.itens.length === 0) {
        alert('A venda precisa conter ao menos uma peça.');
        return;
    }

    try {
        window.db.updateSale(currentEditingSale.id, currentEditingSale);
        window.security.logAudit('EDITAR_VENDA_CONCLUIDA', { saleId: currentEditingSale.id, total: currentEditingSale.total });
        closeModal('modal-edit-sale');
        alert(`Venda ${currentEditingSale.id} atualizada com sucesso!`);
        
        renderMotoboysTable();
        renderFinancialView();
        renderStockTable();
        updateMotoboySelector();
        if (currentEditingSale.motoboyId) {
            openMotoboyStatement(currentEditingSale.motoboyId);
        }
    } catch (e) {
        alert('Erro ao salvar alterações da venda: ' + e.message);
    }
}

function deleteSaleFromEditModal() {
    if (!currentEditingSale) return;
    if (!confirm(`Deseja realmente EXCLUIR e CANCELAR a venda ${currentEditingSale.id}?\n\nOs produtos retornarão ao estoque e o saldo devedor do motoboy será recalculado automaticamente.`)) {
        return;
    }

    try {
        const motoboyId = currentEditingSale.motoboyId;
        window.db.deleteSale(currentEditingSale.id);
        window.security.logAudit('EXCLUIR_VENDA', { saleId: currentEditingSale.id });
        closeModal('modal-edit-sale');
        alert(`Venda ${currentEditingSale.id} excluída com sucesso!`);

        renderMotoboysTable();
        renderFinancialView();
        renderStockTable();
        updateMotoboySelector();
        if (motoboyId) {
            openMotoboyStatement(motoboyId);
        }
    } catch (e) {
        alert('Erro ao excluir venda: ' + e.message);
    }
}

function deleteSaleFromStatement(saleId, motoboyId) {
    if (!confirm(`Deseja realmente EXCLUIR e CANCELAR a venda ${saleId}?\n\nOs produtos retornarão ao estoque e a conta do motoboy será atualizada.`)) {
        return;
    }

    try {
        window.db.deleteSale(saleId);
        window.security.logAudit('EXCLUIR_VENDA_EXTRATO', { saleId, motoboyId });
        alert(`Venda ${saleId} excluída com sucesso!`);

        renderMotoboysTable();
        renderFinancialView();
        renderStockTable();
        updateMotoboySelector();
        if (motoboyId) {
            openMotoboyStatement(motoboyId);
        }
    } catch (e) {
        alert('Erro ao excluir venda: ' + e.message);
    }
}

function deletePaymentFromStatement(paymentId, motoboyId) {
    if (!confirm(`Deseja realmente EXCLUIR este pagamento?\n\nO valor será reincluído no saldo devedor do motoboy.`)) {
        return;
    }

    try {
        window.db.deletePayment(paymentId);
        window.security.logAudit('EXCLUIR_PAGAMENTO_EXTRATO', { paymentId, motoboyId });
        alert('Pagamento excluído e saldo restaurado com sucesso!');

        renderMotoboysTable();
        renderFinancialView();
        updateMotoboySelector();
        if (motoboyId) {
            openMotoboyStatement(motoboyId);
        }
    } catch (e) {
        alert('Erro ao excluir pagamento: ' + e.message);
    }
}

function openPaymentModal(motoboyId) {
    const m = window.db.getMotoboyById(motoboyId);
    if (!m) return;

    document.getElementById('pay-motoboy-id').value = m.id;
    document.getElementById('pay-motoboy-nome').innerText = `${m.nome} (Placa: ${m.placa || 'S/N'})`;
    document.getElementById('pay-saldo-atual').innerText = formatCurrency(m.saldoDevedor);
    document.getElementById('pay-valor').value = m.saldoDevedor || '';
    document.getElementById('pay-obs').value = '';

    document.getElementById('modal-payment').classList.add('active');
}

function savePaymentFromForm() {
    const motoboyId = document.getElementById('pay-motoboy-id').value;
    const valor = Number(document.getElementById('pay-valor').value);
    const forma = document.getElementById('pay-forma').value;
    const obs = window.security.sanitizeHTML(document.getElementById('pay-obs').value.trim());

    if (isNaN(valor) || valor <= 0) {
        alert('Informe um valor válido para o pagamento.');
        return;
    }

    try {
        const payment = window.db.registerPayment(motoboyId, valor, forma, obs);
        window.security.logAudit('RECEBER_PAGAMENTO_QUITACAO', { motoboyId, valor, forma });
        closeModal('modal-payment');
        alert(`Pagamento de ${formatCurrency(valor)} registrado com sucesso!`);
        renderMotoboysTable();
        renderFinancialView();
        updateMotoboySelector();
    } catch (e) {
        alert('Erro ao registrar pagamento: ' + e.message);
    }
}

function sendMotoboyDebtWhatsApp(motoboyId) {
    const m = window.db.getMotoboyById(motoboyId);
    if (!m) return;

    const settings = window.db.getSettings();
    const sales = window.db.getSales().filter(s => s.motoboyId === motoboyId && s.status === 'pendente');

    let phone = m.whatsapp ? m.whatsapp.replace(/\D/g, '') : '';
    if (phone.length === 10 || phone.length === 11) {
        phone = '55' + phone;
    }

    let msg = `*${settings.nomeEmpresa.toUpperCase()}*\n`;
    msg += `Olá, *${m.nome}* ${m.apelido ? `(${m.apelido})` : ''}!\n\n`;
    msg += `Segue o resumo da sua conta de peças:\n\n`;
    
    if (sales.length > 0) {
        msg += `*Compras em Aberto:*\n`;
        sales.forEach(s => {
            msg += `• ${formatDate(s.data)} - ${formatCurrency(s.total)}\n`;
        });
        msg += `\n`;
    }

    msg += `*Saldo Devedor Total:* ${formatCurrency(m.saldoDevedor)}\n\n`;
    msg += `*Chave PIX:* ${settings.chavePix} (${settings.tipoPix})\n\n`;
    msg += `Qualquer dúvida estamos à disposição!`;

    const encodedMsg = encodeURIComponent(msg);
    const waUrl = phone ? `https://api.whatsapp.com/send?phone=${phone}&text=${encodedMsg}` : `https://api.whatsapp.com/send?text=${encodedMsg}`;
    window.open(waUrl, '_blank');
}

/* ==========================================================================
   Módulo Estoque & Peças
   ========================================================================== */
function initStockModule() {
    const searchInput = document.getElementById('search-stock-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            renderStockTable(e.target.value);
        });
    }

    const form = document.getElementById('form-product');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            saveProductFromForm();
        });
    }
}

function renderStockTable(searchTerm = '') {
    const tbody = document.getElementById('stock-table-tbody');
    if (!tbody) return;

    let products = window.db.getProducts();

    if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        products = products.filter(p =>
            (p.nome && p.nome.toLowerCase().includes(q)) ||
            (p.codigo && p.codigo.toLowerCase().includes(q)) ||
            (p.categoria && p.categoria.toLowerCase().includes(q))
        );
    }

    if (products.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; padding: 30px; color: var(--text-muted);">Nenhuma peça encontrada.</td></tr>`;
        return;
    }

    const isAdmin = appState.currentUser?.role === 'admin';

    tbody.innerHTML = products.map(p => {
        const estoque = Number(p.estoque) || 0;
        const estoqueMin = Number(p.estoqueMinimo) || 5;
        let stockBadge = `<span class="stock-badge ok">${estoque} ${p.unidade || 'UN'}</span>`;

        if (estoque === 0) {
            stockBadge = `<span class="stock-badge out">0 - Esgotado</span>`;
        } else if (estoque <= estoqueMin) {
            stockBadge = `<span class="stock-badge low">${estoque} (Baixo)</span>`;
        }

        return `
            <tr>
                <td><strong style="color: var(--text-secondary);">${window.security.sanitizeHTML(p.codigo || 'S/N')}</strong></td>
                <td>
                    <div style="font-weight: 700; color: var(--text-primary);">${window.security.sanitizeHTML(p.nome)}</div>
                </td>
                <td><span style="font-size: 11px; font-weight: 600; color: var(--brand-primary-dark);">${window.security.sanitizeHTML(p.categoria || 'Geral')}</span></td>
                ${isAdmin ? `<td>${formatCurrency(p.precoCusto)}</td>` : '<td class="admin-only"></td>'}
                <td><strong>${formatCurrency(p.precoVenda)}</strong></td>
                <td style="color: #b45309; font-weight: 800;">${formatCurrency(p.precoMotoboy || p.precoVenda)}</td>
                <td>${stockBadge}</td>
                <td class="actions-cell">
                    <button class="btn-icon" style="width: auto; padding: 2px 6px; font-size: 11px;" title="Adicionar Estoque (+5)" onclick="quickAddStock('${p.id}', 5)">
                        +5 un
                    </button>
                    ${isAdmin ? `
                        <button class="btn-icon" style="width: auto; padding: 2px 6px; font-size: 11px;" title="Editar Peça" onclick="openEditProductModal('${p.id}')">
                            Editar
                        </button>
                        <button class="btn-icon" style="width: auto; padding: 2px 6px; font-size: 11px; color: var(--color-danger);" title="Excluir" onclick="deleteProduct('${p.id}')">
                            Excluir
                        </button>
                    ` : ''}
                </td>
            </tr>
        `;
    }).join('');
}

function openNewProductModal() {
    if (appState.currentUser?.role !== 'admin') {
        alert('Apenas o Administrador pode cadastrar novas peças.');
        return;
    }

    const form = document.getElementById('form-product');
    if (form) form.reset();
    document.getElementById('product-id').value = '';
    document.getElementById('modal-product-title').innerText = 'Cadastrar Nova Peça';
    document.getElementById('modal-product').classList.add('active');
}

function openEditProductModal(id) {
    if (appState.currentUser?.role !== 'admin') {
        alert('Apenas o Administrador pode editar peças.');
        return;
    }

    const products = window.db.getProducts();
    const p = products.find(prod => prod.id === id);
    if (!p) return;

    document.getElementById('product-id').value = p.id;
    document.getElementById('product-codigo').value = p.codigo || '';
    document.getElementById('product-nome').value = p.nome || '';
    document.getElementById('product-categoria').value = p.categoria || 'Óleos & Lubrificantes';
    document.getElementById('product-custo').value = p.precoCusto || 0;
    document.getElementById('product-venda').value = p.precoVenda || 0;
    document.getElementById('product-motoboy').value = p.precoMotoboy || 0;
    document.getElementById('product-estoque').value = p.estoque || 0;
    document.getElementById('product-estoque-min').value = p.estoqueMinimo || 5;
    document.getElementById('product-unidade').value = p.unidade || 'UN';

    document.getElementById('modal-product-title').innerText = 'Editar Peça / Produto';
    document.getElementById('modal-product').classList.add('active');
}

function saveProductFromForm() {
    if (appState.currentUser?.role !== 'admin') {
        alert('Apenas o Administrador pode salvar peças.');
        return;
    }

    const id = document.getElementById('product-id').value;
    const rawNome = document.getElementById('product-nome').value.trim();
    if (!rawNome) {
        alert('Informe o nome da peça.');
        return;
    }

    const prodData = {
        id: id || undefined,
        codigo: window.security.sanitizeHTML(document.getElementById('product-codigo').value.trim()),
        nome: window.security.sanitizeHTML(rawNome),
        categoria: document.getElementById('product-categoria').value,
        precoCusto: Number(document.getElementById('product-custo').value) || 0,
        precoVenda: Number(document.getElementById('product-venda').value) || 0,
        precoMotoboy: Number(document.getElementById('product-motoboy').value) || 0,
        estoque: Number(document.getElementById('product-estoque').value) || 0,
        estoqueMinimo: Number(document.getElementById('product-estoque-min').value) || 5,
        unidade: window.security.sanitizeHTML(document.getElementById('product-unidade').value || 'UN')
    };

    window.db.saveProduct(prodData);
    window.security.logAudit(id ? 'EDITAR_PRODUTO' : 'CRIAR_PRODUTO', { nome: prodData.nome, precoVenda: prodData.precoVenda });

    closeModal('modal-product');
    renderStockTable();
    renderPDVCatalog();
}

function quickAddStock(productId, delta) {
    window.db.updateStock(productId, delta);
    window.security.logAudit('AJUSTE_RAPIDO_ESTOQUE', { productId, delta });
    renderStockTable();
    renderPDVCatalog();
}

function deleteProduct(id) {
    if (appState.currentUser?.role !== 'admin') {
        alert('Apenas o Administrador pode excluir peças.');
        return;
    }

    if (!confirm('Deseja realmente remover esta peça do catálogo?')) return;
    window.db.deleteProduct(id);
    window.security.logAudit('EXCLUIR_PRODUTO', { id });
    renderStockTable();
    renderPDVCatalog();
}

/* ==========================================================================
   Módulo Financeiro, Lucro Real (DRE) & Relatórios de Contas a Receber
   ========================================================================== */
appState.finPeriod = 'all';
let debtorFilterQuery = '';

function initFinancialModule() {
    // Inicialização do módulo financeiro
}

function changeFinPeriod(period) {
    appState.finPeriod = period;
    document.querySelectorAll('.fin-period-btn').forEach(btn => {
        if (btn.getAttribute('data-period') === period) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    renderFinancialView();
}

function filterDebtorsTable(query) {
    debtorFilterQuery = (query || '').trim().toLowerCase();
    renderDebtorsTableOnly();
}

function getFinancialDataForPeriod(period) {
    const allSales = window.db.getSales();
    const allPayments = window.db.getPayments();
    const products = window.db.getProducts();
    const now = new Date();

    let filteredSales = allSales;
    let filteredPayments = allPayments;

    if (period === 'today') {
        const todayStr = now.toISOString().slice(0, 10);
        filteredSales = allSales.filter(s => s.data && s.data.startsWith(todayStr));
        filteredPayments = allPayments.filter(p => p.data && p.data.startsWith(todayStr));
    } else if (period === '7days') {
        const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
        filteredSales = allSales.filter(s => new Date(s.data) >= sevenDaysAgo);
        filteredPayments = allPayments.filter(p => new Date(p.data) >= sevenDaysAgo);
    } else if (period === 'month') {
        const currentMonthPrefix = now.toISOString().slice(0, 7);
        filteredSales = allSales.filter(s => s.data && s.data.startsWith(currentMonthPrefix));
        filteredPayments = allPayments.filter(p => p.data && p.data.startsWith(currentMonthPrefix));
    }

    // Cálculos de Lucro e CMV
    let totalFaturamento = 0;
    let totalCusto = 0;
    const productStats = {};

    filteredSales.forEach(sale => {
        totalFaturamento += Number(sale.total) || 0;
        if (Array.isArray(sale.itens)) {
            sale.itens.forEach(item => {
                const prodRef = products.find(p => p.id === item.produtoId);
                const custoUnit = Number(item.precoCusto) || (prodRef ? Number(prodRef.precoCusto) : 0) || 0;
                const qtd = Number(item.qtd) || 1;
                const faturamentoItem = Number(item.total) || (Number(item.precoUnit) * qtd) || 0;
                const custoItem = custoUnit * qtd;

                totalCusto += custoItem;

                const prodKey = item.produtoId || item.nome;
                if (!productStats[prodKey]) {
                    productStats[prodKey] = {
                        id: item.produtoId,
                        nome: item.nome,
                        categoria: item.categoria || (prodRef ? prodRef.categoria : 'Geral'),
                        qtd: 0,
                        faturamento: 0,
                        custo: 0,
                        lucro: 0
                    };
                }
                productStats[prodKey].qtd += qtd;
                productStats[prodKey].faturamento += faturamentoItem;
                productStats[prodKey].custo += custoItem;
                productStats[prodKey].lucro += (faturamentoItem - custoItem);
            });
        }
    });

    const lucroBruto = totalFaturamento - totalCusto;
    const margemPercentual = totalFaturamento > 0 ? ((lucroBruto / totalFaturamento) * 100) : 0;

    // Total em Caixa (Vendas à Vista + Quitações de Contas)
    const vendasAVista = filteredSales.filter(s => s.tipoPagamento === 'a_vista').reduce((acc, s) => acc + (Number(s.total) || 0), 0);
    const quitacoesRecebidas = filteredPayments.reduce((acc, p) => acc + (Number(p.valor) || 0), 0);
    const totalRecebidoCaixa = vendasAVista + quitacoesRecebidas;

    // Total a Receber Geral (Saldo Devedor dos Motoboys)
    const motoboys = window.db.getMotoboys();
    const devedores = motoboys.filter(m => (Number(m.saldoDevedor) || 0) > 0);
    const totalReceberGeral = devedores.reduce((acc, m) => acc + (Number(m.saldoDevedor) || 0), 0);

    const ticketMedio = filteredSales.length > 0 ? (totalFaturamento / filteredSales.length) : 0;

    return {
        period,
        sales: filteredSales,
        payments: filteredPayments,
        totalFaturamento,
        totalCusto,
        lucroBruto,
        margemPercentual,
        totalRecebidoCaixa,
        vendasAVista,
        quitacoesRecebidas,
        totalReceberGeral,
        ticketMedio,
        devedores,
        productProfitList: Object.values(productStats).sort((a, b) => b.lucro - a.lucro)
    };
}

function renderFinancialView() {
    const data = getFinancialDataForPeriod(appState.finPeriod);

    // 1. Atualizar Cards Principais
    const elVendas = document.getElementById('fin-total-vendas');
    const elCusto = document.getElementById('fin-total-custo');
    const elLucro = document.getElementById('fin-lucro-bruto');
    const elMargem = document.getElementById('fin-margem-lucro');
    const elRecebido = document.getElementById('fin-total-recebido');
    const elReceber = document.getElementById('fin-total-receber');
    const elTicket = document.getElementById('fin-ticket-medio');
    const elVendasDesc = document.getElementById('fin-vendas-desc');
    const elPedidosDesc = document.getElementById('fin-total-pedidos-desc');

    if (elVendas) elVendas.innerText = formatCurrency(data.totalFaturamento);
    if (elCusto) elCusto.innerText = formatCurrency(data.totalCusto);
    if (elLucro) elLucro.innerText = formatCurrency(data.lucroBruto);
    if (elMargem) {
        elMargem.innerText = `${data.margemPercentual.toFixed(1)}% margem`;
        elMargem.style.color = data.margemPercentual >= 0 ? '#34d399' : '#f87171';
    }
    if (elRecebido) elRecebido.innerText = formatCurrency(data.totalRecebidoCaixa);
    if (elReceber) elReceber.innerText = formatCurrency(data.totalReceberGeral);
    if (elTicket) elTicket.innerText = formatCurrency(data.ticketMedio);

    const periodNames = { all: 'Todo o Histórico', month: 'Este Mês', '7days': 'Últimos 7 Dias', today: 'Hoje' };
    if (elVendasDesc) elVendasDesc.innerText = `Vendas em ${periodNames[data.period] || 'Período'}`;
    if (elPedidosDesc) elPedidosDesc.innerText = `${data.sales.length} venda(s) registrada(s)`;

    // 2. Renderizar Curva Gráfica Financeira
    renderFinancialChart(data);

    // 3. Renderizar Tabela de Contas a Receber
    renderDebtorsTableOnly();

    // 4. Renderizar Tabela de Lucro por Produto
    renderProfitProductsTable(data.productProfitList);

    // 5. Renderizar Tabela de Pagamentos
    const tbodyPay = document.getElementById('fin-payments-tbody');
    if (tbodyPay) {
        if (data.payments.length === 0) {
            tbodyPay.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 20px; color: var(--text-muted);">Nenhum pagamento registrado neste período.</td></tr>`;
        } else {
            tbodyPay.innerHTML = data.payments.slice(0, 15).map(p => `
                <tr>
                    <td>${formatDate(p.data)}</td>
                    <td><strong>${window.security.sanitizeHTML(p.motoboyNome)}</strong></td>
                    <td style="color: var(--color-success); font-weight: 700;">+ ${formatCurrency(p.valor)}</td>
                    <td>${window.security.sanitizeHTML((p.formaPagamento || 'pix').toUpperCase())}</td>
                    <td>${window.security.sanitizeHTML(p.observacao || '---')}</td>
                </tr>
            `).join('');
        }
    }
}

/* ==========================================================================
   Gráfico de Curvas Financeiras (Chart.js)
   ========================================================================== */
let finChartInstance = null;

function renderFinancialChart(data) {
    const canvas = document.getElementById('fin-evolution-chart');
    if (!canvas || typeof Chart === 'undefined') return;

    const periodBadge = document.getElementById('fin-chart-period-badge');
    const periodNames = { all: 'Todo o Histórico', month: 'Mês Atual', '7days': 'Últimos 7 Dias', today: 'Hoje' };
    if (periodBadge) periodBadge.innerText = `Período: ${periodNames[data.period] || 'Geral'}`;

    const sales = data.sales || [];
    const products = window.db.getProducts();

    const timelineMap = {};

    if (data.period === 'today') {
        for (let h = 8; h <= 19; h++) {
            const label = `${String(h).padStart(2, '0')}:00`;
            timelineMap[label] = { label, faturamento: 0, custo: 0, lucro: 0, recebido: 0 };
        }
        sales.forEach(s => {
            const d = new Date(s.data);
            const hour = d.getHours();
            const label = `${String(hour).padStart(2, '0')}:00`;
            if (!timelineMap[label]) timelineMap[label] = { label, faturamento: 0, custo: 0, lucro: 0, recebido: 0 };
            
            const fat = Number(s.total) || 0;
            let custo = 0;
            if (Array.isArray(s.itens)) {
                s.itens.forEach(it => {
                    const prodRef = products.find(p => p.id === it.produtoId);
                    const cUnit = Number(it.precoCusto) || (prodRef ? Number(prodRef.precoCusto) : 0) || 0;
                    custo += cUnit * (Number(it.qtd) || 1);
                });
            }
            timelineMap[label].faturamento += fat;
            timelineMap[label].custo += custo;
            timelineMap[label].lucro += (fat - custo);
            if (s.tipoPagamento === 'a_vista') timelineMap[label].recebido += fat;
        });
    } else {
        if (data.period === '7days') {
            const now = new Date();
            for (let i = 6; i >= 0; i--) {
                const dayDate = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
                const label = dayDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
                const key = dayDate.toISOString().slice(0, 10);
                timelineMap[key] = { label, faturamento: 0, custo: 0, lucro: 0, recebido: 0 };
            }
        }

        sales.forEach(s => {
            if (!s.data) return;
            const key = s.data.slice(0, 10);
            const d = new Date(s.data);
            const label = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
            if (!timelineMap[key]) {
                timelineMap[key] = { label, faturamento: 0, custo: 0, lucro: 0, recebido: 0 };
            }

            const fat = Number(s.total) || 0;
            let custo = 0;
            if (Array.isArray(s.itens)) {
                s.itens.forEach(it => {
                    const prodRef = products.find(p => p.id === it.produtoId);
                    const cUnit = Number(it.precoCusto) || (prodRef ? Number(prodRef.precoCusto) : 0) || 0;
                    custo += cUnit * (Number(it.qtd) || 1);
                });
            }
            timelineMap[key].faturamento += fat;
            timelineMap[key].custo += custo;
            timelineMap[key].lucro += (fat - custo);
            if (s.tipoPagamento === 'a_vista') timelineMap[key].recebido += fat;
        });

        (data.payments || []).forEach(p => {
            if (!p.data) return;
            const key = p.data.slice(0, 10);
            if (timelineMap[key]) {
                timelineMap[key].recebido += Number(p.valor) || 0;
            }
        });
    }

    const sortedKeys = Object.keys(timelineMap).sort();
    const labels = sortedKeys.map(k => timelineMap[k].label || k);
    const faturamentoData = sortedKeys.map(k => timelineMap[k].faturamento);
    const custoData = sortedKeys.map(k => timelineMap[k].custo);
    const lucroData = sortedKeys.map(k => timelineMap[k].lucro);
    const recebidoData = sortedKeys.map(k => timelineMap[k].recebido);

    if (finChartInstance) {
        finChartInstance.destroy();
    }

    const ctx = canvas.getContext('2d');
    finChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label: 'Faturamento Bruto',
                    data: faturamentoData,
                    borderColor: '#ca8a04',
                    backgroundColor: 'rgba(202, 138, 4, 0.1)',
                    borderWidth: 3,
                    tension: 0.35,
                    fill: true,
                    pointBackgroundColor: '#ca8a04',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 7
                },
                {
                    label: 'Custo CMV (Peças)',
                    data: custoData,
                    borderColor: '#ea580c',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    tension: 0.35,
                    fill: false,
                    pointBackgroundColor: '#ea580c',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 1.5,
                    pointRadius: 3,
                    pointHoverRadius: 6
                },
                {
                    label: 'Lucro Líquido Real',
                    data: lucroData,
                    borderColor: '#16a34a',
                    backgroundColor: 'rgba(22, 163, 74, 0.15)',
                    borderWidth: 3,
                    tension: 0.35,
                    fill: true,
                    pointBackgroundColor: '#16a34a',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 8
                },
                {
                    label: 'Total Recebido em Caixa',
                    data: recebidoData,
                    borderColor: '#0284c7',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    tension: 0.35,
                    fill: false,
                    pointBackgroundColor: '#0284c7',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 1.5,
                    pointRadius: 3,
                    pointHoverRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: '#1e293b',
                        font: {
                            family: 'Inter, sans-serif',
                            size: 12,
                            weight: '600'
                        },
                        boxWidth: 14,
                        boxHeight: 14,
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    titleColor: '#ffffff',
                    bodyColor: '#f8fafc',
                    titleFont: { weight: 'bold', size: 13 },
                    bodyFont: { size: 12 },
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            return ` ${context.dataset.label}: ${formatCurrency(context.parsed.y)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(226, 232, 240, 0.7)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#475569',
                        font: { family: 'Inter, sans-serif', size: 11, weight: '600' }
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(226, 232, 240, 0.9)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#475569',
                        font: { family: 'Inter, sans-serif', size: 11, weight: '700' },
                        callback: function(value) {
                            return 'R$ ' + Number(value).toLocaleString('pt-BR');
                        }
                    }
                }
            }
        }
    });
}

function renderDebtorsTableOnly() {
    const tbodyDebtors = document.getElementById('fin-debtors-tbody');
    if (!tbodyDebtors) return;

    const motoboys = window.db.getMotoboys().filter(m => (Number(m.saldoDevedor) || 0) > 0);
    let filtered = motoboys;

    if (debtorFilterQuery) {
        filtered = motoboys.filter(m => {
            const nome = (m.nome || '').toLowerCase();
            const apelido = (m.apelido || '').toLowerCase();
            const placa = (m.placa || '').toLowerCase();
            const cpf = (m.cpf || '').toLowerCase();
            return nome.includes(debtorFilterQuery) || apelido.includes(debtorFilterQuery) || placa.includes(debtorFilterQuery) || cpf.includes(debtorFilterQuery);
        });
    }

    if (filtered.length === 0) {
        tbodyDebtors.innerHTML = motoboys.length === 0 ?
            `<tr><td colspan="8" style="text-align: center; padding: 28px; color: var(--color-success); font-weight: 700;">Nenhum débito pendente! Todos os motoboys estão com as contas em dia!</td></tr>` :
            `<tr><td colspan="8" style="text-align: center; padding: 20px; color: var(--text-muted);">Nenhum motoboy devedor encontrado com o termo informado.</td></tr>`;
        return;
    }

    tbodyDebtors.innerHTML = filtered.map(m => {
        const saldo = Number(m.saldoDevedor) || 0;
        const limite = Number(m.limiteCredito) || 0;
        const disp = Math.max(0, limite - saldo);

        return `
            <tr>
                <td>
                    <strong>${window.security.sanitizeHTML(m.nome)}</strong>
                    ${m.apelido ? `<div style="font-size: 11px; color: var(--brand-primary-dark); font-weight: 600;">${window.security.sanitizeHTML(m.apelido)}</div>` : ''}
                </td>
                <td><span style="font-family: monospace; font-size: 11px;">${window.security.sanitizeHTML(m.cpf || '---')}</span></td>
                <td><span class="plate-badge">${window.security.sanitizeHTML(m.placa || '---')}</span></td>
                <td>${window.security.sanitizeHTML(m.whatsapp || '---')}</td>
                <td style="color: var(--color-danger); font-size: 15px; font-weight: 800;">
                    ${formatCurrency(saldo)}
                </td>
                <td>${formatCurrency(limite)}</td>
                <td style="color: ${disp > 0 ? 'var(--color-success)' : 'var(--color-danger)'}; font-weight: 700;">
                    ${formatCurrency(disp)}
                </td>
                <td class="actions-cell">
                    <button class="btn btn-secondary" style="padding: 4px 10px; font-size: 11px;" onclick="openPaymentModal('${m.id}')" title="Dar baixa ou receber pagamento">
                        Quitar
                    </button>
                    <button class="btn btn-whatsapp" style="padding: 4px 10px; font-size: 11px;" onclick="sendMotoboyDebtWhatsApp('${m.id}')" title="Enviar cobrança via WhatsApp">
                        Cobrar
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function renderProfitProductsTable(productsList) {
    const tbody = document.getElementById('fin-profit-products-tbody');
    if (!tbody) return;

    if (!productsList || productsList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; padding: 24px; color: var(--text-muted);">Nenhuma venda com dados de produto registrada neste período.</td></tr>`;
        return;
    }

    tbody.innerHTML = productsList.map(item => {
        const precoMedio = item.qtd > 0 ? (item.faturamento / item.qtd) : 0;
        const custoMedio = item.qtd > 0 ? (item.custo / item.qtd) : 0;
        const margem = item.faturamento > 0 ? ((item.lucro / item.faturamento) * 100) : 0;

        return `
            <tr>
                <td><strong>${window.security.sanitizeHTML(item.nome)}</strong></td>
                <td><span class="stock-badge ok" style="font-size: 10px;">${window.security.sanitizeHTML(item.categoria)}</span></td>
                <td style="text-align: center; font-weight: 700;">${item.qtd} un</td>
                <td style="text-align: right;">${formatCurrency(precoMedio)}</td>
                <td style="text-align: right; color: var(--text-muted);">${formatCurrency(custoMedio)}</td>
                <td style="text-align: right; font-weight: 600;">${formatCurrency(item.faturamento)}</td>
                <td style="text-align: right; color: var(--color-danger);">${formatCurrency(item.custo)}</td>
                <td style="text-align: right; font-weight: 800; color: var(--color-success); font-size: 14px;">
                    + ${formatCurrency(item.lucro)}
                </td>
                <td style="text-align: center;">
                    <span class="badge-profit" style="color: ${margem >= 30 ? 'var(--color-success)' : (margem >= 0 ? '#b45309' : '#dc2626')};">
                        ${margem.toFixed(1)}%
                    </span>
                </td>
            </tr>
        `;
    }).join('');
}

/* ==========================================================================
   Relatórios para Impressão & Exportação PDF (Contas a Receber & DRE)
   ========================================================================== */
function printAccountsReceivableReport() {
    const settings = window.db.getSettings();
    const motoboys = window.db.getMotoboys().filter(m => (Number(m.saldoDevedor) || 0) > 0);
    const totalReceber = motoboys.reduce((acc, m) => acc + (Number(m.saldoDevedor) || 0), 0);
    const printArea = document.getElementById('financial-print-area');
    if (!printArea) return;

    printArea.innerHTML = `
        <div class="print-report-header">
            <div>
                <img src="assets/logo.png" alt="Logo Kairós" style="max-height: 48px; object-fit: contain; margin-bottom: 6px;">
                <h2>${window.security.sanitizeHTML(settings.nomeEmpresa)}</h2>
                <p><strong>${window.security.sanitizeHTML(settings.slogan || 'Moto Peças & Acessórios')}</strong></p>
                <p>${window.security.sanitizeHTML(settings.endereco)} - ${window.security.sanitizeHTML(settings.cidade)}</p>
                <p>CNPJ: ${window.security.sanitizeHTML(settings.cnpj)} | Tel: ${window.security.sanitizeHTML(settings.telefone)}</p>
                <p>Chave PIX: ${window.security.sanitizeHTML(settings.chavePix)} (${window.security.sanitizeHTML(settings.tipoPix)})</p>
            </div>
            <div style="text-align: right;">
                <h3 style="margin: 0; color: #b91c1c; font-size: 15px;">RELATÓRIO DE CONTAS A RECEBER</h3>
                <p style="margin-top: 4px;">Emissão: ${new Date().toLocaleString('pt-BR')}</p>
                <p>Total de Devedores: <strong>${motoboys.length} parceiros</strong></p>
            </div>
        </div>

        <div class="print-summary-cards">
            <div class="print-summary-card">
                <div class="title">Total Geral a Receber</div>
                <div class="val" style="color: #b91c1c;">${formatCurrency(totalReceber)}</div>
            </div>
            <div class="print-summary-card">
                <div class="title">Motoboys em Débito</div>
                <div class="val">${motoboys.length}</div>
            </div>
            <div class="print-summary-card">
                <div class="title">Média por Motoboy</div>
                <div class="val">${formatCurrency(motoboys.length > 0 ? totalReceber / motoboys.length : 0)}</div>
            </div>
        </div>

        <table class="print-table">
            <thead>
                <tr>
                    <th>Nº</th>
                    <th>Motoboy / Parceiro</th>
                    <th>CPF / Documento</th>
                    <th>Placa</th>
                    <th>WhatsApp</th>
                    <th>Limite Crédito</th>
                    <th style="text-align: right;">Saldo Devedor (R$)</th>
                </tr>
            </thead>
            <tbody>
                ${motoboys.map((m, idx) => `
                    <tr>
                        <td>${idx + 1}</td>
                        <td>
                            <strong>${window.security.sanitizeHTML(m.nome)}</strong>
                            ${m.apelido ? ` (${window.security.sanitizeHTML(m.apelido)})` : ''}
                        </td>
                        <td>${window.security.sanitizeHTML(m.cpf || '---')}</td>
                        <td><strong>${window.security.sanitizeHTML(m.placa || '---')}</strong></td>
                        <td>${window.security.sanitizeHTML(m.whatsapp || '---')}</td>
                        <td>${formatCurrency(m.limiteCredito)}</td>
                        <td style="text-align: right; font-weight: bold; color: #b91c1c;">
                            ${formatCurrency(m.saldoDevedor)}
                        </td>
                    </tr>
                `).join('')}
                <tr style="font-weight: bold; background: #e5e7eb;">
                    <td colspan="6" style="text-align: right; font-size: 12px;">TOTAL GERAL A RECEBER:</td>
                    <td style="text-align: right; font-size: 13px; color: #b91c1c;">${formatCurrency(totalReceber)}</td>
                </tr>
            </tbody>
        </table>

        <div class="print-signature">
            <div>
                <div class="print-signature-line"></div>
                <span>Responsável Financeiro</span>
            </div>
            <div>
                <div class="print-signature-line"></div>
                <span>Diretoria / Gerência</span>
            </div>
        </div>

        <div class="print-footer">
            <span>Sistema Kairós Gestão • Desenvolvido e Licenciado por KLF TECH</span>
            <span>Relatório Oficial de Cobrança</span>
        </div>
    `;

    window.print();
}

function printFinancialProfitReport() {
    const settings = window.db.getSettings();
    const data = getFinancialDataForPeriod(appState.finPeriod);
    const printArea = document.getElementById('financial-print-area');
    if (!printArea) return;

    const periodTitles = {
        all: 'Todo o Histórico Acumulado',
        month: 'Mês Atual',
        '7days': 'Últimos 7 Dias',
        today: 'Fechamento de Hoje'
    };

    printArea.innerHTML = `
        <div class="print-report-header">
            <div>
                <img src="assets/logo.png" alt="Logo Kairós" style="max-height: 48px; object-fit: contain; margin-bottom: 6px;">
                <h2>${window.security.sanitizeHTML(settings.nomeEmpresa)}</h2>
                <p><strong>${window.security.sanitizeHTML(settings.slogan || 'Moto Peças & Acessórios')}</strong></p>
                <p>${window.security.sanitizeHTML(settings.endereco)} - ${window.security.sanitizeHTML(settings.cidade)}</p>
                <p>CNPJ: ${window.security.sanitizeHTML(settings.cnpj)} | Tel: ${window.security.sanitizeHTML(settings.telefone)}</p>
            </div>
            <div style="text-align: right;">
                <h3 style="margin: 0; color: #15803d; font-size: 15px;">DEMONSTRATIVO FINANCEIRO & DRE DE LUCRO</h3>
                <p style="margin-top: 4px;">Período: <strong>${periodTitles[data.period] || 'Geral'}</strong></p>
                <p>Emissão: ${new Date().toLocaleString('pt-BR')}</p>
            </div>
        </div>

        <div class="print-summary-cards">
            <div class="print-summary-card">
                <div class="title">Faturamento Bruto</div>
                <div class="val" style="color: #1e40af;">${formatCurrency(data.totalFaturamento)}</div>
            </div>
            <div class="print-summary-card">
                <div class="title">Custo das Peças (CMV)</div>
                <div class="val" style="color: #b45309;">${formatCurrency(data.totalCusto)}</div>
            </div>
            <div class="print-summary-card">
                <div class="title">Lucro Líquido Real</div>
                <div class="val" style="color: #15803d;">${formatCurrency(data.lucroBruto)}</div>
            </div>
            <div class="print-summary-card">
                <div class="title">Margem de Lucro</div>
                <div class="val" style="color: #15803d;">${data.margemPercentual.toFixed(1)}%</div>
            </div>
        </div>

        <h4 style="margin: 15px 0 5px 0; font-size: 13px;">Demonstrativo por Produto / Peça</h4>
        <table class="print-table">
            <thead>
                <tr>
                    <th>Peça / Produto</th>
                    <th>Categoria</th>
                    <th style="text-align: center;">Qtd</th>
                    <th style="text-align: right;">Preço Médio</th>
                    <th style="text-align: right;">Custo Unit.</th>
                    <th style="text-align: right;">Faturamento</th>
                    <th style="text-align: right;">Custo Total</th>
                    <th style="text-align: right;">Lucro Real (R$)</th>
                    <th style="text-align: center;">Margem %</th>
                </tr>
            </thead>
            <tbody>
                ${data.productProfitList.map(item => {
                    const margem = item.faturamento > 0 ? ((item.lucro / item.faturamento) * 100) : 0;
                    return `
                        <tr>
                            <td><strong>${window.security.sanitizeHTML(item.nome)}</strong></td>
                            <td>${window.security.sanitizeHTML(item.categoria)}</td>
                            <td style="text-align: center;">${item.qtd}</td>
                            <td style="text-align: right;">${formatCurrency(item.qtd > 0 ? item.faturamento / item.qtd : 0)}</td>
                            <td style="text-align: right;">${formatCurrency(item.qtd > 0 ? item.custo / item.qtd : 0)}</td>
                            <td style="text-align: right;">${formatCurrency(item.faturamento)}</td>
                            <td style="text-align: right;">${formatCurrency(item.custo)}</td>
                            <td style="text-align: right; font-weight: bold; color: #15803d;">+ ${formatCurrency(item.lucro)}</td>
                            <td style="text-align: center;">${margem.toFixed(1)}%</td>
                        </tr>
                    `;
                }).join('')}
                <tr style="font-weight: bold; background: #e5e7eb;">
                    <td colspan="5" style="text-align: right;">TOTAIS CONSOLIDADOS:</td>
                    <td style="text-align: right; color: #1e40af;">${formatCurrency(data.totalFaturamento)}</td>
                    <td style="text-align: right; color: #b45309;">${formatCurrency(data.totalCusto)}</td>
                    <td style="text-align: right; color: #15803d; font-size: 13px;">+ ${formatCurrency(data.lucroBruto)}</td>
                    <td style="text-align: center;">${data.margemPercentual.toFixed(1)}%</td>
                </tr>
            </tbody>
        </table>

        <div class="print-signature">
            <div>
                <div class="print-signature-line"></div>
                <span>Contabilidade / Financeiro</span>
            </div>
            <div>
                <div class="print-signature-line"></div>
                <span>Diretoria</span>
            </div>
        </div>

        <div class="print-footer">
            <span>Sistema Kairós Gestão • Desenvolvido e Licenciado por KLF TECH</span>
            <span>Demonstrativo Oficial de Lucro Real & DRE</span>
        </div>
    `;

    window.print();
}

/* ==========================================================================
   Módulo Configurações & Backup
   ========================================================================== */
function initSettingsModule() {
    const form = document.getElementById('form-settings');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            saveSettingsFromForm();
        });
    }

    const btnExport = document.getElementById('btn-export-backup');
    if (btnExport) {
        btnExport.addEventListener('click', exportBackup);
    }

    const btnImport = document.getElementById('btn-import-backup');
    const inputImport = document.getElementById('input-import-file');
    if (btnImport && inputImport) {
        btnImport.addEventListener('click', () => inputImport.click());
        inputImport.addEventListener('change', importBackup);
    }

    const btnReset = document.getElementById('btn-reset-demo');
    if (btnReset) {
        btnReset.addEventListener('click', () => {
            if (appState.currentUser?.role !== 'admin') {
                alert('Apenas o Administrador pode resetar os dados.');
                return;
            }
            if (confirm('Atenção: Isso irá restaurar os dados de exemplo padrão. Deseja continuar?')) {
                window.db.resetToDefault();
                window.security.logAudit('RESET_DEMO_SISTEMA', {});
                alert('Dados restaurados com sucesso!');
                location.reload();
            }
        });
    }
}

function applyBrandingFromSettings() {
    const s = window.db.getSettings();
    if (!s) return;

    if (s.nomeEmpresa) {
        document.title = `${s.nomeEmpresa} - Gestão & Balcão`;
        const brandTitle = document.querySelector('.brand-info h1');
        if (brandTitle) brandTitle.innerText = s.nomeEmpresa.split(' ')[0].toUpperCase() || 'KAIRÓS';
        const brandFull = document.querySelector('.brand-info h2');
        if (brandFull) brandFull.innerText = s.nomeEmpresa;
        const loginTitle = document.querySelector('.login-card h2');
        if (loginTitle) loginTitle.innerText = s.nomeEmpresa.toUpperCase();
    }

    if (s.slogan) {
        const brandSub = document.querySelector('.brand-info span');
        if (brandSub) brandSub.innerText = s.slogan;
    }
}

function renderSettingsView() {
    const s = window.db.getSettings();
    const elNome = document.getElementById('cfg-nome-empresa');
    const elSlogan = document.getElementById('cfg-slogan');
    const elCnpj = document.getElementById('cfg-cnpj');
    const elTel = document.getElementById('cfg-telefone');
    const elPix = document.getElementById('cfg-chave-pix');
    const elTipoPix = document.getElementById('cfg-tipo-pix');
    const elEnd = document.getElementById('cfg-endereco');
    const elCid = document.getElementById('cfg-cidade');

    if (elNome) elNome.value = s.nomeEmpresa || '';
    if (elSlogan) elSlogan.value = s.slogan || '';
    if (elCnpj) elCnpj.value = s.cnpj || '';
    if (elTel) elTel.value = s.telefone || '';
    if (elPix) elPix.value = s.chavePix || '';
    if (elTipoPix) elTipoPix.value = s.tipoPix || 'E-mail';
    if (elEnd) elEnd.value = s.endereco || '';
    if (elCid) elCid.value = s.cidade || '';

    const cloud = window.db.getCloudConfig();
    const cloudUrl = document.getElementById('cfg-cloud-url');
    const cloudKey = document.getElementById('cfg-cloud-key');
    if (cloudUrl) cloudUrl.value = cloud.apiUrl || '';
    if (cloudKey) cloudKey.value = cloud.apiKey || '';
}

function saveSettingsFromForm() {
    if (appState.currentUser && appState.currentUser.role !== 'admin') {
        alert('Apenas o Administrador pode alterar configurações.');
        return;
    }

    const current = window.db.getSettings();
    const s = {
        ...current,
        nomeEmpresa: (document.getElementById('cfg-nome-empresa')?.value || '').trim() || current.nomeEmpresa,
        slogan: (document.getElementById('cfg-slogan')?.value || '').trim(),
        cnpj: (document.getElementById('cfg-cnpj')?.value || '').trim(),
        telefone: (document.getElementById('cfg-telefone')?.value || '').trim(),
        whatsapp: (document.getElementById('cfg-telefone')?.value || '').trim().replace(/\D/g, '') || current.whatsapp,
        chavePix: (document.getElementById('cfg-chave-pix')?.value || '').trim() || current.chavePix,
        tipoPix: document.getElementById('cfg-tipo-pix')?.value || 'E-mail',
        endereco: (document.getElementById('cfg-endereco')?.value || '').trim(),
        cidade: (document.getElementById('cfg-cidade')?.value || '').trim()
    };

    window.db.setSettings(s);
    applyBrandingFromSettings();
    window.security.logAudit('ALTERACAO_CONFIGURACOES_LOJA', { empresa: s.nomeEmpresa });
    alert('Configurações salvas e gravadas com sucesso!');
}

function exportBackup() {
    const dataStr = window.db.exportData();
    window.security.logAudit('EXPORTACAO_BACKUP', {});
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kairos_motopeças_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importBackup(e) {
    if (appState.currentUser?.role !== 'admin') {
        alert('Apenas o Administrador pode restaurar backups.');
        return;
    }

    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            window.db.importData(event.target.result);
            window.security.logAudit('RESTAURACAO_BACKUP_SUCESSO', { arquivo: file.name });
            alert('Backup restaurado com sucesso!');
            location.reload();
        } catch (err) {
            window.security.logAudit('FALHA_RESTAURACAO_BACKUP', { erro: err.message });
            alert('Erro ao restaurar arquivo: ' + err.message);
        }
    };
    reader.readAsText(file);
}

/* ==========================================================================
   Proteção Contra Quedas & Service Worker (PWA Offline)
   ========================================================================== */
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js').then((reg) => {
                // Service worker ativo e blindado
            }).catch(() => {
                // Fallback silencioso
            });
        });
    }
}

/* ==========================================================================
   Auxiliares Globais de Modal
   ========================================================================== */
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
}
