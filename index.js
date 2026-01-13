const express = require('express');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http);

// ==========================================
// 1. DATABASE A GRUPPI (Per parole simili)
// ==========================================
// Ogni riga è un "contesto". Il gioco pesca 2 parole dalla STESSA riga.
const DATASETS = {
    parole: [
        ["Pizza", "Pasta", "Lasagna"],
        ["Colosseo", "Torre di Pisa", "Duomo di Milano"],
        ["Espresso", "Cappuccino", "Macchiato"],
        ["Vespa", "Ferrari", "Lamborghini", "Fiat 500"],
        ["Mandolino", "Chitarra"],
        ["Vulcano", "Terremoto"],
        ["Gelato", "Tiramisù", "Cannolo"],
        ["Mare", "Piscina", "Lago"],
        ["Dante Alighieri", "Leonardo da Vinci"],
        ["Sanremo", "Eurovision"],
        ["Calcio", "Basket", "Pallavolo"],
        ["Venezia", "Firenze", "Roma"],
        ["Nutella", "Marmellata", "Miele"],
        ["Bidet", "Doccia", "Vasca"],
        ["Aperitivo", "Cena", "Pranzo"],
        ["Nonni", "Genitori", "Zii"],
        ["Traffico", "Parcheggio", "Semaforo"]
    ],
    clash: [
        ["Domatore di Cinghiali", "Domatrice di Arieti"],
        ["Gran Cavaliere", "PEKKA", "Golem"],
        ["Principessa", "Arciere Magico", "Stregone di Ghiaccio"],
        ["Barile Goblin", "Minatore", "Trivella Goblin"],
        ["Scintilla", "Gigante Elettrico"],
        ["Il Tronco", "Scarica", "Palla di Neve"],
        ["Scheletro Gigante", "Mongolfiera"],
        ["Boscaiolo", "Mini PEKKA"],
        ["Strega Notturna", "Strega"],
        ["Fantasma Royale", "Fuorilegge", "Cavaliere Nero"],
        ["Re degli Scheletri", "Regina degli Arcieri"],
        ["Veleno", "Sfera Infuocata", "Razzo"],
        ["Cimitero", "Barile d'Ossa"],
        ["Mastino Lavico", "Drago Infernale", "Drago Elettrico"],
        ["Tornado", "Pescatore"],
        ["Lapide", "Cannone", "Tesla"]
    ],
    uefa_attuali: [
        ["Kylian Mbappé", "Erling Haaland", "Vinicius Jr."],
        ["Jude Bellingham", "Jamal Musiala", "Phil Foden"],
        ["Kevin De Bruyne", "Luka Modric", "Toni Kroos"],
        ["Harry Kane", "Robert Lewandowski"],
        ["Rodri", "Declan Rice", "Bernardo Silva"],
        ["Lamine Yamal", "Nico Williams", "Bukayo Saka"],
        ["Mohamed Salah", "Cole Palmer"],
        ["Virgil van Dijk", "Ruben Dias", "William Saliba"],
        ["Alisson Becker", "Ederson", "Courtois"],
        ["Gianluigi Donnarumma", "Mike Maignan"],
        ["Antoine Griezmann", "Olivier Giroud"],
        ["Bruno Fernandes", "Martin Ødegaard"],
        ["Pedri", "Gavi"],
        ["Ousmane Dembélé", "Rafael Leao"],
        ["Trent Alexander-Arnold", "Achraf Hakimi", "Kyle Walker"]
    ],
    uefa_leggende: [
        ["Diego Maradona", "Pelé"],
        ["Johan Cruijff", "Franz Beckenbauer"],
        ["Zinedine Zidane", "Michel Platini"],
        ["Ronaldo il Fenomeno", "Ronaldinho", "Rivaldo"],
        ["Marco van Basten", "Ruud Gullit", "Frank Rijkaard"],
        ["Thierry Henry", "Didier Drogba", "Samuel Eto'o"],
        ["Andrés Iniesta", "Xavi", "Andrea Pirlo"],
        ["Gerd Müller", "Ferenc Puskás", "Eusébio"],
        ["George Best", "Bobby Charlton"],
        ["Lev Yashin", "Dino Zoff", "Gigi Buffon"],
        ["Lothar Matthäus", "Zico"],
        ["Kaka", "Shevchenko"],
        ["Wayne Rooney", "David Beckham"],
        ["Luis Figo", "Cristiano Ronaldo (Man Utd)"],
        ["Raul", "Del Piero", "Totti"],
        ["Sergio Ramos", "Paolo Maldini", "Fabio Cannavaro"],
        ["Iker Casillas", "Manuel Neuer"]
    ],
    seriea_attuali: [
        ["Lautaro Martinez", "Marcus Thuram"],
        ["Dusan Vlahovic", "Romelu Lukaku", "Artem Dovbyk"],
        ["Khvicha Kvaratskhelia", "Rafael Leao", "Kenan Yildiz"],
        ["Hakan Calhanoglu", "Teun Koopmeiners", "Nicolò Barella"],
        ["Paulo Dybala", "Matias Soulé"],
        ["Alessandro Bastoni", "Gleison Bremer", "Alessandro Buongiorno"],
        ["Federico Dimarco", "Theo Hernandez"],
        ["Christian Pulisic", "Ademola Lookman"],
        ["Mike Maignan", "Yann Sommer", "Michele Di Gregorio"],
        ["Lorenzo Pellegrini", "Bryan Cristante"],
        ["Mattia Zaccagni", "Riccardo Orsolini", "Matteo Politano"],
        ["Mateo Retegui", "Moise Kean", "Scamacca"],
        ["Scott McTominay", "Davide Frattesi"],
        ["Alvaro Morata", "Tammy Abraham"],
        ["Giovanni Di Lorenzo", "Denzel Dumfries"],
        ["Ederson (Atalanta)", "Lobotka"]
    ],
    seriea_leggende: [
        ["Francesco Totti", "Alessandro Del Piero", "Roberto Baggio"],
        ["Paolo Maldini", "Franco Baresi", "Alessandro Nesta"],
        ["Javier Zanetti", "Esteban Cambiasso"],
        ["Andriy Shevchenko", "Kaka", "Pippo Inzaghi"],
        ["Gabriel Batistuta", "Hernan Crespo", "Christian Vieri"],
        ["Andrea Pirlo", "Clarence Seedorf", "Rui Costa"],
        ["Gianluigi Buffon", "Dida", "Julio Cesar"],
        ["Gennaro Gattuso", "Edgar Davids", "Dejan Stankovic"],
        ["Pavel Nedved", "Zinedine Zidane (Juve)"],
        ["David Trezeguet", "Zlatan Ibrahimovic"],
        ["Roberto Mancini", "Gianluca Vialli"],
        ["Giuseppe Meazza", "Silvio Piola"],
        ["Giacinto Facchetti", "Gaetano Scirea"],
        ["Marco Tardelli", "Antonio Conte"],
        ["Fabio Cannavaro", "Lilian Thuram"],
        ["Cafu", "Maicon"],
        ["George Weah", "Ronaldo il Fenomeno"],
        ["Diego Milito", "Samuel Eto'o"],
        ["Miroslav Klose", "Antonio Cassano"]
    ]
};

// ==========================================
// 2. GESTIONE STATO STANZE
// ==========================================
let rooms = {};

// ==========================================
// 3. FRONTEND (HTML/CSS/JS)
// ==========================================
const htmlContent = `
<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Impostor Smart Vote</title>
    <style>
        body { font-family: 'Verdana', sans-serif; background-color: #1a1a1d; color: #fff; text-align: center; margin: 0; padding: 20px; }
        .box { background: #4e4e50; padding: 20px; border-radius: 10px; max-width: 400px; margin: 0 auto; box-shadow: 0 4px 15px rgba(0,0,0,0.5); }
        h1 { color: #c3073f; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 2px; }
        input, select, button { width: 100%; padding: 12px; margin: 8px 0; border-radius: 5px; border: none; font-size: 16px; box-sizing: border-box; }
        button { background: #c3073f; color: white; font-weight: bold; cursor: pointer; transition: 0.2s; }
        button:hover { transform: scale(1.02); }
        button:disabled { background: #555; cursor: not-allowed; opacity: 0.6; }
        .hidden { display: none; }
        .list-item { background: #6f2232; padding: 10px; margin: 5px 0; border-radius: 5px; text-align: left; display: flex; align-items: center; justify-content: space-between; }
        
        /* Stile Carta */
        .role-card { font-size: 24px; font-weight: bold; padding: 30px 10px; border-radius: 10px; margin-top: 10px; background: #1a1a1d; border: 4px solid #fff; color: #fff; }
        
        /* Stile Votazione */
        .vote-btn { background: #222; border: 1px solid #fff; margin: 5px 0; text-align: left; }
        .vote-btn.selected { background: #c3073f; border-color: #c3073f; }
        .vote-count { font-size: 12px; background: #fff; color: #000; padding: 2px 6px; border-radius: 10px; }

        /* Risultati */
        .result-safe { color: #44db5e; font-weight: bold; font-size: 1.2em; }
        .result-caught { color: #c3073f; font-weight: bold; font-size: 1.2em; }

        #roomCodeDisplay { font-size: 2em; letter-spacing: 5px; font-weight: bold; color: #fff; display: block; margin: 10px 0; }
    </style>
    <script src="/socket.io/socket.io.js"></script>
</head>
<body>

    <div id="loginScreen" class="box">
        <h1>🕵️ IMPOSTOR 2.0</h1>
        <p>Parole simili & Votazioni</p>
        <input type="text" id="username" placeholder="Il tuo nome" maxlength="12">
        <input type="text" id="roomInput" placeholder="Codice Stanza" style="text-transform:uppercase;">
        <div style="display:flex; gap:10px;">
            <button onclick="joinRoom()" style="flex:1;">ENTRA</button>
            <button onclick="createRoom()" style="flex:1; background:#6f2232">CREA</button>
        </div>
    </div>

    <div id="lobbyScreen" class="box hidden">
        <p>STANZA: <span id="roomCodeDisplay"></span></p>
        <div id="playerList"></div>
        
        <div id="hostControls" class="hidden">
            <hr style="border-color:#666">
            <select id="themeSelect">
                <option value="parole">🇮🇹 Parole Italiane (Simili)</option>
                <option value="clash">🏰 Clash Royale</option>
                <option value="uefa_attuali">🌍 Top Player Mondiali</option>
                <option value="uefa_leggende">🏆 Leggende Mondiali</option>
                <option value="seriea_attuali">🇮🇹 Serie A Attuali</option>
                <option value="seriea_leggende">🏛️ Leggende Serie A</option>
            </select>
            <button onclick="startGame()">DISTRIBUISCI CARTE</button>
        </div>
        <p id="waitingMsg" class="hidden">L'host sta preparando...</p>
    </div>

    <div id="gameScreen" class="box hidden">
        <h2>LA TUA CARTA</h2>
        <div id="roleCard" class="role-card">???</div>
        <p style="color:#ccc; font-size:14px; margin-top:10px;">Descrivi la tua parola senza nominarla.</p>
        
        <div id="votingSection" class="hidden">
            <hr>
            <h3>🗳️ Chi è l'impostore?</h3>
            <div id="voteList"></div>
            <p id="voteStatus" style="color:#ffce00;">In attesa di voti...</p>
        </div>

        <div id="hostGameControls" class="hidden">
            <button id="btnOpenVote" onclick="openVoting()" style="background:#ffce00; color:#000; margin-top:20px;">APRI VOTAZIONI</button>
            <button id="btnCloseVote" onclick="closeVoting()" class="hidden" style="background:#c3073f; margin-top:20px;">CHIUDI E VERIFICA</button>
        </div>
        <p id="gameStatusMsg" class="hidden" style="margin-top:20px; font-style:italic; color:#aaa;">Fase di discussione...</p>
    </div>

    <div id="resultScreen" class="box hidden">
        <h1 id="resTitle">RISULTATO</h1>
        <div style="background:#222; padding:15px; border-radius:10px;">
            <p id="resMessage"></p>
            <hr style="border-color:#444">
            <p style="font-size:14px;">La Parola Vera: <b id="resRealWord"></b></p>
            <p style="font-size:14px;">Parola Impostore: <b id="resFakeWord" style="color:#ff8888"></b></p>
            <p style="font-size:14px;">Impostore: <b id="resImpostorName"></b></p>
        </div>
        
        <div id="hostResultControls" class="hidden">
            <button id="btnContinue" onclick="continueGame()" style="background:#ffce00; color:#000; margin-top:15px;">🔙 CONTINUA STESSO ROUND</button>
            <button onclick="backToLobby()" style="margin-top:10px;">🏠 NUOVA PARTITA</button>
        </div>
        <p id="waitingResultMsg" class="hidden">In attesa dell'Host...</p>
    </div>

    <script>
        const socket = io();
        let myName = "";
        let currentRoom = "";
        let selectedVote = null;

        // --- AZIONI ---
        function createRoom() {
            const name = document.getElementById('username').value.trim();
            if(!name) return alert("Inserisci nome!");
            const code = Math.random().toString(36).substring(2, 7).toUpperCase();
            document.getElementById('roomInput').value = code;
            joinRoom();
        }

        function joinRoom() {
            const name = document.getElementById('username').value.trim();
            const room = document.getElementById('roomInput').value.trim().toUpperCase();
            if(!name || !room) return alert("Dati mancanti!");
            myName = name;
            currentRoom = room;
            socket.emit('joinRoom', { room, name });
        }

        function startGame() {
            const theme = document.getElementById('themeSelect').value;
            socket.emit('startGame', { room: currentRoom, theme });
        }

        function openVoting() {
            socket.emit('startVoting', currentRoom);
        }

        function castVote(targetId) {
            // Evidenzia selezione visiva
            const btns = document.querySelectorAll('.vote-btn');
            btns.forEach(b => b.classList.remove('selected'));
            document.getElementById('btnVote_'+targetId).classList.add('selected');
            
            socket.emit('castVote', { room: currentRoom, targetId: targetId });
        }

        function closeVoting() {
            if(confirm("Chiudere le votazioni e verificare?")) {
                socket.emit('closeVoting', currentRoom);
            }
        }

        function continueGame() {
            socket.emit('continueGame', currentRoom);
        }

        function backToLobby() {
            socket.emit('resetGame', currentRoom);
        }

        // --- EVENTI SOCKET ---
        socket.on('joined', (data) => {
            document.getElementById('loginScreen').classList.add('hidden');
            document.getElementById('lobbyScreen').classList.remove('hidden');
            document.getElementById('roomCodeDisplay').innerText = data.room;
            checkHost(data.players);
            updateList(data.players);
        });

        socket.on('playerListUpdate', (players) => {
            updateList(players);
            checkHost(players);
        });

        socket.on('gameStarted', (data) => {
            document.getElementById('lobbyScreen').classList.add('hidden');
            document.getElementById('resultScreen').classList.add('hidden');
            document.getElementById('gameScreen').classList.remove('hidden');
            document.getElementById('votingSection').classList.add('hidden');
            
            document.getElementById('roleCard').innerText = data.word;
            
            // Reset UI Host
            document.getElementById('btnOpenVote').classList.remove('hidden');
            document.getElementById('btnCloseVote').classList.add('hidden');
            document.getElementById('gameStatusMsg').classList.remove('hidden');
            document.getElementById('gameStatusMsg').innerText = "Fase di discussione...";
        });

        socket.on('votingStarted', (players) => {
            document.getElementById('votingSection').classList.remove('hidden');
            document.getElementById('gameStatusMsg').innerText = "Votazione in corso...";
            
            // Genera lista pulsanti voto
            const div = document.getElementById('voteList');
            div.innerHTML = players.map(p => 
                \`<button id="btnVote_\${p.id}" class="vote-btn" onclick="castVote('\${p.id}')">\${p.name}</button>\`
            ).join('');

            // UI Host
            document.getElementById('btnOpenVote').classList.add('hidden');
            document.getElementById('btnCloseVote').classList.remove('hidden');
        });

        socket.on('voteUpdate', (count) => {
            document.getElementById('voteStatus').innerText = \`Voti ricevuti: \${count}\`;
        });

        socket.on('roundResult', (data) => {
            document.getElementById('gameScreen').classList.add('hidden');
            document.getElementById('resultScreen').classList.remove('hidden');

            const msgBox = document.getElementById('resMessage');
            const title = document.getElementById('resTitle');
            const btnCont = document.getElementById('btnContinue');

            document.getElementById('resRealWord').innerText = data.info.realWord;
            document.getElementById('resFakeWord').innerText = data.info.fakeWord;
            document.getElementById('resImpostorName').innerText = data.info.impostorName;

            if (data.impostorCaught) {
                // IMPOSTORE PRESO
                title.innerText = "🎉 PRESO!";
                title.style.color = "#44db5e";
                msgBox.innerHTML = \`<span class="result-safe">\${data.votedName}</span> è stato eliminato.<br>ERA L'IMPOSTORE!\`;
                btnCont.classList.add('hidden'); // Non si può continuare, gioco finito
            } else {
                // ERRORE
                title.innerText = "❌ ERRORE!";
                title.style.color = "#c3073f";
                msgBox.innerHTML = \`<span class="result-caught">\${data.votedName}</span> è stato eliminato.<br>MA ERA INNOCENTE!\`;
                btnCont.classList.remove('hidden'); // Si può continuare
            }
        });

        socket.on('gameContinued', () => {
            document.getElementById('resultScreen').classList.add('hidden');
            document.getElementById('gameScreen').classList.remove('hidden');
            document.getElementById('votingSection').classList.add('hidden');
            document.getElementById('gameStatusMsg').innerText = "L'impostore è ancora tra noi! Continuate a parlare.";
            
            // Reset bottoni host
            document.getElementById('btnOpenVote').classList.remove('hidden');
            document.getElementById('btnCloseVote').classList.add('hidden');
        });

        socket.on('gameReset', () => {
            location.reload(); // Ricarica pagina per pulizia
        });

        function updateList(players) {
            document.getElementById('playerList').innerHTML = players.map(p => \`<div class="list-item">👤 \${p.name}</div>\`).join('');
        }

        function checkHost(players) {
            const amIHost = (players.length > 0 && players[0].id === socket.id);
            const hostControls = ['hostControls', 'hostGameControls', 'hostResultControls'];
            const userMsgs = ['waitingMsg', 'waitingResultMsg'];

            hostControls.forEach(id => {
                const el = document.getElementById(id);
                if(el) amIHost ? el.classList.remove('hidden') : el.classList.add('hidden');
            });

            userMsgs.forEach(id => {
                const el = document.getElementById(id);
                if(el) amIHost ? el.classList.add('hidden') : el.classList.remove('hidden');
            });
        }
    </script>
</body>
</html>
`;

app.get('/', (req, res) => {
    res.send(htmlContent);
});

// ==========================================
// 4. BACKEND LOGIC
// ==========================================
io.on('connection', (socket) => {
    
    socket.on('joinRoom', ({ room, name }) => {
        socket.join(room);
        if (!rooms[room]) rooms[room] = { players: [], gameInfo: {}, votes: {} };
        
        const existing = rooms[room].players.find(p => p.id === socket.id);
        if (!existing) rooms[room].players.push({ id: socket.id, name: name });

        io.to(room).emit('joined', { room, players: rooms[room].players });
        io.to(room).emit('playerListUpdate', rooms[room].players);
    });

    socket.on('startGame', ({ room, theme }) => {
        if (!rooms[room] || rooms[room].players.length < 2) return;

        const players = rooms[room].players;
        const groups = DATASETS[theme];
        if (!groups) return;

        // 1. Pesca un GRUPPO a caso (es. "Portieri")
        const randomGroup = groups[Math.floor(Math.random() * groups.length)];
        
        // 2. Pesca due parole diverse da quel gruppo (es. "Donnarumma" e "Maignan")
        // Creiamo una copia per non modificare l'originale
        let choices = [...randomGroup];
        const realWordIndex = Math.floor(Math.random() * choices.length);
        const realWord = choices[realWordIndex];
        choices.splice(realWordIndex, 1); // Rimuove la parola scelta
        
        // Se il gruppo aveva solo 1 parola (errore database), usa la stessa, altrimenti pesca la seconda
        const fakeWord = choices.length > 0 ? choices[Math.floor(Math.random() * choices.length)] : realWord;
        
        const impostorPlayer = players[Math.floor(Math.random() * players.length)];

        // Salva stato partita
        rooms[room].gameInfo = {
            realWord: realWord,
            fakeWord: fakeWord,
            impostorId: impostorPlayer.id,
            impostorName: impostorPlayer.name
        };
        rooms[room].votes = {}; // Reset voti

        // Distribuzione carte undercover
        players.forEach(p => {
            const wordToSend = (p.id === impostorPlayer.id) ? fakeWord : realWord;
            io.to(p.id).emit('gameStarted', { word: wordToSend });
        });
    });

    socket.on('startVoting', (room) => {
        if(rooms[room]) {
            rooms[room].votes = {}; // Pulisce vecchi voti
            io.to(room).emit('votingStarted', rooms[room].players);
        }
    });

    socket.on('castVote', ({ room, targetId }) => {
        if(rooms[room]) {
            rooms[room].votes[socket.id] = targetId;
            // Invia conteggio parziale
            const voteCount = Object.keys(rooms[room].votes).length;
            io.to(room).emit('voteUpdate', voteCount);
        }
    });

    socket.on('closeVoting', (room) => {
        const r = rooms[room];
        if(!r) return;

        // Conteggio voti
        let counts = {};
        Object.values(r.votes).forEach(targetId => {
            counts[targetId] = (counts[targetId] || 0) + 1;
        });

        // Trova chi ha più voti
        let maxVotes = -1;
        let votedId = null;
        for (const [pid, count] of Object.entries(counts)) {
            if (count > maxVotes) {
                maxVotes = count;
                votedId = pid;
            }
        }

        // Se nessuno ha votato o pareggio strano, prendiamo a caso (o gestisci come vuoi)
        // Qui assumiamo che votedId esista se qualcuno ha votato.
        
        let votedName = "Nessuno";
        const votedPlayer = r.players.find(p => p.id === votedId);
        if(votedPlayer) votedName = votedPlayer.name;

        const impostorCaught = (votedId === r.gameInfo.impostorId);

        io.to(room).emit('roundResult', {
            impostorCaught: impostorCaught,
            votedName: votedName,
            info: r.gameInfo
        });
    });

    socket.on('continueGame', (room) => {
        // Torna alla schermata di gioco senza cambiare parole
        io.to(room).emit('gameContinued');
    });

    socket.on('resetGame', (room) => {
        io.to(room).emit('gameReset');
    });

    socket.on('disconnect', () => {
        for (const room in rooms) {
            rooms[room].players = rooms[room].players.filter(p => p.id !== socket.id);
            if (rooms[room].players.length === 0) delete rooms[room];
            else io.to(room).emit('playerListUpdate', rooms[room].players);
        }
    });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
    console.log('Server Smart attivo sulla porta ' + PORT);
});
