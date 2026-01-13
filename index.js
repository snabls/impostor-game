const express = require('express');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http);

// ==========================================
// 1. DATABASE COMPLETO
// ==========================================
const DATASETS = {
    parole: [
        "Pizza", "Colosseo", "Espresso", "Gondola", "Vespa", "Ferrari", "Mandolino", 
        "Vulcano", "Rinascimento", "Gelato", "Mafia (Film)", "Spaghetti", "Torre di Pisa", 
        "Dante Alighieri", "Sanremo", "Mamma", "Calcio", "Venezia", "Cappuccino", 
        "Nutella", "Pantheon", "Leonardo da Vinci", "Moda", "Vino", "Parmigiano", 
        "Bidet", "Aperitivo", "Nonni", "Duomo di Milano", "Pompei", "Costiera Amalfitana",
        "Tiramisù", "Lasagna", "Carbonara", "Basilico", "Operai", "Traffico", "Mare"
    ],
    clash: [
        "Domatore di Cinghiali", "Gran Cavaliere", "Principessa", "Barile Goblin", "PEKKA", 
        "Scintilla", "Stregone Elettrico", "Golem", "Arciere Magico", "Il Tronco", 
        "Scheletro Gigante", "Mongolfiera", "Minatore", "Boscaiolo", "Strega Notturna", 
        "Fantasma Royale", "Re degli Scheletri", "Regina degli Arcieri", "Gigante Elettrico", 
        "Veleno", "Razzo", "Cimitero", "Mastino Lavico", "Drago Infernale", 
        "Stregone di Ghiaccio", "Fuorilegge", "Pescatore", "Domatrice di Arieti", 
        "Bocciatore", "Boia", "Tornado", "Lapide", "Cannone a Rotelle", "Zappies"
    ],
    uefa_attuali: [
        "Kylian Mbappé", "Erling Haaland", "Jude Bellingham", "Kevin De Bruyne", 
        "Harry Kane", "Vinicius Jr.", "Rodri", "Lamine Yamal", "Phil Foden", 
        "Mohamed Salah", "Bukayo Saka", "Jamal Musiala", "Florian Wirtz", 
        "Robert Lewandowski", "Bernardo Silva", "Virgil van Dijk", "Alisson Becker", 
        "Luka Modric", "Antoine Griezmann", "Bruno Fernandes", "Martin Ødegaard", 
        "Declan Rice", "William Saliba", "Pedri", "Gavi", "Ousmane Dembélé", 
        "Cole Palmer", "Nico Williams", "Trent Alexander-Arnold", "Achraf Hakimi", 
        "Gianluigi Donnarumma", "Federico Valverde", "Eduardo Camavinga"
    ],
    uefa_leggende: [
        "Diego Maradona", "Pelé", "Johan Cruijff", "Zinedine Zidane", "Ronaldo il Fenomeno", 
        "Ronaldinho", "Franz Beckenbauer", "Michel Platini", "Marco van Basten", 
        "Thierry Henry", "Andrés Iniesta", "Xavi", "Gerd Müller", "Ferenc Puskás", 
        "Eusébio", "George Best", "Bobby Charlton", "Lev Yashin", "Ruud Gullit", 
        "Frank Rijkaard", "Lothar Matthäus", "Zico", "Romario", "Rivaldo", "Kaka", 
        "Wayne Rooney", "David Beckham", "Luis Figo", "Raul", "Sergio Ramos", 
        "Iker Casillas", "Carles Puyol", "Didier Drogba", "Samuel Eto'o", "Gareth Bale"
    ],
    seriea_attuali: [
        "Lautaro Martinez", "Dusan Vlahovic", "Khvicha Kvaratskhelia", "Hakan Calhanoglu", 
        "Nicolò Barella", "Rafael Leao", "Paulo Dybala", "Romelu Lukaku", 
        "Teun Koopmeiners", "Marcus Thuram", "Alessandro Bastoni", "Federico Dimarco", 
        "Christian Pulisic", "Ademola Lookman", "Mike Maignan", "Gleison Bremer", 
        "Lorenzo Pellegrini", "Mattia Zaccagni", "Mateo Retegui", "Kenan Yildiz", 
        "Scott McTominay", "Alvaro Morata", "Yann Sommer", "Giovanni Di Lorenzo", 
        "Alessandro Buongiorno", "Ederson (Atalanta)", "Riccardo Orsolini", 
        "Taty Castellanos", "Charles De Ketelaere", "Matteo Politano", "Davide Frattesi", 
        "Francisco Conceição", "Nuno Tavares", "Artem Dovbyk", "Moise Kean"
    ],
    seriea_leggende: [
        "Francesco Totti", "Alessandro Del Piero", "Paolo Maldini", "Roberto Baggio", 
        "Javier Zanetti", "Andriy Shevchenko", "Gabriel Batistuta", "Andrea Pirlo", 
        "Gianluigi Buffon", "Franco Baresi", "Gennaro Gattuso", "Filippo Inzaghi", 
        "Christian Vieri", "Pavel Nedved", "David Trezeguet", "Zlatan Ibrahimovic", 
        "Roberto Mancini", "Gianluca Vialli", "Giuseppe Meazza", "Silvio Piola", 
        "Giacinto Facchetti", "Sandro Mazzola", "Gianni Rivera", "Dino Zoff", 
        "Gaetano Scirea", "Marco Tardelli", "Fabio Cannavaro", "Alessandro Nesta", 
        "Cafu", "Hernan Crespo", "Rui Costa", "Dejan Stankovic", "Clarence Seedorf", 
        "George Weah", "Diego Milito", "Samuel Eto'o", "Miroslav Klose", "Antonio Cassano"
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
    <title>Impostor Undercover</title>
    <style>
        body { font-family: 'Verdana', sans-serif; background-color: #1a1a1d; color: #fff; text-align: center; margin: 0; padding: 20px; }
        .box { background: #4e4e50; padding: 20px; border-radius: 10px; max-width: 400px; margin: 0 auto; box-shadow: 0 4px 15px rgba(0,0,0,0.5); }
        h1 { color: #c3073f; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 2px; }
        input, select, button { width: 100%; padding: 12px; margin: 8px 0; border-radius: 5px; border: none; font-size: 16px; box-sizing: border-box; }
        button { background: #c3073f; color: white; font-weight: bold; cursor: pointer; transition: 0.2s; }
        button:hover { transform: scale(1.02); }
        button:disabled { background: #555; cursor: not-allowed; }
        .hidden { display: none; }
        .list-item { background: #6f2232; padding: 10px; margin: 5px 0; border-radius: 5px; text-align: left; display: flex; align-items: center; }
        
        /* Stile Carta Neutrale */
        .role-card { font-size: 24px; font-weight: bold; padding: 40px 20px; border-radius: 10px; margin-top: 20px; background: #1a1a1d; border: 4px solid #fff; color: #fff; box-shadow: inset 0 0 20px rgba(0,0,0,0.8); }
        
        /* Stile Risultato Finale */
        .result-box { background: #950740; padding: 15px; border-radius: 8px; margin-top: 20px; text-align: left; }
        .result-highlight { color: #ffce00; font-weight: bold; font-size: 1.2em; }

        #roomCodeDisplay { font-size: 2em; letter-spacing: 5px; font-weight: bold; color: #fff; display: block; margin: 10px 0; }
        .setup-label { text-align: left; display: block; margin-top: 10px; font-size: 14px; color: #ccc; }
    </style>
    <script src="/socket.io/socket.io.js"></script>
</head>
<body>

    <div id="loginScreen" class="box">
        <h1>🎭 UNDERCOVER</h1>
        <p>Chi ha la parola diversa?</p>
        <input type="text" id="username" placeholder="Il tuo nome" maxlength="12">
        <input type="text" id="roomInput" placeholder="Codice Stanza (es. X9J2)" style="text-transform:uppercase;">
        
        <div style="display:flex; gap:10px;">
            <button onclick="joinRoom()" style="flex:1;">ENTRA</button>
            <button onclick="createRoom()" style="flex:1; background:#6f2232">CREA</button>
        </div>
    </div>

    <div id="lobbyScreen" class="box hidden">
        <p>CODICE STANZA:</p>
        <span id="roomCodeDisplay"></span>
        <hr style="border-color:#666">
        <p>Giocatori in attesa:</p>
        <div id="playerList"></div>
        
        <div id="hostControls" class="hidden">
            <hr style="border-color:#666">
            <label class="setup-label">Scegli il mazzo:</label>
            <select id="themeSelect">
                <option value="parole">🇮🇹 Parole Italiane (Mix)</option>
                <option value="clash">🏰 Clash Royale</option>
                <option value="uefa_attuali">🌍 Top Player Mondiali</option>
                <option value="uefa_leggende">🏆 Leggende Mondiali</option>
                <option value="seriea_attuali">🇮🇹 Serie A Attuali</option>
                <option value="seriea_leggende">🏛️ Leggende Serie A</option>
            </select>
            <button onclick="startGame()">DISTRIBUISCI CARTE</button>
        </div>
        <p id="waitingMsg" class="hidden" style="color:#aaa; font-style:italic; margin-top:20px;">L'host sta preparando...</p>
    </div>

    <div id="gameScreen" class="box hidden">
        <h2>LA TUA CARTA</h2>
        <div id="roleCard" class="role-card">???</div>
        <p style="margin-top:20px; color:#ccc;">Descrivi la tua parola.<br>Attento a chi dice cose strane!</p>
        
        <div id="hostGameControls" class="hidden">
            <button onclick="revealGame()" style="background:#ffce00; color:#000;">⚠️ SVELA LA VERITÀ</button>
        </div>
        <p id="waitingRevealMsg" class="hidden" style="color:#aaa; font-style:italic;">Attendete che l'host sveli il risultato...</p>
    </div>

    <div id="resultScreen" class="box hidden">
        <h1>VERITÀ SVELATA</h1>
        
        <div class="result-box">
            <p>La Parola Comune era:<br><span class="result-highlight" id="resRealWord"></span></p>
            <hr style="border-color:rgba(255,255,255,0.2)">
            <p>L'Impostore era:<br><span class="result-highlight" id="resImpostorName"></span></p>
            <p>Lui aveva la parola:<br><span class="result-highlight" id="resFakeWord" style="color:#ff8888"></span></p>
        </div>

        <button onclick="backToLobby()" style="margin-top:20px;">NUOVA PARTITA</button>
    </div>

    <script>
        const socket = io();
        let myName = "";
        let currentRoom = "";

        // --- FUNZIONI UTENTE ---
        function createRoom() {
            const name = document.getElementById('username').value.trim();
            if(!name) return alert("Inserisci il nome!");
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

        function revealGame() {
            if(confirm("Sei sicuro di voler mostrare chi è l'impostore?")) {
                socket.emit('requestReveal', currentRoom);
            }
        }

        function backToLobby() {
            socket.emit('resetGame', currentRoom);
        }

        // --- RICEZIONE EVENTI ---
        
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
            
            // In questa modalità, mostriamo solo la parola. Nessuno sa il ruolo.
            document.getElementById('roleCard').innerText = data.word;
        });

        socket.on('gameRevealed', (data) => {
            document.getElementById('gameScreen').classList.add('hidden');
            document.getElementById('resultScreen').classList.remove('hidden');
            
            document.getElementById('resRealWord').innerText = data.realWord;
            document.getElementById('resImpostorName').innerText = data.impostorName;
            document.getElementById('resFakeWord').innerText = data.fakeWord;
        });

        socket.on('gameReset', () => {
            document.getElementById('gameScreen').classList.add('hidden');
            document.getElementById('resultScreen').classList.add('hidden');
            document.getElementById('lobbyScreen').classList.remove('hidden');
        });

        function updateList(players) {
            const div = document.getElementById('playerList');
            div.innerHTML = players.map(p => \`<div class="list-item">👤 \${p.name}</div>\`).join('');
        }

        function checkHost(players) {
            const amIHost = (players.length > 0 && players[0].id === socket.id);
            if(amIHost) {
                document.getElementById('hostControls').classList.remove('hidden');
                document.getElementById('hostGameControls').classList.remove('hidden');
                document.getElementById('waitingMsg').classList.add('hidden');
                document.getElementById('waitingRevealMsg').classList.add('hidden');
            } else {
                document.getElementById('hostControls').classList.add('hidden');
                document.getElementById('hostGameControls').classList.add('hidden');
                document.getElementById('waitingMsg').classList.remove('hidden');
                document.getElementById('waitingRevealMsg').classList.remove('hidden');
            }
        }
    </script>
</body>
</html>
`;

app.get('/', (req, res) => {
    res.send(htmlContent);
});

// ==========================================
// 4. BACKEND (SERVER)
// ==========================================
io.on('connection', (socket) => {
    
    socket.on('joinRoom', ({ room, name }) => {
        socket.join(room);
        if (!rooms[room]) {
            rooms[room] = { players: [], gameInfo: {} };
        }
        
        // Evita duplicati
        const existing = rooms[room].players.find(p => p.id === socket.id);
        if (!existing) {
            rooms[room].players.push({ id: socket.id, name: name });
        }

        io.to(room).emit('joined', { room, players: rooms[room].players });
        io.to(room).emit('playerListUpdate', rooms[room].players);
    });

    socket.on('startGame', ({ room, theme }) => {
        if (!rooms[room] || rooms[room].players.length < 2) return;

        const players = rooms[room].players;
        const wordsList = DATASETS[theme];
        if (!wordsList) return;

        // 1. Logica Undercover: 2 parole diverse
        const realWord = wordsList[Math.floor(Math.random() * wordsList.length)];
        let fakeWord = realWord;
        
        // Assicuriamoci che la parola falsa sia diversa
        while (fakeWord === realWord) {
            fakeWord = wordsList[Math.floor(Math.random() * wordsList.length)];
        }
        
        const impostorIndex = Math.floor(Math.random() * players.length);
        const impostorPlayer = players[impostorIndex];

        // Salviamo info per il reveal
        rooms[room].gameInfo = {
            realWord: realWord,
            fakeWord: fakeWord,
            impostorName: impostorPlayer.name,
            impostorId: impostorPlayer.id
        };

        // 2. Inviamo le parole (l'impostore NON sa di esserlo)
        players.forEach(player => {
            if (player.id === impostorPlayer.id) {
                // Lui riceve la parola falsa, ma la vede come normale
                io.to(player.id).emit('gameStarted', { word: fakeWord });
            } else {
                // Gli altri ricevono la parola vera
                io.to(player.id).emit('gameStarted', { word: realWord });
            }
        });
    });

    socket.on('requestReveal', (room) => {
        if(rooms[room] && rooms[room].gameInfo) {
            io.to(room).emit('gameRevealed', rooms[room].gameInfo);
        }
    });

    socket.on('resetGame', (room) => {
        io.to(room).emit('gameReset');
    });

    socket.on('disconnect', () => {
        for (const room in rooms) {
            rooms[room].players = rooms[room].players.filter(p => p.id !== socket.id);
            if (rooms[room].players.length > 0) {
                io.to(room).emit('playerListUpdate', rooms[room].players);
            } else {
                delete rooms[room];
            }
        }
    });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
    console.log('Server Undercover attivo sulla porta ' + PORT);
});