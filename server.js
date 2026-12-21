const http = require('http');
const fs = require('fs');
const path = require('path');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

const io = new Server(server, {
  cors: { origin: '*' },
  transports: ['websocket', 'polling'],
});

const rooms = {};

io.on('connection', (socket) => {
  socket.on('createRoom', ({ code, name, color }) => {
    rooms[code] = { players: {} };
    socket.join(code);
    rooms[code].players[socket.id] = { id: socket.id, name, hp: 500, color };
    socket.emit('roomState', { room: code, players: Object.values(rooms[code].players) });
  });

  socket.on('joinRoom', ({ code, name, color }) => {
    if (!rooms[code]) {
      socket.emit('error', 'Room not found');
      return;
    }
    socket.join(code);
    rooms[code].players[socket.id] = { id: socket.id, name, hp: 500, color };
    io.to(code).emit('roomState', { room: code, players: Object.values(rooms[code].players) });
    socket.to(code).emit('playerJoined', { id: socket.id, name, hp: 500, color });
  });

  socket.on('startMatch', ({ room }) => {
    if (!rooms[room]) return;
    for (const id in rooms[room].players) rooms[room].players[id].hp = 500;
    io.to(room).emit('roomState', { room, players: Object.values(rooms[room].players) });
    io.to(room).emit('matchStarted', { room });
  });

  socket.on('shoot', ({ room, targetId }) => {
    if (!rooms[room]) return;
    const shooter = rooms[room].players[socket.id];
    if (!shooter) return;
    if (targetId && rooms[room].players[targetId]) {
      const target = rooms[room].players[targetId];
      target.hp = Math.max(0, target.hp - 100);
      io.to(room).emit('hit', { targetId, shooterId: socket.id, hp: target.hp });
      if (target.hp <= 0) {
        const alive = Object.values(rooms[room].players).filter(p => p.hp > 0);
        if (alive.length <= 1) {
          const winner = alive[0] || shooter;
          io.to(room).emit('roundEnd', { winnerId: winner.id, winnerName: winner.name });
        }
      }
    }
  });

  socket.on('respawnRequest', ({ room }) => {
    if (!rooms[room]) return;
    rooms[room].players[socket.id].hp = 500;
    io.to(room).emit('respawn', { id: socket.id, hp: 500 });
    io.to(room).emit('roomState', { room, players: Object.values(rooms[room].players) });
  });

  socket.on('disconnect', () => {
    for (const code in rooms) {
      if (rooms[code].players[socket.id]) {
        delete rooms[code].players[socket.id];
        io.to(code).emit('playerLeft', socket.id);
        io.to(code).emit('roomState', { room: code, players: Object.values(rooms[code].players) });
        if (Object.keys(rooms[code].players).length === 0) delete rooms[code];
        break;
      }
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('ZHS AR Zone: Hot Shot server running on port ' + PORT);
});
