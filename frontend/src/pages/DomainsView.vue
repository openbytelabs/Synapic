<template>
  <div class="domains-page">
    <main class="content">
      <div class="content-inner">
        <h1 class="page-title">{{ t.domains.mainTitle }}</h1>
        <p class="page-desc">{{ t.domains.intro }}</p>

        <section v-if="submittedResult" class="queued-card">
          <span class="queued-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </span>
          <p class="queued-text">
            {{ formatQueued(t.domains.queuedMessage, submittedResult.added, submittedResult.url) }}
          </p>
          <button class="reset-link" @click="resetForm">{{ t.domains.submitAnother }}</button>
        </section>

        <section v-else class="card form-card">
          <div class="field">
            <label class="field-label">{{ t.domains.websiteLabel }}</label>
            <input
              v-model="urlInput"
              type="text"
              class="field-input"
              :placeholder="t.domains.websitePlaceholder"
              :disabled="submitting"
              spellcheck="false"
              autocomplete="off"
              @keyup.enter="submitDomain"
            />
            <p class="field-help">{{ t.domains.websiteHelp }}</p>
          </div>

          <div class="field">
            <label class="field-label">{{ t.domains.challengeLabel }}</label>
            <div class="challenge-row">
              <div class="challenge-question">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <span v-if="challengeLoading" class="muted">…</span>
                <span v-else-if="challengeQuestion" class="mono">{{ challengeQuestion }}</span>
                <span v-else class="muted">{{ t.domains.captchaNone }}</span>
              </div>
              <input
                v-model="answerInput"
                type="text"
                inputmode="numeric"
                class="field-input answer-input"
                :placeholder="t.domains.challengePlaceholder"
                :disabled="submitting || !challengeId"
                @keyup.enter="submitDomain"
              />
            </div>
            <p class="field-help">{{ t.domains.challengeHelp }}</p>
          </div>

          <div v-if="statusMessage" class="status" :class="statusKind">{{ statusMessage }}</div>

          <button class="queue-btn" :disabled="!canSubmit" @click="submitDomain">
            <span class="queue-btn-icon">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </span>
            <span>{{ submitting ? t.domains.submitting : t.domains.submit }}</span>
          </button>
        </section>

        <section class="card notice-card">
          <span class="notice-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </span>
          <p class="notice-text">
            {{ t.domains.privacyNotice }}
            <router-link to="/terms" class="notice-link">{{ t.domains.privacyLink }}</router-link>.
          </p>
        </section>

        <footer class="page-footer">&copy; Synapic. Search honestly.</footer>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { lang, detectLanguage, tr, en } from '../composables/useLocale.js'
import { applyTheme, applyFontSize } from '../composables/settings.js'

const t = computed(() => lang.value === 'tr' ? tr : en)

const API_BASE = 'https://api.synapicsearch.com'

const urlInput = ref('')
const answerInput = ref('')
const challengeId = ref('')
const challengeQuestion = ref('')
const challengeLoading = ref(false)
const submitting = ref(false)
const statusMessage = ref('')
const statusKind = ref('neutral')

const submittedResult = ref(null)

const canSubmit = computed(() => {
  return !!(urlInput.value.trim() && answerInput.value.trim() && challengeId.value && !submitting.value && !submittedResult.value)
})

function formatQueued(template, count, url) {
  return template.replace('{count}', String(count)).replace('{url}', url)
}

function buildHeaders() {
  const headers = { 'Content-Type': 'application/json' }
  const key = localStorage.getItem('apiKey')
  if (key) headers['X-API-Key'] = key
  return headers
}

async function readError(response) {
  const raw = await response.text()
  let msg = raw.trim()
  try {
    const parsed = JSON.parse(raw)
    if (parsed && parsed.error) msg = parsed.error
  } catch (e) {
    void e
  }
  return msg
}

async function fetchChallenge() {
  challengeLoading.value = true
  statusMessage.value = ''
  challengeId.value = ''
  challengeQuestion.value = ''
  answerInput.value = ''
  try {
    const response = await fetch(`${API_BASE}/user/domains/challenge`, {
      method: 'POST',
      headers: buildHeaders()
    })
    if (!response.ok) {
      if (response.status === 429) statusMessage.value = t.value.domains.errLocked
      else statusMessage.value = t.value.domains.errChallengeFetch
      statusKind.value = 'error'
      return
    }
    const data = await response.json()
    challengeId.value = data.challenge_id || ''
    challengeQuestion.value = data.question || ''
  } catch (e) {
    console.error(e)
    statusMessage.value = t.value.domains.errNetwork
    statusKind.value = 'error'
  } finally {
    challengeLoading.value = false
  }
}

async function submitDomain() {
  if (!canSubmit.value) return
  const url = urlInput.value.trim()
  if (!/^https?:\/\//i.test(url) && !/^[\w.-]+\.[a-z]{2,}/i.test(url)) {
    statusMessage.value = t.value.domains.errInvalidUrl
    statusKind.value = 'error'
    return
  }
  submitting.value = true
  statusMessage.value = ''
  try {
    const response = await fetch(`${API_BASE}/user/domains/add`, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({
        challenge_id: challengeId.value,
        answer: Number(answerInput.value),
        url: url
      })
    })
    if (!response.ok) {
      const msg = await readError(response)
      if (response.status === 403) statusMessage.value = t.value.domains.errChallenge
      else if (response.status === 429) statusMessage.value = t.value.domains.errLocked
      else if (msg && /limit/i.test(msg)) statusMessage.value = t.value.domains.errLimit
      else if (msg && /invalid|url/i.test(msg)) statusMessage.value = t.value.domains.errInvalidUrl
      else statusMessage.value = t.value.domains.errServer
      statusKind.value = 'error'
      answerInput.value = ''
      fetchChallenge()
      return
    }
    const data = await response.json()
    const added = Number(data && data.added ? data.added : 1)
    submittedResult.value = { added, url }
  } catch (e) {
    console.error(e)
    statusMessage.value = t.value.domains.errNetwork
    statusKind.value = 'error'
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  submittedResult.value = null
  urlInput.value = ''
  answerInput.value = ''
  statusMessage.value = ''
  statusKind.value = 'neutral'
  fetchChallenge()
}

onMounted(async () => {
  await detectLanguage()
  applyTheme()
  applyFontSize()
  fetchChallenge()
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.domains-page {
  min-height: 100vh;
  background: var(--bg-primary);
  font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
  color: var(--text-primary);
  -webkit-font-smoothing: antialiased;
  display: flex;
  flex-direction: column;
}

.content {
  flex: 1;
  width: 100%;
  margin: 0 auto;
  padding: 64px 24px 80px;
  display: flex;
  justify-content: center;
}

.content-inner {
  max-width: 640px;
  width: 100%;
  animation: fadeUp 0.35s ease both;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.page-title {
  font-size: 2.4rem;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.025em;
  line-height: 1.15;
  margin-bottom: 14px;
}

.page-desc {
  font-size: 1rem;
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 32px;
  max-width: 560px;
}

.queued-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 22px 24px;
  background: rgba(34, 197, 94, 0.08);
  border: 1px solid rgba(34, 197, 94, 0.3);
  border-radius: 18px;
  margin-bottom: 16px;
  animation: fadeUp 0.3s ease both;
}

.queued-icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(34, 197, 94, 0.2);
  color: var(--success, #22c55e);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}

.queued-text {
  flex: 1;
  font-size: 0.95rem;
  color: var(--success, #22c55e);
  line-height: 1.55;
  font-weight: 500;
}

.reset-link {
  align-self: flex-start;
  background: none;
  border: none;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
  margin-top: 12px;
  padding: 0;
  text-decoration: underline;
  text-underline-offset: 3px;
  transition: color 0.15s ease;
}

.reset-link:hover {
  color: var(--text-primary);
}

.card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 18px;
  padding: 28px;
  margin-bottom: 16px;
  transition: border-color 0.2s ease;
}

.form-card {
  padding: 32px;
}

.field {
  margin-bottom: 24px;
}

.field:last-of-type {
  margin-bottom: 28px;
}

.field-label {
  display: block;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 10px;
}

.field-input {
  width: 100%;
  padding: 14px 18px;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 999px;
  color: var(--text-primary);
  font-family: 'DM Mono', 'Courier New', monospace;
  font-size: 0.95rem;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.field-input:focus {
  outline: none;
  border-color: var(--text-muted);
}

.field-input:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.field-input::placeholder {
  color: var(--text-muted);
  font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
}

.field-help {
  margin-top: 10px;
  font-size: 0.81rem;
  color: var(--text-muted);
  line-height: 1.55;
  padding-left: 4px;
}

.challenge-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.challenge-question {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 999px;
  color: var(--text-muted);
  flex: 0 0 auto;
  min-width: 130px;
  justify-content: center;
}

.challenge-question svg {
  color: var(--text-muted);
  flex-shrink: 0;
}

.challenge-question .mono {
  font-family: 'DM Mono', 'Courier New', monospace;
  color: var(--text-primary);
  font-size: 0.95rem;
}

.challenge-question .muted {
  color: var(--text-muted);
  font-size: 0.88rem;
}

.answer-input {
  flex: 1 1 160px;
  min-width: 120px;
  font-family: 'DM Mono', 'Courier New', monospace;
  text-align: center;
  letter-spacing: 0.04em;
}

.status {
  margin-bottom: 18px;
  padding: 10px 16px;
  border-radius: 10px;
  font-size: 0.86rem;
  line-height: 1.5;
  border: 1px solid var(--border-color);
}

.status.neutral {
  background: var(--bg-hover);
  color: var(--text-muted);
}

.status.success {
  background: rgba(34, 197, 94, 0.1);
  border-color: rgba(34, 197, 94, 0.3);
  color: var(--success, #22c55e);
}

.status.error {
  background: rgba(239, 68, 68, 0.08);
  border-color: rgba(239, 68, 68, 0.3);
  color: var(--danger, #ef4444);
}

.queue-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 22px 10px 12px;
  background: var(--bg-primary);
  color: var(--text-primary);
  border: 1.5px solid var(--border-color);
  border-radius: 999px;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.05s ease;
}

.queue-btn:hover:not(:disabled) {
  border-color: var(--text-secondary);
  background: var(--bg-hover);
}

.queue-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.queue-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.queue-btn-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--bg-card);
  border: 1.5px solid var(--border-color);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.queue-btn:hover:not(:disabled) .queue-btn-icon {
  border-color: var(--text-secondary);
  color: var(--text-primary);
}

.notice-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 18px 22px;
}

.notice-icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(34, 197, 94, 0.12);
  color: var(--success, #22c55e);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}

.notice-text {
  font-size: 0.88rem;
  color: var(--text-secondary);
  line-height: 1.6;
}

.notice-link {
  color: var(--text-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.notice-link:hover {
  color: var(--accent);
}

.page-footer {
  text-align: center;
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-top: 32px;
  padding-top: 18px;
  letter-spacing: 0.02em;
}

@media (max-width: 600px) {
  .content {
    padding: 40px 18px 60px;
  }

  .page-title {
    font-size: 1.85rem;
  }

  .page-desc {
    font-size: 0.92rem;
  }

  .card,
  .form-card {
    padding: 22px;
    border-radius: 14px;
  }

  .challenge-row {
    flex-direction: column;
    align-items: stretch;
  }

  .challenge-question {
    width: 100%;
  }

  .answer-input {
    width: 100%;
  }

  .queue-btn {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 400px) {
  .page-title {
    font-size: 1.6rem;
  }
}
</style>
