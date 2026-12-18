
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';

import '@xterm/xterm/css/xterm.css';
import './style.css';

import createGame from './game.js';

const terminal = new Terminal({
    cursorBlink: true,
    fontSize: 14,
    fontFamily: 'Consolas, monospace',
    theme: {
        background: '#000000',
        foreground: '#eeeeee',
        cursor: '#ffffff'
    }
});

const fitAddon = new FitAddon();

terminal.loadAddon(fitAddon);
terminal.open(document.getElementById('terminal'));
fitAddon.fit();

let inputBuffer = '';

const moduleConfig = {
    print: (text) => {
        terminal.write(text + '\r\n');
    },

    printErr: (text) => {
        terminal.write('\r\n' + text + '\r\n');
    },

    terminalReadLine: null
};

// Keyboard input
terminal.onData((data) => {
    if (data === '\r') {
        terminal.write('\r\n');

        const resolver = moduleConfig.terminalReadLine;

        if (typeof resolver === 'function') {
            moduleConfig.terminalReadLine = null;
            resolver(inputBuffer);
        }

        inputBuffer = '';
    }
    else if (data === '\u007f') {
        if (inputBuffer.length > 0) {
            inputBuffer = inputBuffer.slice(0, -1);
            terminal.write('\b \b');
        }
    }
    else if (data >= ' ') {
        inputBuffer += data;
        terminal.write(data);
    }
});

// Start C++ WebAssembly application
terminal.write('Starting Memory Match...\r\n\r\n');

try {
    await createGame(moduleConfig);
}
catch (error) {
    terminal.write('\r\nFailed to start C++ application:\r\n');
    terminal.write(String(error) + '\r\n');
    console.error(error);
}
