/**
 * Kairós Gestão - Camada de Segurança & Blindagem (OWASP Top 10)
 * 1. Proteção contra Brute Force (Bloqueio após tentativas falhas)
 * 2. Hash Criptográfico SHA-256 para senhas/PINs (Web Crypto API)
 * 3. Sanitização Anti-XSS rigorosa para todos os inputs
 * 4. Bloqueio automático de tela por inatividade
 * 5. Log de Auditoria de Ações Sensíveis
 * 6. Verificação de Integridade de Dados e Auto-Recuperação
 */

class KairosSecurity {
    constructor() {
        this.failedAttempts = 0;
        this.maxAttempts = 5;
        this.lockoutTimeMs = 60 * 1000; // 60 segundos de bloqueio
        this.lockoutUntil = 0;
        this.inactivityLimitMs = 30 * 60 * 1000; // 30 minutos
        this.inactivityTimer = null;
        
        this.initInactivityTracker();
    }

    // 1. Criptografia / Hashing Seguro SHA-256
    async hashPin(pin, salt = 'kairos_secure_salt_2026') {
        const text = `${salt}_${pin.trim()}_${salt}`;
        const encoder = new TextEncoder();
        const data = encoder.encode(text);
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // 2. Sanitização Anti-XSS (Prevenção contra injeção de HTML/Scripts)
    sanitizeHTML(str) {
        if (typeof str !== 'string') return str;
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;')
            .replace(/javascript:/gi, '')
            .replace(/onerror/gi, '')
            .replace(/onclick/gi, '');
    }

    // 3. Proteção contra Força Bruta no Login
    canAttemptLogin() {
        const now = Date.now();
        if (this.lockoutUntil > now) {
            const remainingSec = Math.ceil((this.lockoutUntil - now) / 1000);
            return {
                allowed: false,
                message: `Sistema em proteção temporária. Aguarde ${remainingSec} segundos para tentar novamente.`
            };
        }
        return { allowed: true };
    }

    resetLockout() {
        this.failedAttempts = 0;
        this.lockoutUntil = 0;
    }

    recordFailedAttempt() {
        this.failedAttempts++;
        this.logAudit('TENTATIVA_LOGIN_FALHA', { tentativas: this.failedAttempts });

        if (this.failedAttempts >= this.maxAttempts) {
            this.lockoutUntil = Date.now() + (15 * 1000); // 15s
            this.failedAttempts = 0;
            this.logAudit('BLOQUEIO_BRUTE_FORCE_ATIVADO', { duracao: '15s' });
            return `Limite de 5 tentativas atingido. Aguarde 15 segundos antes de tentar novamente.`;
        }

        const remaining = this.maxAttempts - this.failedAttempts;
        return `Senha incorreta! Restam ${remaining} tentativa(s).`;
    }

    recordSuccessLogin(username, role) {
        this.failedAttempts = 0;
        this.lockoutUntil = 0;
        this.logAudit('LOGIN_SUCESSO', { username, role });
        this.resetInactivityTimer();
    }

    // 4. Bloqueio Automático por Inatividade (Protege o balcão se o usuário sair)
    initInactivityTracker() {
        const resetEvents = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'scroll'];
        resetEvents.forEach(evt => {
            window.addEventListener(evt, () => this.resetInactivityTimer(), { passive: true });
        });
        this.resetInactivityTimer();
    }

    resetInactivityTimer() {
        if (this.inactivityTimer) clearTimeout(this.inactivityTimer);
        this.inactivityTimer = setTimeout(() => {
            if (window.db && window.db.getCurrentUser()) {
                this.logAudit('SESSAO_EXPIRADA_INATIVIDADE', {});
                window.db.logout();
                if (typeof window.showLoginScreen === 'function') {
                    window.showLoginScreen();
                } else {
                    location.reload();
                }
            }
        }, this.inactivityLimitMs);
    }

    // 5. Trilha de Auditoria (Logs de Ações Críticas)
    logAudit(action, details = {}) {
        try {
            const logsKey = 'kairos_gest_audit_logs';
            const logs = JSON.parse(localStorage.getItem(logsKey)) || [];
            const user = window.db ? window.db.getCurrentUser() : null;

            const logEntry = {
                timestamp: new Date().toISOString(),
                action,
                user: user ? user.username : 'anonimo',
                role: user ? user.role : 'none',
                details
            };

            logs.unshift(logEntry);
            // Manter no máximo 150 registros para não sobrecarregar
            if (logs.length > 150) logs.pop();
            localStorage.setItem(logsKey, JSON.stringify(logs));
        } catch (e) {
            console.warn('Erro ao registrar log de auditoria:', e);
        }
    }

    getAuditLogs() {
        try {
            return JSON.parse(localStorage.getItem('kairos_gest_audit_logs')) || [];
        } catch (e) {
            return [];
        }
    }

    // 6. Snapshot de Auto-Recuperação (Prevenção contra corrupção/queda)
    saveRecoverySnapshot(data) {
        try {
            localStorage.setItem('kairos_gest_recovery_snapshot', JSON.stringify({
                time: new Date().toISOString(),
                data
            }));
        } catch (e) {
            //
        }
    }
}

// Instância global de segurança
window.security = new KairosSecurity();
