(() => {
    'use strict';

    const logs = window.DocxionLogs;
    if (!logs) {
        console.error('Docxion diagnostic logger was not installed.');
        return;
    }

    const button = document.createElement('button');
    button.id = 'docxion-log-button';
    button.type = 'button';
    button.textContent = 'Logs';
    button.setAttribute('aria-label', 'Open diagnostic logs');
    button.setAttribute('aria-expanded', 'false');

    const panel = document.createElement('section');
    panel.id = 'docxion-log-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Diagnostic logs');

    const header = document.createElement('div');
    header.className = 'docxion-log-header';

    const title = document.createElement('strong');
    title.textContent = 'Diagnostic logs';

    const actions = document.createElement('div');
    actions.className = 'docxion-log-actions';

    const copyButton = document.createElement('button');
    copyButton.type = 'button';
    copyButton.textContent = 'Copy';

    const clearButton = document.createElement('button');
    clearButton.type = 'button';
    clearButton.textContent = 'Clear';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.textContent = 'Close';

    const output = document.createElement('textarea');
    output.id = 'docxion-log-output';
    output.readOnly = true;
    output.spellcheck = false;
    output.setAttribute('aria-label', 'Log output');
    output.placeholder = 'No log entries yet.';

    const copyStatus = document.createElement('div');
    copyStatus.className = 'docxion-log-copy-status';
    copyStatus.setAttribute('aria-live', 'polite');

    actions.append(copyButton, clearButton, closeButton);
    header.append(title, actions);
    panel.append(header, output, copyStatus);
    document.body.append(button, panel);

    function refresh() {
        output.value = logs.getText();
        button.textContent = `Logs${logs.getCount() ? ` (${logs.getCount()})` : ''}`;
        output.scrollTop = output.scrollHeight;
    }

    function openPanel() {
        refresh();
        panel.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        closeButton.focus();
    }

    function closePanel() {
        panel.hidden = true;
        button.setAttribute('aria-expanded', 'false');
        button.focus();
    }

    async function copyLogs() {
        refresh();
        if (!output.value) {
            copyStatus.textContent = 'There are no logs to copy.';
            return;
        }

        try {
            if (navigator.clipboard?.writeText && window.isSecureContext) {
                await navigator.clipboard.writeText(output.value);
                copyStatus.textContent = 'Logs copied to clipboard.';
                return;
            }
        } catch (error) {
            logs.append('WARN', ['Clipboard API failed:', error]);
        }

        output.focus();
        output.select();
        output.setSelectionRange(0, output.value.length);
        let copied = false;
        try {
            copied = document.execCommand('copy');
        } catch (error) {
            logs.append('WARN', ['execCommand copy failed:', error]);
        }

        copyStatus.textContent = copied
            ? 'Logs copied to clipboard.'
            : 'Text selected. Long-press and choose Copy.';
    }

    button.addEventListener('click', () => {
        if (panel.hidden) openPanel();
        else closePanel();
    });
    closeButton.addEventListener('click', closePanel);
    copyButton.addEventListener('click', copyLogs);
    clearButton.addEventListener('click', () => {
        logs.clear();
        copyStatus.textContent = 'Logs cleared.';
        refresh();
    });

    window.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !panel.hidden) closePanel();
    });

    window.setInterval(() => {
        if (!panel.hidden) refresh();
        else button.textContent = `Logs${logs.getCount() ? ` (${logs.getCount()})` : ''}`;
    }, 750);

    logs.append('INFO', ['Floating diagnostic log panel ready.']);
})();
