import { Server } from "socket.io";
import { server } from "../express";
import { Room } from "@/services/room";
import { Game } from "@/services/game";
import gen from "@codedipper/random-code";
import { Player } from "@/services/player";
const io = new Server(server);

const rooms: Room[] = [];
const games: Game[] = [];

io.on("connection", (socket) => {
  console.log("Client connected", socket.id);

  // Create room
  socket.on(
    "create_room",
    (args: { name: string; player: { name: string } }) => {
      const room = new Room(args.name);
      rooms.push(room);
      socket.join(room.code);
      socket.join(socket.id); // join each players to their own room <- required to send roles to users
      room.addPlayer(new Player(args.name, socket.id), "host");
      socket.emit("room_created", {
        code: room.code,
      });
      socket.to(room.code).emit("all_players", {
        players: room.players,
      });
    }
  );

  // Join room
  socket.on(
    "join_room",
    async (args: { code: string; player: { name: string } }) => {
      const room = rooms.find((room) => room.code === args.code);
      if (!room) {
        socket.emit("error", {
          message: "Invalid code",
        });
        return;
      }
      socket.join(room.code);
      room.addPlayer(new Player(args.player.name, socket.id));
      socket.emit("room_joined", {
        code: room.code,
      });
      socket.to(room.code).emit("all_players", {
        players: room.players,
      });
    }
  );

  // Start game
  socket.on("start_game", (args: { roomCode: string }) => {
    const room = rooms.find((room) => room.code === args.roomCode);
    if (!room) {
      socket.emit("error", {
        message: "Could not find room",
      });
      return;
    }

    const game = new Game(room);
    games.push(game);
    socket.to(room.code).emit("game_started", {
      gameId: game.id,
    });

    // When game starts, then emit the player role to each player
    for (const player of room.players) {
      socket
        .to(player.getId())
        .emit("role", { role: game.getMyRole(player.getId()) });
    }

    socket.to(room.code).emit("update_turn", {
      playerId: game.currentTurnPlayer.getId(),
    });
  });

  socket.on(
    "describe_word",
    (args: { playerId: string; description: string; gameId: string }) => {
      const game = games.find((game) => game.id === args.gameId);
      if (!game) {
        socket.emit("error", {
          message: "Invalid game",
        });
        return;
      }

      // If not current turn, error
      if (game.currentTurnPlayer.getId() !== args.playerId) {
        socket.emit("error", {
          message: "Not your turn",
        });
        return;
      }

      socket.to(game.room.code).emit("describe_word", {
        player: {
          name: game.currentTurnPlayer.getName(),
          id: game.currentTurnPlayer.getName(),
        },
        message: args.description,
      });

      game.nextTurn();
      // if one round complete, inform to show vote screen
      socket.to(game.room.code).emit("update_turn", {
        playerId: game.currentTurnPlayer.getId(),
      });

      if (game.oneRoundComplete) {
        socket.to(game.room.code).emit("start_vote");
        game.startVote();
        // After 90s, stop vote and send stop vote to client
        setTimeout(() => {
          socket.to(game.room.code).emit("stop_vote");
          game.stopVote();
        }, 90 * 60 * 1000);
      }
    }
  );

  socket.on("vote", (args: { gameId: string; from: string; to: string }) => {
    const game = games.find((game) => game.id === args.gameId);
    if (!game) {
      socket.emit("error", {
        message: "Invalid game",
      });
      return;
    }
    // if voting window is open then allow else don't
    if (!game.voteStartedOn) {
      socket.emit("error", {
        message: "Voting window is closed",
      });
      return;
    }
    game.updatePlayerVote({ to: args.to, from: args.from });
  });
});
